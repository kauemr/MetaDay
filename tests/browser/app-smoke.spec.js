import { test, expect } from '@playwright/test';

test('aplicativo inicia e permite abrir a demonstração sem configurar contas reais', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('./');

  await expect(page).toHaveTitle(/MetaDay/);
  await expect(page.locator('#root')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Estamos preparando seu acesso.' })).toBeVisible();

  await page.getByRole('button', { name: 'Experimentar modo demonstração' }).click();
  await expect(page.getByText('Seus dados ficam salvos neste navegador no modo demonstração.')).toBeVisible();
  await expect(page.locator('main')).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('layout não cria rolagem horizontal no viewport atual', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Experimentar modo demonstração' }).click();
  await expect(page.getByText('Seus dados ficam salvos neste navegador no modo demonstração.')).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );

  expect(hasHorizontalOverflow).toBe(false);
});
