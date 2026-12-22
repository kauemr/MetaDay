-- MetaDay: permite que cada usuário exclua a própria conta com segurança.
-- A exclusão da linha em auth.users aciona os ON DELETE CASCADE das tabelas vinculadas.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'É necessário estar autenticado para excluir a conta.';
  end if;

  delete from auth.users
   where id = v_user_id;

  if not found then
    raise exception 'A conta não foi encontrada.';
  end if;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
