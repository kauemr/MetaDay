# Supabase — manutenção do MetaDay

## Estado verificado em 23/12/2026

Projeto: `bzxzntkyjsvwgoyjtwym`.

Edge Functions ativas:

| Função | Versão observada | Verificação JWT |
|---|---:|---|
| `send-push` | 11 | Ativada |
| `daily-reminders` | 12 | Desativada; a função valida `METADAY_CRON_SECRET` no próprio código |

Os códigos-fonte consultados no projeto ativo foram guardados em:

- `functions/send-push/index.ts`
- `functions/daily-reminders/index.ts`

A configuração correspondente está em `config.toml`.

## Histórico de migrações registrado no Supabase

O histórico remoto consultado contém estas versões:

| Versão | Nome |
|---|---|
| `20261222173223` | `lock_down_internal_trigger_functions` |
| `20261222173244` | `use_invoker_for_admin_check` |
| `20261222183005` | `editable_habit_reminders` |
| `20261222183515` | `add_water_reminder_preferences` |
| `20261222184336` | `grant_habit_reminders_to_authenticated_users` |
| `20261222191217` | `persist_daily_plan_deferrals` |
| `20261223152353` | `optimize_rls_and_foreign_key_indexes` |
| `20261223152432` | `combine_dashboard_reads_into_single_rpc` |
| `20261223153333` | `harden_anon_table_access` |

## Divergência a resolver

A pasta `migrations/` contém arquivos SQL com versões antigas/manuais que não correspondem integralmente às nove versões acima. Alguns comandos foram aplicados diretamente no SQL Editor ou por ferramentas de banco, sem que o arquivo versionado recebesse o mesmo nome/versão do histórico remoto.

Isso significa que o conteúdo atual da pasta não deve ser tratado como uma sequência pronta para reaplicação no banco de produção.

**Até a reconciliação terminar, não execute `supabase db push`, `supabase migration up` ou qualquer reaplicação de SQL no projeto de produção.** Não apague nem renomeie arquivos históricos sem manter uma cópia.

## Referência de esquema

O arquivo `schema.sql` é um esquema inicial e parcial. Ele não deve ser usado para recriar ou atualizar o banco de produção atual. A próxima tarefa é gerar uma referência completa do esquema vivo — tabelas, colunas, restrições, índices, políticas RLS, funções, gatilhos e permissões — e revisar essa referência antes de substituir o arquivo parcial.

## Segredos

Os valores secretos permanecem no Supabase. Não versionar:

- chave `service_role`;
- chave privada VAPID;
- segredo do agendador;
- tokens ou senhas de usuários.

Apenas os nomes das variáveis são documentados no README da raiz.

## Arquivos de referência gerados

- `schema-reference.md`: inventário consultado no banco vivo, com tabelas, colunas, políticas RLS, funções, triggers e índices. É documentação, não SQL executável.
- `../src/types/database.types.ts`: tipos TypeScript gerados diretamente do schema público atual.
- `schema.sql`: esquema inicial e parcial, marcado explicitamente como não aplicável ao banco de produção.

## Origens permitidas para notificações

A função `send-push` restringe CORS às origens abaixo por padrão:

- `https://kauemr.github.io` (GitHub Pages do MetaDay)
- `http://localhost:5173` (Vite local)
- `http://127.0.0.1:5173` (Vite local)

Se o aplicativo passar a usar um domínio próprio, configure o secret `METADAY_ALLOWED_ORIGINS` na Edge Function com a lista de origens exatas separadas por vírgula (incluindo protocolo e porta quando aplicável). Não inclua caminhos como `/MetaDay/`. A atualização do arquivo da função no GitHub não publica automaticamente a função ativa; faça o deploy da Edge Function somente após validar o ambiente e as origens autorizadas.

## Resultado da verificação de segurança do banco

Verificação somente de leitura realizada no projeto ativo em 23/12/2026:

- As 12 tabelas do schema `public` estão com RLS habilitado.
- A role `anon` não possui privilégios de SELECT, INSERT, UPDATE ou DELETE em nenhuma dessas 12 tabelas.
- A tabela `profiles` permite leitura do próprio perfil, mas não concede UPDATE à role `authenticated`; as colunas `is_admin`, `plan` e `subscription_status` não podem ser alteradas diretamente pelo cliente autenticado.
- `delete_my_account()` e `get_admin_stats()` são SECURITY DEFINER e executáveis por usuários autenticados. Os corpos atuais verificam, respectivamente, `auth.uid()` e `is_current_user_admin()`. O alerta genérico do linter deve ser acompanhado, mas essas funções não devem ser alteradas sem preservar essas verificações e testar a substituição.
- A proteção de senhas vazadas do Supabase Auth está desativada. Ative-a em Authentication → Settings → Password Security no Dashboard quando estiver disponível para o projeto.
- O linter reportou sete índices sem uso observado. Não os remova automaticamente: uso baixo em um período curto não prova que sejam dispensáveis.

A Edge Function `send-push` foi atualizada para a versão 11 e agora restringe CORS ao domínio publicado e às origens locais documentadas. `daily-reminders` permanece na versão 12. O código da função agendada não foi alterado.
