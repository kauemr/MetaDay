# Publicação do MetaDay no Cloudflare Pages

Este guia mantém o GitHub Pages ativo enquanto o novo endereço é preparado e validado.

## Configuração do projeto

Na conta Cloudflare do responsável pela hospedagem:

1. Abra **Workers & Pages** e crie uma aplicação do tipo **Pages** usando a integração Git.
2. Autorize o GitHub e conceda acesso somente ao repositório `kauemr/MetaDay`.
3. Selecione o repositório `kauemr/MetaDay` e configure:
   - Nome do projeto: `metaday` (se disponível; esse nome define o subdomínio `metaday.pages.dev`).
   - Production branch: `main`.
   - Framework preset: `Vite` (ou None, se preferir preencher os campos manualmente).
   - Build command: `npm run build`.
   - Build output directory: `dist`.
   - Root directory: `/` (raiz do repositório).
   - Node.js version: `22`.

O Cloudflare Pages fornece a variável de build `CF_PAGES=1`. O `vite.config.js` usa essa variável para publicar os assets na raiz do novo hostname. No GitHub Pages, o build continua usando `/MetaDay/`.

## Variáveis de ambiente de produção

Em **Settings → Variables and Secrets**, configure para o ambiente de produção:

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | URL HTTPS do projeto Supabase de produção já usado pelo MetaDay. |
| `VITE_SUPABASE_ANON_KEY` | Chave pública publishable/anon do mesmo projeto Supabase. Nunca use `service_role` ou chave secreta no frontend. |
| `VITE_APP_URL` | URL canônica confirmada do projeto, por exemplo `https://metaday.pages.dev/`. |
| `NODE_VERSION` | `22` (se não for configurado pelas opções de build). |

Se o nome `metaday` não estiver disponível e outro nome for escolhido, use o hostname real do projeto em `VITE_APP_URL`; não deixe o exemplo acima.

A variável `VITE_APP_URL` é incorporada ao bundle no momento do build e é usada nos links de confirmação de cadastro e recuperação de senha. Qualquer alteração exige uma nova implantação.

## Configuração do Supabase Auth

Depois de obter o hostname real do projeto Cloudflare, abra **Authentication → URL Configuration** no projeto Supabase de produção:

- **Site URL:** defina o novo endereço canônico, por exemplo `https://metaday.pages.dev/`.
- **Additional Redirect URLs:** adicione `https://metaday.pages.dev/**` (substitua pelo hostname real).
- Mantenha também `https://kauemr.github.io/MetaDay/**` e os endereços locais de desenvolvimento/teste já usados.

Não remova a URL do GitHub Pages durante a migração. Só considere removê-la se houver uma decisão posterior de encerrar a hospedagem antiga.

## Checklist de validação antes de divulgar o novo endereço

- A página inicial carrega e todos os assets visuais são exibidos.
- Cadastro, confirmação de e-mail, login e recuperação de senha redirecionam ao novo hostname.
- Um usuário existente consegue entrar e vê suas metas, hábitos e tarefas (os dados continuam no mesmo Supabase).
- A instalação PWA funciona no novo hostname.
- As notificações push são reativadas e testadas no novo hostname. Instalações PWA e permissões são vinculadas à origem; usuários podem precisar instalar novamente e permitir notificações nesse endereço.
- Os fluxos de retorno de autenticação e os links enviados por e-mail continuam funcionando.

## Migração sem interrupção

O GitHub Pages permanece publicado em `https://kauemr.github.io/MetaDay/`. Não desative o workflow de GitHub Pages nem exclua o projeto antigo até validar o Cloudflare com uma conta existente, a recuperação de senha e uma notificação real.

O banco Supabase não é movido nem recriado nesta migração.
