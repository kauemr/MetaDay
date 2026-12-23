# MetaDay — guia para uma restauração segura do banco

Este guia define como preparar uma cópia restaurável do Supabase. **Nenhum comando deste documento foi executado contra produção.**

## Estado atual

- `schema-reference.md` documenta o catálogo atual de 12 tabelas públicas, colunas, principais constraints, políticas RLS, funções e índices.
- `src/types/database.types.ts` foi comparado com a geração atual do Supabase e está idêntico.
- `schema.sql` é um arquivo histórico parcial de três tabelas; não é um dump.
- `migration-reconciliation.md` e `reconstructed-history/` registram as divergências históricas.
- As duas Edge Functions versionadas coincidem com o código ativo consultado.

## Por que ainda não existe um dump de restauração

Um inventário em Markdown e tipos TypeScript não substituem um dump SQL. Uma restauração fiel também precisa contemplar, conforme aplicável:

- definições completas de tabelas, constraints, índices, sequences e defaults;
- funções, triggers, políticas RLS e privilégios;
- objetos ligados ao schema `auth` que são gerenciados pelo Supabase;
- extensões e suas dependências;
- configuração de Auth, URLs de redirecionamento, provedores e templates;
- buckets e políticas de Storage;
- Edge Functions e suas configurações;
- agendamentos `pg_cron`, chamadas `pg_net` e secrets;
- variáveis e segredos, que devem ser recriados manualmente no cofre apropriado, nunca exportados para Git.

## Procedimento futuro recomendado

1. Usar um ambiente Supabase de desenvolvimento separado, nunca produção, e confirmar custos/limites antes de criar qualquer branch ou projeto.
2. Obter um dump somente de schema com a ferramenta oficial Supabase/pg_dump, usando versões compatíveis e documentação atual.
3. Revisar o dump para excluir dados de usuários e segredos.
4. Preparar as dependências gerenciadas pelo Supabase (especialmente `auth.users`) sem tentar recriar schemas internos como se fossem tabelas comuns.
5. Aplicar o schema em ambiente descartável e verificar se todas as tabelas, funções, triggers, policies, índices e extensões são criados corretamente.
6. Reconfigurar Auth, Storage, Edge Functions, cron e secrets de forma separada.
7. Executar testes de autenticação, RLS e fluxos essenciais com contas descartáveis.
8. Somente após uma restauração bem-sucedida, versionar um baseline documentado e definir o fluxo futuro de migrações.

## Regras de segurança

- Não executar `schema.sql` no banco atual.
- Não executar `supabase db push` contra produção enquanto o histórico não estiver normalizado.
- Não inserir versões antigas artificialmente na tabela de histórico.
- Não exportar dados reais de usuários ou segredos para o GitHub.
- Não considerar a restauração validada até que um ambiente separado seja reconstruído e testado.
