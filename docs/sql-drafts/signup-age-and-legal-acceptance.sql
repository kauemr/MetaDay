-- MetaDay: exige declaração etária e aceite explícito das versões legais no cadastro.
-- A faixa etária é uma autodeclaração de 18+; isto NÃO verifica a idade real.
-- IMPORTANTE: esta tabela registra somente declarações/aceites enviados pelo cliente.
-- raw_user_meta_data é editável pelo usuário; este trigger NÃO verifica idade nem
-- comprova consentimento/autorização de responsável. Não é controle de acesso etário.
-- O cadastro em nuvem está pausado na interface. Não aplicar em produção.
-- Atualizar e testar em ambiente isolado após reconciliação das migrações.

create table if not exists public.account_signup_acceptances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  terms_version text not null check (terms_version = '1.3'),
  privacy_version text not null check (privacy_version = '2.3'),
  privacy_acknowledged boolean not null check (privacy_acknowledged is true),
  age_declaration text not null check (age_declaration = '18_plus_self_declaration_v1'),
  accepted_at timestamptz not null default now()
);

alter table public.account_signup_acceptances enable row level security;
revoke all on table public.account_signup_acceptances from public, anon, authenticated;

create schema if not exists metaday_private;
revoke all on schema metaday_private from public, anon, authenticated;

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
     or v_meta ->> 'terms_version' is distinct from '1.3'
     or v_meta ->> 'privacy_acknowledged' is distinct from 'true'
     or v_meta ->> 'privacy_version' is distinct from '2.3'
     or v_meta ->> 'age_declaration' is distinct from '18_plus_self_declaration_v1' then
    raise exception 'Cadastro não concluído: declaração etária e documentos legais obrigatórios não foram confirmados.';
  end if;

  insert into public.account_signup_acceptances (
    user_id,
    terms_version,
    privacy_version,
    privacy_acknowledged,
    age_declaration
  ) values (
    new.id,
    '1.3',
    '2.3',
    true,
    '18_plus_self_declaration_v1'
  );

  return new;
end;
$$;

drop trigger if exists metaday_record_signup_acceptance on auth.users;
create trigger metaday_record_signup_acceptance
after insert on auth.users
for each row execute function metaday_private.record_metaday_signup_acceptance();

revoke all on function metaday_private.record_metaday_signup_acceptance() from public, anon, authenticated;

comment on table public.account_signup_acceptances is
  'Registro mínimo de versões legais e autodeclaração etária no cadastro. Não comprova idade nem autorização parental. Excluído em cascata com a conta.';
