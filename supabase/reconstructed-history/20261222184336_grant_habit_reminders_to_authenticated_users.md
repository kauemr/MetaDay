# Reconstrução documental: grant_habit_reminders_to_authenticated_users

- Versão registrada no Supabase: `20261222184336`
- Tipo: resumo reconstruído das permissões atuais.
- Não é o arquivo SQL original e não deve ser reaplicada automaticamente.

## Permissões observadas

A tabela `public.habit_reminders` concede atualmente a `authenticated`:

- SELECT
- INSERT
- UPDATE
- DELETE

Não há concessão de privilégios de tabela a `anon`. As políticas RLS restringem leitura, criação, atualização e exclusão aos lembretes e hábitos pertencentes ao próprio usuário.

## SQL de referência para os privilégios observados

```sql
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.habit_reminders
TO authenticated;
```

## Limitação

O catálogo atual confirma os privilégios finais, mas não prova que a migração original continha somente esse GRANT. Não foram reconstruídos privilégios históricos que não possam ser comprovados.
