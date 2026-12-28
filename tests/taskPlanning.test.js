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
