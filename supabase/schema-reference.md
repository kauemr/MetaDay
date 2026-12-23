# MetaDay — referência do esquema Supabase

> Snapshot de referência consultado diretamente no projeto Supabase `bzxzntkyjsvwgoyjtwym` em 23/12/2026. Este arquivo é documentação, não um script de migração. Não execute o conteúdo como SQL.

## Visão geral

- Schema público: 12 tabelas.
- RLS: habilitado nas 12 tabelas.
- Usuários: vinculados a `auth.users` por `user_id`.
- Tipos TypeScript gerados do banco: `../src/types/database.types.ts`.
- A chave `service_role` deve permanecer somente no servidor/Edge Functions.

## Tabelas e colunas

### `habits`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| title | text | obrigatório, 1–80 caracteres |
| category | text | padrão `Pessoal` |
| active | boolean | padrão `true` |
| created_at | timestamptz | padrão `now()` |
| completed | boolean | padrão `false` |

### `habit_completions`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| habit_id | uuid | obrigatório, FK para `habits(id)` |
| completed_on | date | obrigatório, padrão `CURRENT_DATE` |
| created_at | timestamptz | padrão `now()` |

Restrições importantes: unicidade de `(habit_id, completed_on)` e FK composta `(habit_id, user_id) → habits(id, user_id)` para impedir que um registro de conclusão seja associado ao hábito de outra conta.

### `habit_logs`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| habit_id | uuid | obrigatório, FK `habits(id)` |
| log_date | date | padrão `CURRENT_DATE` |
| completed | boolean | padrão `false` |
| created_at | timestamptz | padrão `now()` |

Tabela histórica ainda presente no banco. O fluxo atual do aplicativo usa principalmente `habit_completions`. Não remover sem uma análise de dados e dependências.

### `goals`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| title | text | obrigatório, 1–120 caracteres |
| target_date | date | opcional |
| completed | boolean | padrão `false` |
| created_at | timestamptz | padrão `now()` |

### `water_logs`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| log_date | date | padrão `CURRENT_DATE` |
| amount_ml | integer | padrão 0; entre 0 e 10.000 |
| updated_at | timestamptz | padrão `now()` |

Restrição única: `(user_id, log_date)`.

### `water_preferences`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| user_id | uuid | PK e FK `auth.users(id)` |
| daily_goal_ml | integer | padrão 2.000; entre 500 e 10.000 |
| updated_at | timestamptz | padrão `now()` |
| reminder_enabled | boolean | padrão `false` |
| reminder_interval_minutes | integer | padrão 120; valores 30, 60, 90, 120 ou 180 |
| reminder_start_time | time | padrão 08:00 |
| reminder_end_time | time | padrão 21:00 |
| reminder_timezone | text | padrão `America/Sao_Paulo` |
| last_water_reminder_at | timestamptz | opcional |

Restrição: horário inicial deve ser anterior ao horário final.

### `habit_reminders`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| habit_id | uuid | obrigatório, único, FK `habits(id)` |
| reminder_time | time | obrigatório |
| timezone | text | padrão `America/Sao_Paulo`, 1–80 caracteres |
| enabled | boolean | padrão `true` |
| last_notified_on | date | opcional |
| created_at | timestamptz | padrão `now()` |
| updated_at | timestamptz | padrão `now()` |

### `push_subscriptions`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| endpoint | text | obrigatório, único |
| p256dh | text | obrigatório |
| auth | text | obrigatório |
| created_at | timestamptz | padrão `now()` |

### `profiles`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| user_id | uuid | PK e FK `auth.users(id)` |
| plan | text | padrão `free`; `free` ou `premium` |
| subscription_status | text | padrão `inactive`; `inactive`, `active`, `past_due` ou `canceled` |
| created_at | timestamptz | padrão `now()` |
| updated_at | timestamptz | padrão `now()` |
| is_admin | boolean | padrão `false` |

O status Premium ainda não está conectado a cobrança automática.

### `support_tickets`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| subject | text | obrigatório, 3–120 caracteres |
| message | text | obrigatório, 10–3.000 caracteres |
| status | text | padrão `aberto`; `aberto`, `em_atendimento` ou `resolvido` |
| admin_response | text | opcional |
| created_at | timestamptz | padrão `now()` |
| updated_at | timestamptz | padrão `now()` |

### `onboarding_responses`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| id | uuid | PK, `gen_random_uuid()` |
| user_id | uuid | obrigatório, único, FK `auth.users(id)` |
| answers | jsonb | padrão `{}` |
| completed_at | timestamptz | padrão `now()` |
| created_at | timestamptz | padrão `now()` |
| updated_at | timestamptz | padrão `now()` |

### `daily_plan_deferrals`
| Coluna | Tipo | Regra / padrão |
|---|---|---|
| user_id | uuid | obrigatório, FK `auth.users(id)` |
| habit_id | uuid | obrigatório, FK `habits(id)` |
| deferred_on | date | padrão `CURRENT_DATE` |
| created_at | timestamptz | padrão `now()` |

Chave primária composta: `(user_id, habit_id, deferred_on)`.

## Funções SQL públicas

| Função | Retorno | Segurança / finalidade |
|---|---|---|
| `create_metaday_profile()` | trigger | SECURITY DEFINER; cria perfil após cadastro |
| `delete_my_account()` | void | SECURITY DEFINER; exclui somente a conta autenticada |
| `enforce_metaday_free_goal_limit()` | trigger | SECURITY DEFINER; aplica limite Free de metas |
| `enforce_metaday_free_habit_limit()` | trigger | SECURITY DEFINER; aplica limite Free de hábitos |
| `get_admin_stats()` | json | SECURITY DEFINER; exige verificação de administrador |
| `get_dashboard_data(p_date date)` | jsonb | SECURITY INVOKER; reúne dados do painel do usuário |
| `is_current_user_admin()` | boolean | SECURITY INVOKER; consulta o perfil do usuário |
| `protect_admin_role()` | trigger | SECURITY DEFINER; bloqueia alteração de privilégio administrativo pelo cliente |

## Triggers públicos

- `metaday_free_habit_limit` — BEFORE INSERT em `habits`.
- `metaday_free_goal_limit` — BEFORE INSERT em `goals`.
- `protect_admin_role_trigger` — BEFORE UPDATE em `profiles`.

O trigger de criação do perfil está associado a `auth.users` e não aparece na listagem de triggers do schema `public`.

## Políticas RLS

RLS está habilitado em todas as 12 tabelas.

| Tabela | Política(s) registrada(s) |
|---|---|
| habits | Users manage own habits |
| habit_logs | Users manage own habit logs |
| habit_completions | Users manage own habit completions; valida também a propriedade do hábito |
| goals | Users manage own goals |
| water_logs | Users manage own water logs |
| water_preferences | Users manage own water preferences |
| habit_reminders | Users can view/create/update/delete their own habit reminders |
| push_subscriptions | Users manage own push subscriptions |
| profiles | Users can read own profile |
| support_tickets | Users can create their own support tickets; Users and admins can read support tickets; Admins can update support tickets |
| onboarding_responses | Users can insert, update and view own onboarding |
| daily_plan_deferrals | Users can defer, restore and view their own daily plan habits |

As políticas foram consultadas no banco vivo. Consulte o Supabase para os predicados SQL exatos antes de modificar qualquer política.

## Índices

Os índices abaixo foram observados no banco:

- `daily_plan_deferrals`: PK composta; `(user_id, deferred_on)`; `(habit_id)`.
- `goals`: PK; `(user_id)`.
- `habit_completions`: PK; UNIQUE `(habit_id, completed_on)`; `(user_id, completed_on)`; `(habit_id, user_id)`.
- `habit_logs`: PK; `(user_id, log_date)`; UNIQUE `(user_id, habit_id, log_date)`; `(habit_id)`.
- `habit_reminders`: PK; UNIQUE `(habit_id)`; `(enabled, reminder_time)`; `(user_id)`.
- `habits`: PK; `(user_id)`; UNIQUE `(id, user_id)`.
- `onboarding_responses`: PK; UNIQUE `(user_id)`.
- `profiles`: PK `(user_id)`.
- `push_subscriptions`: PK; UNIQUE `(endpoint)`; `(user_id)`.
- `support_tickets`: PK; `(user_id)`.
- `water_logs`: PK; UNIQUE `(user_id, log_date)`; `(user_id, log_date)`.
- `water_preferences`: PK `(user_id)`.

## Limites desta referência

Este inventário documenta a estrutura observada, mas não substitui um dump SQL completo e testado. Antes de usá-lo para recriar um ambiente, ainda é necessário validar a ordem de criação, todos os predicados RLS, permissões por coluna, extensões, agendamentos e configurações de Auth/Storage. Ele não contém dados de usuários nem valores de segredos.


## Verificação detalhada do catálogo (23/12/2026)

A estrutura foi conferida novamente por meio do catálogo PostgreSQL e do gerador oficial de tipos do Supabase.

### Restrições e relacionamentos confirmados

- `habits`: título entre 1 e 80 caracteres; UNIQUE `(id, user_id)`; FK do usuário para `auth.users`.
- `goals`: título entre 1 e 120 caracteres; `target_date` aceita NULL.
- `habit_completions`: UNIQUE `(habit_id, completed_on)`; FK composta `(habit_id, user_id)` para `habits(id, user_id)`; exclusão em cascata.
- `habit_logs`: UNIQUE `(user_id, habit_id, log_date)`; FKs para usuário e hábito.
- `water_logs`: UNIQUE `(user_id, log_date)`; `amount_ml` entre 0 e 10.000.
- `water_preferences`: meta entre 500 e 10.000 ml; intervalo permitido 30, 60, 90, 120 ou 180 minutos; horário inicial menor que o final.
- `habit_reminders`: um lembrete por hábito; timezone entre 1 e 80 caracteres.
- `profiles`: plano limitado a `free` ou `premium`; status limitado a `inactive`, `active`, `past_due` ou `canceled`.
- `support_tickets`: assunto entre 3 e 120 caracteres; mensagem entre 10 e 3.000; status limitado a `aberto`, `em_atendimento` ou `resolvido`.
- `onboarding_responses`: UNIQUE `user_id`.
- `daily_plan_deferrals`: PK composta `(user_id, habit_id, deferred_on)`.
- Todas as FKs de propriedade para `auth.users` usam exclusão em cascata, conforme catálogo consultado.

### Predicados RLS observados

Os nomes e predicados abaixo refletem as políticas existentes no momento da consulta. Não substituem a verificação no banco antes de qualquer mudança.

| Tabela | Operação | Role | Predicado |
|---|---|---|---|
| habits | ALL | public | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| goals | ALL | public | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| water_logs | ALL | public | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| habit_logs | ALL | public | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| habit_completions | ALL | authenticated | dono do registro e existência do hábito pertencente ao mesmo usuário |
| water_preferences | ALL | authenticated | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| habit_reminders | SELECT | authenticated | `user_id = (select auth.uid())` |
| habit_reminders | INSERT | authenticated | usuário autenticado e hábito pertencente a esse usuário |
| habit_reminders | UPDATE | authenticated | dono do registro em USING e dono + propriedade do hábito em WITH CHECK |
| habit_reminders | DELETE | authenticated | `user_id = (select auth.uid())` |
| push_subscriptions | ALL | authenticated | `(select auth.uid()) = user_id` em USING e WITH CHECK |
| profiles | SELECT | authenticated | `(select auth.uid()) = user_id` |
| support_tickets | INSERT | authenticated | `(select auth.uid()) = user_id` |
| support_tickets | SELECT | authenticated | dono do chamado ou administrador verificado por `is_current_user_admin()` |
| support_tickets | UPDATE | authenticated | administrador verificado por `is_current_user_admin()` |
| onboarding_responses | SELECT / INSERT / UPDATE | authenticated | usuário só consulta, cria ou altera a própria resposta |
| daily_plan_deferrals | SELECT / INSERT / DELETE | authenticated | `(select auth.uid()) = user_id` |

### Tipos TypeScript

O arquivo `src/types/database.types.ts` foi comparado com a saída recém-gerada pelo Supabase para o schema `public`. Os conteúdos são **idênticos**; não foi necessário alterar o arquivo.

### Limite desta verificação

Esta referência está mais completa e fiel ao catálogo, mas ainda não é um dump de restauração. Ela não reproduz automaticamente todos os objetos de infraestrutura Supabase, configurações de Auth, Storage, secrets, cron jobs, extensões e dados. Para declarar o projeto restaurável, será necessário gerar e testar um dump/schema completo em um ambiente separado.
