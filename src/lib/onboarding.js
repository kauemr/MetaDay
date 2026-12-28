const STARTER_HABIT_SUGGESTIONS = Object.freeze({
  'Organizar minha rotina': 'Anotar uma prioridade para hoje',
  'Ter mais foco e concentração': 'Focar em uma atividade por 5 minutos',
  'Melhorar nos estudos': 'Revisar um assunto por 5 minutos',
  'Criar hábitos saudáveis': 'Fazer uma pausa consciente durante o dia',
  'Melhorar meu condicionamento e disposição': 'Fazer uma pausa para se movimentar',
  'Dormir melhor': 'Reservar alguns minutos para desacelerar à noite',
  'Desenvolvimento pessoal': 'Ler algumas páginas de algo que me interessa'
});

export function getSuggestedStarterHabit(mainGoal) {
  return STARTER_HABIT_SUGGESTIONS[mainGoal] || 'Escolher uma prioridade para hoje';
}
