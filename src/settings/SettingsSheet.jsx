import { setState, useStore } from '../data/store.js'
import { calm } from '../motion/calm.js'
import { Sheet } from '../ui/Sheet.jsx'
import { Switch } from '../ui/Switch.jsx'

export function SettingsSheet({ onClose }) {
  const look = useStore((s) => s.look)
  const motion = useStore((s) => s.motion)
  return (
    <Sheet title="Settings" onClose={onClose}>
      <h3>Look</h3>
      <Switch
        label="Look"
        value={look}
        onChange={(value) => setState({ look: value })}
        options={[
          ['auto', 'Like phone'],
          ['light', 'Light'],
          ['dark', 'Dark'],
        ]}
      />
      <h3>Motion</h3>
      <Switch
        label="Motion"
        value={calm.phoneAsks ? 'calm' : motion}
        onChange={(value) => setState({ motion: value })}
        options={[
          ['full', 'Full'],
          ['calm', 'Calm'],
        ]}
      />
      <p className="note">
        {calm.phoneAsks
          ? 'Your phone is set to less motion, so Calm stays on.'
          : 'Calm turns off the moving parts and uses simple fades.'}
      </p>
      <p className="note">Everything you do is saved on this phone only.</p>
      <button className="big plain wide" onClick={onClose}>
        Close
      </button>
    </Sheet>
  )
}
