# Conexões e pooling no MetaDay

## Arquitetura encontrada

O MetaDay não abre conexões TCP PostgreSQL diretamente:

- O navegador usa `@supabase/supabase-js` em `src/lib/supabase.js`.
- As Edge Functions usam `@supabase/supabase-js` para chamar Auth e PostgREST pela API HTTP do Supabase.
- Não há driver PostgreSQL direto (`pg`, `postgres.js`) nem variável `DATABASE_URL` usada pelo aplicativo.

Portanto, configurar `Pool`, `max`, `idleTimeoutMillis` ou encerrar sockets PostgreSQL no código atual seria incorreto: o aplicativo não possui esses sockets. O serviço Supabase gerencia as conexões entre suas APIs e o PostgreSQL. O pooler/Supavisor é necessário quando um serviço abre conexões PostgreSQL diretas; ele não substitui a URL HTTP `SUPABASE_URL` usada pelo cliente Supabase.

## Reuso aplicado

As Edge Functions agora usam `getAdminClient()`, em `supabase/functions/_shared/supabase.ts`, que cria um único cliente administrativo por instância aquecida (isolate) e o reutiliza nas invocações seguintes atendidas por essa instância.

As opções `persistSession: false`, `autoRefreshToken: false` e `detectSessionInUrl: false` evitam estado de sessão desnecessário no cliente de serviço. O cliente de autenticação de `send-push` continua sendo criado por requisição porque o cabeçalho JWT pertence ao usuário daquela chamada.

O cliente Supabase usa HTTP/fetch; não mantém uma conexão PostgreSQL dedicada que precise de `release()` ou `end()`. O runtime gerencia o reaproveitamento e o encerramento de conexões HTTP ociosas, e pode reciclar isolates. Não há timer nem socket de banco mantido manualmente pelo código.

## Limites de concorrência

- `send-push` processa no máximo 5 envios de push simultaneamente por invocação, em vez de disparar todas as inscrições com `Promise.all`.
- `daily-reminders` já processa lembretes sequencialmente, limitando a concorrência de consultas e envios dentro de uma invocação.
- O limite de 5 é por invocação/instância, não um limite global do projeto. O limite total de conexões de banco continua sendo administrado pela infraestrutura Supabase e pelo pooler interno da API.

## Se o projeto passar a usar PostgreSQL direto

Somente se uma futura função server-side usar um driver PostgreSQL (por exemplo, para consultas SQL que não passem pelo PostgREST):

1. Obtenha no painel Supabase a string de conexão do **Session Pooler** ou **Transaction Pooler (Supavisor)**, conforme a duração e o comportamento da aplicação. Para workloads serverless curtos, normalmente prefira Transaction mode.
2. Guarde a string como secret server-side (por exemplo, `DATABASE_URL`). Nunca use no Vite/browser, GitHub Pages ou variáveis com prefixo `VITE_`.
3. Configure o pool do driver com um máximo pequeno por instância, timeout de aquisição e timeout de ociosidade; some o máximo por instância multiplicado pelo número máximo de instâncias para não exceder a capacidade do projeto.
4. Em Transaction mode, verifique as limitações de prepared statements e recursos de sessão do driver; não assuma que uma sessão PostgreSQL ficará reservada entre transações.
5. Feche o pool no encerramento controlado do processo quando o runtime oferecer um hook de shutdown. Em runtimes serverless, não crie/encerre um pool por requisição; mantenha um pool pequeno no escopo do isolate e aceite que o provedor pode reciclar a instância.

Não foi alterada nenhuma URL, configuração de pool do banco, tabela, política RLS, migração, segredo ou dado de produção neste trabalho. A configuração do pooler e os limites de conexões do projeto devem ser consultados no painel Supabase, pois não são definidos por `supabase/config.toml` nem por `supabase-js`.
