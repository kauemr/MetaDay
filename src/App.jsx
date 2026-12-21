import { useMemo, useState } from 'react'
import { Droplets, Plus, Target, Check } from 'lucide-react'

const initialHabits = [
  { id: 1, title: 'Beber agua', completed: true },
  { id: 2, title: 'Ler por 20 minutos', completed: false },
  { id: 3, title: 'Planejar o dia', completed: true },
]

export default function App() {
  const [habits, setHabits] = useState(initialHabits)
  const [water, setWater] = useState(5)
  const completed = useMemo(
    () => habits.filter((habit) => habit.completed).length,
    [habits],
  )

  function toggleHabit(id) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, completed: !habit.completed } : habit,
      ),
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">MetaDay</p>
          <h1>Bom dia</h1>
        </div>
        <div className="progress-ring" aria-label={`${completed} de ${habits.length} habitos concluidos`}>
          {completed}/{habits.length}
        </div>
      </header>

      <section className="card water-card">
        <div className="card-heading">
          <div className="icon-box"><Droplets size={20} /></div>
          <div>
            <p className="eyebrow">Agua</p>
            <h2>{water} copos</h2>
          </div>
        </div>
        <div className="water-actions">
          <button type="button" onClick={() => setWater((value) => Math.max(0, value - 1))}>
            -
          </button>
          <button type="button" onClick={() => setWater((value) => Math.min(12, value + 1))}>
            <Plus size={18} /> Adicionar
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2><Target size={20} /> Habitos</h2>
          <span>{completed}/{habits.length}</span>
        </div>
        <div className="habit-list">
          {habits.map((habit) => (
            <button
              className={`habit ${habit.completed ? 'completed' : ''}`}
              key={habit.id}
              type="button"
              onClick={() => toggleHabit(habit.id)}
            >
              <span className="check" aria-hidden="true">
                {habit.completed && <Check size={16} />}
              </span>
              <span>{habit.title}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
