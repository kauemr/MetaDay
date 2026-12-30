import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarDays, Check, Clock3, Inbox, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { getDailyReviewSummary, getTaskBucket, getTasksForView } from '../lib/taskPlanning.js';

const EMPTY_DRAFT = {
  title: '',
  due_date: '',
  scheduled_time: '',
  estimated_minutes: '',
  priority: 'medium',
  reminder_enabled: false,
  reminder_minutes_before: '10',
  toInbox: false
};

function shiftDate(date, amount) {
  const value = new Date(date + 'T12:00:00');
  value.setDate(value.getDate() + amount);
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, '0'),
    String(value.getDate()).padStart(2, '0')
  ].join('-');
}

function localTimezone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'; }
  catch { return 'America/Sao_Paulo'; }
}

function formatDate(date) {
  if (!date) return 'Caixa de entrada';
  return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short'
  }).replace('.', '');
}

const PRIORITY_LABELS = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa'
};

export default function TaskHub({ supabase, user, mode, dayStamp, completedHabits = 0, totalHabits = 0, pushEnabled = false, pushBusy = false, onEnablePush = () => {} }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState('');
  const [title, setTitle] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT, due_date: dayStamp });
  const [filter, setFilter] = useState('today');
  const [editingTask, setEditingTask] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);

  const cloudMode = mode === 'cloud' && Boolean(user?.id) && Boolean(supabase);

  useEffect(() => {
    setDraft(current => current.toInbox ? current : { ...current, due_date: dayStamp });
  }, [dayStamp]);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setTasks([]);
      setError('');
      if (cloudMode) {
        const { data, error: loadError } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!active) return;
        if (loadError) {
          setTasks([]);
          setError('Não foi possível carregar suas tarefas. Confira se a atualização de tarefas do MetaDay já foi aplicada ao banco.');
        } else {
          setTasks(data || []);
        }
      } else {
        setTasks([]);
      }
      if (active) setLoading(false);
    }

    loadTasks();
    return () => { active = false; };
  }, [cloudMode, mode, supabase, user?.id]);

  const openToday = useMemo(
    () => tasks.filter(task => task.status === 'open' && task.due_date && task.due_date <= dayStamp).length,
    [tasks, dayStamp]
  );
  const inboxCount = useMemo(
    () => tasks.filter(task => task.status === 'open' && !task.due_date).length,
    [tasks]
  );
  const upcomingCount = useMemo(
    () => tasks.filter(task => task.status === 'open' && task.due_date > dayStamp).length,
    [tasks, dayStamp]
  );
  const completedCount = useMemo(
    () => tasks.filter(task => task.status === 'completed').length,
    [tasks]
  );
  const visibleTasks = useMemo(
    () => getTasksForView(tasks, filter, dayStamp),
    [tasks, filter, dayStamp]
  );
  const dailyReview = useMemo(
    () => getDailyReviewSummary(tasks, dayStamp),
    [tasks, dayStamp]
  );

  function saveDemo(nextTasks) {
    // A demonstração é temporária: mantém tarefas apenas no estado React desta sessão.
    setTasks(nextTasks);
  }

  async function createTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Digite o nome da tarefa para continuar.');
      return;
    }
    if (draft.reminder_enabled && (draft.toInbox || !draft.due_date || !draft.scheduled_time)) {
      setError('Para programar um lembrete, escolha uma data e um horário para a tarefa.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    const payload = {
      title: cleanTitle,
      due_date: draft.toInbox ? null : (draft.due_date || dayStamp),
      scheduled_time: draft.toInbox ? null : (draft.scheduled_time || null),
      estimated_minutes: draft.estimated_minutes ? Number(draft.estimated_minutes) : null,
      priority: draft.priority,
      status: 'open',
      reminder_enabled: Boolean(draft.reminder_enabled && !draft.toInbox),
      reminder_minutes_before: Number(draft.reminder_minutes_before) || 10,
      reminder_timezone: localTimezone(),
      reminder_sent_at: null,
      reminder_claimed_at: null
    };

    if (cloudMode) {
      const { data: created, error: createError } = await supabase
        .from('tasks')
        .insert({ ...payload, user_id: user.id })
        .select('*')
        .single();

      if (createError) {
        setError('Não foi possível salvar a tarefa. Tente novamente.');
        setSaving(false);
        return;
      }
      setTasks(current => [created, ...current]);
    } else {
      const created = {
        ...payload,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        completed_at: null
      };
      saveDemo([created, ...tasks]);
    }

    setTitle('');
    setDraft({ ...EMPTY_DRAFT, due_date: dayStamp });
    setDetailsOpen(false);
    const destination = !payload.due_date ? 'inbox' : payload.due_date > dayStamp ? 'upcoming' : 'today';
    setFilter(destination);
    setMessage(destination === 'upcoming' ? 'Tarefa adicionada às próximas atividades.' : destination === 'today' ? 'Tarefa adicionada ao seu dia.' : 'Tarefa guardada na caixa de entrada.');
    setSaving(false);
  }

  async function updateTask(task, changes) {
    setBusyTaskId(task.id);
    setError('');
    setMessage('');
    const sameTime = (value) => value ? String(value).slice(0, 5) : null;
    const scheduleChanged =
      (Object.prototype.hasOwnProperty.call(changes, 'due_date') && (changes.due_date || null) !== (task.due_date || null)) ||
      (Object.prototype.hasOwnProperty.call(changes, 'scheduled_time') && sameTime(changes.scheduled_time) !== sameTime(task.scheduled_time)) ||
      (Object.prototype.hasOwnProperty.call(changes, 'reminder_enabled') && Boolean(changes.reminder_enabled) !== Boolean(task.reminder_enabled)) ||
      (Object.prototype.hasOwnProperty.call(changes, 'reminder_minutes_before') && Number(changes.reminder_minutes_before) !== Number(task.reminder_minutes_before || 10)) ||
      (Object.prototype.hasOwnProperty.call(changes, 'reminder_timezone') && changes.reminder_timezone !== task.reminder_timezone);
    const payload = {
      ...changes,
      ...(scheduleChanged || (changes.status === 'open' && task.status !== 'open')
        ? { reminder_sent_at: null, reminder_claimed_at: null }
        : {}),
      updated_at: new Date().toISOString()
    };

    if (cloudMode) {
      const { data: updated, error: updateError } = await supabase
        .from('tasks')
        .update(payload)
        .eq('id', task.id)
        .eq('user_id', user.id)
        .select('*')
        .single();

      if (updateError) {
        setError('Não foi possível atualizar esta tarefa. Tente novamente.');
        setBusyTaskId('');
        return false;
      }
      setTasks(current => current.map(item => item.id === task.id ? updated : item));
    } else {
      const updated = { ...task, ...payload };
      saveDemo(tasks.map(item => item.id === task.id ? updated : item));
    }

    setBusyTaskId('');
    setMessage('Tarefa atualizada.');
    return true;
  }

  async function toggleCompleted(task) {
    const completing = task.status !== 'completed';
    const success = await updateTask(task, {
      status: completing ? 'completed' : 'open',
      completed_at: completing ? new Date().toISOString() : null
    });
    if (success && !completing) {
      const destination = !task.due_date ? 'inbox' : task.due_date > dayStamp ? 'upcoming' : 'today';
      setFilter(destination);
    }
  }

  async function moveTask(task) {
    const nextDate = task.due_date ? shiftDate(task.due_date, 1) : dayStamp;
    const success = await updateTask(task, {
      due_date: nextDate,
      scheduled_time: task.scheduled_time || null
    });
    if (success) setFilter(nextDate > dayStamp ? 'upcoming' : 'today');
  }

  async function movePendingTasksToTomorrow() {
    const pending = dailyReview.pendingTasks;
    if (!pending.length || reviewBusy) return;

    setReviewBusy(true);
    setError('');
    setMessage('');
    const tomorrow = shiftDate(dayStamp, 1);
    const updatedAt = new Date().toISOString();

    try {
      if (cloudMode) {
        const ids = pending.map(task => task.id);
        const { data: updatedRows, error: updateError } = await supabase
          .from('tasks')
          .update({ due_date: tomorrow, reminder_sent_at: null, reminder_claimed_at: null, updated_at: updatedAt })
          .eq('user_id', user.id)
          .in('id', ids)
          .select('*');

        if (updateError) throw updateError;
        const updatedById = new Map((updatedRows || []).map(task => [task.id, task]));
        setTasks(current => current.map(task => updatedById.get(task.id) || task));
      } else {
        const pendingIds = new Set(pending.map(task => task.id));
        setTasks(current => current.map(task => pendingIds.has(task.id)
          ? { ...task, due_date: tomorrow, reminder_sent_at: null, reminder_claimed_at: null, updated_at: updatedAt }
          : task));
      }

      setFilter('upcoming');
      setMessage(
        pending.length === 1
          ? '1 tarefa foi organizada para amanhã. Você pode editar a data quando precisar.'
          : `${pending.length} tarefas foram organizadas para amanhã. Você pode editar as datas quando precisar.`
      );
      setReviewOpen(true);
    } catch {
      setError('Não foi possível organizar as tarefas para amanhã. Nenhuma tarefa foi removida; tente novamente.');
    } finally {
      setReviewBusy(false);
    }
  }

  async function removeTask(task) {
    setBusyTaskId(task.id);
    setError('');
    if (cloudMode) {
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', task.id)
        .eq('user_id', user.id);

      if (deleteError) {
        setError('Não foi possível excluir esta tarefa. Tente novamente.');
        setBusyTaskId('');
        return;
      }
    }
    const next = tasks.filter(item => item.id !== task.id);
    saveDemo(next);
    setBusyTaskId('');
    setMessage('Tarefa removida.');
  }

  function beginEdit(task) {
    setEditingTask(task.id);
    setEditDraft({
      title: task.title,
      due_date: task.due_date || '',
      scheduled_time: task.scheduled_time ? String(task.scheduled_time).slice(0, 5) : '',
      estimated_minutes: task.estimated_minutes ? String(task.estimated_minutes) : '',
      priority: task.priority || 'medium',
      reminder_enabled: Boolean(task.reminder_enabled),
      reminder_minutes_before: String(task.reminder_minutes_before || 10)
    });
    setError('');
    setMessage('');
  }

  async function saveEdit(event, task) {
    event.preventDefault();
    const cleanTitle = editDraft?.title?.trim();
    if (!cleanTitle) {
      setError('O nome da tarefa não pode ficar vazio.');
      return;
    }
    if (editDraft.reminder_enabled && (!editDraft.due_date || !editDraft.scheduled_time)) {
      setError('Para programar um lembrete, escolha uma data e um horário para a tarefa.');
      return;
    }
    const success = await updateTask(task, {
      title: cleanTitle,
      due_date: editDraft.due_date || null,
      scheduled_time: editDraft.due_date ? (editDraft.scheduled_time || null) : null,
      estimated_minutes: editDraft.estimated_minutes ? Number(editDraft.estimated_minutes) : null,
      priority: editDraft.priority,
      reminder_enabled: Boolean(editDraft.reminder_enabled),
      reminder_minutes_before: Number(editDraft.reminder_minutes_before) || 10,
      reminder_timezone: localTimezone()
    });
    if (success) {
      const destination = !editDraft.due_date ? 'inbox' : editDraft.due_date > dayStamp ? 'upcoming' : 'today';
      setFilter(destination);
      setEditingTask(null);
      setEditDraft(null);
    }
  }

  return (
    <section className="task-hub" aria-label="Organização de tarefas">
      <div className="task-hub-heading">
        <div>
          <p className="eyebrow">ORGANIZAÇÃO SEM COMPLICAÇÃO</p>
          <h3>Tarefas do seu dia</h3>
          <p>Anote rapidamente. Depois, ajuste a data e a prioridade quando precisar.</p>
        </div>
        <div className="task-hub-total">
          <strong>{openToday}</strong>
          <span>no dia</span>
        </div>
      </div>

      <form className="task-compose" onSubmit={createTask}>
        <div className="task-compose-main">
          <input
            value={title}
            onChange={event => setTitle(event.target.value)}
            maxLength={140}
            placeholder="O que você precisa fazer?"
            aria-label="Nome da nova tarefa"
            required
          />
          <button className="task-add-button" type="submit" aria-label="Adicionar tarefa" disabled={saving}>
            <Plus size={17}/><span>{saving ? 'Salvando...' : 'Adicionar'}</span>
          </button>
        </div>

        <div className="task-compose-tools">
          <button type="button" className="task-detail-toggle" onClick={() => setDetailsOpen(open => !open)}>
            {detailsOpen ? <X size={14}/> : <Clock3 size={14}/>}
            {detailsOpen ? 'Fechar detalhes' : 'Adicionar data, duração e prioridade'}
          </button>
          <label className="task-inbox-check">
            <input
              type="checkbox"
              checked={draft.toInbox}
              onChange={event => setDraft(current => ({ ...current, toInbox: event.target.checked, reminder_enabled: event.target.checked ? false : current.reminder_enabled }))}
            />
            <span>Guardar na caixa de entrada</span>
          </label>
        </div>

        {detailsOpen && (
          <div className="task-compose-details">
            <label>Data
              <input
                type="date"
                value={draft.due_date}
                disabled={draft.toInbox}
                onChange={event => setDraft(current => ({ ...current, due_date: event.target.value }))}
              />
            </label>
            <label>Horário
              <input
                type="time"
                value={draft.scheduled_time}
                disabled={draft.toInbox}
                onChange={event => setDraft(current => ({ ...current, scheduled_time: event.target.value }))}
              />
            </label>
            <label>Duração
              <select
                value={draft.estimated_minutes}
                onChange={event => setDraft(current => ({ ...current, estimated_minutes: event.target.value }))}
              >
                <option value="">Não definida</option>
                {[5, 10, 15, 20, 25, 30, 45, 60, 90, 120].map(value => <option key={value} value={value}>{value} min</option>)}
              </select>
            </label>
            <label>Prioridade
              <select
                value={draft.priority}
                onChange={event => setDraft(current => ({ ...current, priority: event.target.value }))}
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
            </label>
          </div>
        )}
        {detailsOpen && (
          <div className="task-reminder-settings">
            <label className="task-reminder-check">
              <input type="checkbox" checked={draft.reminder_enabled} disabled={!cloudMode || draft.toInbox}
                onChange={event => setDraft(current => ({ ...current, reminder_enabled: event.target.checked }))}/>
              <span>Receber lembrete desta tarefa</span>
            </label>
            {draft.reminder_enabled && <>
              <label className="task-reminder-before-label">Avisar
                <select value={draft.reminder_minutes_before} onChange={event => setDraft(current => ({ ...current, reminder_minutes_before: event.target.value }))}>
                  <option value="5">5 minutos antes</option><option value="10">10 minutos antes</option>
                  <option value="15">15 minutos antes</option><option value="30">30 minutos antes</option>
                </select>
              </label>
              <span className="task-reminder-hint">Defina uma data e um horário para programar o aviso.</span>
              {!pushEnabled && <div className="task-reminder-activation">
                <span>Ative as notificações neste dispositivo para receber avisos mesmo com o MetaDay fechado.</span>
                <button type="button" onClick={onEnablePush} disabled={pushBusy}>{pushBusy ? 'Ativando...' : 'Ativar notificações'}</button>
              </div>}
            </>}
            {!cloudMode && <span className="task-reminder-hint">Os lembretes ficam disponíveis quando você entra na sua conta.</span>}
          </div>
        )}
      </form>

      <div className="task-hub-toolbar">
        <div className="task-filter-tabs" role="tablist" aria-label="Filtrar tarefas">
          {[
            { id: 'today', label: 'Hoje', count: openToday },
            { id: 'inbox', label: 'Caixa de entrada', count: inboxCount },
            { id: 'upcoming', label: 'Próximas', count: upcomingCount },
            { id: 'completed', label: 'Concluídas', count: completedCount }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={filter === tab.id ? 'active' : ''}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}<span>{tab.count}</span>
            </button>
          ))}
        </div>
        <span className="task-hub-storage">{cloudMode ? 'Sincronizado na sua conta' : mode === 'demo' ? 'Somente nesta sessão' : 'Salvo neste dispositivo'}</span>
      </div>

      {error && <p className="task-hub-feedback error" role="alert">{error}</p>}
      {message && !error && <p className="task-hub-feedback success" role="status">{message}</p>}

      {loading ? (
        <div className="task-hub-empty">Carregando suas tarefas...</div>
      ) : visibleTasks.length ? (
        <div className="task-list">
          {visibleTasks.map(task => {
            const bucket = getTaskBucket(task, dayStamp);
            const dateLabel = bucket === 'overdue' ? 'Atrasada · ' + formatDate(task.due_date) : formatDate(task.due_date);
            return (
              <article className={'task-card' + (task.status === 'completed' ? ' is-complete' : '')} key={task.id}>
                {editingTask === task.id ? (
                  <form className="task-edit-form" onSubmit={event => saveEdit(event, task)}>
                    <input
                      className="task-edit-title"
                      value={editDraft.title}
                      maxLength={140}
                      onChange={event => setEditDraft(current => ({ ...current, title: event.target.value }))}
                      aria-label="Nome da tarefa"
                      required
                    />
                    <div className="task-edit-fields">
                      <label>Data
                        <input type="date" value={editDraft.due_date} onChange={event => setEditDraft(current => ({ ...current, due_date: event.target.value }))}/>
                      </label>
                      <label>Horário
                        <input type="time" value={editDraft.scheduled_time} onChange={event => setEditDraft(current => ({ ...current, scheduled_time: event.target.value }))}/>
                      </label>
                      <label>Duração
                        <select value={editDraft.estimated_minutes} onChange={event => setEditDraft(current => ({ ...current, estimated_minutes: event.target.value }))}>
                          <option value="">Não definida</option>
                          {[5, 10, 15, 20, 25, 30, 45, 60, 90, 120].map(value => <option key={value} value={value}>{value} min</option>)}
                        </select>
                      </label>
                      <label>Prioridade
                        <select value={editDraft.priority} onChange={event => setEditDraft(current => ({ ...current, priority: event.target.value }))}>
                          <option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option>
                        </select>
                      </label>
                    </div>
                    <div className="task-reminder-settings task-reminder-settings-edit">
                      <label className="task-reminder-check">
                        <input type="checkbox" checked={editDraft.reminder_enabled}
                          onChange={event => setEditDraft(current => ({ ...current, reminder_enabled: event.target.checked }))}/>
                        <span>Receber lembrete desta tarefa</span>
                      </label>
                      {editDraft.reminder_enabled && <>
                        <label className="task-reminder-before-label">Avisar
                          <select value={editDraft.reminder_minutes_before} onChange={event => setEditDraft(current => ({ ...current, reminder_minutes_before: event.target.value }))}>
                            <option value="5">5 minutos antes</option><option value="10">10 minutos antes</option>
                            <option value="15">15 minutos antes</option><option value="30">30 minutos antes</option>
                          </select>
                        </label>
                        {!pushEnabled && <div className="task-reminder-activation">
                          <span>Ative as notificações neste dispositivo para receber avisos mesmo com o MetaDay fechado.</span>
                          <button type="button" onClick={onEnablePush} disabled={pushBusy}>{pushBusy ? 'Ativando...' : 'Ativar notificações'}</button>
                        </div>}
                      </>}
                    </div>
                    <div className="task-edit-actions">
                      <button type="submit" className="task-edit-save">Salvar alterações</button>
                      <button type="button" className="task-edit-cancel" onClick={() => { setEditingTask(null); setEditDraft(null); }}>Cancelar</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      className="task-check-button"
                      onClick={() => toggleCompleted(task)}
                      disabled={busyTaskId === task.id}
                      aria-label={task.status === 'completed' ? 'Reabrir tarefa' : 'Concluir tarefa'}
                    >
                      {task.status === 'completed' && <Check size={15}/>}
                    </button>
                    <div className="task-card-content">
                      <strong>{task.title}</strong>
                      <div className="task-card-meta">
                        <span className={'task-date-tag' + (bucket === 'overdue' ? ' overdue' : '')}>
                          <CalendarDays size={12}/>{dateLabel}
                        </span>
                        {task.scheduled_time && <span><Clock3 size={12}/>{String(task.scheduled_time).slice(0,5)}</span>}
                        {task.estimated_minutes && <span>{task.estimated_minutes} min</span>}
                        <span className={'task-priority-tag ' + (task.priority || 'medium')}>{PRIORITY_LABELS[task.priority] || 'Média'}</span>
                        {task.reminder_enabled && <span className="task-reminder-tag"><Bell size={12}/> Aviso {task.reminder_minutes_before || 10} min antes</span>}
                      </div>
                    </div>
                    <div className="task-card-actions">
                      {task.status === 'open' && (
                        <button type="button" onClick={() => moveTask(task)} disabled={busyTaskId === task.id} aria-label={task.due_date ? 'Adiar um dia' : 'Planejar para hoje'} title={task.due_date ? 'Adiar um dia' : 'Planejar para hoje'}>
                          <RotateCcw size={14}/><span>{task.due_date ? 'Adiar' : 'Planejar'}</span>
                        </button>
                      )}
                      <button type="button" onClick={() => beginEdit(task)} disabled={busyTaskId === task.id} aria-label="Editar tarefa" title="Editar tarefa"><Pencil size={14}/></button>
                      <button type="button" className="task-delete-button" onClick={() => removeTask(task)} disabled={busyTaskId === task.id} aria-label="Excluir tarefa" title="Excluir tarefa"><Trash2 size={14}/></button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="task-hub-empty">
          <span className="task-empty-icon">{filter === 'inbox' ? <Inbox size={20}/> : <CalendarDays size={20}/>}</span>
          <strong>
            {filter === 'today' ? 'Seu dia está livre de tarefas.' : filter === 'inbox' ? 'Sua caixa de entrada está vazia.' : filter === 'upcoming' ? 'Nenhuma tarefa futura por enquanto.' : 'Ainda não há tarefas concluídas.'}
          </strong>
          <p>
            {filter === 'today' ? 'Adicione uma tarefa ou escolha algo da sua caixa de entrada para planejar.' : filter === 'inbox' ? 'Anote aqui algo que precisa fazer, mesmo sem decidir a data.' : filter === 'upcoming' ? 'Tarefas com data futura aparecerão nesta área.' : 'Quando concluir uma tarefa, ela ficará registrada aqui.'}
          </p>
          {filter === 'inbox' && inboxCount > 0 && <button type="button" onClick={() => setFilter('today')}>Ver tarefas de hoje</button>}
        </div>
      )}
      {!loading && (
        <section className="daily-review-card" aria-label="Revisão do dia">
          <div className="daily-review-heading">
            <div>
              <p className="eyebrow">UM FECHAMENTO LEVE</p>
              <h4>O que avançou hoje?</h4>
              <p>Veja o que você concluiu e deixe o próximo dia mais organizado, sem precisar resolver tudo agora.</p>
            </div>
            <button
              type="button"
              className="daily-review-toggle"
              aria-expanded={reviewOpen}
              aria-controls="daily-review-panel"
              onClick={() => setReviewOpen(open => !open)}
            >
              {reviewOpen ? 'Fechar revisão' : 'Revisar meu dia'}
            </button>
          </div>
          {reviewOpen && (
            <div className="daily-review-panel" id="daily-review-panel">
              <div className="daily-review-metrics">
                <div>
                  <strong>{completedHabits}</strong>
                  <span>hábitos concluídos</span>
                  <small>{totalHabits > 0 ? `de ${totalHabits} cadastrados` : 'Nenhum hábito cadastrado'}</small>
                </div>
                <div>
                  <strong>{dailyReview.completedTasksToday}</strong>
                  <span>tarefas concluídas</span>
                  <small>neste dia</small>
                </div>
                <div>
                  <strong>{dailyReview.pendingCount}</strong>
                  <span>tarefas pendentes</span>
                  <small>de hoje ou atrasadas</small>
                </div>
              </div>
              {dailyReview.pendingCount > 0 ? (
                <div className="daily-review-next-step">
                  <p>Você pode manter essas tarefas como estão ou transferir todas para amanhã. Elas não serão apagadas.</p>
                  <button
                    type="button"
                    className="daily-review-plan-button"
                    onClick={movePendingTasksToTomorrow}
                    disabled={reviewBusy}
                  >
                    {reviewBusy
                      ? 'Organizando...'
                      : `Mover ${dailyReview.pendingCount} ${dailyReview.pendingCount === 1 ? 'tarefa' : 'tarefas'} para amanhã`}
                  </button>
                </div>
              ) : (
                <p className="daily-review-clear">
                  Não há tarefas de hoje ou atrasadas esperando reorganização. Você pode voltar ao seu plano quando quiser.
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </section>
  );
}
