# Segurança e validação operacional do MetaDay

Auditoria realizada em 23/12/2026. Este documento descreve controles existentes, alterações no cliente e verificações operacionais. Não é uma migração SQL.

## Controles confirmados

- As 12 tabelas do schema `public` estão com Row Level Security (RLS) habilitado.
- O papel `anon` não tem privilégios de SELECT, INSERT, UPDATE ou DELETE nas tabelas públicas.
- O acesso concedido a `authenticated` é filtrado pelas políticas RLS por usuário.
- `send-push` exige JWT válido no gateway e limita origens CORS conhecidas.
- `daily-reminders` mantém a verificação de segredo próprio no cabeçalho Authorization e é chamada pelo cron ativo a cada minuto.
- `delete_my_account()` e `get_admin_stats()` continuam como SECURITY DEFINER, mas seus ACLs concedem EXECUTE apenas a `authenticated` e `service_role` (além do proprietário); não há EXECUTE concedido a `anon`.
- `delete_my_account()` exige `auth.uid()` e remove apenas a conta autenticada.
- `get_admin_stats()` verifica `is_current_user_admin()` antes de retornar indicadores administrativos.

Os dois avisos do Security Advisor sobre SECURITY DEFINER refletem o fato de funções privilegiadas serem executáveis por usuários autenticados. Removê-las ou convertê-las sem substituir os controles quebraria recursos legítimos. Os corpos e ACLs foram inspecionados; não foram alterados nesta etapa.

## Política de senha aplicada no aplicativo

- Login continua aceitando o mínimo de 6 caracteres para não bloquear contas existentes.
- Novos cadastros, redefinição de senha e alteração de senha agora exigem pelo menos 8 caracteres no cliente.
- Isso não substitui uma política no Supabase Auth: clientes externos podem chamar Auth sem usar a interface do MetaDay.

## Proteção contra senhas vazadas

O Security Advisor ainda reporta essa proteção desativada. A documentação atual do Supabase indica que o recurso depende de plano Pro ou superior. A organização deste projeto está no plano Free e o conector disponível não permite alterar essa configuração. Portanto, o recurso permanece pendente e não foi declarado como habilitado.

Referência: https://supabase.com/docs/guides/auth/password-security

## Service worker / PWA

- O cache foi versionado para atualizar o shell do aplicativo.
- A limpeza de caches agora apaga somente caches com prefixo `metaday-`; não apaga caches de outros aplicativos no mesmo domínio.
- URLs com query string, que podem conter códigos temporários de autenticação, não são gravadas no cache.
- A resposta de rede não é bloqueada por falha de armazenamento no cache.
- Links de notificações continuam restritos à origem e ao caminho do aplicativo.
- A suíte automatizada verifica sintaxe do service worker; testes em dispositivos e entrega real de push ainda exigem validação manual.

## Testes automatizados

Execute:

```bash
npm ci
npm test
npm run build
```

Os testes cobrem funções puras de datas, conversão da chave VAPID e política local de senha. Eles não substituem testes integrados de login, acesso ao banco, agendamento do cron ou entrega de push.

## Verificações manuais antes de abrir ao público

1. Criar uma conta de teste com senha de pelo menos 8 caracteres e confirmar o e-mail.
2. Fazer login com uma conta antiga cuja senha tenha 6 ou 7 caracteres.
3. Solicitar recuperação e concluir a troca com senha de pelo menos 8 caracteres.
4. Testar ativar e desativar push em HTTPS, Edge e Android compatível.
5. Confirmar o recebimento de um lembrete agendado em um dispositivo de teste.
6. Conferir instalação, atualização e abertura offline do PWA.
7. Conferir exclusão de conta usando uma conta de teste, nunca uma conta com dados importantes.

## Escopo não alterado

Nenhuma tabela, política, função SQL, dado de usuário, chave ou segredo foi modificado. A reconciliação do histórico de migrações foi deixada de lado nesta etapa.
