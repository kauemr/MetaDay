# MetaDay PWA — versão inicial

Aplicativo web instalável com tema escuro, React, Vite, Tailwind, Framer Motion e Supabase.

## O que já funciona

- Interface responsiva para celular e computador.
- Modo demonstração para explorar a interface.
- Cadastro e login por e-mail/senha com Supabase.
- Hábitos: criar, concluir e excluir.
- Metas pessoais: criar e marcar como concluídas.
- Controle diário de água com meta ajustável.
- Painel diário e resumo de evolução.
- PWA com manifest, ícone e service worker.

## 1. Preparar o Supabase

1. Crie um projeto em https://supabase.com/.
2. Abra **SQL Editor** no painel do projeto.
3. Abra o arquivo `supabase/schema.sql` deste projeto.
4. Copie todo o SQL, cole no editor e clique em **Run**.
5. Vá em **Project Settings → API**.
6. Copie o **Project URL** e a chave pública **anon** (ou publishable key, se exibida).
7. Na raiz do projeto, faça uma cópia de `.env.example` com o nome `.env`.
8. Preencha:
   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
   ```
9. No Supabase, em **Authentication → URL Configuration**, configure a URL local e depois a URL publicada como URLs permitidas de redirecionamento.

A chave anon/publicável pode estar no frontend quando as políticas RLS estão corretamente configuradas. **Nunca coloque a `service_role` no frontend.**

## 2. Rodar no computador

É necessário ter Node.js LTS instalado.

Abra o terminal dentro da pasta do projeto e execute:

```bash
npm install
npm run dev
```

O terminal mostrará um endereço local, normalmente `http://localhost:5173`. Abra esse endereço no navegador.

Para testar a versão final:

```bash
npm run build
npm run preview
```

## 3. Publicar no GitHub Pages

### Criar repositório
1. Entre em https://github.com/.
2. Crie um repositório público chamado `metaday`.
3. Envie os arquivos e pastas deste projeto para a raiz do repositório. Não envie `node_modules`.
4. No arquivo `vite.config.js`, confirme que `base` está como `/metaday/`. Se o repositório tiver outro nome, ajuste para `/<nome-do-repositorio>/`.

### Configurar secrets
1. No repositório, abra **Settings → Secrets and variables → Actions**.
2. Clique em **New repository secret**.
3. Crie `VITE_SUPABASE_URL` com a URL do Supabase.
4. Crie `VITE_SUPABASE_ANON_KEY` com a chave pública anon.

### Ativar publicação
1. Abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **GitHub Actions**.
3. Crie o arquivo `.github/workflows/deploy.yml` (incluído neste projeto).
4. Faça commit e aguarde a execução em **Actions**.
5. O endereço será `https://SEU-USUARIO.github.io/metaday/`.

## 4. Instalar no celular

- **Android/Chrome:** abra a URL publicada e use o menu do navegador → Instalar aplicativo ou Adicionar à tela inicial.
- **iPhone/Safari:** abra a URL → botão Compartilhar → Adicionar à Tela de Início.

PWA exige HTTPS para instalação e service worker. GitHub Pages fornece HTTPS.

## 5. Limitações conhecidas desta versão

- A prévia sem Supabase usa dados temporários e não é uma conta persistente.
- O painel de evolução mostra os registros do dia atual; histórico semanal e gráficos completos são uma próxima melhoria.
- A meta de água é uma preferência configurável, não uma recomendação médica.
- Ainda não há cobrança Premium real, recuperação de senha, notificações push ou painel administrativo.
- O service worker oferece cache básico do app shell; operações de dados exigem conexão com a internet.
- O fluxo de autenticação usa o comportamento padrão do Supabase. Configure a confirmação de e-mail e URLs no painel.

## 6. Próxima etapa: assinatura real

Não basta colocar um botão de checkout. A próxima etapa de produção precisa de:
- backend seguro (por exemplo, Supabase Edge Functions);
- gateway que ofereça recorrência;
- webhook para confirmar pagamentos e cancelamentos;
- tabela de assinaturas atualizada somente pelo backend;
- verificação de Premium no servidor e no banco;
- fluxo de cancelamento e política de privacidade/termos.

Nunca confie em um status Premium enviado pelo navegador. Nunca exponha chaves secretas no frontend.
