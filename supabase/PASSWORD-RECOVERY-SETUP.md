# Recuperação de senha e alertas de segurança

## Correção do domínio de retorno

O MetaDay é uma aplicação React/Vite estática. O navegador chama `supabase.auth.resetPasswordForEmail()` e o Supabase Auth cria e envia o link de recuperação. Não existe uma rota Node/Express própria que construa o link; a busca no repositório não encontrou uso de `req.headers.host`.

O endereço de retorno vem de `VITE_APP_URL`, configurado no build do GitHub Actions e exemplificado em `.env.example`. O helper `src/lib/appUrl.js` aceita apenas HTTPS para domínios públicos (HTTP é aceito apenas em localhost) e rejeita credenciais, query string e fragmento. Tanto o cadastro quanto a recuperação usam a mesma origem fixa.

## Tokens: limite real do Supabase Auth nativo

O aplicativo usa o fluxo de recuperação do Supabase Auth. O token não é criado nem armazenado pelo frontend. O Supabase gera o OTP com um gerador criptográfico e valida o token de uso único no servidor.

**O requisito de pelo menos 32 bytes de entropia não está satisfeito pelo OTP de e-mail padrão do Supabase Auth.** A configuração documentada aceita entre 6 e 10 dígitos decimais (padrão documentado: 6); mesmo 10 dígitos não equivalem a 32 bytes de entropia. O valor atualmente configurado no projeto hospedado não foi lido/confirmado. Não seria correto afirmar que o fluxo atual cumpre esse requisito.

Não foi criado um token personalizado paralelo. Para exigir um segredo aleatório de 32 bytes, será necessário substituir o fluxo gerenciado por um serviço de recuperação próprio no backend, com geração CSPRNG, armazenamento apenas do hash, consumo atômico de uso único, expiração de 15 minutos, atualização de senha por operação administrativa segura e entrega de e-mail por um remetente configurado. Isso também exige testes e revisão de segurança específicos. Fazer isso apenas no React/Vite ou guardar o segredo no navegador não seria seguro.

Referência da configuração de OTP: `auth.email.otp_length` aceita 6 a 10 dígitos; `auth.email.otp_expiry` define a validade em segundos.

## Ajustes de produção pendentes no Supabase Auth

Estas configurações pertencem ao serviço Auth hospedado e não são alteradas pelo deploy do GitHub Pages. O conector disponível nesta sessão não permite ler ou alterar essa configuração do Auth.

1. Em **Authentication → URL Configuration**, defina o **Site URL** como `https://kauemr.github.io/MetaDay/` e confirme que esse endereço está incluído na lista de URLs de redirecionamento permitidas.
2. Em **Authentication → Sign In / Providers → Email**, defina a expiração de OTP/e-mail para **900 segundos (15 minutos)**. O padrão documentado é 3600 segundos (1 hora). Essa validade também afeta confirmação de cadastro, mudança de e-mail, convites e outros links de e-mail; considere esse impacto antes de salvar.
3. Em **Authentication → Email Templates → Security Notifications → Password changed**, habilite a notificação de alteração de senha. O template inicial está em `supabase/templates/password_changed_notification.html`.

A notificação é um recurso de segurança enviado pelo próprio Supabase Auth quando a senha muda; não a envie pelo navegador. O estado dessa configuração no projeto hospedado não foi verificado. Atenção: em projetos Free criados a partir de 3 de junho de 2026, o Supabase informa que a edição de templates com o remetente integrado fica bloqueada; é necessário remetente personalizado, Send Email Hook ou plano pago para editar os templates. Confirme a elegibilidade do projeto antes de contar com um template personalizado.

## Resumo do que foi e não foi feito

- Feito no código desta PR: domínio de retorno fixo, validação HTTPS, testes automatizados, template de notificação e este guia.
- Pendente no painel do Supabase: Site URL / allow-list, expiração de 900 segundos e ativação da notificação de senha alterada.
- Não atendido pelo Auth nativo: requisito estrito de token com no mínimo 32 bytes. Isso exige um fluxo backend personalizado; não foi simulado nem improvisado nesta alteração.
