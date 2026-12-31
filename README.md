# MetaDay

Aplicativo PWA de organização pessoal, hábitos, metas e rotina. Interface em React + Vite, com Supabase para autenticação, banco de dados e notificações.

## Funcionalidades implementadas

- Cadastro, login, recuperação e alteração de senha.
- Perfil com nome de exibição.
- Hábitos com criação, edição, conclusão diária e histórico.
- Metas pessoais.
- Planejamento diário, adiamento e retomada de atividades.
- Biblioteca de rotinas prontas.
- Controle de água com meta diária configurável.
- Evolução semanal, calendário e indicadores.
- Lembretes push de hábitos e lembretes de água.
- Central de suporte com acompanhamento de chamados e respostas administrativas.
- Termos de uso, política de privacidade e solicitação de direitos relacionados à privacidade.
- Limites de uso do plano Free aplicados também no banco.
- Interface responsiva e instalável como PWA.

## Tecnologias

- React 18 e Vite 6.
- Supabase Auth, PostgreSQL, RLS e Edge Functions.
- Animações e transições CSS, com suporte a movimento reduzido.
- Lucide React.
- GitHub Actions e GitHub Pages.

## Hospedagem alternativa no Cloudflare Pages

O GitHub Pages continua sendo a hospedagem atual e permanece disponível durante a configuração. O projeto também pode ser publicado no Cloudflare Pages conectado ao mesmo repositório `kauemr/MetaDay`.

A configuração do Vite detecta automaticamente a variável de build `CF_PAGES=1` do Cloudflare e muda os caminhos dos arquivos para a raiz (`/`). No GitHub Pages, mantém o caminho `/MetaDay/`; portanto, as duas hospedagens podem coexistir sem alternar código manualmente.

Procedimento de configuração: consulte [`CLOUDFLARE-PAGES-SETUP.md`](CLOUDFLARE-PAGES-SETUP.md). A primeira publicação no novo endereço só deve ser considerada concluída depois de testar login, cadastro, recuperação de senha, instalação PWA e notificações.

## Executar localmente

É necessário ter Node.js 22 ou compatível com o projeto.

```bash
npm ci
npm test
npm run dev
```

Para validar a compilação:

```bash
npm run build
npm run preview
```

Para desenvolvimento local, crie `.env.local` na raiz usando `.env.example` como modelo. Configure nele a URL e a chave **do Supabase local** (não as credenciais de produção). Consulte [`supabase/LOCAL-DEV.md`](supabase/LOCAL-DEV.md) para obter os valores com segurança.

```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_LOCAL
VITE_APP_URL=http://localhost:5173/MetaDay/
```

O arquivo `.env.local` está no `.gitignore` e não deve ser enviado ao GitHub. Para produção, o workflow usa os Secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Use somente a chave pública/anon no frontend. **Nunca coloque `service_role`, chaves privadas VAPID ou segredos de cron no código do navegador ou no GitHub.**

## Publicação

O deploy do PWA é feito pelo workflow `.github/workflows/deploy.yml` quando há push para `main`.

Secrets necessários no repositório GitHub:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Antes de publicar, o workflow executa a verificação das Edge Functions, `npm audit --audit-level=high`, `npm test` e `npm run build`. A URL fixa de retorno de autenticação (`VITE_APP_URL`) é definida no próprio workflow para o domínio de produção.

## Desenvolvimento local com Supabase

Siga [`supabase/LOCAL-DEV.md`](supabase/LOCAL-DEV.md). O ambiente local deve usar `.env.local` com a URL `http://127.0.0.1:54321` e a chave pública gerada pela CLI local. Não reutilize os Secrets de produção no computador.

## Supabase

O projeto Supabase contém tabelas protegidas por Row Level Security (RLS), funções SQL e duas Edge Functions:

- `send-push`: exige JWT válido e envia notificações para as inscrições do usuário autenticado.
- `daily-reminders`: executada pelo agendador; valida o cabeçalho `Authorization: Bearer <METADAY_CRON_SECRET>` antes de processar lembretes.

Os arquivos das Edge Functions estão em `supabase/functions/`. As configurações de validação JWT estão documentadas em `supabase/config.toml`.

### Segredos das Edge Functions

Os nomes abaixo são referências de configuração; os valores ficam exclusivamente nos secrets do Supabase:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `VAPID_SUBJECT`
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `METADAY_CRON_SECRET` (usado pela função agendada)

Não copie valores secretos para arquivos versionados.

## Conexões serverless e pooling

Consulte [`supabase/SERVERLESS-CONNECTIONS.md`](supabase/SERVERLESS-CONNECTIONS.md) para a análise da arquitetura HTTP do Supabase, reuso dos clientes nas Edge Functions, limites de concorrência e orientação para um eventual uso futuro do Transaction Pooler. O aplicativo atual não abre sockets PostgreSQL diretamente.

## Banco de dados: atenção antes de aplicar migrações

O banco de produção já evoluiu além do esquema inicial. O arquivo `supabase/schema.sql` ainda é apenas uma referência inicial de três tabelas e **não representa o banco atual completo**.

Também existe uma divergência entre alguns nomes/versões dos arquivos SQL no repositório e o histórico de migrações registrado no Supabase. Por segurança:

- Não execute `supabase db push` contra o projeto de produção neste momento.
- Não execute `supabase/schema.sql` sobre o banco existente.
- Não renomeie, apague ou reaplique migrações antigas até concluir a reconciliação.
- Consulte `supabase/README.md` antes de qualquer operação de banco.

O inventário detalhado do esquema foi atualizado em `supabase/schema-reference.md`. O arquivo `supabase/schema.sql` foi preservado como registro histórico parcial e não é um dump restaurável. O procedimento para produzir e validar uma restauração completa está descrito em `supabase/SCHEMA-RESTORE-GUIDE.md`.

## Planos

A interface apresenta Free e Premium, mas a cobrança recorrente e a ativação automática de assinaturas ainda não estão integradas. Não considere os planos Premium como um sistema de cobrança ativo.

## Manutenção e histórico de migrações

A comparação entre o histórico remoto do Supabase e os arquivos SQL versionados está documentada em [supabase/migration-reconciliation.md](supabase/migration-reconciliation.md). O relatório registra as correspondências, os arquivos históricos sem registro individual e as migrações remotas sem SQL original no repositório. Ele não autoriza reaplicar migrações na produção.
