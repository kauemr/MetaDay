const STARTER_HABIT_SUGGESTIONS = Object.freeze({
  'Organizar minha rotina': 'Escolher três prioridades para hoje',
  'Ter mais foco e concentração': 'Dedicar 10 minutos a uma única atividade',
  'Melhorar nos estudos': 'Revisar um assunto por 10 minutos',
  'Criar hábitos saudáveis': 'Fazer uma pausa consciente durante o dia',
  'Melhorar meu condicionamento e disposição': 'Fazer uma pausa para se movimentar',
  'Dormir melhor': 'Reservar alguns minutos para desacelerar à noite',
  'Desenvolvimento pessoal': 'Ler algumas páginas de algo que me interessa'
});

export function getSuggestedStarterHabit(mainGoal) {
  return STARTER_HABIT_SUGGESTIONS[mainGoal] || 'Escolher uma prioridade para hoje';
}
