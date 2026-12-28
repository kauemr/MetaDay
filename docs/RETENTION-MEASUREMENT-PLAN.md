# Plano de medição de retenção do MetaDay

**Status:** proposta de produto; este documento não ativa coleta de dados.

## Objetivo

Descobrir se o MetaDay ajuda as pessoas a transformar intenção em uma rotina utilizável e sustentável. O objetivo não é maximizar tempo de tela, notificações abertas ou verificações repetidas.

## O que significa sucesso

Acompanhar, nesta ordem:

1. **Ativação:** uma pessoa que cria a conta consegue concluir a configuração inicial e registrar sua primeira ação útil (por exemplo, criar um hábito ou tarefa)?
2. **Retorno:** entre as pessoas que ativaram, quantas voltam em outro dia para consultar ou atualizar o próprio plano?
3. **Valor recorrente:** quantas conseguem completar ações em semanas diferentes, sem exigir uso diário?
4. **Retomada:** depois de um período sem abrir o app, a pessoa consegue entender o que está pendente e continuar sem culpa ou retrabalho?
5. **Qualidade:** erros, falhas de sincronização, lembretes não entregues e pedidos de suporte estão diminuindo?

Não usar DAU isolado, sequência de dias, duração de sessão ou quantidade de notificações como medida de sucesso. Uma rotina saudável pode incluir dias sem abrir o aplicativo.

## Definições para um futuro painel

| Indicador | Definição proposta | Interpretação |
| --- | --- | --- |
| Ativação | Percentual de novas contas que concluem onboarding e criam a primeira ação em até 7 dias | Mede se o início é compreensível |
| Retenção D1 | Percentual de contas ativadas que retornam em um dia posterior | Sinal inicial, não prova de hábito |
| Retenção D7 | Percentual de contas ativadas que retornam entre os dias 6 e 8 | Compara coortes de entrada |
| Retenção semanal | Percentual que retorna em pelo menos uma semana posterior | Evita exigir uso diário |
| Retomada | Percentual de contas inativas por um período que voltam e encontram o plano utilizável | Mede qualidade da reentrada |
| Confiabilidade | Taxa de falhas de sincronização, carregamento e notificações | Separa problema técnico de falta de interesse |

As janelas e denominadores devem ser fixados antes de comparar versões. Exibir sempre o tamanho da amostra e não tirar conclusões de grupos muito pequenos.

## Princípios de privacidade antes de instrumentar

- **Nenhuma telemetria nova está habilitada por este documento.**
- Não registrar títulos de hábitos, tarefas, metas, notas, horários pessoais, registros de hidratação ou conteúdo de suporte como eventos analíticos.
- Não usar pixels publicitários, fingerprinting, gravação de sessão ou rastreamento entre sites.
- Não criar perfis comportamentais, inferir saúde, religião, condição financeira ou outras características sensíveis.
- Não usar notificações, streaks, culpa, ranking ou urgência artificial para elevar métricas.
- Preferir contagens agregadas e janelas amplas. Se uma medição por conta for indispensável, documentar finalidade, base legal, acesso, prazo de retenção e mecanismo de exclusão antes da implementação.
- Não segmentar nem criar campanhas comportamentais para crianças ou adolescentes. A autodeclaração 12+ do cadastro não comprova idade.
- Não enviar dados pessoais para ferramentas externas de analytics sem avaliação de fornecedor, contratos, transferências e transparência adequadas.

## Plano de validação sem rastreamento adicional

1. Observar os indicadores operacionais que já existem, sem ampliar a coleta.
2. Fazer testes de usabilidade voluntários, com roteiro e consentimento apropriados, sem coletar dados pessoais desnecessários.
3. Registrar feedback qualitativo apenas quando a pessoa escolher enviá-lo; orientar a não incluir dados sensíveis.
4. Corrigir problemas de ativação, sincronização e clareza antes de considerar qualquer mecanismo de engajamento.
5. Só então decidir se um painel agregado é necessário e juridicamente apropriado.

## Decisões que precisam anteceder qualquer implementação de analytics

- Definir quem é o controlador e o contato de privacidade do serviço.
- Confirmar público pretendido, avaliação de melhor interesse e medidas aplicáveis a crianças e adolescentes.
- Documentar finalidade, base legal, transparência, retenção, direitos e fornecedores.
- Definir se métricas podem ser calculadas sem identificadores persistentes.
- Revisar a implementação e os controles de acesso antes de habilitar coleta em produção.

## Próxima prioridade de produto

Manter o ciclo principal simples: capturar uma tarefa rapidamente, escolher uma prioridade realista, registrar o que avançou e reorganizar o restante. A revisão diária deve continuar opcional e acolhedora. A próxima melhoria deve ser escolhida a partir de problemas observados em testes de uso, não de suposições sobre o comportamento das pessoas.
