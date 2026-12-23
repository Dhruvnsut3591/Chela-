import { TASKS } from '../ai/samples.js'
import { setState, useStore } from '../data/store.js'
import { Switch } from '../ui/Switch.jsx'

// Today's one task: what to do, an easy or a free day, and Done.
export function DayTask({ today, onDone }) {
  const dayType = useStore((s) => s.dayType)
  // Every new day starts as an easy day.
  const type = dayType.day === today ? dayType.type : 'easy'
  return (
    <>
      <p className="task">{TASKS[type].text}</p>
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
        <button className="big main" onClick={onDone}>
          Done
        </button>
      </div>
    </>
  )
}
