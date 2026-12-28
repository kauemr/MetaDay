# Pesquisa de produto e crescimento — MetaDay

**Data:** 28 de dezembro de 2026  
**Escopo:** comparação de produtos públicos de hábitos, tarefas e planejamento; revisão do fluxo de ativação, da demonstração e da apresentação comercial do MetaDay.

## 1. Método e limite da análise

Esta é uma comparação de produtos representativos, não uma auditoria literal de todos os aplicativos existentes. Foram consideradas páginas oficiais, listagens públicas das lojas e discussões de usuários. Recursos e avaliações públicas ajudam a identificar padrões, mas não provam, isoladamente, que um recurso específico causou crescimento, receita ou retenção.

## 2. Padrões encontrados

| Produto | Evidência pública observada | Aprendizado aplicável |
|---|---|---|
| Todoist | Captura rápida, tarefas recorrentes, prioridades, lembretes, múltiplas visualizações e Karma/progresso. O Google Play apresenta mais de 50 milhões de downloads. | Reduzir o esforço para registrar algo e tornar o próximo passo visível. |
| TickTick | Reúne tarefas, calendário, listas e hábitos; a página de planos distingue bem o acesso gratuito das ferramentas Premium. | Conectar planejamento e hábitos sem tornar a configuração excessivamente complexa. |
| Fabulous | Apresenta rotinas graduais, orientação e conteúdo de formação de hábitos; sua página institucional informa origem no ambiente de pesquisa comportamental da Duke University. | Transformar objetivos grandes em começos pequenos e progressivos. |
| Habitica | Combina hábitos e tarefas com recompensas, desafios e recursos de grupo. Usuários relatam valor em progresso visível e responsabilidade social, mas também mencionam que a experiência pode ser difícil de começar. | Reforço positivo pode ajudar, mas deve ser opcional e não substituir a simplicidade. |
| HabitNow | O Google Play brasileiro apresenta mais de 5 milhões de downloads e avaliação pública alta; o produto combina tarefas, hábitos e agendamentos. | Uma proposta combinada funciona melhor quando o uso diário continua direto. |
| Streaks | A listagem da App Store destaca frequência flexível, lembretes ajustados ao comportamento e integração com dados do ecossistema Apple. | Personalização e lembretes relevantes são mais úteis do que avisos genéricos em excesso. |

### Síntese da pesquisa

1. **A captura precisa ser rápida.** Se anotar uma tarefa exige muitas decisões, a pessoa adia o registro.
2. **O produto precisa indicar por onde começar.** Uma lista extensa sem uma próxima ação clara aumenta a sensação de sobrecarga.
3. **O progresso deve ser fácil de entender.** Acompanhamento, objetivos e feedback aparecem com frequência nas intervenções digitais estudadas.
4. **A personalização deve ajudar, não virar uma barreira.** Uma configuração longa antes da primeira ação atrasa o momento em que a pessoa percebe o valor do produto.
5. **Lembretes precisam ser controláveis.** Frequência, período e opção de desligar são importantes para preservar a confiança.
6. **A monetização deve corresponder a valor real.** O relatório State of Subscription Apps 2026, da RevenueCat, mostra diferenças entre modelos de acesso e reforça a importância do onboarding e da clareza de valor. Esses números são referências agregadas do setor, não uma previsão para o MetaDay.

## 3. O que foi aplicado nesta entrega

### Ativação e primeiro uso
- O questionário inicial foi reduzido de nove para quatro etapas.
- A configuração mantém as respostas relevantes para personalizar o planejamento: objetivo, principal dificuldade, tempo disponível e período do dia.
- Quando a pessoa ainda não tem hábitos, o plano diário apresenta uma sugestão pequena relacionada ao objetivo escolhido.
- A sugestão só é adicionada depois de um clique explícito; a pessoa pode preferir criar seu próprio hábito.

### Confiança e privacidade
- A demonstração temporária agora mantém tarefas apenas na memória da sessão.
- A gravação de tarefas da demonstração no `localStorage` foi removida.
- O texto de estado passou a dizer “Somente nesta sessão”.
- O teste de navegador verifica que os itens de demonstração desaparecem depois de recarregar a página, de acordo com o aviso de privacidade já apresentado.

### Posicionamento e conversão
- A página de apresentação explica o fluxo real do MetaDay: capturar, escolher o que cabe hoje, acompanhar e revisar.
- Os recursos são descritos a partir de resultados de uso, em vez de uma lista genérica de funcionalidades.
- A página de planos destaca a caixa de entrada e o planejamento diário no Free e reserva para o Premium apenas benefícios implementados.
- Os preços continuam identificados como planejados. Não foi ativado checkout nem cobrança.

## 4. O que deliberadamente não foi adicionado

- Nenhum depoimento, número de usuários, taxa de sucesso ou avaliação inventada.
- Nenhuma promessa de que o aplicativo transforma a vida ou garante resultados.
- Nenhum paywall rígido antes de a pessoa experimentar o produto.
- Nenhuma sequência punitiva, ranking público ou competição social obrigatória.
- Nenhum rastreamento comportamental novo ou envio de hábitos e objetivos a serviços de análise externos.

A prioridade é construir confiança e utilidade recorrente. Como o MetaDay pode receber adolescentes, qualquer futura medição de comportamento, personalização avançada, recurso social ou campanha de assinatura precisa passar por revisão de privacidade e proteção de dados apropriada antes de ser lançada.

## 5. Métricas recomendadas para uma próxima fase

Depois de revisão de privacidade, definição de finalidade, retenção e controles adequados, acompanhar apenas o mínimo necessário para responder:

- **Ativação:** quantas pessoas concluem uma primeira ação útil (criar uma tarefa ou hábito).
- **Retorno:** quantas voltam no dia seguinte e na semana seguinte.
- **Valor recorrente:** quantas usam o plano diário ou o resumo semanal.
- **Qualidade:** quantas conseguem concluir tarefas sem erros, perda de dados ou notificações indesejadas.
- **Monetização:** apenas quando o checkout estiver pronto, medir conversão, cancelamento e renovação com explicação transparente.

Não se deve interpretar essas métricas como prova de melhoria sem comparar períodos e segmentos de forma ética, agregada e minimizada.

## 6. Fontes consultadas

- Todoist — [Features](https://www.todoist.com/features), [Karma](https://www.todoist.com/karma) e [Build Habits](https://www.todoist.com/habit-forming).
- TickTick — [Upgrade / Free and Premium](https://ticktick.com/upgrade).
- Fabulous — [The science of Fabulous](https://thefabulous.co/).
- Habitica — [Features and social productivity](https://habitica.com/static/features).
- HabitNow — [Google Play Brasil](https://play.google.com/store/apps/details/?hl=pt-BR&id=com.habitnow).
- Streaks — [App Store](https://apps.apple.com/us/app/streaks/id963034692).
- RevenueCat — [State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps).
- RevenueCat — [Designing a freemium tier](https://www.revenuecat.com/blog/growth/freemium-tier-design).
- Journal of Medical Internet Research — [Digital Behavior Change Intervention Designs for Habit Formation: Systematic Review](https://www.jmir.org/2024/1/e54375).
- Comunidade Habitica — [What’s keeping you on Habitica today?](https://www.reddit.com/r/habitica/comments/1beu8lh).

---

**Conclusão:** o MetaDay já tinha uma base ampla de funcionalidades. A oportunidade mais urgente não era adicionar mais módulos, mas reduzir a distância entre cadastro, primeira ação e retorno semanal — e explicar essa proposta de forma objetiva e honesta.
