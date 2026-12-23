# Reconstrução documental: use_invoker_for_admin_check

- Versão registrada no Supabase: `20261222173244`
- Tipo: definição reconstruída a partir de `pg_get_functiondef` e ACL atuais.
- Não é o arquivo SQL original e não deve ser reaplicada automaticamente.

## Definição observada

```sql
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
SET search_path TO ''
AS $function$
  SELECT COALESCE(
    (
      SELECT p.is_admin
      FROM public.profiles p
      WHERE p.user_id = auth.uid()
    ),
    false
  );
$function$;

REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated, service_role;
```

## Evidência

A função atual é SECURITY INVOKER (não possui atributo SECURITY DEFINER). O ACL atual concede EXECUTE a `authenticated` e `service_role`, sem concessão a `anon` ou `PUBLIC`.
