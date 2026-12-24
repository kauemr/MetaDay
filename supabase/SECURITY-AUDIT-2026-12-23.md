# Relatório de auditoria de segurança — MetaDay

**Data da revisão:** 23/12/2026 (horário de Brasília)  
**Escopo:** repositório GitHub, frontend React/Vite, PWA, Supabase Auth, banco PostgreSQL, RLS, Edge Functions, logs e dependências.  
**Ambiente de produção:** GitHub Pages + Supabase.  
**Limite:** auditoria de configuração e código; não é um pentest externo nem uma garantia de invulnerabilidade.

## Resultado executivo

- 12 de 12 tabelas do schema `public` estão com RLS habilitado.
- Não há grants diretos de SELECT/INSERT/UPDATE/DELETE para `anon` nas tabelas públicas.
- Os campos de plano e privilégios administrativos do perfil não podem ser alterados diretamente pelo cliente autenticado.
- A chave `anon` é pública por desenho e aparece no frontend; a chave `service_role` fica no ambiente das Edge Functions, nunca no bundle do navegador.
- Um arquivo `.env` antigo foi encontrado no histórico do Git e removido do estado atual em 21/12/2026. A inspeção segura do conteúdo histórico encontrou somente o endereço do projeto Supabase e a chave pública `anon`; não encontrou senha de banco, `service_role` ou chave privada. Isso não justifica rotação de chaves.
- A varredura TruffleHog no PR encontrou 0 segredos verificados e 0 não verificados no intervalo examinado. O workflow também foi preparado para varredura recorrente do histórico completo.
- A auditoria de dependências `npm audit --audit-level=high`, CodeQL, os 11 testes unitários, a checagem Deno, a sintaxe do service worker e o build passaram no head validado do PR. O build também verifica automaticamente a presença da CSP no HTML gerado.
- O PR #6 foi mesclado em 24/12/2026. O workflow `Deploy MetaDay` #211 concluiu com sucesso e publicou o build que contém a CSP. A função `send-push` foi implantada no Supabase como versão 13, com `verify_jwt=true`.

## Revisão dos 27 controles

| # | Controle | Resultado | Evidência e observação |
|---:|---|---|---|
| 1 | Autenticação adequada | Parcial | Supabase Auth com e-mail/senha, confirmação/recuperação e restauração de sessão. Novas senhas têm mínimo de 8 caracteres; login mantém 6 para compatibilidade. MFA e configuração exata de confirmação de e-mail não foram confirmados. |
| 2 | Chaves de API escondidas | Protegido, com distinção importante | `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` são dados públicos do cliente. A `service_role` é lida somente no runtime das Edge Functions. Nenhuma chave privada foi encontrada no arquivo histórico `.env` analisado. |
| 3 | Banco de dados protegido | Protegido, com melhoria possível | 12/12 tabelas públicas com RLS e zero grants diretos para `anon`. Quatro políticas antigas usam o papel `public`, mas suas condições ainda exigem `auth.uid() = user_id`; não foram alteradas porque o histórico de migrações precisa ser reconciliado com segurança. |
| 4 | HTTPS obrigatório | Parcial | O domínio `github.io` é servido automaticamente por HTTPS e o PostgreSQL informa SSL ligado, com TLS mínimo 1.2. Não foi possível confirmar o controle de redirecionamento “Enforce HTTPS” no painel do Pages. |
| 5 | Senhas com hash | Protegido pelo provedor | O Supabase Auth armazena hashes bcrypt com salt; o MetaDay não armazena senhas em tabelas próprias. |
| 6 | Validação no servidor | Parcial | Existem constraints PostgreSQL para títulos, mensagens de suporte, estados de assinatura e valores de água, além de validação no Auth. Nem todos os campos dos formulários têm regra de negócio específica no banco; completar isso exige revisar cada tabela e fluxo. |
| 7 | Proteção contra XSS | Endurecido | React escapa texto por padrão; não foi encontrado `dangerouslySetInnerHTML`, `innerHTML` ou upload que injete HTML. O PR adiciona CSP de produção com scripts same-origin e sem `unsafe-eval`. O estilo inline permanece permitido por compatibilidade com a interface. |
| 8 | Logs e monitoramento | Parcial | Logs de auditoria do Auth e de Edge Functions/Postgres estão disponíveis. Na janela de 24 horas houve 17 respostas 400 em `/token`, todas da mesma origem entre 15:51 e 23:52 de 23/12; houve ainda uma resposta 429 em `/recover` e uma em `/signup`. Os 400 podem ser senha/token incorretos e não provam invasão; os 429 mostram bloqueio de excesso. Não há alerta personalizado configurado e logs não provam ausência de ataque. |
| 9 | Rotas de administrador | Protegido no servidor | O painel só aparece após RPC `is_current_user_admin()`; `get_admin_stats()` verifica novamente o papel. As políticas de suporte restringem leitura/alteração a dono do chamado ou administrador. A UI não é a única barreira. |
| 10 | Consultas parametrizadas | Protegido | O cliente usa o construtor do Supabase e RPC com parâmetros tipados; não foi encontrado SQL dinâmico concatenado a partir de formulário no frontend. |
| 11 | Variáveis de ambiente | Parcial/protegido | `.env`, `.env.local` e `.env.*.local` estão no `.gitignore`; `.env.example` tem apenas marcadores. A configuração `VITE_*` é pública no bundle por definição. Valores de secrets do painel não foram lidos nem exibidos. |
| 12 | Limites de requisições | Parcial | O Supabase Auth possui limites gerenciados por IP/usuário para login, recuperação e envio de e-mail. Não foi possível verificar valores personalizados do projeto nem há limitador próprio global para gravações PostgREST. O endpoint de chave pública do PR também limita o corpo a 1 KiB. |
| 13 | CORS | Endurecido no PR | A função de navegador passa a aceitar apenas origens exatas, com HTTPS como regra e localhost somente quando explicitamente configurado para desenvolvimento. O host de produção permanece na allowlist mesmo quando origens adicionais são configuradas. |
| 14 | Cabeçalhos de segurança | Parcial/endurecido | O PR adiciona CSP e Referrer Policy à página gerada, e `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` e `Referrer-Policy` às respostas da Edge Function. GitHub Pages não permite definir todos os cabeçalhos HTTP arbitrários pelo repositório; HSTS e X-Frame-Options globais ainda dependem do host. |
| 15 | Cookies de sessão | Não aplicável ao desenho atual; limitação registrada | O app estático usa sessão do Supabase JS no armazenamento do navegador, não cookie de sessão HttpOnly. Portanto não há cookie próprio para marcar como Secure/SameSite/HttpOnly. Migrar para cookies HttpOnly exige backend/BFF ou arquitetura SSR. |
| 16 | CSRF | Baixo risco clássico no fluxo atual | As chamadas autenticadas usam token Bearer no cabeçalho Authorization, não cookie enviado automaticamente pelo navegador. Não há cookie de autenticação próprio nem token CSRF separado. Isso não protege contra XSS; CORS sozinho não é proteção CSRF. |
| 17 | Expiração de redefinição de senha | Parcial | O Supabase documenta expiração padrão de links/OTP de e-mail em 1 hora e recomenda 3600 segundos ou menos. Os logs contêm respostas de link inválido/expirado, mas o valor configurado neste projeto não foi lido; confirmar no painel Auth. |
| 18 | Tipo/tamanho de arquivos enviados | Não aplicável agora | O app não implementa upload e o Storage tem zero buckets. Não habilitar upload público sem validar MIME real, tamanho, nome, autorização e políticas do bucket. |
| 19 | Preços e pagamentos | Não integrado | O MetaDay ainda não tem fluxo de checkout/pagamento. Os campos de plano/status do perfil são protegidos contra alteração direta pelo cliente. Não há webhook de pagamento para validar enquanto o recurso não existir. |
| 20 | Modo de depuração em produção | Protegido pelo build | O deploy executa `vite build` em modo de produção; não foi encontrado painel/debug flag público. A compilação de produção passou no CI. |
| 21 | Dependências vulneráveis | Verificado | `npm audit --audit-level=high` passou no CI. O PR adiciona auditoria contínua e Dependabot semanal para npm e GitHub Actions. |
| 22 | Pacotes não utilizados | Corrigido no PR | `framer-motion` não era importado pelo código da aplicação. Foi removido do `package.json` e do lockfile, junto com `motion-dom` e `motion-utils`, que só eram dependências dele. Tailwind permanece porque está configurado no pipeline PostCSS. |
| 23 | Arquivos expostos | Verificado parcialmente | Os dois HTML em `public/apresentacao` são arquivos estáticos públicos intencionais; não foram encontrados indicadores de credenciais neles. Arquivos em `public` são públicos por definição. O antigo `.env` saiu do estado atual, mas continua acessível no histórico anterior do Git. |
| 24 | Segredos no histórico do Git | Parcial/sem segredo privado confirmado | O `.env` histórico foi inspecionado sem exibir valores e continha apenas URL e chave pública. TruffleHog passou sem resultados no intervalo do PR; o workflow agendado fará varredura completa recorrente do histórico. |
| 25 | Revogar/substituir chaves comprometidas | Não necessário com a evidência atual | Não foi encontrada credencial privada comprometida. Não rotacionei chaves sem evidência: isso poderia interromper o app sem benefício de segurança comprovado. |
| 26 | Revisão completa de segurança | Auditoria de configuração/código concluída; não é pentest | Foram revisados frontend, autenticação, banco/RLS, funções, logs, dependências e histórico relevante. Ainda faltam verificações no painel de Auth/Pages e um teste externo controlado de penetração. |
| 27 | Testar proteções e entregar relatório | Concluído no CI do PR | Os 11 testes unitários, sintaxe do service worker, checagem Deno, `npm audit --audit-level=high`, verificação da CSP no HTML de produção, CodeQL e TruffleHog passaram no head validado. A varredura do PR retornou 0 segredos verificados e 0 não verificados; a varredura agendada do histórico completo ainda ocorrerá semanalmente. |

## Alertas do Supabase que permanecem

1. **Proteção contra senhas vazadas desativada.** O Supabase exige plano Pro ou superior para usar a verificação de senhas vazadas; a organização atual está no plano Free.
2. **Duas funções SECURITY DEFINER recebem aviso do Advisor.** `get_admin_stats()` confirma que a pessoa é administradora; `delete_my_account()` exige usuário autenticado e remove somente a própria conta. Ambas usam `search_path` vazio. Não removi EXECUTE porque o app usa esses RPCs.
3. **Sete índices sem uso observado.** Foram mantidos; estatística de uso isolada não prova que sejam inúteis e removê-los pode piorar consultas futuras.
4. **Histórico de migrações não reconciliado.** Há 9 registros remotos e 11 arquivos locais; alguns registros antigos não têm SQL original correspondente. Nenhuma migração foi reaplicada e nenhum dado foi alterado.

## Alterações propostas no PR #6

- CSP de produção e Referrer Policy;
- CORS exato e redução de privilégios da função `send-push`, que agora só responde à solicitação autenticada da chave VAPID pública;
- limite de 1 KiB e validação estrita do corpo da função;
- cabeçalhos de proteção/cache nas respostas da função;
- TruffleHog, CodeQL, `npm audit` e Dependabot;
- pinning de ações importantes por SHA;
- remoção da dependência não utilizada `framer-motion`.

**Importante:** até o merge e o deploy confirmado da Edge Function, essas alterações são propostas no PR, não controles já ativos na produção. Não foram alterados dados, tabelas, políticas RLS, migrações ou secrets de produção nesta auditoria.


## Confirmação de publicação

- **GitHub PR #6:** mesclado por squash.
- **GitHub Pages:** workflow de deploy #211 concluído com sucesso, incluindo build, CSP, preparação e publicação.
- **Supabase Edge Function `send-push`:** versão 13 ativa, `verify_jwt=true`; retorna somente a chave pública VAPID ao usuário autenticado. Não recebe nem usa a chave `service_role`.
- **Supabase Edge Function `daily-reminders`:** mantida na versão 13, com validação própria do segredo de cron.
- **Varredura completa do histórico do Git no push após o merge:** TruffleHog examinou 37 blocos / 24.089 bytes e retornou 0 segredos verificados e 0 não verificados.
- **CI validado antes do merge:** 11 testes unitários, sintaxe do service worker, Deno check das duas Edge Functions, build de produção com verificação da CSP, `npm audit --audit-level=high` e CodeQL concluídos com sucesso.
- **Banco de produção:** nenhuma tabela, linha, política RLS, migração, senha ou secret foi alterado durante esta auditoria.

O endereço publicado permanece: https://kauemr.github.io/MetaDay/
