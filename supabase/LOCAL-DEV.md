# MetaDay — desenvolvimento local com Supabase

Este guia mantém o ambiente local separado do projeto publicado.

## 1. Iniciar o Supabase local

Na pasta do projeto, abra o terminal e execute:

```powershell
npx.cmd supabase start
```

Para conferir os serviços:

```powershell
npx.cmd supabase status
```

O Studio local normalmente fica em `http://127.0.0.1:54323` e a API local em `http://127.0.0.1:54321`.

## 2. Configurar o Vite para usar o banco local

Na raiz do projeto, crie ou edite o arquivo `.env.local`:

```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=COLE_A_CHAVE_ANON_LOCAL_AQUI
VITE_APP_URL=http://localhost:5173/MetaDay/
```

Copie a chave pública/anon exibida pelo comando `supabase status` diretamente para o arquivo local. Não envie essa chave em conversas, capturas de tela ou issues.

A variável `VITE_APP_URL` deve apontar para o endereço local informado pelo Vite, com o caminho `/MetaDay/` usado pelo projeto. Se o Vite informar uma porta diferente de `5173`, ajuste a porta nessa variável.

**Não use a URL ou a chave do projeto de produção nesse arquivo.** O arquivo `.env.local` está listado no `.gitignore`; mantenha-o fora do Git.

Depois de alterar variáveis Vite, pare e reinicie o servidor de desenvolvimento para que as novas variáveis sejam carregadas.

## 3. Iniciar o aplicativo

Em outro terminal:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço local informado pelo Vite. O login local usa usuários do Auth local; contas criadas no Supabase de produção não são compartilhadas com o ambiente local.

## 4. Estado do esquema e migrations

O histórico de migrations do banco de produção ainda está em reconciliação. Os arquivos atuais não constituem uma sequência validada para reconstruir um banco vazio.

Por isso, **não execute** estes comandos contra produção e não tente corrigir divergências inserindo versões antigas manualmente:

- `supabase db push`
- `supabase migration up`
- `supabase db reset`

O banco local existente pode conter objetos criados durante a configuração anterior. Não presuma que um clone novo do repositório consegue recriar esse estado até que um baseline completo seja validado em um ambiente descartável.

Consulte também [SCHEMA-RESTORE-GUIDE.md](./SCHEMA-RESTORE-GUIDE.md) e [migration-reconciliation.md](./migration-reconciliation.md).

## 5. Produção

A publicação no GitHub Pages usa somente os GitHub Actions Secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Os valores de produção não devem ser copiados para `.env.local`. Nunca versionar `service_role`, chaves privadas VAPID ou o segredo do agendador.
