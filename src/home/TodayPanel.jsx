import { useState } from 'react'
import { TASKS } from '../ai/samples.js'
import { useToday } from '../data/day.js'
import { setState, useStore } from '../data/store.js'
import { doneCount, tick, todayIndex } from '../roadmap/plan.js'
import { Switch } from '../ui/Switch.jsx'
import { goTo } from '../ui/route.js'

// One task, never a list. This is a separate piece, so it can become a phone widget later.
export function TodayPanel({ onFinish, onUndo }) {
  const today = useToday()
  const plan = useStore((s) => s.plan)
  const dayType = useStore((s) => s.dayType)
  const [popped, setPopped] = useState(-1)

  const index = todayIndex(plan, today)
  const day = plan.days[index]
  const done = Boolean(day?.doneOn)
  // Every new day starts as an easy day.
  const type = dayType.day === today ? dayType.type : 'easy'

  function finish() {
    setState((s) => ({ plan: tick(s.plan, index, done ? null : today) }))
    setPopped(done ? -1 : index)
    if (done) onUndo()
    else onFinish()
  }

  return (
    <main>
      <div className="meta">
        <span>
          {doneCount(plan)} of {plan.days.length} days done
        </span>
        <span>{day ? `Day ${index + 1}, sample` : ''}</span>
      </div>
      <div className="days" aria-hidden="true">
        {plan.days.map((d, i) => (
          <i
            key={i}
            style={{ '--i': i }}
            className={`${d.doneOn ? 'done' : i === index ? 'now' : ''}${i === popped ? ' pop' : ''}`}
          />
        ))}
      </div>
      <h2>{day ? day.title : `${plan.goal} is finished`}</h2>
      <p className="task">
        {!day
          ? 'You did all 30 days. Pick your next goal when you are ready.'
          : done
            ? 'Done for today. Rest now, or ask me anything.'
            : TASKS[type].text}
      </p>
      {day ? (
        <div className="go">
          <Switch
            label="What kind of day is it?"
            value={type}
            onChange={(value) => setState({ dayType: { day: today, type: value } })}
            options={[
              ['easy', 'Easy', `${TASKS.easy.minutes} min`],
              ['free', 'Free', `${TASKS.free.minutes} min`],
            ]}
          />
          <button className={done ? 'big plain' : 'big main'} onClick={finish}>
            {done ? 'Undo' : 'Done'}
          </button>
        </div>
      ) : (
        <button className="big main wide" onClick={() => goTo('roadmap')}>
          New goal
        </button>
      )}
    </main>
  )
}
