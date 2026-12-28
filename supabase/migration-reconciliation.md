# Reconciliação do histórico de migrações — MetaDay

> Auditoria de reconciliação atualizada em 28/12/2026; a comparação estrutural foi feita em modo somente leitura e a migration nova foi aplicada depois, conforme a seção 5. Este documento registra a comparação entre o histórico remoto do Supabase, os arquivos versionados e os efeitos observados no banco. Não é uma migração SQL e não deve ser executado.

## Resultado resumido

- O histórico remoto do Supabase contém **11 registros**.
- O repositório contém **13 arquivos SQL** em `supabase/migrations/`.
- Não há correspondência direta de versão entre todos os arquivos e os registros remotos.
- Os efeitos das migrações históricas mais antigas estão presentes no banco, mas alguns não possuem um registro individual no histórico remoto.
- Quatro registros remotos não têm um arquivo SQL histórico correspondente no repositório.
- Os arquivos de otimização, tarefas e declaração 12+ possuem correspondência exata de versão e nome.
- O arquivo de endurecimento de acesso anônimo tem o mesmo nome lógico e efeito observado, mas o timestamp do arquivo difere do registro remoto.
- Os arquivos das Edge Functions `send-push` e `daily-reminders` existem no GitHub e foram comparados com as versões ativas do Supabase: o conteúdo de `index.ts` coincide em ambos os casos.

## 1. Histórico remoto encontrado no Supabase

| Versão remota | Nome registrado | Resultado da comparação |
|---|---|---|
| `20261222173223` | `lock_down_internal_trigger_functions` | Sem arquivo SQL correspondente. As funções de trigger verificadas não permitem execução direta por `anon` nem por `authenticated`. |
| `20261222173244` | `use_invoker_for_admin_check` | Sem arquivo SQL correspondente. A função `is_current_user_admin()` está como SECURITY INVOKER. |
| `20261222183005` | `editable_habit_reminders` | Correspondência lógica com `20261222000700_editable_habit_reminders.sql`; o banco contém a tabela e as políticas de lembretes. |
| `20261222183515` | `add_water_reminder_preferences` | Correspondência lógica com `20261222000800_add_water_reminder_preferences.sql`; as colunas e restrições de lembretes de água estão presentes. |
| `20261222184336` | `grant_habit_reminders_to_authenticated_users` | Sem arquivo SQL separado. O banco permite SELECT a usuários autenticados e não concede SELECT a anon na tabela de lembretes. |
| `20261222191217` | `persist_daily_plan_deferrals` | Sem arquivo SQL correspondente. A tabela `daily_plan_deferrals`, sua chave composta e a política de acesso estão presentes. |
| `20261223152353` | `optimize_rls_and_foreign_key_indexes` | Correspondência exata com o arquivo de mesmo timestamp e nome. |
| `20261223152432` | `combine_dashboard_reads_into_single_rpc` | Correspondência exata com o arquivo de mesmo timestamp e nome; a função `get_dashboard_data(date)` está presente e é SECURITY INVOKER. |
| `20261223153333` | `harden_anon_table_access` | Correspondência lógica com `20261223170000_harden_anon_table_access.sql`; o timestamp do arquivo é diferente. O banco não concede privilégios de tabela a anon no schema public. |
| `20261228163137` | `create_tasks_table` | Correspondência exata com `20261228163137_create_tasks_table.sql`; a tabela `public.tasks` e as políticas RLS estão presentes. |
| `20261228184252` | `record_minimum_age_12_plus_declaration` | Correspondência exata com `20261228184252_record_minimum_age_12_plus_declaration.sql`; aplicada em produção em 28/12/2026, criando a tabela privada de declarações, RLS sem políticas e trigger em `auth.users`. |

## 2. Arquivos SQL antigos preservados

Os seis arquivos abaixo não aparecem como versões individuais no histórico remoto atual. Mesmo assim, os principais objetos e efeitos correspondentes foram encontrados no banco vivo.

| Arquivo versionado | Efeito encontrado no banco | Classificação |
|---|---|---|
| `20261222000100_metaday_plans_and_habit_limit.sql` | `profiles`, trigger de criação de perfil e função/trigger de limite de hábitos | Efeito presente; registro individual não localizado |
| `20261222000200_metaday_goal_limit.sql` | Função e trigger de limite de metas | Efeito presente; registro individual não localizado |
| `20261222000300_daily_habit_completions.sql` | Tabela `habit_completions`, histórico e políticas RLS | Efeito presente; registro individual não localizado |
| `20261222000400_harden_habit_completion_security.sql` | Restrição de propriedade composta e política que valida o dono do hábito | Efeito presente; registro individual não localizado |
| `20261222000500_water_preferences.sql` | Tabela `water_preferences` com RLS | Efeito presente; registro individual não localizado |
| `20261222000600_delete_own_account.sql` | Função `delete_my_account()`, com verificação de `auth.uid()` e execução concedida a authenticated | Efeito presente; registro individual não localizado |

**Importante:** encontrar os efeitos no banco confirma o estado atual dos objetos, mas não prova qual arquivo foi usado originalmente nem a ordem exata em que cada alteração foi aplicada.

## 3. Arquivos e referências conferidos

- `supabase/migrations/`: 13 arquivos versionados. O arquivo da declaração 12+ usa o timestamp remoto efetivo `20261228184252`, para que Git e histórico de produção coincidam.
- `supabase/schema.sql`: continua identificado como esquema inicial e parcial; não deve ser executado sobre produção.
- `supabase/schema-reference.md`: inventário de referência do banco vivo, incluindo tabelas, colunas, políticas, funções, triggers e índices.
- `supabase/functions/daily-reminders/index.ts`: conteúdo igual à função ativa no Supabase (versão 13).
- `supabase/functions/send-push/index.ts`: conteúdo igual à função ativa no Supabase (versão 12).
- `supabase/config.toml`: registra `verify_jwt = true` para `send-push` e `false` para `daily-reminders`; esta última valida o segredo próprio no código.

## 4. Reconstruções documentais adicionadas

Foram adicionados quatro documentos em `supabase/reconstructed-history/`, cada um associado ao registro remoto correspondente:

- `20261222173223_lock_down_internal_trigger_functions.md` — permissões atuais das funções internas de trigger.
- `20261222173244_use_invoker_for_admin_check.md` — definição atual de `is_current_user_admin()` e ACL.
- `20261222184336_grant_habit_reminders_to_authenticated_users.md` — privilégios atuais da tabela `habit_reminders` e observação sobre RLS.
- `20261222191217_persist_daily_plan_deferrals.md` — estrutura atual da tabela, constraints, índice inicial e políticas RLS.

**Esses documentos são reconstruções/snapshots, não os SQL originais.** Foram colocados fora de `supabase/migrations/` para impedir que sejam confundidos com migrações oficiais ou executados automaticamente.

## 5. O que foi alterado nesta reconciliação

**Na auditoria original de 24/12, somente documentação foi alterada.** Em 28/12/2026 foi aplicada a migration adicional `record_minimum_age_12_plus_declaration` (versão `20261228184252`). Essa operação criou a tabela `public.account_signup_acceptances`, o schema interno `metaday_private`, a função e o trigger em `auth.users`. A tabela está vazia após a aplicação; as quatro contas e quatro perfis existentes permaneceram intactos. Nenhum dado de conta existente foi migrado ou alterado. O projeto de teste ainda registra a primeira aplicação isolada sob `20261228183305`; seu histórico não é espelho do de produção.

## 6. Próximas ações seguras

1. Manter os arquivos históricos originais intactos; não renomear nem reaplicar migrations antigas apenas para fazer os timestamps coincidirem.
2. Recuperar, se possível, as definições SQL originais dos quatro registros remotos sem arquivo correspondente, antes de criar arquivos históricos substitutos.
3. Validar a referência completa do esquema e gerar uma forma reproduzível de reconstruir um ambiente novo.
4. Somente depois dessa validação, decidir como estabelecer um baseline limpo para futuras migrações.
5. Manter o arquivo da declaração 12+ exatamente com a versão `20261228184252`, já registrada em produção.

Até concluir essas etapas, não executar `supabase db push`, `supabase migration up`, nem reaplicar arquivos antigos no banco de produção. Não inserir versões retroativas na tabela de histórico apenas para fazer os números coincidirem.
