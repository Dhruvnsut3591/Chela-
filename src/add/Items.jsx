import { useEffect, useState } from 'react'
import { readFile } from '../data/files.js'
import { Icon } from '../ui/Icon.jsx'
import { Sheet } from '../ui/Sheet.jsx'
import { sizeText } from './items.js'

// A page inside another page, like the private preview, is not allowed to save files.
const CAN_SAVE = window.self === window.top

const Row = ({ item }) => (
  <>
    {item.thumb ? <img src={item.thumb} alt="" /> : <Icon name={item.kind} />}
    <span>
      <b>{item.name}</b>
      {item.size !== undefined && <small>{item.saving ? 'Adding...' : sizeText(item.size)}</small>}
    </span>
  </>
)

// What you added to a prompt you are still writing.
export const AddedItems = ({ items, onRemove }) => (
  <ul className="items added">
    {items.map((item) => (
      <li key={item.id}>
        <Row item={item} />
        <button className="round" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}>
          <Icon name="close" size={20} />
        </button>
      </li>
    ))}
  </ul>
)

// What you sent. A tap opens it.
export function SentItems({ items }) {
  const [open, setOpen] = useState(null)
  return (
    <>
      <ul className="items sent">
        {items.map((item) => (
          <li key={item.id}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <Row item={item} />
              </a>
            ) : (
              <button onClick={() => setOpen(item)}>
                <Row item={item} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {open && <Viewer item={open} onClose={() => setOpen(null)} />}
    </>
  )
}

// Photos, videos and sounds play here. Other files can be saved to the phone and opened there.
function Viewer({ item, onClose }) {
  const [url, setUrl] = useState(null) // null: still opening. '': not here any more
  const [shows, setShows] = useState(item.kind !== 'file')
  useEffect(() => {
    let made = ''
    let live = true
    readFile(item.id)
      .catch(() => null)
      .then((file) => {
        if (!live) return
        if (file) made = URL.createObjectURL(file)
        setUrl(made)
      })
    return () => {
      live = false
      if (made) URL.revokeObjectURL(made)
    }
  }, [])
  const media = { src: url, onError: () => setShows(false) }
  return (
    <Sheet title={item.name} onClose={onClose}>
      {url && shows && (
        <div className="viewer">
          {item.kind === 'photo' && <img alt={item.name} {...media} />}
          {item.kind === 'video' && <video controls playsInline {...media} />}
          {item.kind === 'sound' && <audio controls {...media} />}
        </div>
      )}
      {url === '' && <p>This file is not on this phone any more.</p>}
      {url && !shows && (
        <p>
          {CAN_SAVE
            ? 'Save a copy to your phone to open this file.'
            : 'This file is safe in Chela. This preview page cannot open it, but the real app can.'}
        </p>
      )}
      <div className={url && CAN_SAVE ? 'pair' : undefined}>
        {url && CAN_SAVE && (
          <a className="big plain" href={url} download={item.name}>
            Save a copy
          </a>
        )}
        <button className="big main wide" onClick={onClose}>
          Close
        </button>
      </div>
    </Sheet>
  )
}
