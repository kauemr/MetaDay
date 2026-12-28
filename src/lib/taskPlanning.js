import { dateKey } from './date.js';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export function getTaskBucket(task, dayStamp) {
  if (task.status === 'completed') return 'completed';
  if (!task.due_date) return 'inbox';
  if (task.due_date < dayStamp) return 'overdue';
  if (task.due_date === dayStamp) return 'today';
  return 'upcoming';
}

export function sortPlanningTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const priorityDifference = (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1);
    if (priorityDifference) return priorityDifference;

    const dateA = a.due_date || '9999-12-31';
    const dateB = b.due_date || '9999-12-31';
    if (dateA !== dateB) return dateA.localeCompare(dateB);

    const timeA = a.scheduled_time || '99:99';
    const timeB = b.scheduled_time || '99:99';
    if (timeA !== timeB) return timeA.localeCompare(timeB);

    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  });
}

export function getTasksForView(tasks, view, dayStamp) {
  const filtered = tasks.filter(task => {
    const bucket = getTaskBucket(task, dayStamp);
    if (view === 'today') return bucket === 'today' || bucket === 'overdue';
    if (view === 'inbox') return bucket === 'inbox';
    if (view === 'upcoming') return bucket === 'upcoming';
    if (view === 'completed') return bucket === 'completed';
    return false;
  });
  return sortPlanningTasks(filtered);
}

export function getDailyReviewSummary(tasks, dayStamp) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const pendingTasks = safeTasks.filter(task =>
    task.status === 'open' && Boolean(task.due_date) && task.due_date <= dayStamp
  );
  const completedTasksToday = safeTasks.filter(task => {
    if (task.status !== 'completed' || !task.completed_at) return false;
    const completedAt = new Date(task.completed_at);
    return !Number.isNaN(completedAt.getTime()) && dateKey(completedAt) === dayStamp;
  }).length;

  return {
    completedTasksToday,
    pendingTasks,
    pendingCount: pendingTasks.length
  };
}
