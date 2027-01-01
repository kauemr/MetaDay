import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Activity, Target, Droplets, Plus, Check, Trash2, LogOut, CalendarDays, UserRound, ChevronLeft, ChevronRight, Pencil, ShieldCheck, Users, TrendingUp, LifeBuoy, Send, Menu, X, Sunrise, BookOpen, Heart, Clock3, Info, AlertCircle, AlertTriangle, CircleCheck, ArrowUpRight, Crown, LockKeyhole } from 'lucide-react';
import './style.css';
import './design-system.css';
import './brand-system.css';
import './navigation-system.css';
import './hig-design-system.css';
import TaskHub from './components/TaskHub.jsx';
import { resolveAuthMode, isAuthRestoreSuperseded } from './lib/authMode.js';
import { supabase } from './lib/supabase.js';
import { dateKey, today, dateOffset, lastSevenDays } from './lib/date.js';
import { loadHabitHistory } from './services/habitHistory.js';
import { urlBase64ToUint8Array } from './lib/push.js';
import { MIN_LOGIN_PASSWORD_LENGTH, MIN_NEW_PASSWORD_LENGTH, isNewPasswordValid } from './lib/authPolicy.js';
import { starter } from './lib/demoData.js';
import { resolveAppUrl } from './lib/appUrl.js';
import { MINIMUM_AGE_12_PLUS_DECLARATION, METADAY_PRIVACY_VERSION, METADAY_TERMS_VERSION, getSignupAgeEligibility } from './lib/agePolicy.js';
import { clearLegacyGuestStorage, createGuestSessionData } from './lib/guestSession.js';
import { getSuggestedStarterHabit } from './lib/onboarding.js';
import { hasPremiumAccess } from './lib/subscription.js';

const APP_URL = resolveAppUrl(import.meta.env.VITE_APP_URL);
const MetaDayScene = lazy(() => import('./MetaDayScene.jsx'));

function LazyMetaDayScene({ type, ...props }) {
  return (
    <Suspense fallback={<div className={`md-scene md-scene-${type} md-scene-loading`} aria-hidden="true" />}>
      <MetaDayScene type={type} {...props} />
    </Suspense>
  );
}

function readDemo() {
  return createGuestSessionData(starter);
}

function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState(supabase ? 'auth' : 'config-error');
  const [authReady, setAuthReady] = useState(!supabase);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [ageBand, setAgeBand] = useState('');
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(readDemo);
  const [waterGoalInput, setWaterGoalInput] = useState(String(readDemo().target || 2000));
  const [waterBusy, setWaterBusy] = useState(false);
  const [waterReminder, setWaterReminder] = useState({ enabled: false, interval: '120', start: '08:00', end: '21:00', saved: false });
  const [habitText, setHabitText] = useState('');
  const [routineApplying, setRoutineApplying] = useState('');
  const [goalText, setGoalText] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [notice, setNotice] = useState('');
  const [historyRows, setHistoryRows] = useState([]);
  const [weeklyWaterRows, setWeeklyWaterRows] = useState([]);
  const [dayStamp, setDayStamp] = useState(today());
  const [connectionRefresh, setConnectionRefresh] = useState(0);
  const [selectedCalendarHabit, setSelectedCalendarHabit] = useState('');
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [calendarHistoryRows, setCalendarHistoryRows] = useState([]);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(today());
  const [pushBusy, setPushBusy] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [habitReminders, setHabitReminders] = useState({});
  const [deferredPlanHabits, setDeferredPlanHabits] = useState([]);
  const [recoveryPriorityIds, setRecoveryPriorityIds] = useState([]);
  const [reminderSaving, setReminderSaving] = useState({});
  const [plan, setPlan] = useState('free');
  const [subscriptionProfile, setSubscriptionProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminStats, setAdminStats] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState('privacy');
  const [profileName, setProfileName] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteAccountBusy, setDeleteAccountBusy] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [storyStage, setStoryStage] = useState(0);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [onboardingAnswers, setOnboardingAnswers] = useState({ mainGoal: '', interests: [], challenge: '', dailyTime: '10 minutos', period: 'Manhã', days: '5 dias' });
  const [onboardingSaving, setOnboardingSaving] = useState(false);
  const [onboardingError, setOnboardingError] = useState('');
  const [supportTickets, setSupportTickets] = useState([]);
  const [supportSubject, setSupportSubject] = useState('Acesso aos meus dados');
  const [supportType, setSupportType] = useState('Acesso aos meus dados');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportBusy, setSupportBusy] = useState(false);
  const [supportError, setSupportError] = useState('');
  const [supportSuccess, setSupportSuccess] = useState('');
  const [supportReplies, setSupportReplies] = useState({});

  const [installPrompt, setInstallPrompt] = useState(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [appInstalled, setAppInstalled] = useState(() =>
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
  );

  useEffect(() => {
    const handleBeforeInstall = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
      setInstallHelpOpen(false);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  async function installMetaDay() {
    if (!installPrompt) {
      setInstallHelpOpen(open => !open);
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === 'accepted') setInstallHelpOpen(false);
    setInstallPrompt(null);
  }

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (!menuOpen) {
      root.classList.remove('metaday-menu-open');
      body.classList.remove('metaday-menu-open');
      return;
    }
    root.classList.add('metaday-menu-open');
    body.classList.add('metaday-menu-open');
    return () => {
      root.classList.remove('metaday-menu-open');
      body.classList.remove('metaday-menu-open');
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleOnline = () => setConnectionRefresh(value => value + 1);
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  useEffect(() => { setDeferredPlanHabits([]); setRecoveryPriorityIds([]); }, [dayStamp]);

  // Track the story step closest to the reading line; update state only when the step changes.
  useEffect(() => {
    if (activePage !== 'home') return;
    let frame = 0;
    const updateStage = () => {
      frame = 0;
      const steps = [...document.querySelectorAll('[data-routine-step]')];
      if (!steps.length) return;
      const readingLine = window.innerHeight * 0.52;
      let nearest = null;
      let nearestDistance = Infinity;
      steps.forEach(step => {
        const rect = step.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const distance = Math.abs(center - readingLine);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = step;
        }
      });
      if (nearest) {
        const nextStage = Number(nearest.dataset.routineStep);
        setStoryStage(current => current === nextStage ? current : nextStage);
      }
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateStage);
    };
    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [activePage, mode]);

  // Reveal section artwork once it enters the viewport; page changes re-observe hidden sections.
  useEffect(() => {
    const visuals = [...document.querySelectorAll('[data-visual-reveal]')];
    if (!('IntersectionObserver' in window)) {
      visuals.forEach(visual => visual.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    visuals.forEach(visual => observer.observe(visual));
    return () => observer.disconnect();
  }, [activePage]);

  const user = session?.user;
  const completed = data.habits.filter(x => x.completed).length;
  const waterPercent = Math.min(100, Math.round(data.water / (data.target || 2000) * 100));
  const waterSceneLevel = Math.min(65, Math.round(data.water / (data.target || 2000) * 65));
  const hydrationSceneStyle = { '--water-level': `${waterSceneLevel}%` };
  const waterProgressStyle = { width: `${waterPercent}%` };
  const progress = data.habits.length ? Math.round(completed / data.habits.length * 100) : 0;
  const dailyPlanAvailable = data.habits.filter(habit => !habit.completed && !deferredPlanHabits.includes(habit.id));
  const dailyPlanLimit = onboardingAnswers.dailyTime === '5 minutos' ? 1 : onboardingAnswers.dailyTime === '10 minutos' ? 2 : onboardingAnswers.dailyTime === '15 minutos' ? 3 : 4;
  const dailyPlanWindowStart = dateOffset(13, dayStamp);
  const dailyPlanBehaviorStats = dailyPlanAvailable.map((habit, originalIndex) => {
    const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : dailyPlanWindowStart;
    const trackedStart = createdDate > dailyPlanWindowStart ? createdDate : dailyPlanWindowStart;
    const trackedDays = Math.max(1, Math.floor((new Date(dayStamp + 'T12:00:00') - new Date(trackedStart + 'T12:00:00')) / 86400000) + 1);
    const completedDays = new Set(historyRows.filter(row => row.habit_id === habit.id && row.completed_on >= trackedStart && row.completed_on <= dayStamp).map(row => row.completed_on)).size;
    return { ...habit, originalIndex, trackedDays, completedDays, completionRate: completedDays / trackedDays };
  });
  const dailyPlanRanked = [...dailyPlanBehaviorStats].sort((a, b) => {
    const aRecoveryPriority = recoveryPriorityIds.includes(a.id);
    const bRecoveryPriority = recoveryPriorityIds.includes(b.id);
    if (aRecoveryPriority !== bRecoveryPriority) return aRecoveryPriority ? -1 : 1;
    const aHasPattern = a.trackedDays >= 5;
    const bHasPattern = b.trackedDays >= 5;
    if (aHasPattern !== bHasPattern) return aHasPattern ? -1 : 1;
    if (aHasPattern && bHasPattern && a.completionRate !== b.completionRate) return a.completionRate - b.completionRate;
    return a.originalIndex - b.originalIndex;
  });
  const dailyPlanTasks = dailyPlanRanked.slice(0, dailyPlanLimit);
  const dailyPlanDeferredHabits = data.habits.filter(habit => !habit.completed && deferredPlanHabits.includes(habit.id));
  const yesterdayStamp = dateOffset(1, dayStamp);
  const yesterdayCompletedIds = new Set(historyRows.filter(row => row.completed_on === yesterdayStamp).map(row => row.habit_id));
  const dailyPlanRecoveryCandidates = data.habits.filter(habit => {
    const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : (mode === 'demo' ? yesterdayStamp : '');
    return !habit.completed && createdDate && createdDate <= yesterdayStamp && !yesterdayCompletedIds.has(habit.id)
      && !dailyPlanTasks.some(task => task.id === habit.id) && !deferredPlanHabits.includes(habit.id)
      && !recoveryPriorityIds.includes(habit.id);
  }).slice(0, 2);
  const dailyPlanDeferred = Math.max(0, data.habits.filter(habit => !habit.completed).length - dailyPlanTasks.length);
  const dailyPlanStart = onboardingAnswers.period === 'Manhã' ? 8 : onboardingAnswers.period === 'Tarde' ? 14 : onboardingAnswers.period === 'Noite' ? 19 : 8;
  const dailyPlanSlots = dailyPlanTasks.map((habit, index) => {
    const defaultMinutes = dailyPlanStart * 60 + index * 15;
    const defaultTime = `${String(Math.floor(defaultMinutes / 60) % 24).padStart(2, '0')}:${String(defaultMinutes % 60).padStart(2, '0')}`;
    const savedTime = habitReminders[habit.id]?.reminder_time;
    const needsRestart = habit.trackedDays >= 7 && habit.completionRate < 0.5;
    return { ...habit, slotTime: (savedTime || defaultTime).slice(0, 5), slotDuration: '5 min', planRole: needsRestart ? 'FOCO DE RETOMADA' : index === 0 ? 'PRIORIDADE DO DIA' : 'PRÓXIMA ETAPA' };
  });
  const dailyPlanEstimatedMinutes = dailyPlanSlots.length * 5;
  const dailyPlanNextTask = dailyPlanSlots[0] || null;
  const dailyPlanLearningTarget = dailyPlanRanked.find(habit => habit.trackedDays >= 7);
  const dailyPlanLearningNote = dailyPlanLearningTarget && dailyPlanLearningTarget.completionRate < 0.5
    ? `O hábito “${dailyPlanLearningTarget.title}” ficou pendente com frequência nos últimos dias. Colocamos ele em destaque para facilitar uma retomada leve.`
    : dailyPlanLearningTarget
      ? 'O MetaDay está usando seu histórico recente para organizar as prioridades e manter uma rotina possível.'
      : 'Continue registrando suas atividades. Com alguns dias de histórico, o plano começa a reconhecer seus padrões.';
  const dailyPlanDone = data.habits.filter(habit => habit.completed).length;
  const dailyPlanProgress = data.habits.length ? Math.round(dailyPlanDone / data.habits.length * 100) : 0;
  const dailyPlanAdvice = onboardingAnswers.challenge === 'Procrastinação'
    ? 'Comece pela tarefa mais simples. Dar o primeiro passo costuma ser mais fácil do que esperar pela motivação.'
    : onboardingAnswers.challenge === 'Distrações'
      ? 'Reserve um pequeno período sem notificações para concluir uma atividade de cada vez.'
      : onboardingAnswers.challenge === 'Falta de planejamento'
        ? 'Escolha uma prioridade e conclua antes de adicionar novas tarefas ao seu dia.'
        : onboardingAnswers.challenge === 'Esqueço o que preciso fazer'
          ? 'Consulte este plano ao longo do dia e marque cada hábito assim que terminar.'
          : onboardingAnswers.challenge === 'Tenho dificuldade em manter a constância'
            ? 'Prefira uma versão pequena e possível do hábito. Regularidade vale mais que intensidade.'
            : 'Distribua suas atividades no período em que costuma ter mais disponibilidade.';
  const dailyPlanFocus = onboardingAnswers.mainGoal || 'Construir uma rotina mais consistente';
  const suggestedStarterHabit = getSuggestedStarterHabit(onboardingAnswers.mainGoal);

  const weekDays = lastSevenDays(dayStamp);
  const dailyCounts = weekDays.map(day => ({ day, count: historyRows.filter(row => row.completed_on === day).length }));
  const weeklyTotal = dailyCounts.reduce((total, item) => total + item.count, 0);
  const bestDayCount = Math.max(0, ...dailyCounts.map(item => item.count));
  const previousWeekDays = Array.from({ length: 7 }, (_, i) => dateOffset(13 - i, dayStamp));
  const previousWeekTotal = historyRows.filter(row => previousWeekDays.includes(row.completed_on)).length;
  const weeklyChange = weeklyTotal - previousWeekTotal;
  const habitWeeklyStats = data.habits.map(habit => ({ ...habit, count: historyRows.filter(row => row.habit_id === habit.id && weekDays.includes(row.completed_on)).length })).sort((a, b) => b.count - a.count);
  const mostConsistentHabit = habitWeeklyStats[0] || null;
  const weeklyConsistency = data.habits.length ? Math.min(100, Math.round(weeklyTotal / (data.habits.length * 7) * 100)) : 0;
  const weeklyWaterTotal = weeklyWaterRows.reduce((sum, row) => sum + (Number(row.amount_ml) || 0), 0);
  const waterDaysLogged = weeklyWaterRows.filter(row => Number(row.amount_ml) > 0).length;
  const waterDailyAverage = waterDaysLogged ? Math.round(weeklyWaterTotal / waterDaysLogged) : 0;
  const bestDay = bestDayCount ? dailyCounts.find(item => item.count === bestDayCount)?.day : null;
  const bestDayLabel = bestDay ? new Date(bestDay + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' }) : 'Ainda sem registros';
  const completedDates = new Set(historyRows.map(row => row.completed_on));
  const streakResult = (() => {
    let cursor = completedDates.has(dayStamp) ? dayStamp : dateOffset(1, dayStamp);
    if (!completedDates.has(cursor)) return { days: 0, over365: false };
    let total = 0;
    while (total < 365 && completedDates.has(cursor)) {
      total++;
      cursor = dateOffset(1, cursor);
    }
    return { days: total, over365: total === 365 && completedDates.has(cursor) };
  })();
  const streak = streakResult.days;
  const streakIsOver365Days = streakResult.over365;
  const calendarHabit = data.habits.find(habit => habit.id === selectedCalendarHabit) || data.habits[0];
  const calendarYear = calendarViewDate.getFullYear();
  const calendarMonth = calendarViewDate.getMonth();
  const calendarMonthLabel = calendarViewDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const canGoNextMonth = calendarYear < new Date().getFullYear() || (calendarYear === new Date().getFullYear() && calendarMonth < new Date().getMonth());
  const goToPreviousMonth = () => setCalendarViewDate(current => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  const goToNextMonth = () => setCalendarViewDate(current => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  const calendarOffset = new Date(calendarYear, calendarMonth, 1).getDay();
  const calendarDayCount = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const calendarCells = [...Array(calendarOffset).fill(null), ...Array.from({ length: calendarDayCount }, (_, i) => dateKey(new Date(calendarYear, calendarMonth, i + 1)))];
  const calendarMarkedDays = calendarHabit ? new Set(calendarHistoryRows.filter(row => row.habit_id === calendarHabit.id && row.completed_on.startsWith(`${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-`)).map(row => row.completed_on)).size : 0;
  const now = new Date(dayStamp + 'T12:00:00');
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const viewedMonthKey = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}`;
  const calendarElapsedDays = viewedMonthKey === currentMonthKey ? now.getDate() : (viewedMonthKey < currentMonthKey ? calendarDayCount : 0);
  const calendarCompletionRate = calendarElapsedDays ? Math.min(100, Math.round(calendarMarkedDays / calendarElapsedDays * 100)) : 0;
  const calendarCompletionTotal = calendarHabit ? calendarHistoryRows.filter(row => row.habit_id === calendarHabit.id && row.completed_on.startsWith(`${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-`)).length : 0;
  const selectedDayCompletions = calendarHistoryRows.filter(row => row.completed_on === selectedCalendarDay);
  const selectedDayHabits = data.habits.map(habit => ({ ...habit, completedOnSelectedDay: selectedDayCompletions.some(row => row.habit_id === habit.id) }));
  const selectedDayLabel = selectedCalendarDay ? new Date(selectedCalendarDay + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  }, []);
  const pageHeading = activePage === 'home'
    ? [greeting, 'vamos ao que importa.']
    : ({
      day: ['Seu dia,', 'um passo de cada vez.'],
      habits: ['Hábitos,', 'que cabem na sua rotina.'],
      goals: ['Metas,', 'com direção e clareza.'],
      wellbeing: ['Bem-estar,', 'no seu ritmo.'],
      routines: ['Rotinas,', 'com espaço para respirar.'],
      evolution: ['Sua evolução,', 'em perspectiva.'],
      premium: ['Mais possibilidades,', 'para sua rotina.']
    }[activePage] || [greeting, 'vamos ao que importa.']);
  const pageDescription = ({
    home: 'Uma visão clara dos seus hábitos, metas e próximos passos.',
    day: 'O que importa hoje, organizado em uma sequência possível.',
    habits: 'Acompanhe suas práticas e construa constância no seu ritmo.',
    goals: 'Transforme intenções em próximos passos que você consegue acompanhar.',
    wellbeing: 'Pequenos cuidados e registros para acompanhar seu bem-estar.',
    routines: 'Encontre uma estrutura simples para começar e terminar o dia.',
    evolution: 'Veja seus registros, reconheça padrões e acompanhe seu progresso.',
    premium: 'Recursos extras para organizar sua rotina com mais liberdade.'
  })[activePage] || 'Uma visão clara dos seus hábitos, metas e próximos passos.';

  const pageVisuals = {
    day: 'planner.svg',
    habits: 'habits.svg',
    goals: 'goals.svg',
    wellbeing: 'hydration.svg',
    routines: 'routine-morning.svg',
    evolution: 'evolution.svg',
    premium: 'metaday-premium-stilllife.webp'
  };
  const pageVisual = pageVisuals[activePage] || pageVisuals.routines;

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let authStateChanged = false;
    let authRestoreSettled = false;
    supabase.auth.getSession()
      .then(({ data: d, error }) => {
        // Do not let a late initial-session response overwrite a newer sign-in
        // or sign-out event delivered by onAuthStateChange.
        if (!active || authStateChanged || authRestoreSettled) return;
        if (error) {
          authRestoreSettled = true;
          setAuthError('Não foi possível verificar sua sessão. Atualize a página para tentar novamente.');
          setAuthReady(true);
          return;
        }
        authRestoreSettled = true;
        setSession(d.session);
        if (d.session) setMode('cloud');
        setAuthReady(true);
      })
      .catch(() => {
        if (active && !authStateChanged && !authRestoreSettled) {
          authRestoreSettled = true;
          setAuthError('Não foi possível verificar sua sessão. Confira sua conexão.');
          setAuthReady(true);
        }
      });
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      // INITIAL_SESSION with no session is only an empty startup snapshot.
      // Let getSession() finish reading storage; if it has already settled,
      // ignore this late INITIAL_SESSION event instead of overwriting its result.
      if (event === 'INITIAL_SESSION' && authRestoreSettled) return;
      if (event === 'INITIAL_SESSION' && !next) return;
      // A real auth transition, or an INITIAL_SESSION containing a session,
      // takes precedence over the pending getSession() result.
      if (isAuthRestoreSuperseded(event, next)) {
        authStateChanged = true;
        authRestoreSettled = true;
        setAuthReady(true);
      }
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setAuthMode('recovery');
      const nextMode = resolveAuthMode(event, next);
      if (nextMode) setMode(nextMode);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (mode !== 'cloud' || !user || !supabase) {
      setIsAdmin(false);
      setAdminPanelOpen(false);
      setAdminStats(null);
      setAdminError('');
      return;
    }
    let active = true;
    (async () => {
      const { data: allowed, error: accessError } = await supabase.rpc('is_current_user_admin');
      if (!active) return;
      if (accessError || allowed !== true) {
        setIsAdmin(false);
        setAdminPanelOpen(false);
        return;
      }
      setIsAdmin(true);
    })();
    return () => { active = false; };
  }, [mode, user]);

  useEffect(() => {
    if (!adminPanelOpen || !isAdmin || mode !== 'cloud' || !supabase) return;
    let active = true;
    (async () => {
      setAdminLoading(true);
      setAdminError('');
      const { data: stats, error } = await supabase.rpc('get_admin_stats');
      if (!active) return;
      if (error) setAdminError('Não foi possível carregar os indicadores administrativos.');
      else setAdminStats(stats);
      setAdminLoading(false);
    })();
    return () => { active = false; };
  }, [adminPanelOpen, isAdmin, mode]);

  async function loadSupportTickets() {
    if (!supabase || mode !== 'cloud' || !user) return;
    setSupportBusy(true);
    setSupportError('');
    const { data: rows, error } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
    if (error) setSupportError('Não foi possível carregar os chamados. Tente novamente.');
    else setSupportTickets(rows || []);
    setSupportBusy(false);
  }

  async function submitSupportTicket(e) {
    e.preventDefault();
    if (!user || !supabase) return;
    setSupportBusy(true); setSupportError(''); setSupportSuccess('');
    const { error } = await supabase.from('support_tickets').insert({
      user_id: user.id,
      subject: `LGPD: ${supportSubject.trim()}`,
      message: `Tipo de solicitação: ${supportType}\n\n${supportMessage.trim()}`
    });
    if (error) setSupportError(error.message || 'Não foi possível enviar sua solicitação.');
    else {
      setSupportSubject(supportType); setSupportMessage('');
      setSupportSuccess('Solicitação enviada! Você poderá acompanhar o andamento e a resposta nesta tela.');
      await loadSupportTickets();
    }
    setSupportBusy(false);
  }

  async function updateSupportTicket(ticket, nextStatus) {
    if (!isAdmin || !supabase) return;
    setSupportBusy(true); setSupportError(''); setSupportSuccess('');
    const response = (supportReplies[ticket.id] ?? ticket.admin_response ?? '').trim();
    const { error } = await supabase.from('support_tickets').update({
      status: nextStatus,
      admin_response: response || null,
      updated_at: new Date().toISOString()
    }).eq('id', ticket.id);
    if (error) setSupportError('Não foi possível atualizar o chamado.');
    else { setSupportSuccess('Chamado atualizado.'); await loadSupportTickets(); }
    setSupportBusy(false);
  }

  async function refreshAdminStats() {
    if (!isAdmin || !supabase) return;
    setAdminLoading(true);
    setAdminError('');
    const { data: stats, error } = await supabase.rpc('get_admin_stats');
    if (error) setAdminError('Não foi possível atualizar os indicadores.');
    else setAdminStats(stats);
    setAdminLoading(false);
  }

  useEffect(() => {
    if (mode !== 'cloud' || !user || !supabase) {
      setPushEnabled(false);
      return;
    }
    let active = true;
    (async () => {
      if (!window.isSecureContext || !('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') {
        if (active) setPushEnabled(false);
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      if (!registration.pushManager) {
        if (active) setPushEnabled(false);
        return;
      }
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        if (active) setPushEnabled(false);
        return;
      }
      const { data: saved, error } = await supabase.from('push_subscriptions')
        .select('endpoint')
        .eq('user_id', user.id)
        .eq('endpoint', subscription.endpoint)
        .maybeSingle();
      if (error) throw error;
      if (active) setPushEnabled(Boolean(saved));
    })().catch(error => {
      if (active) {
        setPushEnabled(false);
        setNotice('Não foi possível verificar as notificações: ' + (error.message || 'erro desconhecido'));
      }
    });
    return () => { active = false; };
  }, [mode, user]);

  useEffect(() => {
    const refreshEntitlement = () => setPlan(hasPremiumAccess(subscriptionProfile) ? 'premium' : 'free');
    refreshEntitlement();
    const interval = window.setInterval(refreshEntitlement, 60_000);
    return () => window.clearInterval(interval);
  }, [subscriptionProfile]);

  useEffect(() => {
    if (mode === 'demo') {
      // Guest mode never asks onboarding questions or writes answers to browser storage.
      setOnboardingOpen(false);
      setOnboardingStep(0);
      setOnboardingError('');
      return;
    }
    if (mode !== 'cloud' || !user || !supabase) return;
    let active = true;
    const key = `metaday-onboarding-v2-${user.id}`;
    (async () => {
      try {
        if (mode === 'cloud' && user && supabase) {
          const { data: saved, error } = await supabase
            .from('onboarding_responses')
            .select('answers')
            .eq('user_id', user.id)
            .maybeSingle();
          if (error) throw error;
          if (!active) return;
          if (saved) {
            setOnboardingAnswers(current => ({ ...current, ...(saved.answers || {}) }));
            try { localStorage.setItem(key, JSON.stringify({ completed: true, answers: saved.answers || {} })); } catch {}
            setOnboardingOpen(false);
            return;
          }
          // Migra respostas antigas que já estavam salvas apenas neste navegador.
          let localSaved = null;
          try { localSaved = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
          if (localSaved?.completed && localSaved.answers) {
            const { error: saveError } = await supabase.from('onboarding_responses').upsert({
              user_id: user.id,
              answers: localSaved.answers,
              completed_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' });
            if (saveError) throw saveError;
            if (!active) return;
            setOnboardingAnswers(current => ({ ...current, ...localSaved.answers }));
            setOnboardingOpen(false);
            return;
          }
        }
        if (active) {
          setOnboardingStep(0);
          setOnboardingOpen(true);
        }
      } catch (error) {
        if (active) {
          setOnboardingError('Não foi possível sincronizar suas respostas. Tente novamente.');
          setOnboardingStep(0);
          setOnboardingOpen(true);
        }
      }
    })();
    return () => { active = false; };
  }, [mode, user]);

  async function finishOnboarding() {
    if (onboardingSaving) return;
    const key = mode === 'cloud' && user ? `metaday-onboarding-v2-${user.id}` : 'metaday-onboarding-v2-demo';
    setOnboardingSaving(true);
    setOnboardingError('');
    try {
      if (mode === 'cloud' && user && supabase) {
        const { error } = await supabase.from('onboarding_responses').upsert({
          user_id: user.id,
          answers: onboardingAnswers,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
        if (error) throw error;
      }
      if (mode === 'cloud' && user) {
        try { localStorage.setItem(key, JSON.stringify({ completed: true, answers: onboardingAnswers })); } catch {}
      }
      setOnboardingOpen(false);
      setOnboardingStep(0);
    } catch (error) {
      setOnboardingError('Não foi possível salvar suas respostas. Verifique sua conexão e tente novamente.');
    } finally {
      setOnboardingSaving(false);
    }
  }

  function toggleOnboardingInterest(value) {
    setOnboardingAnswers(current => ({
      ...current,
      interests: current.interests.includes(value)
        ? current.interests.filter(item => item !== value)
        : [...current.interests, value]
    }));
  }

  useEffect(() => {
    if (mode !== 'demo') return;
    const rows = data.habitCompletions || [];
    setHistoryRows(rows);
    setCalendarHistoryRows(rows);
    setData(d => ({
      ...d,
      habits: d.habits.map(habit => ({
        ...habit,
        completed: rows.some(row => row.habit_id === habit.id && row.completed_on === dayStamp)
      }))
    }));
  }, [mode]);

  useEffect(() => {
    const refreshDay = () => {
      const nextDay = today();
      if (nextDay !== dayStamp) setDayStamp(nextDay);
    };
    window.addEventListener('focus', refreshDay);
    document.addEventListener('visibilitychange', refreshDay);
    return () => {
      window.removeEventListener('focus', refreshDay);
      document.removeEventListener('visibilitychange', refreshDay);
    };
  }, [dayStamp]);

  useEffect(() => {
    if (mode === 'demo') {
      const rows = data.habitCompletions || [];
      setHistoryRows(rows);
      setData(d => ({
        ...d,
        habits: d.habits.map(habit => ({
          ...habit,
          completed: rows.some(row => row.habit_id === habit.id && row.completed_on === dayStamp)
        }))
      }));
    }
  }, [dayStamp]);

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    (async () => {
      const date = dayStamp;
      const { data: dashboard, error: dashboardError } = await supabase.rpc('get_dashboard_data', { p_date: date });
      if (!active) return;
      if (dashboardError || !dashboard) {
        setNotice('Não foi possível carregar seus dados. Confira sua conexão e tente novamente.');
        return;
      }
      setNotice(current => current === 'Não foi possível carregar seus dados. Confira sua conexão e tente novamente.' ? '' : current);
      const rows = dashboard.history || [];
      setData(d => ({
        ...d,
        habits: (dashboard.habits || []).map(habit => ({
          ...habit,
          completed: rows.some(row => row.habit_id === habit.id && row.completed_on === date)
        })),
        goals: dashboard.goals || [],
        water: dashboard.water || 0,
        target: 2000
      }));
      const waterPreference = dashboard.waterPreference || null;
      if (active) {
        const goal = waterPreference?.daily_goal_ml || 2000;
        setData(d => ({ ...d, target: goal }));
        setWaterGoalInput(String(goal));
        setWaterReminder({ enabled: Boolean(waterPreference?.reminder_enabled), interval: String(waterPreference?.reminder_interval_minutes || 120), start: String(waterPreference?.reminder_start_time || '08:00').slice(0,5), end: String(waterPreference?.reminder_end_time || '21:00').slice(0,5), saved: Boolean(waterPreference) });
      }
      setHistoryRows(rows);
      setWeeklyWaterRows(dashboard.waterWeek || []);
      setDeferredPlanHabits((dashboard.deferred || []).map(item => item.habit_id));
      setHabitReminders(Object.fromEntries((dashboard.reminders || []).map(item => [item.habit_id, {
        reminder_time: String(item.reminder_time).slice(0, 5),
        timezone: item.timezone,
        enabled: item.enabled,
        saved: true
      }])));
      setSubscriptionProfile(dashboard.profile || null);
      setPlan(hasPremiumAccess(dashboard.profile) ? 'premium' : 'free');
    })();
    return () => { active = false; };
  }, [user, dayStamp, connectionRefresh]);

  useEffect(() => {
    if (mode === 'demo') {
      setCalendarHistoryRows(data.habitCompletions || []);
      return;
    }
    if (mode !== 'cloud' || !user) return;
    let active = true;
    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();
    const start = dateKey(new Date(year, month, 1));
    const end = dateKey(new Date(year, month + 1, 0));
    supabase.from('habit_completions').select('habit_id, completed_on').gte('completed_on', start).lte('completed_on', end)
      .then(({ data: rows, error }) => {
        if (!active) return;
        if (error) { setNotice('Não foi possível carregar o calendário deste mês: ' + error.message); return; }
        setCalendarHistoryRows(rows || []);
      });
    return () => { active = false; };
  }, [mode, user, calendarViewDate, data.habitCompletions, connectionRefresh]);

  async function startOAuth(provider) {
    setAuthError('');
    setAuthSuccess('');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: APP_URL } });
      if (error) throw error;
    } catch (err) {
      const providerName = provider === 'google' ? 'Google' : 'Apple';
      setAuthError(err.message || ('Não foi possível entrar com ' + providerName + '.'));
      setBusy(false);
    }
  }

  async function authenticate(e) {
    e.preventDefault(); setAuthError(''); setAuthSuccess('');
    if (authMode === 'signup') {
      const ageEligibility = getSignupAgeEligibility(ageBand);
      if (!ageEligibility.eligible) { setAuthError(ageEligibility.message); return; }
      if (!termsAccepted || !privacyAcknowledged) { setAuthError('Leia e confirme os Termos de uso e a Política de Privacidade antes de criar a conta.'); return; }
    }
    if (authMode === 'signup' && !isNewPasswordValid(password)) {
      setAuthError(`A senha precisa ter pelo menos ${MIN_NEW_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    setBusy(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result = authMode === 'login'
        ? await supabase.auth.signInWithPassword({ email: normalizedEmail, password })
        : await supabase.auth.signUp({ email: normalizedEmail, password, options: { emailRedirectTo: APP_URL, data: { terms_accepted: true, terms_version: METADAY_TERMS_VERSION, privacy_acknowledged: true, privacy_version: METADAY_PRIVACY_VERSION, age_declaration: MINIMUM_AGE_12_PLUS_DECLARATION } } });
      if (result.error) throw result.error;
      if (authMode === 'signup') {
        // Com a proteção contra enumeração de usuários ativada, o Supabase
        // pode retornar um usuário fictício sem erro quando o e-mail já existe.
        if (Array.isArray(result.data.user?.identities) && result.data.user.identities.length === 0) {
          throw new Error('Este e-mail já está cadastrado. Faça login ou recupere sua senha.');
        }
        if (!result.data.session) setAuthSuccess('Cadastro criado! Confirme seu e-mail para entrar.');
      }
    } catch (err) { setAuthError(err.message || 'Não foi possível entrar.'); }
    finally { setBusy(false); }
  }

  async function sendPasswordReset() {
    setAuthError(''); setAuthSuccess('');
    if (!email.trim()) { setAuthError('Digite seu e-mail para receber o link de recuperação.'); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: APP_URL
      });
      if (error) throw error;
      setAuthSuccess('Solicitação processada. Confira a caixa de entrada e a pasta de spam do e-mail informado para localizar o link de recuperação.');
    } catch (err) { setAuthError(err.message || 'Não foi possível enviar o link.'); }
    finally { setBusy(false); }
  }

  async function updatePassword(e) {
    e.preventDefault(); setAuthError(''); setAuthSuccess('');
    if (!isNewPasswordValid(password)) { setAuthError(`A nova senha precisa ter pelo menos ${MIN_NEW_PASSWORD_LENGTH} caracteres.`); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setAuthMode('login');
      setNotice('Sua senha foi atualizada com sucesso.');
    } catch (err) { setAuthError(err.message || 'Não foi possível atualizar a senha.'); }
    finally { setBusy(false); }
  }

  async function addItem(kind, value) {
    const title = value.trim(); if (!title) return;
    const isPremium = plan === 'premium';
    const currentCount = kind === 'habits' ? data.habits.length : data.goals.length;
    const itemLabel = kind === 'habits' ? 'hábitos' : 'metas';
    const itemLimit = mode === 'demo' ? 2 : 5;
    if (!isPremium && currentCount >= itemLimit) {
      if (mode === 'demo') {
        setNotice(`A demonstração permite testar até 2 ${itemLabel}. Crie sua conta gratuita para organizar até 5 ${itemLabel}, salvar seus dados com segurança e acompanhar seu progresso em outros dispositivos.`);
      } else {
        setNotice(`Você chegou ao limite de 5 ${itemLabel} do plano gratuito. No MetaDay Premium, por R$ 9,90/mês, você terá ${itemLabel} ilimitados e lembretes inteligentes de água. A assinatura estará disponível em breve.`);
      }
      return;
    }
    if (mode === 'cloud' && user) {
      const { data: row, error } = await supabase.from(kind).insert({ title, user_id: user.id }).select().single();
      if (error) { setNotice(error.message); return; }
      setData(d => ({ ...d, [kind]: [...d[kind], row] }));
    } else {
      setData(d => ({ ...d, [kind]: [...d[kind], { id: crypto.randomUUID(), title, completed: false }] }));
    }
  }

  async function applyRoutine(routine) {
    if (routineApplying) return;
    const existing = new Set(data.habits.map(habit => habit.title.trim().toLocaleLowerCase('pt-BR')));
    const missing = routine.habits.filter(title => !existing.has(title.trim().toLocaleLowerCase('pt-BR')));
    if (!missing.length) { setNotice('Você já tem todos os hábitos desta rotina na sua lista.'); return; }
    const limit = mode === 'demo' ? 2 : 5;
    const available = plan === 'premium' ? missing.length : Math.max(0, limit - data.habits.length);
    const toAdd = missing.slice(0, available);
    if (!toAdd.length) {
      setNotice(mode === 'demo' ? 'A demonstração permite até 2 hábitos. Crie sua conta gratuita para adicionar mais.' : 'Seu plano gratuito permite até 5 hábitos. No Premium, você poderá adicionar rotinas completas sem esse limite.');
      return;
    }
    setRoutineApplying(routine.id);
    try {
      let rows;
      if (mode === 'cloud' && user) {
        const { data: inserted, error } = await supabase.from('habits').insert(toAdd.map(title => ({ title, user_id: user.id }))).select();
        if (error) throw error;
        rows = inserted || [];
      } else rows = toAdd.map(title => ({ id: crypto.randomUUID(), title, completed: false }));
      setData(current => ({ ...current, habits: [...current.habits, ...rows] }));
      const skipped = missing.length - rows.length;
      setNotice(skipped ? `Adicionamos ${rows.length} hábitos. ${skipped} ficaram de fora por causa do limite do plano gratuito.` : `Rotina "${routine.title}" adicionada à sua lista com sucesso.`);
    } catch (error) { setNotice('Não foi possível adicionar a rotina: ' + (error.message || 'tente novamente.')); }
    finally { setRoutineApplying(''); }
  }

  async function saveItemEdit(e) {
    e.preventDefault();
    if (!editingItem) return;
    const title = editingItem.title.trim();
    if (!title) { setNotice('Digite um nome para salvar.'); return; }
    const { kind, id } = editingItem;
    if (mode === 'cloud' && user) {
      const { error } = await supabase.from(kind).update({ title }).eq('id', id).eq('user_id', user.id);
      if (error) { setNotice('Não foi possível atualizar: ' + error.message); return; }
    }
    setData(d => ({ ...d, [kind]: d[kind].map(item => item.id === id ? { ...item, title } : item) }));
    setEditingItem(null);
    setNotice('Alteração salva com sucesso.');
  }

  function prioritizeRecoveryHabit(id) {
    setRecoveryPriorityIds(current => [id, ...current.filter(habitId => habitId !== id)]);
    setNotice('Atividade retomada e priorizada no plano de hoje.');
  }

  async function deferPlanHabit(id) {
    if (deferredPlanHabits.includes(id)) return;
    if (mode === 'cloud' && user) {
      const { error } = await supabase.from('daily_plan_deferrals').upsert(
        { user_id: user.id, habit_id: id, deferred_on: dayStamp },
        { onConflict: 'user_id,habit_id,deferred_on' }
      );
      if (error) { setNotice('Não foi possível salvar o adiamento: ' + error.message); return; }
    }
    setDeferredPlanHabits(current => current.includes(id) ? current : [...current, id]);
    setNotice('Atividade adiada e salva. O restante do plano foi reorganizado.');
  }

  async function restorePlanHabit(id) {
    if (mode === 'cloud' && user) {
      const { error } = await supabase.from('daily_plan_deferrals').delete()
        .eq('user_id', user.id).eq('habit_id', id).eq('deferred_on', dayStamp);
      if (error) { setNotice('Não foi possível retomar a atividade: ' + error.message); return; }
    }
    setDeferredPlanHabits(current => current.filter(habitId => habitId !== id));
    setNotice('Atividade reinserida no plano.');
  }

  async function toggleItem(kind, item) {
    const completedValue = !item.completed;
    if (kind === 'habits') {
      if (mode === 'cloud' && user) {
        const historyResult = completedValue
          ? await supabase.from('habit_completions').upsert({ user_id: user.id, habit_id: item.id, completed_on: dayStamp }, { onConflict: 'habit_id,completed_on' })
          : await supabase.from('habit_completions').delete().eq('habit_id', item.id).eq('completed_on', dayStamp).eq('user_id', user.id);
        if (historyResult.error) {
          setNotice('Não foi possível salvar o histórico: ' + historyResult.error.message);
          return;
        }
        const { data: rows, error: historyError } = await loadHabitHistory(dayStamp);
        if (historyError) {
          setNotice('A conclusão foi salva, mas não foi possível atualizar o histórico na tela.');
          return;
        }
        setHistoryRows(rows || []);
      } else {
        const nextRows = (data.habitCompletions || []).filter(row => !(row.habit_id === item.id && row.completed_on === dayStamp));
        if (completedValue) nextRows.push({ habit_id: item.id, completed_on: dayStamp });
        setHistoryRows(nextRows);
        setData(d => ({ ...d, habitCompletions: nextRows }));
      }
      setData(d => ({
        ...d,
        habits: d.habits.map(habit => habit.id === item.id ? { ...habit, completed: completedValue } : habit)
      }));
      return;
    }

    if (mode === 'cloud' && user) {
      const { error } = await supabase.from(kind).update({ completed: completedValue }).eq('id', item.id);
      if (error) { setNotice(error.message); return; }
    }
    setData(d => ({ ...d, [kind]: d[kind].map(x => x.id === item.id ? { ...x, completed: completedValue } : x) }));
  }

  async function removeItem(kind, id) {
    if (mode === 'cloud' && user) {
      if (kind === 'habits') {
        const { error: historyError } = await supabase.from('habit_completions').delete().eq('habit_id', id).eq('user_id', user.id);
        if (historyError) { setNotice('Não foi possível remover o histórico deste hábito: ' + historyError.message); return; }
      }
      const { error } = await supabase.from(kind).delete().eq('id', id);
      if (error) { setNotice(error.message); return; }
    }
    if (kind === 'habits') {
      const nextRows = (data.habitCompletions || []).filter(row => row.habit_id !== id);
      setHistoryRows(rows => rows.filter(row => row.habit_id !== id));
      setData(d => ({ ...d, habitCompletions: nextRows, habits: d.habits.filter(x => x.id !== id) }));
      return;
    }
    setData(d => ({ ...d, [kind]: d[kind].filter(x => x.id !== id) }));
  }

  async function addWater(amount) {
    const next = Math.max(0, Math.min(10000, data.water + amount));
    if (next === data.water) {
      setNotice(data.water >= 10000 ? 'O limite diário de registro é 10.000 ml.' : 'O registro de água já está em zero.');
      return;
    }
    if (mode === 'cloud' && user) {
      const { error } = await supabase.from('water_logs').upsert({ user_id: user.id, log_date: today(), amount_ml: next }, { onConflict: 'user_id,log_date' });
      if (error) { setNotice(error.message); return; }
    }
    setData(d => ({ ...d, water: next }));
  }

  async function saveWaterReminder() {
    if (plan !== 'premium') { setNotice('O lembrete inteligente de água é um recurso exclusivo do MetaDay Premium.'); return; }
    const interval = Number(waterReminder.interval);
    if (![30, 60, 90, 120, 180].includes(interval) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(waterReminder.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(waterReminder.end) || waterReminder.start >= waterReminder.end) {
      setNotice('Confira o intervalo e o período do lembrete.');
      return;
    }
    if (mode !== 'cloud' || !user || !supabase) {
      setNotice('Entre na sua conta para salvar o lembrete de água e receber notificações.');
      return;
    }
    setWaterBusy(true);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
    const { error } = await supabase.from('water_preferences').upsert({
      user_id: user.id,
      daily_goal_ml: data.target || 2000,
      reminder_enabled: Boolean(waterReminder.enabled),
      reminder_interval_minutes: interval,
      reminder_start_time: waterReminder.start,
      reminder_end_time: waterReminder.end,
      reminder_timezone: timezone,
      last_water_reminder_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (error) {
      setNotice('Não foi possível salvar o lembrete: ' + error.message);
    } else {
      setWaterReminder(current => ({ ...current, saved: true }));
      setNotice(waterReminder.enabled ? 'Lembrete de água ativado. Você receberá avisos no intervalo escolhido.' : 'Lembrete de água pausado.');
    }
    setWaterBusy(false);
  }

  async function saveWaterGoal(e) {
    e.preventDefault();
    const goal = Number(waterGoalInput);
    if (!Number.isInteger(goal) || goal < 500 || goal > 10000) {
      setNotice('Escolha uma meta entre 500 e 10.000 ml por dia.');
      return;
    }
    setWaterBusy(true);
    if (mode === 'cloud' && user) {
      const { error } = await supabase.from('water_preferences').upsert({ user_id: user.id, daily_goal_ml: goal, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (error) { setNotice('Não foi possível salvar sua meta: ' + error.message); setWaterBusy(false); return; }
    }
    setData(d => ({ ...d, target: goal }));
    setNotice('Meta diária de água atualizada.');
    setWaterBusy(false);
  }


  async function saveHabitReminder(habitId, time) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setNotice('Escolha um horário válido para o lembrete.');
      return;
    }
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
    if (mode === 'demo' || !user || !supabase) {
      const next = { ...habitReminders, [habitId]: { ...habitReminders[habitId], reminder_time: time, timezone, enabled: true, saved: true } };
      setHabitReminders(next);
      setNotice('Horário válido apenas durante esta sessão. O modo sem conta não grava preferências nem envia notificações.');
      return;
    }
    setReminderSaving(current => ({ ...current, [habitId]: true }));
    try {
      const { data: existing, error: lookupError } = await supabase.from('habit_reminders')
        .select('id').eq('user_id', user.id).eq('habit_id', habitId).maybeSingle();
      if (lookupError) throw lookupError;
      const values = { reminder_time: time, timezone, enabled: true, updated_at: new Date().toISOString() };
      const result = existing
        ? await supabase.from('habit_reminders').update(values).eq('user_id', user.id).eq('habit_id', habitId)
        : await supabase.from('habit_reminders').insert({ ...values, user_id: user.id, habit_id: habitId });
      if (result.error) throw result.error;
      setHabitReminders(current => ({ ...current, [habitId]: { ...current[habitId], reminder_time: time, timezone, enabled: true, saved: true } }));
      setNotice('Horário salvo. O MetaDay avisará 5 minutos antes.');
    } catch (error) {
      setNotice('Não foi possível salvar o horário: ' + (error.message || 'tente novamente.'));
    } finally {
      setReminderSaving(current => ({ ...current, [habitId]: false }));
    }
  }

  async function enablePush() {
    if (!supabase || !user) return;
    if (!window.isSecureContext || !('serviceWorker' in navigator) || !('Notification' in window)) {
      setNotice('Para usar notificações, abra o MetaDay pelo endereço HTTPS em um navegador compatível.');
      return;
    }
    setPushBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setNotice(permission === 'denied'
          ? 'As notificações estão bloqueadas nas permissões do navegador. Altere essa permissão no Edge e tente novamente.'
          : 'A permissão para notificações não foi concedida.');
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      if (!registration.pushManager) {
        setNotice('O navegador não disponibilizou o serviço de notificações push. Atualize o navegador e tente novamente.');
        return;
      }
      const { data: keyData, error: keyError } = await supabase.functions.invoke('send-push', {
        body: { action: 'get-public-key' }
      });
      if (keyError || !keyData?.publicKey) throw new Error(keyError?.message || 'Não foi possível obter a chave pública de notificações.');
      let subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const { data: saved, error: lookupError } = await supabase.from('push_subscriptions')
          .select('endpoint')
          .eq('user_id', user.id)
          .eq('endpoint', subscription.endpoint)
          .maybeSingle();
        if (lookupError) throw lookupError;
        if (!saved) {
          await subscription.unsubscribe();
          subscription = null;
        }
      }
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.publicKey)
        });
      }
      const json = subscription.toJSON();
      const { error } = await supabase.from('push_subscriptions').upsert({
        user_id: user.id,
        endpoint: json.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth
      }, { onConflict: 'endpoint' });
      if (error) throw error;
      setPushEnabled(true);
      setNotice('Notificações ativadas neste dispositivo. O lembrete programado será enviado pelo serviço de notificações.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível ativar as notificações.');
    } finally {
      setPushBusy(false);
    }
  }

  async function disablePush() {
    if (!supabase || !user) return;
    setPushBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const { error } = await supabase.from('push_subscriptions')
          .delete()
          .eq('user_id', user.id)
          .eq('endpoint', subscription.endpoint);
        if (error) throw error;
        await subscription.unsubscribe();
      }
      setPushEnabled(false);
      setNotice('Notificações desativadas neste dispositivo.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível desativar as notificações.');
    } finally {
      setPushBusy(false);
    }
  }

  function openProfile() {
    setProfileName(user?.user_metadata?.full_name || user?.email?.split('@')[0] || '');
    setAccountMessage('');
    setAccountError('');
    setAccountPassword('');
    setProfileOpen(true);
  }

  async function saveProfile(e) {
    e.preventDefault();
    setAccountBusy(true); setAccountMessage(''); setAccountError('');
    try {
      const { data: result, error } = await supabase.auth.updateUser({ data: { full_name: profileName.trim() } });
      if (error) throw error;
      setSession(current => current ? { ...current, user: result.user } : current);
      setAccountMessage('Nome atualizado com sucesso.');
    } catch (error) { setAccountError(error.message || 'Não foi possível atualizar seu nome.'); }
    finally { setAccountBusy(false); }
  }

  async function changeAccountPassword(e) {
    e.preventDefault();
    if (!isNewPasswordValid(accountPassword)) { setAccountError(`A senha precisa ter pelo menos ${MIN_NEW_PASSWORD_LENGTH} caracteres.`); return; }
    setAccountBusy(true); setAccountMessage(''); setAccountError('');
    try {
      const { error } = await supabase.auth.updateUser({ password: accountPassword });
      if (error) throw error;
      setAccountPassword('');
      setAccountMessage('Senha alterada com sucesso.');
    } catch (error) { setAccountError(error.message || 'Não foi possível alterar a senha.'); }
    finally { setAccountBusy(false); }
  }

  function navigatePage(page) {
    const update = () => {
      setActivePage(page);
      setMenuOpen(false);
      // The admin panel is a contextual dashboard panel, not a separate route.
      // Any navigation choice dismisses it, including selecting the current page.
      setAdminPanelOpen(false);
    };
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (page !== activePage && !reduceMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(update);
    } else {
      update();
    }
  }

  function logout() { setLogoutConfirm(true); }
  async function confirmLogout() {
    setLogoutConfirm(false);
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) { setNotice('Não foi possível sair da conta. Tente novamente.'); return; }
    }
    setSession(null); setPlan('free'); setSubscriptionProfile(null); setProfileOpen(false);
    setMode(supabase ? 'auth' : 'demo'); setAuthMode('login'); setEmail(''); setPassword('');
  }
  async function deleteAccount(e) {
    e.preventDefault();
    if (!user?.email || deleteConfirmText !== 'EXCLUIR') {
      setAccountError('Digite EXCLUIR exatamente para confirmar.');
      return;
    }
    if (!deletePassword) {
      setAccountError('Digite sua senha atual para confirmar sua identidade.');
      return;
    }
    setDeleteAccountBusy(true);
    setAccountError('');
    try {
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: deletePassword
      });
      if (reauthError) throw new Error('Senha incorreta. Confira sua senha atual e tente novamente.');

      const { error: deleteError } = await supabase.rpc('delete_my_account');
      if (deleteError) throw deleteError;

      // A exclusão no servidor remove a inscrição vinculada à conta.
      // Também cancelamos a inscrição deste navegador para interromper o push local.
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager?.getSubscription();
          if (subscription) await subscription.unsubscribe();
        }
      } catch {
        // A conta já foi excluída no servidor; falha local não deve desfazer o fluxo.
      }

      try { await supabase.auth.signOut({ scope: 'local' }); } catch {}
      setProfileOpen(false);
      setDeleteAccountOpen(false);
      setSession(null);
      setPlan('free');
      setSubscriptionProfile(null);
      setMode('auth');
      setAuthMode('login');
      setEmail('');
      setPassword('');
      setAuthSuccess('Sua conta e os dados associados foram excluídos.');
      setDeletePassword('');
      setDeleteConfirmText('');
    } catch (error) {
      setAccountError(error.message || 'Não foi possível excluir a conta. Tente novamente.');
    } finally {
      setDeleteAccountBusy(false);
    }
  }

  function exitDemo() {
    setData(readDemo());
    setOnboardingAnswers({ mainGoal: '', interests: [], challenge: '', dailyTime: '10 minutos', period: 'Manhã', days: '5 dias' });
    setMode('auth'); setAuthMode('login'); setEmail(''); setPassword(''); setAuthError(''); setAuthSuccess('');
  }

  function clearLegacyDemoData() {
    const cleared = clearLegacyGuestStorage(window.localStorage);
    setNotice(cleared
      ? 'Os dados antigos da demonstração foram removidos deste navegador.'
      : 'O navegador não permitiu remover todos os dados antigos da demonstração.');
  }
  const noticeTone = /não foi possível|não foi|erro|falha|inválid|incorreta|indisponível|não disponibilizou|não permitiu|negad|limite diário/i.test(notice)
    ? 'error'
    : /limite do plano gratuito|confira|escolha|entre na sua conta|exclusivo|apenas durante|precisa de atenção/i.test(notice)
      ? 'warning'
      : /sucesso|ativad|desativad|salv|conclu|adicionad|atualizad|enviad|retomad|reinserid|pausad|excluíd/i.test(notice)
        ? 'success'
        : 'info';
  const noticeHeading = noticeTone === 'success' ? 'Tudo certo' : noticeTone === 'error' ? 'Não foi possível concluir' : noticeTone === 'warning' ? 'Atenção' : 'Um aviso do MetaDay';
  const NoticeIcon = noticeTone === 'success' ? CircleCheck : noticeTone === 'error' ? AlertCircle : noticeTone === 'warning' ? AlertTriangle : Info;

  const ItemList = ({ kind, items }) => <div className="item-list">{items.length ? items.map(item => editingItem?.kind === kind && editingItem?.id === item.id ? <form className="item-edit-form" key={item.id} onSubmit={saveItemEdit}><input autoFocus maxLength="80" value={editingItem.title} onChange={e => setEditingItem(current => ({ ...current, title: e.target.value }))} aria-label="Novo nome do item"/><div className="item-edit-actions"><button className="item-edit-save" type="submit">Salvar</button><button className="item-edit-cancel" type="button" onClick={() => setEditingItem(null)}>Cancelar</button></div></form> : <div className="item" key={item.id}><button className={'check '+(item.completed?'checked':'')} onClick={() => toggleItem(kind, item)} aria-label="Marcar como concluído">{item.completed && <Check size={15}/>}</button><span className={item.completed?'done':''}>{item.title}</span><button className="icon-button item-edit-button" onClick={() => setEditingItem({ kind, id: item.id, title: item.title })} aria-label="Editar"><Pencil size={15}/></button><button className="icon-button" onClick={() => removeItem(kind, item.id)} aria-label="Excluir"><Trash2 size={16}/></button></div>) : <p className="empty">Nada por aqui ainda. Adicione seu primeiro item.</p>}</div>;

  if (!authReady && supabase && mode === 'auth' && !user) return <main className="auth-page"><div className="auth-card auth-session-loading" role="status" aria-live="polite"><div className="brand-mark" aria-hidden="true">M</div><p className="eyebrow">METADAY</p><h1>Restaurando seu acesso.</h1><p className="muted">Estamos verificando se sua sessão continua ativa neste dispositivo.</p><div className="auth-session-spinner" aria-hidden="true"/></div></main>;

  if (authMode === 'forgot' && supabase && !user) return <main className="auth-page"><div className="auth-card"><div className="brand-mark" aria-hidden="true">M</div><p className="eyebrow">RECUPERAÇÃO DE ACESSO</p><h1>Vamos recuperar sua conta.</h1><p className="muted">Informe o e-mail cadastrado. Enviaremos um link para você criar uma nova senha.</p><form onSubmit={e=>{e.preventDefault();sendPasswordReset()}}><label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/></label><button className="primary full" disabled={busy}>{busy?'Enviando...':'Enviar link de recuperação'}</button></form>{authError && <p className="error">{authError}</p>}{authSuccess && <p className="auth-success">{authSuccess}</p>}<button className="text-button muted" onClick={()=>{setAuthMode('login');setAuthError('');setAuthSuccess('')}}>Voltar para o login</button></div></main>;

  if (authMode === 'recovery' && supabase && user) return <main className="auth-page"><div className="auth-card"><div className="brand-mark" aria-hidden="true">M</div><p className="eyebrow">SEGURANÇA DA CONTA</p><h1>Crie uma nova senha.</h1><p className="muted">Escolha uma senha nova para voltar a acessar sua conta MetaDay.</p><form onSubmit={updatePassword}><label>Nova senha<input type="password" required minLength={MIN_NEW_PASSWORD_LENGTH} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder={`Mínimo de ${MIN_NEW_PASSWORD_LENGTH} caracteres`}/></label><button className="primary full" disabled={busy}>{busy?'Salvando...':'Atualizar senha'}</button></form>{authError && <p className="error">{authError}</p>}</div></main>;

  if (!supabase && mode === 'config-error') return <main className="auth-page"><div className="auth-card config-error-card"><div className="brand-mark" aria-hidden="true">M</div><p className="eyebrow">METADAY</p><h1>Estamos preparando seu acesso.</h1><p className="muted">Não foi possível conectar o serviço de contas. Seus dados pessoais não serão carregados neste modo. Tente atualizar a página ou use a demonstração para conhecer o aplicativo.</p><button className="primary full" onClick={()=>window.location.reload()}>Tentar novamente</button><button className="text-button muted" onClick={()=>setMode('demo')}>Usar sem conta (sessão temporária)</button></div></main>;

  if (mode === 'auth' && supabase && !user) return <main className="auth-page auth-page-editorial"><div className="auth-card auth-card-editorial"><div className="brand-mark" aria-hidden="true">M</div><p className="eyebrow">ROTINA COM PROPÓSITO</p><h1>Seu dia, no seu ritmo.</h1><p className="muted">Entre para acompanhar seus hábitos e metas.</p>{authMode==='login'&&<div className="auth-socials" aria-label="Outras formas de entrar"><button type="button" className="auth-social-button" onClick={()=>startOAuth('google')} disabled={busy}><span className="auth-social-g" aria-hidden="true">G</span>Continuar com Google</button><button type="button" className="auth-social-button" onClick={()=>startOAuth('apple')} disabled={busy}><span className="auth-social-apple" aria-hidden="true">●</span>Continuar com Apple</button><div className="auth-divider"><span>ou entre com e-mail</span></div></div>}<form className="auth-form-editorial" onSubmit={authenticate}><label>E-mail<input className="auth-input-simple" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/></label><label>Senha<input className="auth-input-simple" type="password" required minLength={authMode==='signup'?MIN_NEW_PASSWORD_LENGTH:MIN_LOGIN_PASSWORD_LENGTH} autoComplete={authMode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={authMode==='signup'?`Mínimo de ${MIN_NEW_PASSWORD_LENGTH} caracteres`:'Sua senha'}/></label>{authMode==='signup'&&<div className="terms-accept">
  <div className="signup-age-gate">
    <label htmlFor="signup-age-band">Confirmação de idade mínima</label>
    <select id="signup-age-band" required value={ageBand} onChange={e=>{setAgeBand(e.target.value);setAuthError('')}}>
      <option value="">Selecione uma opção</option>
      <option value="12_plus">Tenho 12 anos ou mais</option>
      <option value="under_12">Tenho menos de 12 anos</option>
    </select>
    {ageBand==='12_plus'&&<p className="signup-age-note">Você só precisa confirmar a faixa mínima. Não pedimos documento, selfie, CPF ou data completa de nascimento. Esta é uma autodeclaração e não uma comprovação independente de idade.</p>}
    {ageBand==='under_12'&&<div className="signup-age-block" role="alert"><p><strong>O cadastro com conta sincronizada exige pelo menos 12 anos.</strong> Se você tem menos de 12 anos, não crie uma conta. Converse com um adulto responsável.</p><p>Você pode conhecer a demonstração temporária sem criar conta. Não insira nome completo, escola, endereço, dados de saúde ou outras informações privadas.</p></div>}
  </div>
  <label className="terms-checkbox"><input type="checkbox" checked={termsAccepted} onChange={e=>setTermsAccepted(e.target.checked)}/><span>Li e aceito os <a href="#signup-terms" onClick={e=>{e.preventDefault();document.getElementById('signup-terms')?.scrollIntoView({behavior:'smooth',block:'nearest'});document.getElementById('signup-terms')?.toggleAttribute('open')}}>Termos de uso</a> (versão 1.4).</span></label>
  <details id="signup-terms"><summary>Ler os Termos de uso antes de aceitar</summary><div className="signup-terms-copy">
    <p><strong>1. Conta e acesso.</strong> Informe dados verdadeiros, mantenha sua senha em segurança e use sua conta pessoalmente.</p>
    <p><strong>2. Uso do aplicativo.</strong> O MetaDay ajuda a organizar hábitos, metas e rotina. As informações são gerais e não substituem orientação profissional especializada.</p>
    <p><strong>3. Dados e privacidade.</strong> Os dados informados e registros criados são usados para oferecer e manter os recursos do aplicativo, conforme a Política de Privacidade.</p>
    <p><strong>4. Disponibilidade e responsabilidade.</strong> O serviço pode receber atualizações ou ficar temporariamente indisponível. Não use o aplicativo para atividades ilegais, abusivas ou que prejudiquem outras pessoas.</p>
    <p><strong>5. Plano Premium.</strong> Recursos pagos e cobrança ainda não estão disponíveis. Se forem lançados, preço, condições e cancelamento serão informados antes da contratação.</p>
    <p><strong>6. Encerramento e atualizações.</strong> Você pode solicitar a exclusão da conta nas configurações. Mudanças relevantes serão comunicadas no aplicativo.</p>
    <p><strong>7. Idade mínima.</strong> Para criar uma conta sincronizada, a pessoa declara ter 12 anos ou mais. O MetaDay não solicita documentos, selfies nem data completa de nascimento para essa declaração. A confirmação é uma autodeclaração e não comprova a idade real; não declare ter 12 anos ou mais se isso não for verdadeiro. O produto ainda precisa concluir a avaliação de riscos e validar as proteções aplicáveis a adolescentes.</p>
    <p>Ao marcar a caixa, você confirma que leu e aceita estes Termos de uso.</p>
  </div></details>
  <label className="terms-checkbox"><input type="checkbox" checked={privacyAcknowledged} onChange={e=>setPrivacyAcknowledged(e.target.checked)}/><span>Li a <a href="#signup-privacy" onClick={e=>{e.preventDefault();document.getElementById('signup-privacy')?.scrollIntoView({behavior:'smooth',block:'nearest'});document.getElementById('signup-privacy')?.toggleAttribute('open')}}>Política de Privacidade</a> (versão 2.4).</span></label>
  <details id="signup-privacy"><summary>Ler a Política de Privacidade antes de continuar</summary><div className="signup-terms-copy">
    <p><strong>Dados.</strong> O MetaDay pode tratar e-mail, nome de exibição, hábitos, metas, registros de conclusão, preferências, hidratação, respostas de configuração inicial, chamados de suporte, dados técnicos de notificações e registros mínimos de versões legais aceitas e autodeclaração etária.</p>
    <p><strong>Finalidades.</strong> Esses dados são usados para autenticação, sincronização dos recursos solicitados, histórico pessoal, suporte, segurança e envio de notificações quando ativadas pelo usuário.</p>
    <p><strong>Fornecedores e transferências.</strong> A infraestrutura Supabase do projeto está configurada na região us-west-2, nos Estados Unidos. O mecanismo jurídico aplicável à transferência internacional e a lista final de suboperadores precisam ser confirmados antes do lançamento público.</p>
    <p><strong>Retenção e direitos.</strong> A exclusão da conta solicita a remoção dos dados associados, observadas obrigações legais e ciclos técnicos de backup. Prazos detalhados ainda precisam ser definidos. Solicitações podem ser encaminhadas pela Central de Suporte do aplicativo.</p>
    <p><strong>Declaração de idade mínima.</strong> No cadastro, a pessoa informa apenas se declara ter 12 anos ou mais. O registro contém essa declaração e a versão dos documentos legais aceitos; não coleta data completa de nascimento, documento, CPF ou selfie. A autodeclaração não comprova a idade real e pode ser informada incorretamente. Como o MetaDay não distingue adolescentes de adultos com essa pergunta, proteções de privacidade mais restritivas devem ser aplicadas a todas as contas.</p>
    <p><strong>Riscos que precisam ser prevenidos.</strong> Hábitos, tarefas, metas, horários, respostas de configuração e registros de bem-estar podem revelar aspectos da rotina. Se esses dados forem acessados por pessoa não autorizada, poderão expor informações pessoais. Textos livres e chamados de suporte também podem conter dados delicados que o usuário não deveria compartilhar. Registros de hidratação, dependendo do contexto, podem permitir inferências relacionadas à saúde.</p>
    <p><strong>Uso e bem-estar.</strong> Sequências de dias, percentuais de progresso e notificações podem, se desenhados ou usados sem limites adequados, incentivar verificações frequentes ou gerar pressão para manter uma rotina. Esse é um risco de design a avaliar, não uma afirmação de dano já ocorrido. O MetaDay é uma ferramenta de organização e não substitui orientação médica, psicológica, escolar ou de outro profissional.</p>
    <p><strong>Proteções ainda pendentes.</strong> Ainda não há fluxo validado de responsável, controles familiares, limites de uso específicos para menores ou avaliação formal do melhor interesse por faixa etária e funcionalidade. O modo sem conta mantém informações apenas na memória desta sessão; não as sincroniza nem grava no navegador. Ao fechar ou recarregar a página, os registros são descartados. A versão antiga podia deixar dados de demonstração no navegador; há um botão para remover essas chaves antigas.</p>
    <p><strong>Regras para crianças.</strong> A LGPD exige que o tratamento de dados de crianças e adolescentes observe o melhor interesse. Para crianças, quando a base legal utilizada for consentimento, ele deve ser específico e em destaque, dado por pelo menos um dos pais ou responsável legal. A definição da base legal aplicável precisa ser feita por finalidade, conforme a LGPD e a orientação da ANPD.</p>
    <p><strong>ECA Digital.</strong> A Lei nº 15.211/2025 também deve ser avaliada porque alcança serviços digitais direcionados a crianças e adolescentes ou de acesso provável por esse público. Ela prevê medidas proporcionais de prevenção de riscos, privacidade, segurança e prevenção do uso compulsivo. A classificação de risco e as medidas concretas do MetaDay ainda precisam ser documentadas por análise específica.</p>
    <p><strong>Transparência.</strong> A identificação completa do controlador, o canal externo de privacidade, as bases legais por finalidade e os prazos de retenção ainda precisam ser validados antes da abertura pública ampla.</p>
  </div></details>
</div>}<button className="primary full" disabled={busy || (authMode==='signup' && (!termsAccepted || !privacyAcknowledged || !getSignupAgeEligibility(ageBand).eligible))}>{busy?'Aguarde...':authMode==='login'?'Entrar':'Criar conta'}</button></form>{authError && <p className="error">{authError}</p>}{authSuccess && <p className="auth-success">{authSuccess}</p>}{authMode==='login'&&<button className="text-button muted" onClick={()=>{setAuthMode('forgot');setAuthError('');setAuthSuccess('')}}>Esqueci minha senha</button>}<button className="text-button" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setTermsAccepted(false);setPrivacyAcknowledged(false);setAgeBand('');setAuthError('');setAuthSuccess('')}}>{authMode==='login'?'Não tem uma conta? Criar conta':'Já tem uma conta? Entrar'}</button><button className="text-button muted" onClick={()=>setMode('demo')}>Usar sem conta (sessão temporária)</button></div><div className="auth-landscape" aria-label="Paisagem natural ao entardecer"><img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2400&q=88" alt="Paisagem natural de montanhas refletidas em um lago" loading="eager" decoding="async"/><div className="auth-landscape-caption"><span>METADAY</span><span>Um novo dia começa com uma escolha.</span></div></div></main>;

  return <main className={`app-shell page-${activePage}`}>
    
    {!appInstalled && <section className="pwa-install-card" aria-label="Instalar aplicativo MetaDay">
      <div className="pwa-install-copy">
        <strong>Leve o MetaDay com você</strong>
        <span>Instale no celular para abrir como aplicativo.</span>
        {installHelpOpen && <p className="pwa-install-help">No iPhone: abra este site no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”. No Android: use “Instalar aplicativo” no menu do navegador.</p>}
      </div>
      <button type="button" onClick={installMetaDay}>{installPrompt ? 'Instalar' : installHelpOpen ? 'Fechar' : 'Como instalar'}</button>
    </section>}
    <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();navigatePage('home')}}><span className="brand-mark" aria-hidden="true">M</span>Meta<span>Day</span></a><nav className="quick-nav" aria-label="Seções do aplicativo">{[{id:'home',label:'Início'},{id:'day',label:'Meu dia'},{id:'habits',label:'Hábitos'},{id:'goals',label:'Metas'},{id:'wellbeing',label:'Bem-estar'},{id:'routines',label:'Rotinas'},{id:'evolution',label:'Evolução'},{id:'premium',label:'Premium'}].filter(page=>mode==='cloud'||!['wellbeing','premium'].includes(page.id)).map(page=><button type="button" key={page.id} className={activePage===page.id?'active':''} aria-current={activePage===page.id?'page':undefined} onClick={()=>navigatePage(page.id)}>{page.label}</button>)}</nav><button type="button" className="menu-toggle" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} onClick={()=>setMenuOpen(open=>!open)}>{menuOpen?<X size={21}/>:<Menu size={21}/>}</button></header>
    {createPortal(
      <>
<nav className="mobile-tabbar" aria-label="Seções do aplicativo">
      <button type="button" className={activePage==='home'?'mobile-tab-item active':''} aria-current={activePage==='home'?'page':undefined} onClick={()=>navigatePage('home')}>
        <Activity size={19} strokeWidth={1.9}/><span>Início</span>
      </button>
      <button type="button" className={activePage==='day'?'mobile-tab-item active':''} aria-current={activePage==='day'?'page':undefined} onClick={()=>navigatePage('day')}>
        <CalendarDays size={19} strokeWidth={1.9}/><span>Meu dia</span>
      </button>
      <button type="button" className={activePage==='habits'?'mobile-tab-item active':''} aria-current={activePage==='habits'?'page':undefined} onClick={()=>navigatePage('habits')}>
        <Check size={19} strokeWidth={1.9}/><span>Hábitos</span>
      </button>
      <button type="button" className={activePage==='goals'?'mobile-tab-item active':''} aria-current={activePage==='goals'?'page':undefined} onClick={()=>navigatePage('goals')}>
        <Target size={19} strokeWidth={1.9}/><span>Metas</span>
      </button>
      <button type="button" className={(!['home','day','habits','goals'].includes(activePage)||menuOpen)?'mobile-tab-item active':''} aria-expanded={menuOpen} onClick={()=>setMenuOpen(open=>!open)}>
        <Menu size={19} strokeWidth={1.9}/><span>Mais</span>
      </button>
    </nav>
    {menuOpen && <><button className="menu-backdrop" aria-label="Fechar menu" onClick={()=>setMenuOpen(false)}></button><aside className="navigation-drawer" aria-label="Menu principal"><div className="drawer-heading"><div><p className="eyebrow">METADAY</p><h2>Navegação</h2></div><button className="drawer-close" onClick={()=>setMenuOpen(false)} aria-label="Fechar menu"><X size={19}/></button></div><div className="drawer-account-info"><span className="mode-pill">{mode==='demo'?'Modo demonstração':'Conta sincronizada'}</span><span className={`mode-pill plan-pill ${plan==='premium'?'premium-member':''}`}>{plan==='premium'&&<Crown size={13}/>} {plan==='premium'?'PREMIUM':'Plano Free'}</span></div><nav className="drawer-links"><button onClick={()=>navigatePage('home')}><Activity size={17}/> Visão geral</button><button onClick={()=>navigatePage('day')}><CalendarDays size={17}/> Meu dia</button><button onClick={()=>navigatePage('habits')}><Check size={17}/> Hábitos</button><button onClick={()=>navigatePage('goals')}><Target size={17}/> Metas</button>{mode==='cloud'&&<button onClick={()=>navigatePage('wellbeing')}><Droplets size={17}/> Bem-estar</button>}<button onClick={()=>navigatePage('routines')}><Sunrise size={17}/> Rotinas</button><button onClick={()=>navigatePage('evolution')}><TrendingUp size={17}/> Evolução</button>{mode==='cloud'&&<button onClick={()=>navigatePage('premium')}><Crown size={17}/> MetaDay Premium</button>}{mode==='cloud'&&<button onClick={()=>{setMenuOpen(false);setSupportOpen(true);setSupportSuccess('');loadSupportTickets()}}><LifeBuoy size={17}/> Suporte</button>}{isAdmin&&<button onClick={()=>{setMenuOpen(false);setAdminPanelOpen(open=>!open)}}><ShieldCheck size={17}/> Administração</button>}{mode==='cloud'&&<button onClick={()=>{setMenuOpen(false);openProfile()}}><UserRound size={17}/> Minha conta</button>}{mode==='cloud'&&<button onClick={pushEnabled?disablePush:enablePush} disabled={pushBusy}><Activity size={17}/>{pushBusy?'Aguarde...':pushEnabled?'Desativar notificações':'Ativar notificações'}</button>}{mode==='demo'&&supabase&&<button onClick={()=>{setMenuOpen(false);exitDemo()}}><UserRound size={17}/> Entrar em outra conta</button>}{mode==='cloud'&&<button onClick={()=>{setMenuOpen(false);logout()}}><LogOut size={17}/> Sair da conta</button>}</nav><div className="drawer-footer"><span>{user?.email || 'Modo demonstração'}</span></div></aside></>}
      </>,
      document.body
    )}
    {isAdmin && adminPanelOpen && <section className="admin-panel" aria-label="Painel administrativo">
      <div className="admin-panel-heading">
        <div><p className="eyebrow">ÁREA RESTRITA</p><h2><ShieldCheck size={20}/> Painel administrativo</h2><p>Indicadores gerais da plataforma. Nenhum dado pessoal dos usuários é exibido.</p></div>
        <div className="admin-panel-actions">
          <button type="button" className="admin-refresh" onClick={refreshAdminStats} disabled={adminLoading}>{adminLoading?'Atualizando...':'Atualizar dados'}</button>
          <button type="button" className="admin-refresh admin-panel-close" onClick={()=>setAdminPanelOpen(false)} aria-label="Fechar painel administrativo">Fechar painel</button>
        </div>
      </div>
      {adminError && <p className="admin-error">{adminError}</p>}
      <div className="admin-stats-grid">
        <article className="admin-stat"><span><Users size={16}/> Usuários totais</span><strong>{adminStats?.total_users ?? '—'}</strong></article>
        <article className="admin-stat"><span>Contas Free</span><strong>{adminStats?.free_users ?? '—'}</strong></article>
        <article className="admin-stat"><span><Crown size={15}/> Contas Premium</span><strong>{adminStats?.premium_users ?? '—'}</strong></article>
        <article className="admin-stat"><span><TrendingUp size={16}/> Novos usuários (7 dias)</span><strong>{adminStats?.new_users_7_days ?? '—'}</strong></article>
      </div>
      <p className="admin-footnote">Acesso administrativo independente do plano Premium. Os números são agregados e não mostram e-mails ou dados individuais.</p>
    </section>}
    <section className={`welcome welcome-${activePage}`}>
      <div className="welcome-copy">
        <p className="active-section-label">{({home:'VISÃO GERAL',day:'SEU DIA',habits:'ORGANIZAÇÃO',goals:'OBJETIVOS',wellbeing:'BEM-ESTAR',routines:'ROTINAS',evolution:'ACOMPANHAMENTO',premium:'EXPERIÊNCIA PREMIUM'})[activePage]}</p>
        <p className="eyebrow">{new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</p>
        <h1 className="welcome-title">
          <span className="title-mask"><span>{pageHeading[0]}</span></span>
          <span className="title-mask"><span className="welcome-title-accent">{pageHeading[1]}</span></span>
        </h1>
        <p className="muted">{pageDescription}</p>
        {activePage === 'home' ? (
          <div className="welcome-actions">
            <button type="button" className="welcome-action-primary" onClick={() => navigatePage('day')}>
              <CalendarDays size={16}/> Abrir meu dia
            </button>
            <button type="button" className="welcome-action-secondary" onClick={() => navigatePage('evolution')}>
              Ver evolução <ArrowUpRight size={15}/>
            </button>
          </div>
        ) : (
          <div className="welcome-scene" aria-hidden="true">
            <img className="welcome-scene-image" src={`${import.meta.env.BASE_URL}visuals/${pageVisual}`} alt="" decoding="async" fetchPriority="high"/>
          </div>
        )}
      </div>
      {activePage === 'home' ? (
        <section className="welcome-product-preview" aria-label="Resumo real da sua atividade">
          <div className="welcome-preview-header">
            <div>
              <span className="welcome-preview-overline">PANORAMA DO DIA</span>
              <h2>Seu ritmo, em perspectiva.</h2>
            </div>
            <span className="welcome-preview-date">{new Date(dayStamp + 'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.','')}</span>
          </div>
          <div className="welcome-preview-main">
            <div className="welcome-preview-metric">
              <span>HÁBITOS CONCLUÍDOS</span>
              <strong>{completed}<small> / {data.habits.length}</small></strong>
              <p>{data.habits.length ? `${progress}% do seu plano de hoje` : 'Adicione seu primeiro hábito para começar.'}</p>
            </div>
            <div className="welcome-progress-ring" role="img" aria-label={`${progress}% dos hábitos concluídos`}>
              <svg viewBox="0 0 112 112" aria-hidden="true">
                <circle className="welcome-progress-track" cx="56" cy="56" r="46"/>
                <circle className="welcome-progress-value" cx="56" cy="56" r="46" style={{strokeDasharray: String(2 * Math.PI * 46),strokeDashoffset: String(2 * Math.PI * 46 * (1 - progress / 100))}}/>
              </svg>
              <strong>{progress}<small>%</small></strong>
            </div>
          </div>
          <div className="welcome-preview-divider"/>
          <div className="welcome-preview-lower">
            <div className="welcome-weekly">
              <div className="welcome-preview-section-heading"><span>ÚLTIMOS 7 DIAS</span><small>{weeklyTotal} registros</small></div>
              <div className="welcome-week-bars">
                {dailyCounts.map(item => {
                  const barHeight = bestDayCount ? Math.max(5, item.count / bestDayCount * 100) : 5;
                  const label = new Date(item.day + 'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','');
                  return (
                    <div className="welcome-week-day" key={item.day} title={`${item.count} conclusões em ${label}`}>
                      <span className="welcome-week-bar-wrap"><i style={{height: `${barHeight}%`}}/></span>
                      <small>{label}</small>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="welcome-preview-focus">
              <span>SEQUÊNCIA ATUAL</span>
              <strong>{streak} <small>{streak === 1 ? 'dia' : 'dias'}</small></strong>
              <p>{streak ? 'Constância construída um dia de cada vez.' : 'Seu próximo passo começa hoje.'}</p>
            </div>
          </div>
        </section>
      ) : (
        <div className="streak">
          <span className="streak-label">SEQUÊNCIA ATUAL</span>
          <strong>{streak}</strong>
          <small>{streak === 1 ? 'dia ativo' : 'dias ativos'}</small>
        </div>
      )}
    </section>
    {notice && <div className={`notice-overlay notice-overlay-${noticeTone}`}>
      <section className={`notice-modal notice-toast notice-toast-${noticeTone}`} role="status" aria-live="polite" aria-atomic="true" aria-labelledby="notice-title">
        <button className="modal-close" onClick={()=>setNotice('')} aria-label="Fechar">×</button>
        <div className="modal-icon"><NoticeIcon size={21}/></div>
        <p className="eyebrow">{notice.toLowerCase().includes('limite do plano gratuito') ? 'DESBLOQUEIE MAIS POSSIBILIDADES' : noticeTone === 'success' ? 'CONCLUÍDO' : noticeTone === 'error' ? 'ERRO' : noticeTone === 'warning' ? 'ATENÇÃO' : 'INFORMAÇÃO'}</p>
        <h2 id="notice-title">{notice.toLowerCase().includes('limite do plano gratuito') ? 'Você chegou ao seu limite gratuito' : noticeHeading}</h2>
        <p className="modal-message">{notice}</p>
        {notice.toLowerCase().includes('limite do plano gratuito') && <div className="modal-premium"><span><Check size={16}/> MetaDay Premium</span><strong>R$ 9,90 <small>/ mês</small></strong><small>Mais espaço para organizar seus hábitos e metas. Assinatura em preparação.</small></div>}
        <button className="primary modal-action" onClick={()=>{const fromDemo=mode==='demo'&&notice.toLowerCase().includes('demonstração');setNotice('');if(fromDemo){setAuthMode('signup');setMode('auth')}}}>{mode==='demo'&&notice.toLowerCase().includes('demonstração')?'Criar conta gratuita':'Entendi'}</button>
      </section>
    </div>}
    {logoutConfirm && <div className="modal-overlay account-overlay logout-workspace-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setLogoutConfirm(false)}}>
      <section className="notice-modal logout-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title">
        <button className="modal-close" onClick={()=>setLogoutConfirm(false)} aria-label="Fechar">×</button>
        <div className="modal-icon"><LogOut size={24}/></div>
        <p className="eyebrow">ENCERRAR SESSÃO</p>
        <h2 id="logout-title">Você quer sair mesmo?</h2>
        <p className="modal-message">Sua conta será desconectada deste dispositivo. Você poderá entrar novamente quando quiser.</p>
        <div className="logout-actions"><button className="secondary" onClick={()=>setLogoutConfirm(false)}>Cancelar</button><button className="primary" onClick={confirmLogout}>Sim, sair</button></div>
      </section>
    </div>}
    {profileOpen && <div className="modal-overlay account-overlay account-workspace-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setProfileOpen(false)}}>
      <section className="account-modal account-workspace-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="modal-close" onClick={()=>setProfileOpen(false)} aria-label="Fechar">×</button>
        <div className="account-modal-heading"><span className="account-avatar"><UserRound size={23}/></span><div><p className="eyebrow">CONFIGURAÇÕES</p><h2 id="account-title">Minha conta</h2></div></div>
        <div className="account-summary"><div><span>PLANO ATUAL</span><strong className={plan==='premium'?'account-premium':''}>{plan==='premium'?'Premium':'Free'}</strong></div><div><span>E-MAIL CADASTRADO</span><strong className="account-email">{user?.email || 'Não disponível'}</strong></div></div>
        <form className="account-form" onSubmit={saveProfile}><label>Nome de exibição<input type="text" value={profileName} onChange={e=>setProfileName(e.target.value)} maxLength="60" placeholder="Como devemos chamar você?"/></label><button className="primary full" disabled={accountBusy || !profileName.trim()}>{accountBusy?'Salvando...':'Salvar nome'}</button></form>
        <form className="account-form account-password-form" onSubmit={changeAccountPassword}><label>Alterar senha<input type="password" autoComplete="new-password" value={accountPassword} onChange={e=>setAccountPassword(e.target.value)} minLength={MIN_NEW_PASSWORD_LENGTH} placeholder={`Nova senha (mínimo ${MIN_NEW_PASSWORD_LENGTH} caracteres)`}/></label><button className="secondary full" disabled={accountBusy || !isNewPasswordValid(accountPassword)}>{accountBusy?'Salvando...':'Atualizar senha'}</button></form>
        {accountError && <p className="error account-feedback">{accountError}</p>}{accountMessage && <p className="auth-success account-feedback">{accountMessage}</p>}
        <p className="account-footnote">Seus dados de conta são protegidos pelo serviço de autenticação do MetaDay.</p>
        <div className="legal-entry account-logout-entry">
          <div><strong>Encerrar sessão</strong><p>Sair da sua conta neste dispositivo. Seus dados continuarão salvos.</p></div>
          <button type="button" className="secondary full" onClick={() => { setProfileOpen(false); logout(); }}><LogOut size={16}/> Sair da conta</button>
        </div>
        <div className="legal-entry">
          <div><strong>Privacidade e segurança</strong><p>Consulte como seus dados são tratados e as regras de uso do aplicativo.</p></div>
          <button type="button" className="secondary full" onClick={() => { setLegalTab('privacy'); setLegalOpen(true); }}>Abrir central</button>
        </div>
        <div className="account-danger-zone">
          <div><strong>Excluir minha conta</strong><p>Apaga permanentemente sua conta e os dados associados. Essa ação não pode ser desfeita.</p></div>
          <button type="button" className="danger-outline full" onClick={() => { setAccountError(''); setDeletePassword(''); setDeleteConfirmText(''); setDeleteAccountOpen(true); }}>Excluir conta</button>
        </div>
      </section>
    </div>}
    {legalOpen && <div className="modal-overlay account-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setLegalOpen(false)}}>
      <section className="account-modal legal-modal" role="dialog" aria-modal="true" aria-labelledby="legal-title">
        <button className="modal-close" onClick={()=>setLegalOpen(false)} aria-label="Fechar">×</button>
        <div className="account-modal-heading"><span className="account-avatar"><ShieldCheck size={23}/></span><div><p className="eyebrow">TRANSPARÊNCIA</p><h2 id="legal-title">Privacidade e segurança</h2></div></div>
        <div className="legal-tabs">
          <button type="button" className={legalTab==='privacy'?'active':''} onClick={()=>setLegalTab('privacy')}>Privacidade</button>
          <button type="button" className={legalTab==='terms'?'active':''} onClick={()=>setLegalTab('terms')}>Termos de uso</button>
        </div>
        {legalTab==='privacy' ? <div className="legal-copy">
          <p className="legal-updated">Política de Privacidade · versão 2.4 · dezembro de 2026</p>
          <h3>1. Responsável pelo tratamento</h3>
          <p>O controlador e a pessoa adulta responsável pela operação do MetaDay devem ser identificados de forma completa nesta política, com canal de contato de privacidade válido. Essas informações ainda não foram preenchidas; por isso, esta política permanece em revisão e o serviço não deve ser divulgado como pronto para lançamento público amplo. Enquanto isso, solicitações podem ser encaminhadas pela Central de Suporte do aplicativo, sem substituir a identificação obrigatória do controlador.</p>
          <h3>2. Dados utilizados</h3>
          <p>Podemos tratar dados de cadastro (como e-mail e nome de exibição), hábitos, metas, registros de conclusão, preferências, registros de hidratação, respostas à configuração inicial, mensagens enviadas ao suporte e dados técnicos de notificações ativadas. No cadastro, registramos a versão dos documentos legais e a autodeclaração de que a pessoa tem 12 anos ou mais. Não coletamos documento, CPF, selfie nem data completa de nascimento para essa declaração.</p>
          <p>Se você ativar notificações, serão tratados dados técnicos da assinatura deste dispositivo, necessários para enviar os lembretes solicitados.</p>
          <h3>3. Finalidades e bases legais</h3>
          <p>Usamos os dados para criar e manter a conta, fornecer e sincronizar recursos solicitados, exibir o progresso, responder ao suporte, proteger o serviço e enviar notificações quando ativadas. A base legal adequada deve ser documentada separadamente para cada finalidade pelo controlador; a lista genérica de hipóteses legais não substitui essa análise. As bases legais finais ainda precisam ser validadas antes da abertura pública ampla.</p>
          <h3>4. Cookies e armazenamento no navegador</h3>
          <p>O modo sem conta mantém os registros apenas na memória desta sessão: eles não são enviados ao Supabase nem gravados em armazenamento local e desaparecem ao fechar ou recarregar a página. Versões anteriores do MetaDay podiam guardar dados de demonstração e lembretes no navegador; a tela do modo sem conta oferece uma ação para remover essas chaves antigas. Nas contas sincronizadas, a autenticação do Supabase utiliza armazenamento do navegador para manter a sessão, e o PWA pode usar cache técnico do service worker. Limpar esses dados pode encerrar a sessão ou exigir que partes do aplicativo sejam carregadas novamente; isso não apaga automaticamente os dados sincronizados na conta.</p>
          <p>Esses recursos técnicos são usados para fornecer funções solicitadas, não para rastrear sua navegação em outros sites. Se forem adicionadas ferramentas opcionais de análise, publicidade ou marketing, esta política deverá ser atualizada e os controles adequados disponibilizados antes do uso.</p>
          <h3>5. Armazenamento, fornecedores e transferências</h3>
          <p>Os dados da conta são armazenados e processados na infraestrutura do Supabase, que fornece banco de dados e autenticação ao MetaDay. O projeto está configurado na região us-west-2 (Oeste dos Estados Unidos), portanto pode ocorrer tratamento ou armazenamento fora do Brasil. O navegador e os serviços de entrega de notificações também participam do envio dos avisos ativados. Não comercializamos dados pessoais. A lista final de suboperadores, os contratos aplicáveis e o mecanismo jurídico de transferência internacional precisam ser confirmados antes do lançamento público.</p>
          <h3>6. Retenção e exclusão</h3>
          <p>Mantemos os dados enquanto forem necessários para fornecer o aplicativo e cumprir as finalidades informadas. Quando a conta é excluída, o aplicativo solicita a remoção dos dados associados; informações poderão ser mantidas pelo período necessário para cumprir obrigações legais, resolver disputas ou exercer direitos, quando aplicável. Cópias técnicas de segurança podem permanecer temporariamente conforme os ciclos de retenção dos fornecedores. Os prazos de retenção por categoria, inclusive backups e logs, ainda não foram confirmados; esta pendência deve ser resolvida antes do lançamento público.</p>
          <h3>7. Direitos previstos na LGPD</h3>
          <p>Você pode solicitar, conforme a lei e as condições aplicáveis: confirmação da existência de tratamento; acesso aos dados; correção de dados incompletos, inexatos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade; portabilidade, quando regulamentada e aplicável; informação sobre compartilhamentos; informação sobre a possibilidade de não consentir e suas consequências; e revogação do consentimento, quando essa for a base utilizada.</p>
          <p>Para exercer esses direitos, envie uma solicitação pela Central de Suporte do aplicativo, informando o pedido desejado. Poderemos solicitar confirmação de identidade para proteger sua conta. As solicitações serão avaliadas e respondidas nos prazos previstos na legislação aplicável.</p>
          <h3>8. Controles e segurança</h3>
          <p>Você pode atualizar informações de perfil, alterar sua senha, desativar notificações neste dispositivo e solicitar a exclusão da conta na área Minha conta. Também pode apagar dados locais pelas configurações do navegador. Adotamos controles técnicos como autenticação e regras de acesso ao banco, mas nenhum serviço conectado à internet pode prometer segurança absoluta.</p>
          <h3>9. Atualizações e contato</h3>
          <p>Esta política poderá ser atualizada quando os recursos, fornecedores ou práticas mudarem. Para dúvidas e exercício de direitos, use a Central de Suporte dentro do aplicativo. Antes do lançamento público, o controlador deverá preencher sua identificação e contato de privacidade, documentar as bases legais, confirmar os prazos de retenção, validar os fornecedores e o mecanismo de transferência internacional. Esta versão não representa confirmação de conformidade jurídica.</p>
          <h3>10. Crianças e adolescentes</h3>
          <p>Para fins do ECA, criança é a pessoa com menos de 12 anos; adolescente é a pessoa de 12 a 17 anos. O cadastro sincronizado exige autodeclaração de 12 anos ou mais e bloqueia quem declara ter menos de 12 anos. Não pedimos documentos nem data completa de nascimento. A declaração não comprova a idade real e não distingue adolescentes de adultos; por isso, não se deve presumir que uma conta 12+ pertence a um adulto.</p>
          <p>Os registros de hábitos, tarefas, metas, horários, rotinas e progresso podem revelar detalhes da vida cotidiana. Campos livres e chamados de suporte podem receber dados pessoais que não são necessários ao serviço. Registros de hidratação e bem-estar, dependendo do contexto, podem permitir inferências relacionadas à saúde. A exposição desses dados a pessoas não autorizadas pode afetar a privacidade e a segurança da criança ou do adolescente.</p>
          <p>Sequências, percentuais de progresso e lembretes podem incentivar verificações frequentes, gerar pressão para cumprir metas ou contribuir para uso excessivo quando não há limites apropriados. Esses são cenários de risco a prevenir e avaliar; não são afirmações de que o MetaDay já tenha causado dano ou de que um dano seja inevitável.</p>
          <p>O modo sem conta mantém hábitos e metas apenas na memória durante a sessão; não sincroniza nem persiste esses registros. Ao fechar ou recarregar a página, eles são descartados. A versão antiga podia deixar dados de demonstração no navegador; há um botão para remover essas chaves antigas.</p>
          <p>Ainda não existem controles parentais, limites de uso específicos para menores, fluxo validado de confirmação e autorização de responsáveis ou avaliação formal do melhor interesse por faixa etária e funcionalidade. A LGPD exige que o tratamento de dados de crianças e adolescentes observe o melhor interesse; quando a base legal para dados de uma criança for consentimento, ele deve ser específico e em destaque, dado por pelo menos um dos pais ou responsável legal.</p>
          <p>O ECA Digital (Lei nº 15.211/2025) também precisa ser considerado porque pode alcançar serviços direcionados a crianças e adolescentes ou de acesso provável por esse público. O enquadramento, a classificação de risco e as medidas proporcionais aplicáveis ao MetaDay ainda precisam de avaliação técnica e jurídica. Não forneça dados pessoais de crianças ou adolescentes por meio de uma conta adulta.</p>
        </div> : <div className="legal-copy">
          <p className="legal-updated">Termos de uso · versão 1.4 · dezembro de 2026</p>
          <h3>1. Uso responsável</h3>
          <p>Ao utilizar o aplicativo, você concorda em usar os recursos de forma lícita e respeitosa, sem tentar acessar contas, dados ou áreas administrativas de outras pessoas.</p>
          <h3>2. Sua conta</h3>
          <p>Você é responsável por manter a confidencialidade de suas credenciais e por comunicar ao suporte qualquer uso não autorizado que perceba. Forneça informações corretas e mantenha seus dados de acesso atualizados.</p>
          <h3>3. Recursos e disponibilidade</h3>
          <p>O MetaDay oferece ferramentas de organização pessoal, hábitos, metas e registros. Os recursos podem ser corrigidos, alterados ou ficar temporariamente indisponíveis para manutenção. Não use o aplicativo como substituto de orientação médica, psicológica, financeira ou profissional.</p>
          <h3>4. Planos e pagamentos</h3>
          <p>Os recursos e limites de cada plano são apresentados no aplicativo. A assinatura e a cobrança Premium ainda estão em preparação; não há compra recorrente disponível neste momento. Nenhum pagamento deve ser considerado confirmado apenas por uma indicação visual no aplicativo.</p>
          <h3>5. Condutas proibidas</h3>
          <p>Não tente explorar falhas, interferir no serviço, automatizar acessos abusivos, distribuir conteúdo ilegal ou prejudicar a experiência de outros usuários.</p>
          <h3>6. Encerramento da conta</h3>
          <p>Você pode solicitar a exclusão da conta pela área Minha conta. O acesso poderá ser suspenso quando necessário para proteger o serviço ou cumprir obrigações legais.</p>
          <h3>7. Faixa etária e novos cadastros</h3>
          <p>O cadastro sincronizado exige autodeclaração de que a pessoa tem 12 anos ou mais. O MetaDay não pede documento nem data completa de nascimento para essa etapa. A autodeclaração não é comprovação independente de idade e não permite distinguir adolescentes de adultos. O modo sem conta permite conhecer os recursos básicos sem criar perfil ou sincronizar registros.</p>
          <h3>8. Atualizações e suporte</h3>
          <p>Estes termos podem ser atualizados conforme o MetaDay evoluir. Dúvidas podem ser encaminhadas pela Central de Suporte no aplicativo.</p>
        </div>}
        <button type="button" className="primary full" onClick={()=>setLegalOpen(false)}>Fechar</button>
      </section>
    </div>}
    {deleteAccountOpen && <div className="modal-overlay account-overlay delete-account-overlay" onMouseDown={e=>{if(e.target===e.currentTarget && !deleteAccountBusy)setDeleteAccountOpen(false)}}>
      <section className="notice-modal delete-account-modal" role="dialog" aria-modal="true" aria-labelledby="delete-account-title">
        <button className="modal-close" onClick={()=>!deleteAccountBusy&&setDeleteAccountOpen(false)} aria-label="Fechar">×</button>
        <div className="modal-icon delete-account-icon"><Trash2 size={24}/></div>
        <p className="eyebrow">AÇÃO PERMANENTE</p>
        <h2 id="delete-account-title">Excluir sua conta?</h2>
        <p className="modal-message">Sua conta, hábitos, metas, histórico, registros de água e preferências serão apagados. Não será possível recuperar esses dados.</p>
        <form className="delete-account-form" onSubmit={deleteAccount}>
          <label>Senha atual<input type="password" autoComplete="current-password" value={deletePassword} onChange={e=>setDeletePassword(e.target.value)} required disabled={deleteAccountBusy} placeholder="Digite sua senha atual"/></label>
          <label>Digite EXCLUIR para confirmar<input type="text" value={deleteConfirmText} onChange={e=>setDeleteConfirmText(e.target.value)} required disabled={deleteAccountBusy} placeholder="EXCLUIR" autoComplete="off"/></label>
          {accountError && <p className="error account-feedback">{accountError}</p>}
          <div className="logout-actions"><button type="button" className="secondary" onClick={()=>setDeleteAccountOpen(false)} disabled={deleteAccountBusy}>Cancelar</button><button type="submit" className="danger-button" disabled={deleteAccountBusy || deleteConfirmText!=='EXCLUIR' || !deletePassword}>{deleteAccountBusy?'Excluindo...':'Excluir permanentemente'}</button></div>
        </form>
      </section>
    </div>}


    <section className="routine-library panel" id="routine-library">
      <div className="routine-library-heading"><div><p className="eyebrow">COMECE COM UM BOM PLANO</p><h2>Biblioteca de rotinas</h2><p>Estruturas simples para sair do zero. Escolha uma rotina e adicione os hábitos à sua lista.</p></div><span className="routine-library-count">04 ROTINAS</span></div>
      <div className="routine-library-grid">
        {[
          {id:'morning',category:'COMEÇO DO DIA',title:'Manhã com intenção',description:'Uma sequência leve para começar o dia com clareza e disposição.',duration:'15–20 min',habits:['Beber um copo de água ao acordar','Organizar as 3 prioridades do dia','Fazer 5 minutos de alongamento'],icon:<Sunrise size={19}/>},
          {id:'study',category:'ESTUDOS',title:'Foco nos estudos',description:'Pequenos passos para estudar com mais organização e menos distrações.',duration:'30–40 min',habits:['Organizar o material de estudo','Estudar com foco por 25 minutos','Revisar o que aprendi hoje'],icon:<BookOpen size={19}/>},
          {id:'productivity',category:'PRODUTIVIDADE',title:'Dia produtivo',description:'Transforme suas prioridades em ações objetivas e possíveis.',duration:'20–30 min',habits:['Definir a tarefa mais importante','Trabalhar 25 minutos sem distrações','Revisar as tarefas no fim do dia'],icon:<Target size={19}/>},
          {id:'wellbeing',category:'BEM-ESTAR',title:'Equilíbrio diário',description:'Cuide do básico e crie espaço para uma rotina mais equilibrada.',duration:'15–25 min',habits:['Fazer uma pausa consciente','Caminhar ou se movimentar por 10 minutos','Desacelerar antes de dormir'],icon:<Heart size={19}/>}
        ].map(routine=><article className="routine-card" key={routine.id}>
          <div className="routine-card-top"><span className="routine-card-icon">{routine.icon}</span><span className="routine-card-category">{routine.category}</span></div>
          <div className="routine-card-scene" data-visual-reveal aria-hidden="true"><img src={`${import.meta.env.BASE_URL}visuals/routine-${routine.id}.svg`} alt="" loading="lazy" decoding="async"/></div>
          <h3>{routine.title}</h3><p className="routine-card-description">{routine.description}</p>
          <div className="routine-card-meta"><span><Clock3 size={13}/>{routine.duration}</span><span>{routine.habits.length} hábitos</span></div>
          <ul>{routine.habits.map(habit=><li key={habit}>{habit}</li>)}</ul>
          <button type="button" className="routine-card-action" onClick={()=>applyRoutine(routine)} disabled={Boolean(routineApplying)}>{routineApplying===routine.id?'Adicionando...':<><Plus size={14}/> Adicionar rotina</>}</button>
        </article>)}
      </div>
      <p className="routine-library-footnote">Os hábitos adicionados podem ser editados ou removidos a qualquer momento. Rotinas não substituem sua lista atual.</p>
    </section>

    <section className="daily-plan panel" id="daily-plan">
      <div className="daily-plan-top"><div><p className="eyebrow">SEU ROTEIRO PERSONALIZADO</p><h2>Plano inteligente do dia</h2><p className="daily-plan-subtitle">Um roteiro que respeita seu tempo, destaca a próxima prioridade e evita sobrecarregar seu dia.</p></div><span className="daily-plan-date">{new Date(dayStamp + 'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</span></div>
      <div className="daily-plan-art" data-visual-reveal aria-hidden="true">{activePage === 'day' && <LazyMetaDayScene type="planner"/>}</div>
      <div className="daily-plan-focus"><span className="daily-plan-focus-icon"><Target size={18}/></span><div><small>FOCO PRINCIPAL</small><strong>{dailyPlanFocus}</strong><p>{dailyPlanAdvice}</p></div></div>
      <div className="daily-plan-summary"><div><small>PRÓXIMA PRIORIDADE</small><strong>{dailyPlanNextTask ? dailyPlanNextTask.title : "Tudo em dia"}</strong><span>{dailyPlanNextTask ? "Comece por esta atividade e avance no seu ritmo." : "Você concluiu as atividades previstas."}</span></div><div><small>TEMPO PLANEJADO</small><strong>{dailyPlanEstimatedMinutes} min</strong><span>de {onboardingAnswers.dailyTime || "10 minutos"} disponíveis</span></div></div>
      <div className="daily-plan-learning"><span>APRENDIZADO DA ROTINA</span><p>{dailyPlanLearningNote}</p></div>
      <TaskHub supabase={supabase} user={user} mode={mode} dayStamp={dayStamp} completedHabits={dailyPlanDone} totalHabits={data.habits.length} pushEnabled={pushEnabled} pushBusy={pushBusy} onEnablePush={enablePush} />
      {dailyPlanRecoveryCandidates.length > 0 && <div className="daily-plan-recovery"><div className="daily-plan-recovery-heading"><span>RETOMADA INTELIGENTE</span><small>ONTEM</small></div><p>Estas atividades ficaram sem registro de conclusão ontem. Escolha no máximo duas para dar continuidade hoje.</p>{dailyPlanRecoveryCandidates.map(habit => <div className="daily-plan-recovery-item" key={habit.id}><span>{habit.title}</span><button type="button" onClick={()=>prioritizeRecoveryHabit(habit.id)}>Priorizar hoje</button></div>)}</div>}
      <div className="daily-plan-progress"><div><span>Seu progresso de hoje</span><strong>{dailyPlanProgress}%</strong></div><div className="daily-plan-track"><i style={{width:dailyPlanProgress+'%'}}/></div></div>
      <div className="daily-plan-list">
        {data.habits.length === 0 ? <div className="daily-plan-empty"><strong>Vamos montar seu primeiro dia.</strong><p>Comece com uma ação pequena, alinhada ao que você quer desenvolver. Você poderá editar ou remover depois.</p><div className="daily-plan-starter"><span>SUGESTÃO PARA COMEÇAR</span><strong>{suggestedStarterHabit}</strong><button type="button" className="daily-plan-starter-apply" onClick={()=>addItem('habits',suggestedStarterHabit)}>Adicionar esta sugestão</button></div><button type="button" className="daily-plan-starter-custom" onClick={()=>document.getElementById('habits')?.scrollIntoView({behavior:'smooth',block:'center'})}>Prefiro criar meu próprio hábito</button></div>
        : dailyPlanSlots.length ? dailyPlanSlots.map((habit,index)=><div className="daily-plan-task" key={habit.id}><span className="daily-plan-number">{String(index+1).padStart(2,'0')}</span><div className="daily-plan-task-info"><small className="daily-plan-task-role">{habit.planRole}</small><label className="daily-plan-time-editor">HORÁRIO<input type="time" value={habit.slotTime} onChange={e=>setHabitReminders(current=>({...current,[habit.id]:{...current[habit.id],reminder_time:e.target.value,saved:false}}))}/></label><span className="daily-plan-task-title">{habit.title}</span><small className="daily-plan-reminder-hint">Aviso 5 min antes</small></div><button type="button" className="daily-plan-save-time" onClick={()=>saveHabitReminder(habit.id,habitReminders[habit.id]?.reminder_time || habit.slotTime)} disabled={Boolean(reminderSaving[habit.id]) || (habitReminders[habit.id]?.saved && habitReminders[habit.id]?.reminder_time===habit.slotTime)}>{reminderSaving[habit.id]?'Salvando...':habitReminders[habit.id]?.saved && habitReminders[habit.id]?.reminder_time===habit.slotTime?'Salvo':'Salvar hora'}</button><button type="button" className="daily-plan-defer" onClick={()=>deferPlanHabit(habit.id)} aria-label={'Adiar '+habit.title}>Adiar</button><button type="button" className="daily-plan-complete" onClick={()=>toggleItem('habits',habit)} aria-label={'Concluir '+habit.title}>Concluir</button></div>)
        : dailyPlanDeferredHabits.length ? <div className="daily-plan-complete-state"><Clock3 size={18}/><span>Seu plano está em pausa. Você pode retomar uma atividade abaixo quando quiser.</span></div> : <div className="daily-plan-complete-state"><Check size={18}/><span>Você concluiu todos os hábitos cadastrados para hoje. Excelente progresso.</span></div>}
      </div>
      {dailyPlanDeferred > 0 && <div className="daily-plan-deferred"><strong>{dailyPlanDeferred} {dailyPlanDeferred === 1 ? "atividade ficou" : "atividades ficaram"} fora da sequência atual.</strong><span>Ao concluir ou adiar uma tarefa, o MetaDay reorganiza as próximas prioridades. Nada é apagado.</span>{dailyPlanDeferredHabits.map(habit => <div className="daily-plan-deferred-item" key={habit.id}><span>{habit.title}</span><button type="button" onClick={()=>restorePlanHabit(habit.id)}>Retomar</button></div>)}</div>}
      <div className="daily-plan-footer"><span><CalendarDays size={14}/> Disponibilidade: {onboardingAnswers.dailyTime || '10 minutos'} · {onboardingAnswers.period || 'Manhã'}</span><button type="button" className="daily-plan-link" onClick={()=>document.getElementById('habits')?.scrollIntoView({behavior:'smooth',block:'center'})}>Ver todos os hábitos <span>→</span></button></div>
      <p className="daily-plan-note">Edite o horário de cada hábito e salve. Com as notificações ativadas neste dispositivo, você receberá um aviso 5 minutos antes, mesmo com o MetaDay fechado.</p>
      <div className="daily-plan-notification-row"><span>{pushEnabled?'Notificações ativadas neste dispositivo.':'Ative as notificações para receber seus lembretes.'}</span>{mode==='cloud'&&<button type="button" className="daily-plan-link" onClick={pushEnabled?disablePush:enablePush} disabled={pushBusy}>{pushBusy?'Aguarde...':pushEnabled?'Desativar notificações':'Ativar notificações'}</button>}</div>
    </section>

    {activePage==='home' && <section className="routine-story" aria-labelledby="routine-story-title">
      <div className="routine-story-sticky">
        <p className="eyebrow">UM SISTEMA QUE ACOMPANHA SEU RITMO</p>
        <h2 id="routine-story-title" className="masked-heading"><span className="title-mask"><span>Uma rotina mais clara,</span></span><span className="title-mask"><span>um passo por vez.</span></span></h2>
        <p className="routine-story-intro">O MetaDay transforma pequenas decisões em um caminho que você consegue acompanhar.</p>
        <div className="routine-story-visual" data-stage={storyStage} aria-label="Ilustração das etapas da sua rotina">
          <div className="routine-story-ring ring-one"/><div className="routine-story-ring ring-two"/>
          <div className="story-center"><Activity size={20}/><strong>{storyStage===0?'01':storyStage===1?data.habits.length:progress+'%'}</strong><small>{storyStage===0?'COMEÇO':storyStage===1?'HÁBITOS':'PROGRESSO'}</small></div>
          <div className="story-node story-node-goal"><Target size={16}/><span>Meta</span></div>
          <div className="story-node story-node-habit"><Check size={16}/><span>Hábito</span></div>
          <div className="story-node story-node-growth"><TrendingUp size={16}/><span>Evolução</span></div>
        </div>
        <p className="routine-story-caption" aria-live="polite">{storyStage===0?'Defina o que importa para você.':storyStage===1?'Registre seus hábitos e acompanhe cada conclusão.':'Observe seu histórico e reconheça o caminho percorrido.'}</p>
      </div>
      <div className="routine-story-steps">
        <article className={'routine-story-step '+(storyStage===0?'is-active':'')} data-routine-step="0"><span className="story-step-number">01 / DEFINIR</span><h3>Escolha uma direção.</h3><p>Transforme uma intenção em uma meta simples, com espaço para ajustar quando sua rotina mudar.</p></article>
        <article className={'routine-story-step '+(storyStage===1?'is-active':'')} data-routine-step="1"><span className="story-step-number">02 / PRATICAR</span><h3>Construa pequenos hábitos.</h3><p>Marque suas atividades concluídas e organize o dia sem tentar fazer tudo de uma vez.</p></article>
        <article className={'routine-story-step '+(storyStage===2?'is-active':'')} data-routine-step="2"><span className="story-step-number">03 / ACOMPANHAR</span><h3>Veja sua evolução.</h3><p>Use o histórico e os relatórios para entender o que está funcionando e escolher o próximo passo.</p></article>
      </div>
    </section>}
    {activePage==='premium' && <section className="premium-site" aria-labelledby="premium-site-title">
      <div className="premium-site-hero">
        <div className="premium-site-copy">
          <p className="eyebrow">METADAY PREMIUM · MAIS LIBERDADE PARA SUA ROTINA</p>
          <h1 id="premium-site-title" className="masked-heading"><span className="title-mask"><span>Mais espaço para</span></span><span className="title-mask"><span>sua evolução.</span></span></h1>
          <p>Uma experiência mais completa para organizar hábitos, metas e lembretes em um só lugar — no seu ritmo.</p>
          <div className="premium-site-proof"><span><Check size={15}/> Hábitos sem limite de quantidade</span><span><Check size={15}/> Metas sem limite de quantidade</span><span><Check size={15}/> Lembretes inteligentes de água</span></div>
        </div>
        <div className="premium-site-art" aria-hidden="true"><img className="premium-art-image" src={`${import.meta.env.BASE_URL}visuals/premium.svg`} alt="" loading="lazy" decoding="async"/><div className="premium-art-glow"/><div className="premium-art-card"><span>METADAY</span><strong>Seu progresso<br/>em perspectiva.</strong><div className="premium-art-bars"><i/><i/><i/><i/><i/><i/><i/></div><small>UM DIA DE CADA VEZ</small></div><div className="premium-art-orbit orbit-a"/><div className="premium-art-orbit orbit-b"/></div>
      </div>
      <div className="premium-site-lower">
        <div className="premium-site-benefits"><p className="eyebrow">O QUE ESTÁ INCLUÍDO</p><h2>O essencial, com mais possibilidades.</h2><p>Todos os recursos do plano Free continuam incluídos, com mais espaço para personalizar sua organização.</p><div className="premium-site-benefit-grid"><article><Target size={18}/><strong>Hábitos ilimitados</strong><span>Registre todas as atividades que fazem sentido para sua rotina.</span></article><article><Target size={18}/><strong>Metas ilimitadas</strong><span>Organize diferentes objetivos sem disputar espaço.</span></article><article><Droplets size={18}/><strong>Lembretes de água</strong><span>Escolha intervalos e horários para os avisos.</span></article><article><TrendingUp size={18}/><strong>Visão de evolução</strong><span>Consulte histórico, calendário e relatórios em um só lugar.</span></article></div></div>
        <aside className="premium-site-price"><span className="premium-status"><i/> PLANO PREMIUM</span><p className="eyebrow">VALOR PLANEJADO</p><div className="premium-price-value">R$ 9,90 <small>/ mês</small></div><p>Assinatura recorrente em preparação. A contratação e a cobrança ainda não estão disponíveis.</p><button type="button" className="primary full" onClick={()=>navigatePage('home')}>Voltar ao meu espaço</button><small className="premium-price-note">Você não será cobrado por esta tela.</small></aside>
      </div>
      {mode==='cloud'&&<section className="plan-banner"><div><p className="eyebrow">SEU PLANO</p><strong>{plan==='premium'?'Você está no MetaDay Premium':'MetaDay Free — até 5 hábitos'}</strong><span>{plan==='premium'?'Aproveite todos os recursos Premium.':'O essencial para construir sua rotina. O Premium terá hábitos ilimitados e recursos avançados.'}</span></div><div className="plan-price"><strong>{plan==='premium'?'Premium':'R$ 9,90'}</strong><small>{plan==='premium'?'Plano ativo':'por mês · em preparação'}</small></div></section>}
      <section className={`premium-showcase ${plan==='premium'?'premium-showcase-active':''}`}>
      <div className="premium-showcase-main">
        <div className="premium-showcase-heading">
          <span className="premium-crown"><Crown size={19}/></span>
          <div><p className="eyebrow">{plan==='premium'?'EXPERIÊNCIA DESBLOQUEADA':'CONHEÇA A EXPERIÊNCIA PREMIUM'}</p><h2>{plan==='premium'?'Seu dia, sem limites.':'Mais espaço para sua evolução.'}</h2></div>
        </div>
        <p>{plan==='premium'?'Sua conta tem acesso ao MetaDay Premium. Aproveite a liberdade para organizar todos os seus hábitos e metas.':'Com o MetaDay Premium, você pode organizar quantos hábitos e metas quiser, sem o limite do plano gratuito.'}</p>
        <div className="premium-benefits">
          <div><span><Check size={14}/></span><strong>Hábitos ilimitados</strong></div>
          <div><span><Check size={14}/></span><strong>Metas ilimitadas</strong></div>
          <div><span><Check size={14}/></span><strong>Lembretes inteligentes de água</strong></div>
          <div><span><Check size={14}/></span><strong>Todos os recursos do plano Free incluídos</strong></div>
        </div>
      </div>
      <div className="premium-showcase-side">
        <span className="premium-status"><i/> {plan==='premium'?'PREMIUM ATIVO':'PLANO PREMIUM'}</span>
        <strong>{plan==='premium'?'Aproveite seu plano':'R$ 9,90'}</strong>
        <small>{plan==='premium'?'Acesso liberado nesta conta':'por mês · assinatura em preparação'}</small>
        {plan!=='premium'&&<span className="premium-coming">Assinatura disponível em breve</span>}
      </div>
    </section>
    </section>}
    <section className="stats-grid" id="overview"><article className="stat-card"><div className="stat-icon green"><Target/></div><p>Hábitos concluídos</p><strong>{completed}<small> / {data.habits.length}</small></strong><div className="progress"><i style={{width:progress+'%'}}/></div></article><article className="stat-card"><div className="stat-icon purple"><Target/></div><p>Metas em andamento</p><strong>{data.goals.filter(g=>!g.completed).length}<small> restantes</small></strong><span className="stat-foot">Continue no seu ritmo</span></article>{mode==='cloud'&&<article className="stat-card"><div className="stat-icon blue"><Droplets/></div><p>Água hoje</p><strong>{(data.water/1000).toFixed(1).replace('.',',')}<small> L</small></strong><span className="stat-foot">Meta ilustrativa: 2 L</span></article>}</section>
    <section className="content-grid"><div className="panel" id="habits"><div className="panel-heading"><div><p className="eyebrow">CONSISTÊNCIA DIÁRIA</p><h2>Meus hábitos</h2></div><span className="count">{completed}/{data.habits.length} · {plan==='premium'?'Ilimitados':(Math.max(0,5-data.habits.length))+' vagas'}</span></div><div className="metaday-area-art habits-art" data-visual-reveal aria-hidden="true">{activePage === 'habits' && <LazyMetaDayScene type="habits" completed={completed} total={data.habits.length}/>}<span>CONSTÂNCIA COM INTENÇÃO</span></div><form className="add-form" onSubmit={e=>{e.preventDefault();addItem('habits',habitText);setHabitText('')}}><input value={habitText} onChange={e=>setHabitText(e.target.value)} placeholder="Adicionar um hábito..."/><button className="primary" aria-label="Adicionar hábito"><Plus size={18}/></button></form><ItemList kind="habits" items={data.habits}/></div>
    <div className="panel" id="goals"><div className="panel-heading"><div><p className="eyebrow">SEUS PRÓXIMOS PASSOS</p><h2>Minhas metas</h2></div><Target className="heading-icon"/></div><div className="metaday-area-art goals-art" data-visual-reveal aria-hidden="true">{activePage === 'goals' && <LazyMetaDayScene type="goals" total={data.goals.filter(g=>!g.completed).length} goals={data.goals.filter(g=>!g.completed)}/>}<span>OBJETIVOS EM PERSPECTIVA</span></div><form className="add-form" onSubmit={e=>{e.preventDefault();addItem('goals',goalText);setGoalText('')}}><input value={goalText} onChange={e=>setGoalText(e.target.value)} placeholder="Adicionar uma meta..."/><button className="primary" aria-label="Adicionar meta"><Plus size={18}/></button></form><ItemList kind="goals" items={data.goals}/></div>
    {mode==='cloud'&&<div className="panel water-panel" id="water"><div className="panel-heading"><div><p className="eyebrow">CUIDE DE VOCÊ</p><h2>Controle de água</h2></div><Droplets className="heading-icon"/></div><div className="hydration-scene" data-visual-reveal aria-hidden="true" style={hydrationSceneStyle}><span className="hydration-liquid"/>{activePage === 'wellbeing' && <LazyMetaDayScene type="hydration" percent={Math.min(100, Math.round(data.water / (data.target || 2000) * 100))}/>}</div><div className="water-total"><strong>{data.water}</strong><span>ml registrados hoje</span></div><div className="water-progress-track" role="progressbar" aria-label="Progresso da meta diária de água" aria-valuemin={0} aria-valuemax={data.target || 2000} aria-valuenow={Math.min(data.water, data.target || 2000)}><i style={waterProgressStyle}/></div><div className="water-progress-label"><strong>{waterPercent}%</strong><span>da meta de {data.target || 2000} ml</span></div><form className="water-goal-form" onSubmit={saveWaterGoal}><label htmlFor="water-goal">Sua meta diária (ml)</label><div><input id="water-goal" type="number" min="500" max="10000" step="100" value={waterGoalInput} onChange={e=>setWaterGoalInput(e.target.value)}/><button className="water-goal-save" type="submit" disabled={waterBusy}>{waterBusy?'Salvando...':'Salvar meta'}</button></div></form><div className="water-actions"><button onClick={()=>addWater(250)}>+ 250 ml</button><button onClick={()=>addWater(500)}>+ 500 ml</button><button onClick={()=>addWater(-250)} disabled={data.water===0}>− 250 ml</button><button onClick={()=>addWater(-500)} disabled={data.water===0}>− 500 ml</button></div>{plan==='premium' ? <div className="water-reminder-settings">
      <div className="water-reminder-heading"><div><span className="eyebrow">RECURSO PREMIUM</span><h3>Lembrete inteligente de água</h3><p>Receba avisos ao longo do dia, com intervalo e horário definidos por você.</p></div><Droplets size={20}/></div>
      <label className="water-reminder-toggle"><input type="checkbox" checked={waterReminder.enabled} onChange={e=>setWaterReminder(current=>({...current,enabled:e.target.checked,saved:false}))}/><span>Ativar lembretes</span></label>
      <div className="water-reminder-fields">
        <label>Repetir a cada<select value={waterReminder.interval} onChange={e=>setWaterReminder(current=>({...current,interval:e.target.value,saved:false}))}><option value="30">30 minutos</option><option value="60">1 hora</option><option value="90">1 hora e 30 min</option><option value="120">2 horas</option><option value="180">3 horas</option></select></label>
        <label>Começar às<input type="time" value={waterReminder.start} onChange={e=>setWaterReminder(current=>({...current,start:e.target.value,saved:false}))}/></label>
        <label>Parar às<input type="time" value={waterReminder.end} onChange={e=>setWaterReminder(current=>({...current,end:e.target.value,saved:false}))}/></label>
      </div>
      <div className="water-reminder-footer"><span>{waterReminder.enabled?'Avisos configurados para seu dia.':'Os lembretes estão pausados.'}</span><button type="button" className="water-goal-save" onClick={saveWaterReminder} disabled={waterBusy || waterReminder.saved}>{waterBusy?'Salvando...':waterReminder.saved?'Salvo':'Salvar lembrete'}</button></div>
      {mode==='cloud'&&!pushEnabled&&<p className="footnote">Ative também as notificações do MetaDay no menu principal para receber os avisos.</p>}
    </div> : <div className="water-reminder-locked">
      <div className="water-reminder-lock-icon"><LockKeyhole size={19}/></div><div><span className="eyebrow">EXCLUSIVO PREMIUM</span><h3>Lembretes inteligentes de água</h3><p>Configure intervalos de 30 minutos a 3 horas e escolha quando quer receber os avisos. Seu cuidado com a rotina, no seu ritmo.</p></div><span className="water-reminder-lock-price">PREMIUM</span>
    </div>}<p className="footnote">Use os botões para registrar ou corrigir quantidades. A meta é apenas uma referência personalizável; necessidades de hidratação variam.</p></div>}
    <div className="panel history-panel" id="habit-history"><div className="panel-heading"><div><p className="eyebrow">SEUS ÚLTIMOS 7 DIAS</p><h2>Histórico de hábitos</h2></div><Activity className="heading-icon"/></div><p className="history-caption">Quantidade de hábitos concluídos em cada dia, considerando os últimos 7 dias.</p><div className="history-chart">{dailyCounts.map(({ day, count }) => { const max = Math.max(1, ...dailyCounts.map(item => item.count)); return <div className="history-day" key={day}><strong>{count}</strong><div className="history-track"><i style={{height: (count ? Math.max(10, count / max * 100) : 3) + '%'}}/></div><span>{new Date(day + 'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</span></div>; })}</div><p className="history-total"><strong>{weeklyTotal}</strong> conclusões registradas nos últimos 7 dias</p></div>
    <section className="panel weekly-report-panel" id="weekly-report">
      <div className="evolution-art" data-visual-reveal aria-hidden="true">{activePage === 'evolution' && <LazyMetaDayScene type="evolution"/>}</div>
      <div className="weekly-report-heading"><div><p className="eyebrow">ANÁLISE PERSONALIZADA</p><h2>Seu relatório semanal</h2><p>Uma leitura da sua evolução nos últimos sete dias.</p></div><span className="weekly-report-period">{new Date(weekDays[0]+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})} — {new Date(weekDays[6]+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})}</span></div>
      <div className="weekly-report-main"><div className="weekly-report-score"><span>RITMO DA SEMANA</span><strong>{weeklyConsistency}<small>%</small></strong><div className="weekly-report-track"><i style={{width:weeklyConsistency+'%'}}/></div><p>Concluiu {weeklyTotal} de até {data.habits.length * 7} registros possíveis com seus hábitos atuais.</p></div>
        <div className="weekly-report-stats"><div><span>Conclusões</span><strong>{weeklyTotal}</strong><small>{weeklyChange>0?'+':''}{weeklyChange} vs. semana anterior</small></div><div><span>Média por dia</span><strong>{(weeklyTotal/7).toFixed(1).replace('.',',')}</strong><small>conclusões diárias</small></div><div><span>Melhor dia</span><strong>{bestDayLabel}</strong><small>{bestDayCount} {bestDayCount===1?'conclusão':'conclusões'}</small></div></div></div>
      <div className="weekly-report-lower"><div className="weekly-report-highlight"><span className="weekly-report-kicker">SEU DESTAQUE</span><strong>{mostConsistentHabit?mostConsistentHabit.title:'Comece registrando um hábito'}</strong><p>{mostConsistentHabit?mostConsistentHabit.count+' conclusões nesta semana. Continue construindo essa constância.':'Assim que você registrar suas atividades, o MetaDay vai identificar seu hábito mais consistente.'}</p></div>{mode==='cloud'&&<div className="weekly-report-highlight"><span className="weekly-report-kicker">HIDRATAÇÃO</span><strong>{waterDaysLogged?waterDailyAverage.toLocaleString("pt-BR")+' ml/dia':'Sem dados suficientes'}</strong><p>{waterDaysLogged?'Média nos '+waterDaysLogged+' dias com registro de água.':'Registre sua água ao longo da semana para acompanhar sua evolução.'}</p></div>}</div>
      <p className="weekly-report-advice">{weeklyTotal===0?'Seu próximo passo: escolha um hábito pequeno e registre a primeira conclusão.':weeklyChange>0?'Você concluiu mais hábitos do que na semana anterior. Preserve o que está funcionando e mantenha um ritmo possível.':weeklyChange<0?'Sua semana teve menos conclusões que a anterior. Revise sua rotina e reduza o tamanho das tarefas se necessário.':'Seu ritmo ficou estável. Escolha um pequeno ajuste para tornar a próxima semana mais fácil de cumprir.'}</p>
    </section>
    <div className="panel insights-panel"><div className="panel-heading"><div><p className="eyebrow">SEU DESEMPENHO</p><h2>Resumo da semana</h2></div><TrendingUp className="heading-icon"/></div><div className="insights-grid"><div className="insight-item"><span>Conclusão de hoje</span><strong>{progress}%</strong><small>{completed} de {data.habits.length} hábitos</small></div><div className="insight-item"><span>Melhor dia</span><strong className="insight-day">{bestDayLabel}</strong><small>{bestDayCount} {bestDayCount === 1 ? 'conclusão' : 'conclusões'}</small></div><div className="insight-item"><span>Total na semana</span><strong>{weeklyTotal}</strong><small>conclusões registradas</small></div><div className="insight-item"><span>Sequência atual</span><strong>{streakIsOver365Days ? '365+' : streak} {streak === 1 ? 'dia' : 'dias'}</strong><small>dias consecutivos com ao menos 1 conclusão</small></div></div><p className="history-caption">A sequência começa hoje; se ainda não houve conclusão hoje, considera a partir de ontem. O cálculo consulta até 365 dias de histórico.</p></div>
    <div className="panel calendar-panel" id="habit-calendar">
      <div className="panel-heading"><div><p className="eyebrow">CONSISTÊNCIA AO LONGO DO MÊS</p><h2>Calendário de hábitos</h2></div><CalendarDays className="heading-icon"/></div>
      <div className="calendar-controls">
        {data.habits.length ? <select aria-label="Escolher hábito" value={calendarHabit?.id || ''} onChange={e=>setSelectedCalendarHabit(e.target.value)}>{data.habits.map(habit=><option key={habit.id} value={habit.id}>{habit.title}</option>)}</select> : <p className="empty">Adicione um hábito para acompanhar suas conclusões no calendário.</p>}
        <div className="calendar-month-nav"><button type="button" className="calendar-nav-button" onClick={goToPreviousMonth} aria-label="Mês anterior"><ChevronLeft size={16}/></button><strong>{calendarMonthLabel}</strong><button type="button" className="calendar-nav-button" onClick={goToNextMonth} disabled={!canGoNextMonth} aria-label="Próximo mês"><ChevronRight size={16}/></button></div>
      </div>
      {calendarHabit && <div className="calendar-month-summary"><div><strong>{calendarMarkedDays}</strong><span>dias concluídos</span></div><div><strong>{calendarCompletionRate}%</strong><span>consistência no mês</span></div><div><strong>{calendarCompletionTotal}</strong><span>conclusões registradas</span></div></div>}
      <div className="calendar-weekdays">{['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(day=><span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">{calendarCells.map((day,index)=>{const marked=Boolean(day && calendarHabit && calendarHistoryRows.some(row=>row.habit_id===calendarHabit.id && row.completed_on===day));const isToday=day===today();return day ? <button type="button" key={day} title={marked?'Hábito concluído neste dia':'Selecionar dia'} aria-label={`${Number(day.slice(-2))} de ${calendarMonthLabel}: ${marked?'concluído':'sem conclusão'}`} aria-pressed={selectedCalendarDay===day} onClick={()=>setSelectedCalendarDay(day)} className={'calendar-cell calendar-day-button '+(marked?' marked ':'')+(isToday?' today':'')+(selectedCalendarDay===day?' selected':'')}><span>{Number(day.slice(-2))}</span>{marked&&<i/>}</button> : <div key={`blank-${index}`} className="calendar-cell blank"/>;})}</div>
      <p className="calendar-legend"><i/> Hábito concluído <span>•</span> Selecione um dia para ver os registros. Use as setas para consultar meses anteriores.</p>
      {calendarHabit && <section className="calendar-day-details" aria-live="polite"><div className="calendar-day-details-heading"><div><p className="eyebrow">DETALHES DO DIA</p><h3>{selectedDayLabel}</h3></div><strong>{selectedDayHabits.filter(habit=>habit.completedOnSelectedDay).length}/{selectedDayHabits.length}</strong></div>{selectedDayHabits.length ? <div className="calendar-day-habit-list">{selectedDayHabits.map(habit=><div className="calendar-day-habit" key={habit.id}><span className={habit.completedOnSelectedDay?'calendar-day-status done':'calendar-day-status'}>{habit.completedOnSelectedDay?'✓':'–'}</span><span>{habit.title}</span><small>{habit.completedOnSelectedDay?'Concluído':'Pendente'}</small></div>)}</div> : <p className="empty">Nenhum hábito cadastrado para mostrar.</p>}</section>}
    </div>
    <div className="panel focus-panel"><div className="focus-orb"><CalendarDays size={28}/></div><p className="eyebrow">UM DIA DE CADA VEZ</p><h2>Progresso é continuar.</h2><p className="muted">Marque seus hábitos, acompanhe suas metas e construa uma rotina que faça sentido para você.</p></div></section>
    {supportOpen && <div className="modal-overlay account-overlay support-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSupportOpen(false)}}>
      <section className="account-modal support-modal" role="dialog" aria-modal="true" aria-labelledby="support-title">
        <button className="modal-close" onClick={()=>setSupportOpen(false)} aria-label="Fechar">×</button>
        <div className="account-modal-heading"><span className="account-avatar"><LifeBuoy size={23}/></span><div><p className="eyebrow">CENTRAL DE AJUDA</p><h2 id="support-title">Suporte MetaDay</h2></div></div>
        <p className="support-intro">Você também pode usar esta central para exercer seus direitos de privacidade previstos na LGPD. Selecione o tipo de solicitação e descreva quais dados ou informações deseja consultar ou corrigir. Você poderá acompanhar o pedido nesta tela.</p>
        <form className="support-form" onSubmit={submitSupportTicket}>
          <label>Tipo de solicitação<select value={supportType} onChange={e=>{setSupportType(e.target.value);setSupportSubject(e.target.value);}}><option>Acesso aos meus dados</option><option>Correção de dados</option><option>Exclusão de dados</option><option>Informações sobre uso ou compartilhamento</option><option>Revogação de consentimento</option><option>Outro direito de privacidade</option><option>Suporte geral</option></select></label>
          <label>Assunto<input value={supportSubject} onChange={e=>setSupportSubject(e.target.value)} minLength={3} maxLength={80} required placeholder="Assunto da solicitação"/></label>
          <label>Detalhes da solicitação<textarea value={supportMessage} onChange={e=>setSupportMessage(e.target.value)} minLength={10} maxLength={3000} required rows={4} placeholder="Explique o que você deseja. Não inclua sua senha nem dados pessoais desnecessários."/></label>
          <button className="primary full" type="submit" disabled={supportBusy || supportSubject.trim().length<3 || supportMessage.trim().length<10}><Send size={15}/>{supportBusy?'Enviando...':'Enviar solicitação'}</button>
        </form>
        {supportError && <p className="error account-feedback">{supportError}</p>}{supportSuccess && <p className="auth-success account-feedback">{supportSuccess}</p>}
        <div className="support-history"><div className="support-history-heading"><h3>{isAdmin?'Chamados recebidos':'Minhas solicitações'}</h3><button type="button" className="admin-refresh" onClick={loadSupportTickets} disabled={supportBusy}>Atualizar</button></div>
          {supportTickets.length===0 ? <p className="empty">{supportBusy?'Carregando...':'Nenhuma solicitação por enquanto.'}</p> : supportTickets.map(ticket=><article className="support-ticket" key={ticket.id}>
            <div className="support-ticket-top"><strong>{ticket.subject}</strong><span className={'support-status status-'+ticket.status}>{ticket.status==='em_atendimento'?'Em atendimento':ticket.status==='resolvido'?'Resolvido':'Aberto'}</span></div>
            <p>{ticket.message}</p><small>{new Date(ticket.created_at).toLocaleString("pt-BR")}</small>
            {ticket.admin_response && <div className="support-response"><strong>Resposta do suporte</strong><p>{ticket.admin_response}</p></div>}
            {isAdmin && <div className="support-admin-actions"><label>Resposta<textarea rows={2} value={supportReplies[ticket.id] ?? ticket.admin_response ?? ''} onChange={e=>setSupportReplies(current=>({...current,[ticket.id]:e.target.value}))} placeholder="Escreva uma resposta para o usuário..."/></label><div><button type="button" className="primary" onClick={()=>updateSupportTicket(ticket,ticket.status || 'aberto')} disabled={supportBusy || !(supportReplies[ticket.id] ?? ticket.admin_response ?? '').trim()}>Enviar resposta</button><button type="button" className="secondary" onClick={()=>updateSupportTicket(ticket,'em_atendimento')} disabled={supportBusy}>Em atendimento</button><button type="button" className="secondary" onClick={()=>updateSupportTicket(ticket,'resolvido')} disabled={supportBusy}>Marcar como resolvido</button></div></div>}
          </article>)}
        </div>
      </section>
    </div>}
    {onboardingOpen && <div className="modal-overlay onboarding-overlay">
      <section className="onboarding-modal onboarding-questionnaire" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
        <div className="onboarding-progress"><i style={{width: ((onboardingStep + 1) / 4 * 100) + '%'}}/></div>
        <p className="eyebrow">CONFIGURAÇÃO INICIAL · {onboardingStep + 1}/4</p>
        {onboardingStep===0 && <>
          <div className="onboarding-icon"><Target size={25}/></div>
          <h2 id="onboarding-title">Bem-vindo ao MetaDay!</h2>
          <p className="onboarding-description">Em poucos passos, vamos ajustar seu dia. Você pode pular esta configuração e mudar suas escolhas depois.</p>
        </>}
        {onboardingStep===1 && <>
          <div className="onboarding-icon"><Target size={25}/></div>
          <h2 id="onboarding-title">O que você quer melhorar primeiro?</h2>
          <p className="onboarding-description">Escolha um foco para receber uma sugestão simples de começo.</p>
          <div className="onboarding-options">{['Organizar minha rotina','Ter mais foco e concentração','Melhorar nos estudos','Criar hábitos saudáveis','Melhorar meu condicionamento e disposição','Dormir melhor','Desenvolvimento pessoal'].map(option=><button type="button" key={option} className={'onboarding-option '+(onboardingAnswers.mainGoal===option?'selected':'')} onClick={()=>setOnboardingAnswers(current=>({...current,mainGoal:option}))}>{option}<span>{onboardingAnswers.mainGoal===option?'✓':''}</span></button>)}</div>
        </>}
        {onboardingStep===2 && <>
          <div className="onboarding-icon"><Activity size={25}/></div>
          <h2 id="onboarding-title">O que costuma atrapalhar sua rotina?</h2>
          <p className="onboarding-description">Vamos considerar isso ao sugerir suas próximas prioridades.</p>
          <div className="onboarding-options">{['Procrastinação','Distrações','Falta de planejamento','Esqueço o que preciso fazer','Tenho dificuldade em manter a constância','Ainda estou descobrindo'].map(option=><button type="button" key={option} className={'onboarding-option '+(onboardingAnswers.challenge===option?'selected':'')} onClick={()=>setOnboardingAnswers(current=>({...current,challenge:option}))}>{option}<span>{onboardingAnswers.challenge===option?'✓':''}</span></button>)}</div>
        </>}
        {onboardingStep===3 && <>
          <div className="onboarding-icon"><CalendarDays size={25}/></div>
          <h2 id="onboarding-title">Monte um plano que caiba no seu dia</h2>
          <p className="onboarding-description">Escolha uma disponibilidade realista. Você pode ajustar isso mais tarde.</p>
          <div className="onboarding-compact-group">
            <strong>Quanto tempo você tem?</strong>
            <div className="onboarding-options">{['5 minutos','10 minutos','15 minutos','20 minutos ou mais'].map(option=><button type="button" key={option} className={'onboarding-option '+(onboardingAnswers.dailyTime===option?'selected':'')} onClick={()=>setOnboardingAnswers(current=>({...current,dailyTime:option}))}>{option}<span>{onboardingAnswers.dailyTime===option?'✓':''}</span></button>)}</div>
          </div>
          <div className="onboarding-compact-group">
            <strong>Qual período costuma funcionar melhor?</strong>
            <div className="onboarding-options">{['Manhã','Tarde','Noite','Varia conforme o dia'].map(option=><button type="button" key={option} className={'onboarding-option '+(onboardingAnswers.period===option?'selected':'')} onClick={()=>setOnboardingAnswers(current=>({...current,period:option}))}>{option}<span>{onboardingAnswers.period===option?'✓':''}</span></button>)}</div>
          </div>
        </>}
        {onboardingError && <p className="form-error" role="alert">{onboardingError}</p>}
        <div className="onboarding-actions">
          <button type="button" className="text-button onboarding-skip" onClick={finishOnboarding} disabled={onboardingSaving}>{onboardingSaving?'Salvando...':'Pular'}</button>
          <div>
            {onboardingStep>0&&<button type="button" className="secondary" onClick={()=>setOnboardingStep(step=>step-1)}>Voltar</button>}
            <button type="button" className="primary" disabled={onboardingSaving} onClick={()=>onboardingStep===3?finishOnboarding():setOnboardingStep(step=>step+1)}>{onboardingSaving?'Salvando...':onboardingStep===3?'Montar meu dia':'Continuar'}</button>
          </div>
        </div></section>
    </div>}
    <footer>MetaDay <span>•</span> Seu dia sob controle.</footer>
    {mode==='demo'&&<div className="demo-note" role="note"><span><strong>Modo sem conta · sessão temporária.</strong> Seus hábitos e metas ficam somente na memória desta página. Nada é sincronizado ou salvo no navegador; ao recarregar ou fechar, os registros são descartados. Não escreva nome completo, escola, endereço, dados de saúde ou informações privadas.</span><button type="button" className="text-button muted" onClick={clearLegacyDemoData}>Apagar dados antigos da demonstração neste navegador</button></div>}
  </main>;
}

if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(()=>{}));
createRoot(document.getElementById('root')).render(<App/>);
