# Reconstrução documental: lock_down_internal_trigger_functions

- Versão registrada no Supabase: `20261222173223`
- Tipo: reconstrução baseada no estado atual do banco.
- Não é o arquivo SQL original e não deve ser reaplicada automaticamente.

## Evidência observada

As funções abaixo são funções internas chamadas por triggers. No catálogo atual, o ACL mostra apenas o proprietário `postgres` com EXECUTE; não há EXECUTE concedido a `PUBLIC`, `anon` ou `authenticated`.

## SQL de referência equivalente ao estado observado

```sql
REVOKE ALL ON FUNCTION public.create_metaday_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_metaday_free_habit_limit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_metaday_free_goal_limit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_admin_role() FROM PUBLIC, anon, authenticated;
```

## Limitação

O estado atual confirma as permissões, mas não permite provar se a migração original usou exatamente estes comandos ou se incluiu outras alterações.
