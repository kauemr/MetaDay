# MetaDay — proteção de crianças, adolescentes e privacidade

**Status: implementação parcial. Este documento não é certificação de conformidade nem parecer jurídico.**

## Como funciona a confirmação de idade mínima

O MetaDay reúne hábitos, tarefas, metas, registros de conclusão, rotinas, respostas de configuração, dados de hidratação e lembretes. Esses recursos ajudam na organização pessoal, mas também podem armazenar detalhes da vida cotidiana de quem usa o aplicativo.

O cadastro sincronizado pede que cada pessoa declare ter 12 anos ou mais. Quem declara ter menos de 12 anos não pode criar uma conta sincronizada. O MetaDay não coleta documento, CPF, selfie nem data completa de nascimento para essa etapa. **A autodeclaração não comprova a idade real e pode ser informada incorretamente.** Ela registra a informação declarada, sem afirmar que houve verificação independente.

No Brasil, o ECA considera criança a pessoa com menos de 12 anos e adolescente a pessoa de 12 a 17 anos. As duas faixas exigem consideração do melhor interesse, mas não devem ser tratadas como idênticas em desenvolvimento, compreensão e autonomia.

Como a pergunta registra apenas o limite de 12 anos, ela não distingue adolescentes de adultos. O produto não deve presumir que uma conta 12+ pertence a um adulto. Até haver uma avaliação específica, as configurações mais protetivas devem valer para todas as contas.

## Riscos concretos a avaliar no MetaDay

| Recurso ou dado | Situação que precisa ser evitada | Possível impacto para criança/adolescente |
|---|---|---|
| Hábitos, tarefas, metas, horários e histórico | Conta, sessão ou aparelho acessado por pessoa não autorizada; textos que revelem escola, rotina ou atividades | Exposição de padrões de rotina, horários e informações privadas. |
| Campos de texto e onboarding | Usuário escrever endereço, dados familiares, conflitos, informações médicas ou dados de terceiros sem necessidade | Coleta excessiva e exposição de informações pessoais ou potencialmente sensíveis. |
| Hidratação e recursos de bem-estar | Registros combinados ou interpretados fora de seu propósito | Possibilidade de inferências relacionadas à saúde; o app não deve transformar esses registros em diagnóstico ou orientação médica. |
| Sequências, percentuais, histórico e notificações | Mecânicas que incentivem consultas repetitivas, culpa por não cumprir metas ou lembretes excessivos | Pressão, frustração ou uso problemático/compulsivo. É um risco de design a testar, não um dano comprovado. |
| Modo demonstração | Criança insere informações reais ou dados legados de versões antigas permanecem no navegador | Uma pessoa que use o mesmo perfil pode encontrar dados antigos ainda não removidos. |
| Conta em nuvem e fornecedores | Acesso indevido, retenção indefinida ou transferência internacional sem documentação adequada | Perda de controle sobre dados, dificuldade de exercer direitos e exposição além do contexto esperado. |

Não há evidência neste trabalho de que esses efeitos já tenham acontecido. São cenários de risco derivados dos dados e funcionalidades existentes e precisam ser avaliados quanto à probabilidade, gravidade e mitigação.

## Referencial legal atualizado

- **ECA, art. 2º:** criança é a pessoa com menos de 12 anos; adolescente é a pessoa entre 12 e 18 anos incompletos.
- **LGPD, art. 14:** o tratamento de dados de crianças e adolescentes deve observar o melhor interesse. Para dados de crianças, o §1º prevê consentimento específico e em destaque de pelo menos um dos pais ou responsável legal quando essa for a base legal utilizada. O Enunciado CD/ANPD nº 1/2023 esclarece que podem ser consideradas as bases dos arts. 7º e 11 da LGPD, desde que o melhor interesse seja observado e prevaleça. Portanto, não se deve afirmar que consentimento parental é a única base legal possível em qualquer cenário.
- **ECA Digital, Lei nº 15.211/2025:** alcança produtos e serviços digitais direcionados a crianças e adolescentes ou de acesso provável por esse público. Prevê proteção prioritária, gerenciamento de riscos, privacidade e segurança por padrão, informação clara e medidas contra uso problemático, excessivo ou compulsivo.
- **Guia da ANPD sobre mecanismos de aferição de idade, dezembro de 2026:** a abordagem é proporcional ao risco e ao contexto do serviço. Autodeclaração não é método confiável em contextos de maior risco; isso não significa que todos os serviços devam recolher documento ou usar a mesma tecnologia.

Como o MetaDay foi planejado para público geral, incluindo menores, a possibilidade de acesso por crianças e adolescentes deve ser tratada como real até que uma avaliação jurídica e técnica documente o enquadramento e as obrigações aplicáveis. Não foi atribuída aqui uma classificação definitiva de risco ao MetaDay.

## Controles preparados nesta entrega

- O cadastro pede somente a confirmação de que a pessoa declara ter 12 anos ou mais; não coleta data completa de nascimento, documentos, CPF ou selfie.
- A interface bloqueia quem seleciona menos de 12 anos e permite prosseguir após a declaração 12+ e os aceites legais. A pergunta não diferencia adolescentes de adultos.
- O aviso explica, em linguagem simples, riscos possíveis ligados à exposição da rotina e ao uso frequente, sem afirmar que dano já ocorreu.
- A Política de Privacidade de cadastro descreve categorias de dados, cenários de risco, limitações e proteções ainda ausentes.
- O aviso do modo sem conta esclarece que os dados da sessão atual ficam apenas na memória da página, não são sincronizados nem gravados no navegador, e recomenda não inserir informações privadas.
- O cadastro envia a declaração 12+ e as versões atualizadas dos Termos 1.4 e da Política de Privacidade 2.4. A migration grava um registro por conta com data gerada no banco e exclusão em cascata.
- A migration oficial está em `supabase/migrations/20261228184252_record_minimum_age_12_plus_declaration.sql`. Ela foi testada no projeto isolado e aplicada em produção sob a versão remota `20261228184252`. A aplicação criou somente a estrutura de registro; não inseriu nem alterou dados das contas existentes.

## Limitações técnicas atuais

1. **Autodeclaração não é verificação independente.** O sistema registra a resposta 12+, mas não consegue impedir que alguém informe uma idade falsa. Não armazena documentos nem data completa de nascimento.
2. **A validação no servidor exige a declaração 12+ e os aceites legais também em chamadas diretas ao Supabase Auth.** Isso impede omitir a declaração, mas não comprova a idade real. A migration passou por teste positivo (12+) e negativo (declaração abaixo de 12) no banco isolado, e a estrutura e as permissões foram verificadas em produção. O teste de criação positiva/negativa não foi repetido com uma conta real em produção.
3. **O modo sem conta não é um modo infantil.** A sessão atual usa memória da página; dados antigos de versões anteriores podem permanecer no navegador até serem removidos pela função de limpeza legada.
4. **Não existe fluxo validado de responsável.** Faltam confirmação independente, gestão de autorizações, revogação, controles familiares e atendimento dos direitos da criança/adolescente.
5. **Não foi feita avaliação formal de risco e do melhor interesse por faixa etária e funcionalidade.**
6. **A identidade completa do controlador e um canal externo de privacidade continuam pendentes.**
7. **Bases legais por finalidade, retenção, backups, fornecedores, suboperadores e transferência internacional precisam ser documentados e validados.**
8. **Não foram criados limites de uso, controles de tempo ou ajustes de lembretes próprios para menores.** O efeito das sequências, percentuais e notificações precisa ser testado e, se necessário, redesenhado.
9. **A migration 12+ foi aplicada em produção e registrada na versão `20261228184252`.** Ela criou uma tabela privada sem registros, sem alterar contas, perfis ou dados existentes. O histórico de migrations antigas continua com divergências documentais; não reaplicar arquivos antigos nem executar `db push` até concluir um baseline completo.

## Proteções necessárias antes de declarar o MetaDay pronto para adolescentes (12 a 17 anos)

- Definir formalmente o controlador e a pessoa adulta responsável pela operação.
- Fazer avaliação documentada do melhor interesse e dos riscos por recurso e por faixa etária, inclusive os cenários da tabela acima.
- Definir bases legais por finalidade e, quando aplicável, implementar consentimento específico e destacado de responsável para crianças, com prova adequada, gestão de permissões e revogação.
- Determinar, com base no enquadramento e na orientação vigente da ANPD, como receber e validar sinais ou informações de idade sem coletar dados excessivos.
- Implementar privacidade e segurança por padrão, minimização de dados, linguagem adequada à idade e controles familiares proporcionais.
- Rever campos de texto, onboarding e suporte para evitar solicitar dados desnecessários ou sensíveis.
- Rever sequências, notificações, lembretes e métricas para evitar pressão e uso excessivo; oferecer pausa, limites e configurações fáceis.
- Definir retenção, exclusão, backups, tratamento de incidentes e canal de atendimento acessível.
- Validar hospedagem, fornecedores, suboperadores e mecanismo de transferência internacional.
- Testar tudo em projeto Supabase isolado e em cenários com perfis infantis/adolescentes antes de abrir acesso.

## Matriz inicial de dados a validar

| Dados | Finalidade no produto | Pendência |
|---|---|---|
| E-mail e autenticação | Criar e proteger a conta | Confirmar prazos de retenção e controles de recuperação |
| Nome de exibição | Personalizar a conta | Confirmar necessidade e opcionalidade |
| Hábitos, tarefas, metas e conclusões | Entregar organização e histórico | Evitar dados de terceiros e textos desnecessariamente íntimos |
| Respostas de onboarding | Configurar a experiência | Revisar cada pergunta, necessidade e possíveis inferências |
| Registros de hidratação | Recurso de acompanhamento pessoal | Rever retenção e evitar inferências ou orientação médica inadequada |
| Chamados de suporte | Responder solicitações e direitos LGPD | Limitar dados livres, acesso interno, prazo de resposta e retenção |
| Assinaturas push | Enviar lembretes solicitados | Documentar fornecedor, dados técnicos, conteúdo exibido e revogação |
| Aceites legais e autodeclaração 12+ | Registrar versões legais e a declaração mínima | Não são prova de identidade ou idade; rever retenção e base legal |

## Informações que o responsável adulto precisa preencher

- Nome/identificação do controlador e canal de contato válido para privacidade.
- Contato do encarregado, se designado, ou canal de comunicação aplicável.
- Mapa final de fornecedores/suboperadores e transferências internacionais.
- Tabela aprovada de bases legais e prazos de retenção por categoria de dado.
- Procedimento documentado para solicitações de titulares e incidentes.
- Avaliação de risco e melhor interesse, controles parentais e limites de uso adequados à faixa etária.

**Regra de publicação:** não anunciar o MetaDay como pronto para todas as idades. O fluxo proposto permite apenas que pessoas declarem ter 12 anos ou mais e bloqueia a opção abaixo de 12; a autodeclaração não garante a idade real. Não distinguir adolescentes de adultos exige proteções mais restritivas para todas as contas. A abertura pública ampla continua condicionada à avaliação técnica e jurídica dos itens aplicáveis.

## Fontes oficiais consultadas

- [Estatuto da Criança e do Adolescente, art. 2º](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm)
- [LGPD — Lei nº 13.709/2018, art. 14](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
- [Enunciado CD/ANPD nº 1/2023](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html)
- [ECA Digital — Lei nº 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm)
- [Guia da ANPD sobre mecanismos de aferição de idade, dezembro de 2026](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf)
