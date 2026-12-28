import test from 'node:test';
import assert from 'node:assert/strict';
import { getTaskBucket, getTasksForView, sortPlanningTasks } from '../src/lib/taskPlanning.js';

const day = '2026-12-26';

test('classifica tarefas na caixa de entrada, hoje, atrasadas, futuras e concluídas', () => {
  assert.equal(getTaskBucket({ status: 'open', due_date: null }, day), 'inbox');
  assert.equal(getTaskBucket({ status: 'open', due_date: day }, day), 'today');
  assert.equal(getTaskBucket({ status: 'open', due_date: '2026-12-25' }, day), 'overdue');
  assert.equal(getTaskBucket({ status: 'open', due_date: '2026-12-27' }, day), 'upcoming');
  assert.equal(getTaskBucket({ status: 'completed', due_date: day }, day), 'completed');
});

test('a visão de hoje inclui tarefas atrasadas, mas não tarefas futuras ou da caixa', () => {
  const tasks = [
    { id: 'inbox', status: 'open', due_date: null },
    { id: 'today', status: 'open', due_date: day },
    { id: 'late', status: 'open', due_date: '2026-12-24' },
    { id: 'future', status: 'open', due_date: '2026-12-28' },
    { id: 'done', status: 'completed', due_date: day }
  ];
  assert.deepEqual(getTasksForView(tasks, 'today', day).map(task => task.id).sort(), ['late', 'today']);
});

test('ordena prioridades altas antes das médias e baixas', () => {
  const ordered = sortPlanningTasks([
    { id: 'low', priority: 'low', due_date: day },
    { id: 'high', priority: 'high', due_date: day },
    { id: 'medium', priority: 'medium', due_date: day }
  ]);
  assert.deepEqual(ordered.map(task => task.id), ['high', 'medium', 'low']);
});

test('resumo diário conta tarefas concluídas hoje e separa pendências de hoje e atrasadas', async () => {
  const { getDailyReviewSummary } = await import('../src/lib/taskPlanning.js');
  const summary = getDailyReviewSummary([
    { id: 'done-today', status: 'completed', completed_at: '2026-12-26T15:00:00.000Z', due_date: day },
    { id: 'done-yesterday', status: 'completed', completed_at: '2026-12-25T15:00:00.000Z', due_date: day },
    { id: 'open-today', status: 'open', due_date: day },
    { id: 'open-overdue', status: 'open', due_date: '2026-12-24' },
    { id: 'inbox', status: 'open', due_date: null },
    { id: 'upcoming', status: 'open', due_date: '2026-12-27' },
    { id: 'completed-no-date', status: 'completed', completed_at: null, due_date: day }
  ], day);

  assert.equal(summary.completedTasksToday, 1);
  assert.equal(summary.pendingCount, 2);
  assert.deepEqual(summary.pendingTasks.map(task => task.id).sort(), ['open-overdue', 'open-today']);
});

test('resumo diário aceita listas vazias e datas de conclusão inválidas com segurança', async () => {
  const { getDailyReviewSummary } = await import('../src/lib/taskPlanning.js');
  assert.deepEqual(getDailyReviewSummary(null, day), {
    completedTasksToday: 0,
    pendingTasks: [],
    pendingCount: 0
  });
  assert.equal(getDailyReviewSummary([
    { status: 'completed', completed_at: 'not-a-date' }
  ], day).completedTasksToday, 0);
});
