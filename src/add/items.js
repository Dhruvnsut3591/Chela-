import { keepFile } from '../data/files.js'

// What you add to a prompt: { id, kind, name, size, thumb } for a file, { id, kind: 'link', name, url } for a link.
// The file itself is in the phone's file store, under the same id.
export const MOST_ITEMS = 10
const BIGGEST = 200e6

export const sizeText = (bytes) =>
  bytes < 1e6 ? `${Math.ceil(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1)} MB`

const KINDS = { image: 'photo', video: 'video', audio: 'sound' }
export const kindOf = (type) => KINDS[type.split('/')[0]] || 'file'

export const linkItem = (url) => ({
  id: crypto.randomUUID(),
  kind: 'link',
  name: url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
  url,
})

// Your words, or the names of what you sent when you wrote nothing.
export const titleOf = ({ ask, items = [] }) => ask || items.map((i) => i.name).join(', ')

export const isSaving = (items) => items.some((i) => i.saving)

// Every id that is still in use somewhere in what Chela remembers.
export const usedIds = ({ adding, chats, works, plans }) =>
  new Set(
    [
      ...Object.values(adding),
      ...chats.flatMap((c) => c.turns.map((t) => t.items)),
      ...works.map((w) => w.items),
      ...plans.map((p) => p.items),
    ].flatMap((items) => (items || []).map((i) => i.id)),
  )

// A tiny picture for the row, small enough to be saved with your words.
async function thumbOf(file) {
  try {
    const picture = await createImageBitmap(file, { resizeWidth: 144 })
    const { width, height } = picture
    const side = Math.min(width, height)
    const canvas = Object.assign(document.createElement('canvas'), { width: 72, height: 72 })
    canvas
      .getContext('2d')
      .drawImage(picture, (width - side) / 2, (height - side) / 2, side, side, 0, 0, 72, 72)
    picture.close()
    return canvas.toDataURL('image/jpeg', 0.6)
  } catch {
    return '' // a kind of photo this phone cannot draw: it gets a small icon
  }
}

// Shows each file at once, then saves it. Gives back what went wrong, in simple words.
// change: gets a function that turns the old list into the new one.
export async function addFiles(files, room, change) {
  const problems = []
  const fit = files.filter((file) => file.size <= BIGGEST)
  for (const file of files)
    if (!fit.includes(file)) problems.push(`${file.name} is too big. The most is ${sizeText(BIGGEST)}.`)
  if (fit.length > room) problems.push(`One prompt can hold ${MOST_ITEMS} things.`)
  const jobs = fit.slice(0, room).map((file) => {
    const item = { id: crypto.randomUUID(), kind: kindOf(file.type), name: file.name, size: file.size }
    return { file, item }
  })
  change((list) => [...list, ...jobs.map(({ item }) => ({ ...item, saving: true }))])
  for (const { file, item } of jobs) {
    try {
      await keepFile(item.id, file)
      const thumb = item.kind === 'photo' && (await thumbOf(file))
      change((list) => list.map((i) => (i.id === item.id ? (thumb ? { ...item, thumb } : item) : i)))
    } catch {
      problems.push(`${file.name} could not be saved on this phone. Its storage may be full.`)
      change((list) => list.filter((i) => i.id !== item.id))
    }
  }
  return problems.join(' ')
}
