# MetaDay — proteção de menores e bloqueios para lançamento

**Status: implementação parcial; não é certificação de conformidade nem parecer jurídico.**

## Controles preparados nesta entrega

- O cadastro do aplicativo exige seleção de faixa etária.
- A interface impede o cadastro em nuvem quando a pessoa informa ter menos de 18 anos.
- O aplicativo não coleta data de nascimento; a faixa etária não é armazenada como data exata.
- Para cadastros adultos, a interface registra autodeclaração de 18+, aceite da versão dos Termos e ciência da versão da Política de Privacidade.
- Existe um rascunho SQL em `docs/sql-drafts/signup-age-and-legal-acceptance.sql` para validar os metadados do cadastro no evento de criação de usuário do Supabase Auth e registrar as versões aceitas. Ele ainda não foi convertido em migração oficial pela CLI nem aplicado a qualquer banco.
- O registro fica sem acesso direto pelas roles `anon` e `authenticated`, com RLS habilitado, e é apagado em cascata quando a conta é excluída.

## Estado do banco e da migração

- O rascunho SQL permanece fora de `supabase/migrations/` porque ainda precisa ser criado pelo comando oficial `supabase migration new` no ambiente local do projeto.
- Nenhuma alteração foi aplicada ao Supabase de produção ou ao ambiente de testes.
- A divergência histórica de migrações documentada em `supabase/README.md` precisa ser resolvida antes de aplicar qualquer DDL.

## Limites que não podem ser ocultados

1. **Autodeclaração não é verificação de idade.** Uma pessoa pode mentir na interface ou chamar diretamente a API do Supabase com metadados falsos. A migração exige os metadados, mas não comprova que a pessoa tem 18 anos.
2. **Menores ainda não podem criar contas sincronizadas.** Não existe nesta entrega um fluxo seguro de autorização/identificação do responsável, gestão de consentimento, revogação e prova de vínculo.
3. **Demonstração local não equivale a conta protegida.** Dados de demonstração podem permanecer no navegador; não devem ser usados para inserir dados pessoais de crianças.
4. **A identidade completa do controlador e um canal de contato externo continuam pendentes.** Não inventar nome, endereço, e-mail ou responsável.
5. **Bases legais por finalidade, prazos de retenção, ciclo de backups e mecanismo de transferência internacional precisam ser documentados e validados.**
6. **O rascunho SQL não foi aplicado ao Supabase.** A pasta de migrações tem divergência histórica documentada; não executar `supabase db push` em produção antes de reconciliar o histórico e gerar a migração pela CLI.

## Condições obrigatórias antes de liberar contas de menores

- Definir formalmente o controlador e a pessoa adulta responsável pela operação.
- Fazer avaliação documentada do melhor interesse de crianças e adolescentes por finalidade, funcionalidade e faixa etária.
- Projetar e testar verificação de responsável, confirmação independente, autorização específica quando aplicável, gestão de permissões, revogação e atendimento dos direitos.
- Definir controles adequados à idade, linguagem clara, minimização de dados, segurança por padrão e prevenção de contato/compartilhamento inadequado.
- Definir procedimento de retenção, exclusão, backups, incidentes e atendimento aos titulares.
- Validar fornecedores, suboperadores, região de hospedagem e mecanismo legal aplicável à transferência internacional.
- Fazer revisão jurídica especializada em LGPD e proteção de crianças/adolescentes.
- Testar o fluxo em projeto Supabase isolado antes de qualquer migração de produção.

## Matriz inicial de dados a validar

| Dados | Finalidade no produto | Pendência |
|---|---|---|
| E-mail e autenticação | Criar e proteger a conta | Confirmar prazos de retenção e controles de recuperação |
| Nome de exibição | Personalizar a conta | Confirmar necessidade e opcionalidade |
| Hábitos, metas e conclusões | Entregar organização e histórico | Evitar conteúdo sensível e orientar o usuário a não registrar dados de terceiros |
| Respostas de onboarding | Configurar a experiência | Revisar cada pergunta, necessidade e possível inferência sensível |
| Registros de hidratação | Recurso de acompanhamento pessoal | Não apresentar como orientação médica; rever retenção |
| Chamados de suporte | Responder solicitações e direitos LGPD | Definir acesso interno, prazo de resposta e retenção |
| Assinaturas push | Enviar lembretes solicitados | Documentar fornecedor, dados técnicos e revogação |
| Aceites legais e autodeclaração 18+ | Registrar versão dos documentos e declaração no cadastro | Não são prova de identidade ou idade; revisar retenção e base legal |

## Informações que o responsável adulto precisa preencher

- Nome/identificação do controlador e canal de contato válido para privacidade.
- Contato do encarregado, se designado, ou canal de comunicação aplicável.
- Mapa final de fornecedores/suboperadores e transferências internacionais.
- Tabela aprovada de bases legais e prazos de retenção por categoria de dado.
- Procedimento documentado para solicitações de titulares e incidentes.

**Regra de publicação:** não anunciar o MetaDay como pronto para todas as idades nem habilitar contas de menores até que todos os itens acima tenham sido validados e testados. A autodeclaração 18+ é uma barreira provisória de interface, não uma garantia de idade.
