# Testar a caixa de tarefas sem tocar na produção

Este procedimento usa o projeto Supabase isolado **MetaDay Task Inbox Test**. Não use as credenciais do projeto de produção.

## Preparação

1. Abra a pasta do repositório no computador e mude para a branch `feature/task-inbox-first-delivery`.
2. Instale as dependências com `npm ci`.
3. Copie `.env.test.example` para `.env.test.local`.
4. Inicie o app com `npm run dev -- --mode test --port 3000`.
5. Abra `http://localhost:3000/MetaDay/`.

No PowerShell, a cópia pode ser feita com:

```powershell
Copy-Item .env.test.example .env.test.local
```

O arquivo `.env.test.local` já está coberto pelo `.gitignore`; não o envie ao GitHub.

## Criar uma conta exclusiva de teste

Na tela de login, use **Criar conta** e cadastre uma conta exclusiva para este ambiente, com um e-mail que você consiga confirmar e uma senha diferente das suas senhas pessoais. Não use os dados da conta de produção.

Caso o Supabase recuse o endereço de retorno, no projeto **MetaDay Task Inbox Test**, abra Authentication → URL Configuration e adicione `http://localhost:3000/MetaDay/` à lista de Redirect URLs. Depois tente o cadastro novamente.

## O que verificar na tela “Meu dia”

- Criar tarefa para hoje e confirmar que aparece na aba **Hoje**.
- Criar tarefa com **Guardar na caixa de entrada** e confirmar a aba **Caixa de entrada**.
- Editar título, data, horário, duração e prioridade.
- Concluir e reabrir uma tarefa.
- Reagendar uma tarefa e confirmar a mudança de aba.
- Atualizar a página e confirmar que as tarefas continuam salvas.
- Excluir apenas tarefas criadas durante o teste.

## Limites deste ambiente

O projeto de teste começa sem dados reais. Ele não compartilha usuários, tarefas, hábitos, metas ou credenciais com o banco de produção. O endereço e a chave do arquivo de exemplo são credenciais públicas próprias do projeto de teste; nunca substitua por uma chave `service_role` ou `sb_secret_...`.
