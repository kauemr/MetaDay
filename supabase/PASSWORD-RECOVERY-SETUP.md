# Recuperação de senha e alertas de segurança

## Correção do domínio de retorno

O MetaDay é uma aplicação React/Vite estática. O navegador chama `supabase.auth.resetPasswordForEmail()` e o Supabase Auth cria e envia o link de recuperação. Não existe uma rota Node/Express própria que construa o link; a busca no repositório não encontrou uso de `req.headers.host`.

O endereço de retorno vem de `VITE_APP_URL`, configurado no build do GitHub Actions e exemplificado em `.env.example`. O helper `src/lib/appUrl.js` aceita apenas HTTPS para domínios públicos (HTTP é aceito apenas em localhost) e rejeita credenciais, query string e fragmento. Tanto o cadastro quanto a recuperação usam a mesma origem fixa.

## Limite do OTP nativo

O aplicativo usa o fluxo de recuperação do Supabase Auth. O token não é criado nem armazenado pelo frontend. O Supabase gera o OTP e valida o token de uso único no servidor.

O OTP padrão por e-mail do Supabase Auth não satisfaz um requisito estrito de segredo aleatório de 32 bytes: a configuração nativa usa um código decimal de 6 a 10 dígitos. Não se deve simular esse requisito criando um segundo token no frontend.

Se a política de segurança do produto exigir 32 bytes de entropia, será necessário projetar e revisar um serviço próprio de recuperação no backend, com geração criptograficamente segura, armazenamento apenas do hash, consumo atômico de uso único, expiração de 15 minutos, atualização segura de senha e envio de e-mail por remetente configurado. Essa implementação exige revisão específica e não deve ser improvisada apenas no React.

## Ajustes de produção pendentes no Supabase Auth

Estas configurações pertencem ao serviço Auth hospedado e não são alteradas pelo deploy do GitHub Pages.

1. Em **Authentication → URL Configuration**, definir o **Site URL** como `https://kauemr.github.io/MetaDay/` e confirmar que o endereço está na lista de URLs de redirecionamento permitidas.
2. Conferir a expiração de OTP/e-mail. Uma configuração de 900 segundos (15 minutos) pode ser considerada, lembrando que a validade também afeta confirmação de cadastro, mudança de e-mail, convites e outros links enviados pelo Auth.
3. Em **Authentication → Email Templates → Security Notifications → Password changed**, ativar a notificação de alteração de senha. O template inicial está em `supabase/templates/password_changed_notification.html`.

A notificação deve ser enviada pelo Supabase Auth, não pelo navegador. O estado dessas opções no projeto hospedado precisa ser confirmado no painel.

## Resumo

- Código: URL fixa e validada para redirecionamentos de cadastro e recuperação.
- CI: testes impedem a volta ao uso da origem dinâmica nos fluxos de autenticação.
- Painel Supabase: Site URL, allow-list, expiração do OTP e notificação de senha alterada ainda precisam de conferência manual.
- Arquitetura: não foi criado token paralelo no frontend. Um requisito customizado de 32 bytes exige backend próprio, avaliação de custo e revisão de segurança.
