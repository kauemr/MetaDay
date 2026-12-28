-- MetaDay: registro mínimo da autodeclaração de idade 12+ e aceites legais.
-- Não coleta data completa de nascimento, documento, CPF ou selfie.
-- A autodeclaração não comprova idade real; ela registra o que a pessoa declarou.
-- O trigger exige a declaração também em chamadas diretas ao Supabase Auth,
-- para que a interface não seja a única barreira. Ele NÃO consegue impedir uma
-- declaração falsa nem substitui avaliação de risco ou controles para adolescentes.
-- Este arquivo é um rascunho para revisão e teste isolado; não aplicar em produção
-- sem reconciliação da história de migrações e revisão técnica/jurídica.

create table if not exists public.account_signup_acceptances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  terms_version text not null check (terms_version = '1.4'),
  privacy_version text not null check (privacy_version = '2.4'),
  privacy_acknowledged boolean not null check (privacy_acknowledged is true),
  age_declaration text not null check (age_declaration = '12_plus_self_declaration_v1'),
  accepted_at timestamptz not null default now()
);

alter table public.account_signup_acceptances enable row level security;
revoke all on table public.account_signup_acceptances from public, anon, authenticated;

create schema if not exists metaday_private;
revoke all on schema metaday_private from public, anon, authenticated;
grant usage on schema metaday_private to supabase_auth_admin;

create or replace function metaday_private.record_metaday_signup_acceptance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if v_meta ->> 'terms_accepted' is distinct from 'true'
     or v_meta ->> 'terms_version' is distinct from '1.4'
     or v_meta ->> 'privacy_acknowledged' is distinct from 'true'
     or v_meta ->> 'privacy_version' is distinct from '2.4'
     or v_meta ->> 'age_declaration' is distinct from '12_plus_self_declaration_v1' then
    raise exception 'Cadastro não concluído: confirme que tem 12 anos ou mais e aceite os documentos legais.';
  end if;

  insert into public.account_signup_acceptances (
    user_id,
    terms_version,
    privacy_version,
    privacy_acknowledged,
    age_declaration
  ) values (
    new.id,
    '1.4',
    '2.4',
    true,
    '12_plus_self_declaration_v1'
  );

  return new;
end;
$$;

drop trigger if exists metaday_record_signup_acceptance on auth.users;
create trigger metaday_record_signup_acceptance
after insert on auth.users
for each row execute function metaday_private.record_metaday_signup_acceptance();

revoke all on function metaday_private.record_metaday_signup_acceptance() from public, anon, authenticated;
grant execute on function metaday_private.record_metaday_signup_acceptance() to supabase_auth_admin;

comment on table public.account_signup_acceptances is
  'Registro mínimo por conta: versão dos documentos legais e autodeclaração 12+. Não comprova idade real. Não armazena data de nascimento nem documentos. Excluído em cascata ao excluir a conta.';
