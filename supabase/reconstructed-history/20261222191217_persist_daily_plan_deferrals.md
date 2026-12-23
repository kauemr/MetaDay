# Reconstrução documental: persist_daily_plan_deferrals

- Versão registrada no Supabase: `20261222191217`
- Tipo: estrutura reconstruída a partir das colunas, constraints, índices e políticas atuais.
- Não é o arquivo SQL original e não deve ser reaplicada automaticamente.

## Estrutura observada

```sql
CREATE TABLE public.daily_plan_deferrals (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  deferred_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT daily_plan_deferrals_pkey
    PRIMARY KEY (user_id, habit_id, deferred_on)
);

CREATE INDEX daily_plan_deferrals_deferred_on_idx
  ON public.daily_plan_deferrals (user_id, deferred_on);

ALTER TABLE public.daily_plan_deferrals ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE
ON TABLE public.daily_plan_deferrals
TO authenticated;

CREATE POLICY "Users can view their own daily plan deferrals"
ON public.daily_plan_deferrals
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can defer their own daily plan habits"
ON public.daily_plan_deferrals
FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can restore their own daily plan habits"
ON public.daily_plan_deferrals
FOR DELETE TO authenticated
USING ((SELECT auth.uid()) = user_id);
```

## Índices adicionais observados

O banco atual também contém `daily_plan_deferrals_habit_id_idx` em `habit_id`. Esse índice foi adicionado pela migração posterior `optimize_rls_and_foreign_key_indexes`, portanto não foi incluído no bloco histórico acima.

## Limitação

O bloco documenta a estrutura atual compatível com a migração, mas não garante que o SQL original tivesse exatamente esta ordem, nomes ou formatação.
