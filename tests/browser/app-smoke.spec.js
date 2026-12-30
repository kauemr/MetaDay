import { test, expect } from '@playwright/test';

async function startDemo(page) {
  // Keep browser checks deterministic and avoid testing transition timing here.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Usar sem conta (sessão temporária)' }).click();
  await expect(page.getByText('Modo sem conta · sessão temporária. Seus hábitos e metas ficam somente na memória desta página. Nada é sincronizado ou salvo no navegador; ao recarregar ou fechar, os registros são descartados. Não escreva nome completo, escola, endereço, dados de saúde ou informações privadas.')).toBeVisible();

  // The first-run questionnaire is expected product behavior. Dismiss it so
  // layout and navigation checks interact with the actual application shell.
  const onboarding = page.getByRole('dialog', { name: 'Bem-vindo ao MetaDay!' });
  if (await onboarding.isVisible().catch(() => false)) {
    await onboarding.getByRole('button', { name: 'Pular' }).click();
    await expect(onboarding).toBeHidden();
  }
}

test('aplicativo inicia e permite abrir a demonstração sem configurar contas reais', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('./');

  await expect(page).toHaveTitle(/MetaDay/);
  await expect(page.locator('#root')).toBeVisible();
  // With a configured Supabase URL the app starts on the normal auth screen;
  // without it, it starts on the configuration-error screen. Both expose demo mode.
  await page.getByRole('button', { name: 'Usar sem conta (sessão temporária)' }).waitFor({ state: 'visible' });

  await page.getByRole('button', { name: 'Usar sem conta (sessão temporária)' }).click();
  await expect(page.getByText('Modo sem conta · sessão temporária. Seus hábitos e metas ficam somente na memória desta página. Nada é sincronizado ou salvo no navegador; ao recarregar ou fechar, os registros são descartados. Não escreva nome completo, escola, endereço, dados de saúde ou informações privadas.')).toBeVisible();
  await expect(page.locator('main')).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('início apresenta um resumo feito com dados reais em vez da imagem raster antiga', async ({ page }) => {
  await startDemo(page);

  const overview = page.getByRole('region', { name: 'Resumo real da sua atividade' });
  await expect(overview).toBeVisible();
  await expect(overview.getByText('PANORAMA DO DIA')).toBeVisible();
  await expect(overview.locator('.welcome-progress-ring')).toHaveAttribute('aria-label', /dos hábitos concluídos/);
  await expect(page.locator('.welcome-scene img')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Abrir meu dia' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ver evolução' })).toBeVisible();
});
 
test('layout não cria rolagem horizontal no viewport atual', async ({ page }) => {
  await startDemo(page);

  const overflow = await page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const describe = element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        tag: element.tagName.toLowerCase(),
        id: element.id,
        className: typeof element.className === 'string' ? element.className : '',
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        overflowX: style.overflowX,
      };
    };
    const elements = [...document.querySelectorAll('body *')]
      .map(element => ({ element, ...describe(element) }))
      .filter(item => item.width > 0 && (item.left < -1 || item.right > viewportWidth + 1))
      .sort((a, b) => b.right - a.right)
      .slice(0, 15)
      .map(item => {
        const ancestors = [];
        let parent = item.element.parentElement;
        while (parent && ancestors.length < 5) {
          ancestors.push(describe(parent));
          parent = parent.parentElement;
        }
        return { ...item, element: undefined, ancestors };
      });
    return {
      viewportWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      quickNav: document.querySelector('.quick-nav') ? describe(document.querySelector('.quick-nav')) : null,
      elements,
    };
  });

  if (overflow.documentWidth > overflow.viewportWidth + 1) {
    console.log('Diagnóstico de largura horizontal:', JSON.stringify(overflow, null, 2));
  }

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );

  expect(hasHorizontalOverflow).toBe(false);
});

test('navegação principal abre todas as seções no desktop e no celular', async ({ page }, testInfo) => {
  // The PBR sections can initialize GPU resources on first visit. Give the
  // full navigation pass enough time on slower hosted Chromium runners.
  test.setTimeout(90000);
  await startDemo(page);

  const navigation = page.getByRole('navigation', { name: 'Seções do aplicativo' });
  if (testInfo.project.name === 'mobile-chromium') {
    const viewport = page.viewportSize();
    const initialBar = await navigation.boundingBox();
    expect(initialBar).not.toBeNull();
    expect(Math.abs(initialBar.y + initialBar.height - viewport.height)).toBeLessThanOrEqual(1);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const scrolledBar = await navigation.boundingBox();
    expect(scrolledBar).not.toBeNull();
    expect(Math.abs(scrolledBar.y - initialBar.y)).toBeLessThanOrEqual(1);

    await navigation.getByRole('button', { name: 'Mais', exact: true }).click();
    const drawer = page.locator('.navigation-drawer');
    await expect(drawer).toBeVisible();
    const drawerGeometry = await drawer.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return {
        position: getComputedStyle(element).position,
        top: rect.top,
        bottom: rect.bottom,
        viewportHeight: window.innerHeight,
        linksOverflowY: getComputedStyle(element.querySelector('.drawer-links')).overflowY,
      };
    });
    expect(drawerGeometry.position).toBe('fixed');
    expect(Math.abs(drawerGeometry.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(drawerGeometry.bottom - drawerGeometry.viewportHeight)).toBeLessThanOrEqual(1);
    expect(drawerGeometry.linksOverflowY).toBe('auto');
    await expect(drawer.getByRole('button', { name: 'Rotinas', exact: false })).toBeVisible();
    await drawer.getByRole('button', { name: 'Rotinas', exact: false }).click();

    for (const label of ['Meu dia', 'Hábitos', 'Metas']) {
      const navigationButton = navigation.getByRole('button', { name: label, exact: true });
      await navigationButton.click({ timeout: 20000 });
      await expect(navigationButton).toHaveClass(/active/, { timeout: 10000 });
      await expect(navigationButton).toHaveAttribute('aria-current', 'page', { timeout: 10000 });
    }
    for (const label of ['Rotinas', 'Evolução']) {
      await navigation.getByRole('button', { name: 'Mais', exact: true }).click();
      const drawerButton = page.locator('.navigation-drawer').getByRole('button', { name: label, exact: false });
      await drawerButton.click({ timeout: 20000 });
      await expect(page.locator('.navigation-drawer')).toHaveCount(0);
    }
    const homeButton = navigation.getByRole('button', { name: 'Início', exact: true });
    await homeButton.click();
    await expect(homeButton).toHaveClass(/active/);
    await expect(homeButton).toHaveAttribute('aria-current', 'page');
  } else {
    for (const label of ['Meu dia', 'Hábitos', 'Metas', 'Rotinas', 'Evolução', 'Início']) {
      const navigationButton = navigation.getByRole('button', { name: label, exact: true });
      await navigationButton.click({ timeout: 20000 });
      await expect(navigationButton).toHaveClass(/active/, { timeout: 10000 });
      await expect(navigationButton).toHaveAttribute('aria-current', 'page', { timeout: 10000 });
    }
  }

  // Capture only the visible viewport after visiting every section. Full-page
  // captures can become very large when the 3D scene is mounted.
  const screenshot = await page.screenshot({ fullPage: false, animations: 'disabled', timeout: 30000, scale: 'css' });
  await testInfo.attach('preview-secao-inicio', {
    body: screenshot,
    contentType: 'image/png',
  });
});

test('ilustração principal do Premium estática é servida pelo build', async ({ page }) => {
  await page.goto('./');
  const assetUrl = new URL('visuals/metaday-premium-stilllife.webp', page.url());
  const response = await page.request.get(assetUrl.toString());

  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('image/');
  const imageBytes = await response.body();
  expect(imageBytes.length).toBeGreaterThan(1000);
});

test('caixa de tarefas funciona durante a demonstração e descarta os dados ao recarregar', async ({ page }) => {
  test.setTimeout(90000);
  await startDemo(page);
  await page.getByRole('button', { name: 'Meu dia', exact: true }).first().click();

  const taskInput = page.getByRole('textbox', { name: 'Nome da nova tarefa' });
  await taskInput.fill('Revisar planejamento semanal');
  await page.getByRole('button', { name: 'Adicionar tarefa', exact: true }).click();
  await expect(page.getByText('Revisar planejamento semanal')).toBeVisible();

  await page.getByRole('button', { name: 'Concluir tarefa' }).click();
  await page.getByRole('tab', { name: /Concluídas/ }).click();
  await expect(page.getByText('Revisar planejamento semanal')).toBeVisible();

  // Reopening a completed task must return it to the correct planning bucket.
  await page.getByRole('button', { name: 'Reabrir tarefa' }).click();
  await expect(page.getByRole('tab', { name: /Hoje/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Revisar planejamento semanal')).toBeVisible();

  // Editing its date must move the task into the future list.
  await page.getByRole('button', { name: 'Editar tarefa' }).click();
  const editForm = page.locator('.task-edit-form');
  await editForm.getByLabel('Nome da tarefa').fill('Revisar planejamento semanal atualizado');
  await editForm.getByLabel('Data').fill('2099-01-01');
  await editForm.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByRole('tab', { name: /Próximas/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Revisar planejamento semanal atualizado')).toBeVisible();

  await page.getByRole('button', { name: 'Excluir tarefa' }).click();
  await expect(page.getByText('Revisar planejamento semanal atualizado')).toBeHidden();

  await page.getByRole('tab', { name: /Caixa de entrada/ }).click();
  await page.getByLabel('Guardar na caixa de entrada').check();
  await taskInput.fill('Ligar para confirmar compromisso');
  await page.getByRole('button', { name: 'Adicionar tarefa', exact: true }).click();
  await expect(page.getByText('Ligar para confirmar compromisso')).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('metaday-demo-tasks-v1'))).toBeNull();

  await page.reload();
  await startDemo(page);
  await page.getByRole('button', { name: 'Meu dia', exact: true }).first().click();
  await page.getByRole('tab', { name: /Caixa de entrada/ }).click();
  await expect(page.getByText('Ligar para confirmar compromisso')).toHaveCount(0);
  await expect(page.getByText('Sua caixa de entrada está vazia.')).toBeVisible();
  await expect(page.getByText('Somente nesta sessão')).toBeVisible();
});


test('revisão diária resume conquistas e move pendências para amanhã sem apagar tarefas', async ({ page }) => {
  test.setTimeout(90000);
  await startDemo(page);
  await page.getByRole('button', { name: 'Meu dia', exact: true }).first().click();

  const taskInput = page.getByRole('textbox', { name: 'Nome da nova tarefa' });
  await taskInput.fill('Atividade concluída hoje');
  await page.getByRole('button', { name: 'Adicionar tarefa', exact: true }).click();
  await page.getByRole('button', { name: 'Concluir tarefa' }).click();

  await taskInput.fill('Preparar o próximo dia');
  await page.getByRole('button', { name: 'Adicionar tarefa', exact: true }).click();
  await expect(page.getByText('Preparar o próximo dia')).toBeVisible();

  await page.getByRole('button', { name: 'Revisar meu dia' }).click();
  const review = page.locator('.daily-review-card');
  await expect(review.getByText('tarefas concluídas')).toBeVisible();
  await expect(review.locator('.daily-review-metrics > div').nth(1).locator('strong')).toHaveText('1');
  await expect(review.getByRole('button', { name: 'Mover 1 tarefa para amanhã' })).toBeVisible();

  await review.getByRole('button', { name: 'Mover 1 tarefa para amanhã' }).click();
  await expect(page.getByRole('status')).toContainText('1 tarefa foi organizada para amanhã');
  await expect(page.getByRole('tab', { name: /Próximas/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Preparar o próximo dia')).toBeVisible();

  await page.getByRole('tab', { name: /Concluídas/ }).click();
  await expect(page.getByText('Atividade concluída hoje')).toBeVisible();
});

test('cadastro exige autodeclaração mínima de 12 anos, não pede documentos e bloqueia menores de 12', async ({ page }) => {
  await page.goto('./');
  const signupLink = page.getByRole('button', { name: 'Não tem uma conta? Criar conta' });
  if (!(await signupLink.isVisible().catch(() => false))) {
    test.skip(true, 'Supabase Auth não está configurado neste ambiente de teste.');
  }

  await signupLink.click();
  const ageChoice = page.getByLabel('Confirmação de idade mínima');
  const createAccount = page.getByRole('button', { name: 'Criar conta', exact: true });

  await expect(ageChoice).toBeVisible();
  await expect(createAccount).toBeDisabled();

  await ageChoice.selectOption('under_12');
  await expect(page.getByRole('alert')).toContainText('pelo menos 12 anos');
  await expect(createAccount).toBeDisabled();

  await ageChoice.selectOption('12_plus');
  await expect(page.getByText(/autodeclaração e não uma comprovação independente/i)).toBeVisible();
  await expect(page.getByText(/não pedimos documento, selfie, CPF ou data completa/i)).toBeVisible();

  await page.getByRole('checkbox', { name: /Li e aceito os Termos de uso/ }).check();
  await page.getByRole('checkbox', { name: /Li a Política de Privacidade/ }).check();
  await expect(createAccount).toBeEnabled();

  await expect(page.locator('input[type="date"], input[type="file"]')).toHaveCount(0);
});

test('central de suporte mantém rolagem vertical no modal e no histórico de chamados', async ({ page }) => {
  await startDemo(page);

  await page.evaluate(() => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay account-overlay support-overlay';
    const modal = document.createElement('section');
    modal.className = 'account-modal support-modal';
    const history = document.createElement('div');
    history.className = 'support-history';
    history.innerHTML = '<div class="support-history-heading"><h3>Chamados recebidos</h3></div>';
    for (let index = 0; index < 12; index += 1) {
      const ticket = document.createElement('article');
      ticket.className = 'support-ticket';
      ticket.innerHTML = '<div class="support-ticket-top"><strong>Solicitação de teste ' + index + '</strong></div><p>Mensagem de teste para validar a rolagem vertical do histórico de suporte.</p>';
      history.append(ticket);
    }
    modal.append(history);
    overlay.append(modal);
    document.body.append(overlay);
  });

  const modal = page.locator('.support-modal');
  const history = page.locator('.support-history');
  await expect(modal).toBeVisible();
  const overlay = page.locator('.support-overlay');
  await expect.poll(() => overlay.evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
  await expect.poll(() => overlay.evaluate(element => getComputedStyle(element).overflowY)).toBe('auto');
  await expect.poll(() => modal.evaluate(element => getComputedStyle(element).maxHeight)).toBe('none');
  await expect.poll(() => modal.evaluate(element => getComputedStyle(element).overflowY)).toBe('visible');
  await expect.poll(() => history.evaluate(element => getComputedStyle(element).overflowY)).toBe('visible');
  await expect.poll(() => overlay.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  await overlay.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => overlay.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
});
