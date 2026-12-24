# Recuperação de senha e alertas de segurança

## Como o MetaDay monta o link

O MetaDay é uma aplicação React/Vite estática. O navegador chama `supabase.auth.resetPasswordForEmail()` e o Supabase Auth cria e envia o link de recuperação. Não existe uma rota Node/Express própria que construa o link e não usamos `req.headers.host`, `Host` ou `window.location.origin` para definir seu domínio.

O endereço de retorno vem de `VITE_APP_URL`, configurado no build do GitHub Actions e exemplificado em `.env.example`. O helper `src/lib/appUrl.js` aceita apenas HTTPS para domínios públicos (HTTP é aceito apenas em localhost) e rejeita credenciais, query string e fragmento.

O token de recuperação permanece sob responsabilidade do Supabase Auth. O aplicativo não armazena nem gera tokens próprios. Os links de confirmação do Supabase são de uso único; a validade é controlada pela configuração de expiração de OTP/e-mail do projeto.

## Ajustes obrigatórios no projeto Supabase hospedado

Estas configurações são do serviço Auth hospedado e não são alteradas pelo deploy do GitHub Pages. Configure no Dashboard do projeto:

1. Em **Authentication → URL Configuration**, defina o **Site URL** como `https://kauemr.github.io/MetaDay/` e confirme que esse endereço está incluído na lista de URLs de redirecionamento permitidas.
2. Em **Authentication → Sign In / Providers → Email**, configure a expiração de OTP/e-mail para **900 segundos (15 minutos)**. O Supabase usa essa validade também para outros links de e-mail, como confirmação de cadastro, mudança de e-mail e convites; considere esse impacto antes de salvar.
3. Em **Authentication → Email Templates → Security Notifications → Password changed**, habilite a notificação de alteração de senha. O template inicial em `supabase/templates/password_changed_notification.html` pode ser usado como conteúdo da mensagem, se a edição de templates estiver disponível para o plano/remetente configurado.

A notificação de senha alterada é emitida pelo Supabase Auth quando a senha é atualizada, inclusive pelo fluxo `updateUser({ password })`. Não envie esse aviso pelo navegador: isso exporia a lógica de envio e não seria uma confirmação confiável do evento do servidor.

## Observação sobre tokens personalizados

Não implemente um segundo token próprio com `crypto.randomBytes` em paralelo ao Supabase Auth. Isso criaria outro fluxo de autenticação, armazenamento, expiração e consumo de token para manter. O Supabase Auth já gera, valida e invalida seus próprios tokens de recuperação; a validade de 15 minutos é aplicada na configuração Auth do projeto, não por uma variável no frontend.
