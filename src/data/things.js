// Online saving, the thinking part: cuts what Chela remembers into small things (one roadmap, one chat,
// one skill), and joins things that changed on two devices. Plain functions, with no internet inside.

// Kept next to the saved things, in the same save, so the two can never disagree.
// owner: whose online copy. seq: the last number seen there.
// known: for each thing { seq, sum } as it is online. edits: when you changed it here.
export const NO_SYNC = { owner: '', seq: 0, known: {}, edits: {} }

const GONE = { gone: true }
const LISTS = [
  ['plans', 'plan'],
  ['chats', 'chat'],
  ['works', 'work'],
]

// Words the database can keep. The tiny pictures of your photos stay on the phone, like the photos.
function clean(value) {
  if (typeof value === 'string') {
    const text = value.replaceAll('\0', '')
    return text.toWellFormed ? text.toWellFormed() : text
  }
  if (Array.isArray(value)) return value.map((v) => clean(v ?? null))
  if (!value || typeof value !== 'object') return value
  const keys = Object.keys(value).filter((k) => value[k] !== undefined && k !== 'thumb')
  return Object.fromEntries(keys.sort().map((k) => [k, clean(value[k])]))
}

// A short number for a thing, to see if it is still the same.
function sumOf(data) {
  let [a, b] = [0xdeadbeef, 0x41c6ce57]
  for (const letter of JSON.stringify(clean(data))) {
    const code = letter.codePointAt(0)
    a = Math.imul(a ^ code, 2654435761)
    b = Math.imul(b ^ code, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}
const GONE_SUM = sumOf(GONE)

// The same roadmap or chat is not counted again until it changes.
const cache = new WeakMap()
function pack(data) {
  let found = cache.get(data)
  if (!found) cache.set(data, (found = { data: clean(data), sum: sumOf(data) }))
  return found
}

// { 'plan:ID': { data, sum, busy }, ... } A busy thing waits: its answer is still coming.
export function split(state) {
  const things = {}
  for (const [list, kind] of LISTS)
    for (const thing of state[list]) {
      if (kind === 'chat' && !thing.turns.length) continue // you only opened it
      const busy = kind === 'chat' && thing.turns.some((t) => t.status === 'thinking')
      things[`${kind}:${thing.id}`] = { ...pack(thing), busy }
    }
  for (const [id, text] of Object.entries(state.skillEdits)) things[`skill:${id}`] = pack({ text })
  things.study = pack(state.study)
  const { look, motion, dayType, plans } = state
  things.settings = pack({ look, motion, dayType, order: plans.map((p) => p.id) })
  return things
}

// Notes the time of each change you make. Runs on every change, so it only compares, and never counts.
export function stamp(old, next, now = Date.now()) {
  const names = []
  for (const [list, kind] of LISTS) {
    if (old[list] === next[list]) continue
    const before = new Map(old[list].map((x) => [x.id, x]))
    for (const x of next[list]) {
      if (before.get(x.id) !== x) names.push(`${kind}:${x.id}`)
      before.delete(x.id)
    }
    for (const id of before.keys()) names.push(`${kind}:${id}`)
    if (list === 'plans' && String(old.plans.map((p) => p.id)) !== String(next.plans.map((p) => p.id)))
      names.push('settings')
  }
  if (old.skillEdits !== next.skillEdits)
    for (const id of new Set([...Object.keys(old.skillEdits), ...Object.keys(next.skillEdits)]))
      if (old.skillEdits[id] !== next.skillEdits[id]) names.push(`skill:${id}`)
  if (old.study !== next.study) names.push('study')
  if (['look', 'motion', 'dayType'].some((k) => old[k] !== next[k])) names.push('settings')
  if (!names.length) return next
  const edits = { ...next.sync.edits }
  for (const name of names) edits[name] = now
  return { ...next, sync: { ...next.sync, edits } }
}

// What still has to go online.
export function changes(state) {
  const { known, edits } = state.sync
  const things = split(state)
  const list = []
  const add = (name, data, sum) =>
    list.push({ name, data, sum, at: edits[name] || data.at || 0, base: known[name]?.seq ?? null })
  for (const [name, { data, sum, busy }] of Object.entries(things))
    if (!busy && known[name]?.sum !== sum) add(name, data, sum)
  for (const [name, { sum }] of Object.entries(known))
    if (!things[name] && sum !== GONE_SUM) add(name, GONE, GONE_SUM)
  return list
}

// The same thing changed here and online: keep the newest, and lose no ticks, links or messages.
function join(kind, here, online, hereIsNewer) {
  const [newer, older] = hereIsNewer ? [here, online] : [online, here]
  if (kind === 'plan')
    return {
      ...newer,
      days: newer.days.map((day, i) => {
        const other = older.days[i] || {}
        return {
          ...day,
          doneOn: day.doneOn || other.doneOn || null,
          blog: day.blog || other.blog || '',
          video: day.video || other.video || '',
        }
      }),
    }
  if (kind === 'chat') {
    const ids = new Set(newer.turns.map((t) => t.id))
    return { ...newer, turns: [...newer.turns, ...older.turns.filter((t) => !ids.has(t.id))] }
  }
  if (kind === 'study')
    return Object.fromEntries(
      Object.keys({ ...older, ...newer }).map((key) => [key, newer[key] || older[key] || '']),
    )
  return newer
}

// A new phone starts with the GENAI sample. Untouched, it never stands in the way of your own list.
const untouched = (name, data) =>
  name === 'plan:first' &&
  data.goal === 'GENAI' &&
  !data.logo &&
  !data.prompt &&
  !data.items?.length &&
  data.days.every((d) => !d.doneOn && !d.blog && !d.video)

// Puts an answer from online into what Chela remembers. sent: the sums of what this phone sent.
export function receive(state, { top, rows }, sent = {}) {
  const here = split(state)
  const known = { ...state.sync.known }
  const edits = { ...state.sync.edits }
  const put = {}
  const gone = new Set()
  for (const { name, seq, at, mine, data } of rows) {
    if (mine) {
      known[name] = { seq, sum: sent[name] }
      if ((here[name]?.sum ?? GONE_SUM) === sent[name]) delete edits[name]
      continue
    }
    const kind = name.split(':')[0]
    const mineNow = here[name]
    const sum = sumOf(data)
    const old = known[name]
    known[name] = { seq, sum }
    const blank = !old && mineNow && untouched(name, mineNow.data)
    // Did you change it here since this phone last saw it online?
    const changed = mineNow ? mineNow.sum !== (old?.sum ?? null) : Boolean(old) && old.sum !== GONE_SUM
    if (mineNow?.sum === sum) delete edits[name]
    else if (data.gone) {
      // Deleted on the other device. Something you changed here afterwards is kept.
      const keep = mineNow && changed && !blank && !(old && at > (edits[name] || 0))
      if (!keep) {
        gone.add(name)
        delete edits[name]
      }
    } else if (!mineNow) {
      // Deleted here, and changed there. The newest of the two counts.
      if (!changed || at > (edits[name] || 0)) {
        put[name] = data
        delete edits[name]
      }
    } else if (!changed || blank) {
      put[name] = data
      delete edits[name]
    } else {
      // What was on this phone before online saving came has no time. It is never replaced.
      const newer = edits[name] ? edits[name] > at : kind !== 'settings' || data.look === 'auto'
      put[name] = join(kind, mineNow.data, data, newer)
    }
  }
  // A new phone, and your own list online has no sample any more: then it goes here too.
  const sample = here['plan:first']
  if (
    !state.sync.seq &&
    rows.length &&
    !known['plan:first'] &&
    sample &&
    untouched('plan:first', sample.data)
  ) {
    gone.add('plan:first')
    delete edits['plan:first']
  }
  const next = { ...fit(state, put, gone), sync: { ...state.sync, seq: top, known, edits } }
  // Forget the times of changes that are online now.
  const waiting = new Set(changes(next).map((c) => c.name))
  const things = split(next)
  for (const name of Object.keys(edits)) if (!waiting.has(name) && !things[name]?.busy) delete edits[name]
  return next
}

// The online copy is gone or older than what this phone saw before. Then the phone sends everything again.
export function restart(state, now = Date.now()) {
  const names = Object.entries(split(state)).filter(([name, { data }]) => !untouched(name, data))
  const edits = Object.fromEntries(names.map(([name]) => [name, now]))
  return { ...state, sync: { ...NO_SYNC, owner: state.sync.owner, edits } }
}

function fit(state, put, gone) {
  const next = { ...state }
  const has = (kind) => [...Object.keys(put), ...gone].some((name) => name.startsWith(`${kind}:`))
  const thumbs = new Map()
  const each = (items) => items?.forEach((i) => i.thumb && thumbs.set(i.id, i.thumb))
  state.plans.forEach((p) => each(p.items))
  state.chats.forEach((c) => c.turns.forEach((t) => each(t.items)))
  state.works.forEach((w) => each(w.items))
  const withThumbs = (x) => ({
    ...x,
    ...(x.items && { items: x.items.map((i) => (thumbs.has(i.id) ? { ...i, thumb: thumbs.get(i.id) } : i)) }),
    ...(x.turns && { turns: x.turns.map(withThumbs) }),
  })

  for (const [list, kind] of LISTS) {
    if (!has(kind)) continue
    const old = state[list].filter((x) => !gone.has(`${kind}:${x.id}`))
    const ids = new Set(old.map((x) => x.id))
    const fresh = Object.entries(put).filter(([n]) => n.startsWith(`${kind}:`) && !ids.has(n.slice(5)))
    next[list] = [
      ...old.map((x) => (put[`${kind}:${x.id}`] ? withThumbs(put[`${kind}:${x.id}`]) : x)),
      ...fresh.map(([, x]) => withThumbs(x)),
    ]
    if (fresh.length && kind !== 'plan') next[list].sort((a, b) => b.at - a.at)
  }
  if (has('skill')) {
    next.skillEdits = { ...state.skillEdits }
    for (const [name, { text }] of Object.entries(put).filter(([n]) => n.startsWith('skill:')))
      next.skillEdits[name.slice(6)] = text
    for (const name of gone) if (name.startsWith('skill:')) delete next.skillEdits[name.slice(6)]
  }
  if (put.study) next.study = { ...state.study, ...put.study }
  if (put.settings) {
    const { order = [], ...settings } = put.settings
    Object.assign(next, settings)
    const at = (p) => (order.includes(p.id) ? order.indexOf(p.id) : order.length)
    next.plans = [...next.plans].sort((a, b) => at(a) - at(b))
  }
  if (!next.plans.some((p) => p.id === next.planId)) next.planId = next.plans[0]?.id ?? ''
  return next
}
