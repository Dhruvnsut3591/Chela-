import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changes, NO_SYNC, receive, restart, split, stamp } from '../src/data/things.js'
import { makePlan, tick } from '../src/roadmap/plan.js'
import { makeServer } from './pretend.js'

const START = {
  look: 'auto',
  motion: 'full',
  plans: [{ ...makePlan('GENAI'), id: 'first' }],
  planId: 'first',
  dayType: { day: '', type: 'easy' },
  chats: [],
  works: [],
  skillEdits: {},
  study: { subject: '', units: '', pyqs: '' },
  sync: NO_SYNC,
}

// A phone: a state, a way to change it at a time, and a way to sync it like online.js does.
function phone(server, state = START) {
  let met = false
  const p = {
    state,
    set(at, change) {
      p.state = stamp(p.state, { ...p.state, ...change(p.state) }, at)
    },
    sync(meanwhile) {
      for (let i = 0; i < 30; i++) {
        const { seq } = p.state.sync
        const list = seq || met ? changes(p.state) : []
        const sent = Object.fromEntries(list.map((c) => [c.name, c.sum]))
        const answer = server.sync({ since: seq, things: JSON.parse(JSON.stringify(list)) })
        if (meanwhile && !i) meanwhile()
        p.state = answer.top < seq ? restart(p.state) : receive(p.state, answer, sent)
        met = true
        if (!changes(p.state).length) return i + 1
      }
      assert.fail('it never finished')
    },
  }
  return p
}
const same = (a, b) => assert.deepEqual(sums(a), sums(b))
const sums = (p) => Object.fromEntries(Object.entries(split(p.state)).map(([k, v]) => [k, v.sum]))
const plan = (id, goal = id) => ({ ...makePlan(goal), id })
const turn = (id, more) => ({ id, ask: id, status: 'done', answer: { text: id }, ...more })
const chat = (id, turns, at = 1) => ({ id, agent: 'Study', skill: null, at, turns })
const tickDay = (id, day, on) => (s) => ({
  plans: s.plans.map((p) => (p.id === id ? tick(p, day, on) : p)),
})
const drop = (list, id) => (s) => ({ [list]: s[list].filter((x) => x.id !== id) })

const full = () => ({
  ...START,
  look: 'dark',
  plans: [tick({ ...makePlan('GENAI'), id: 'first' }, 0, '2026-12-20'), plan('x', 'Physics'), plan('y')],
  chats: [chat('c2', [turn('t2')], 2), chat('c1', [turn('t1')], 1), chat('empty', [])],
  works: [{ id: 't1', at: 1, ask: 'a', answer: 'b' }],
  skillEdits: { compare: 'My words' },
  study: { subject: 'Control', units: 'Unit 1\nUnit 2', pyqs: '' },
})

test('the first time, everything on the phone goes online and nothing on it changes', () => {
  const server = makeServer()
  const old = full()
  const a = phone(server, structuredClone(old))
  a.sync()
  assert.deepEqual({ ...a.state, sync: 0 }, { ...old, sync: 0 })
  assert.deepEqual([...server.rows.keys()].sort(), [
    'chat:c1',
    'chat:c2',
    'plan:first',
    'plan:x',
    'plan:y',
    'settings',
    'skill:compare',
    'study',
    'work:t1',
  ])
  assert.equal(a.sync(), 1)
})

test('a new phone gets everything back, in the same order', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  const b = phone(server)
  b.sync()
  same(a, b)
  assert.deepEqual(
    b.state.plans.map((p) => p.id),
    ['first', 'x', 'y'],
  )
  assert.deepEqual(
    b.state.chats.map((c) => c.id),
    ['c2', 'c1'],
  )
  assert.equal(b.state.look, 'dark')
  assert.equal(b.state.plans[0].days[0].doneOn, '2026-12-20')
})

test('a deleted sample roadmap does not come back from a new phone', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  a.set(5, drop('plans', 'first'))
  a.sync()
  const b = phone(server)
  b.sync()
  assert.deepEqual(
    b.state.plans.map((p) => p.id),
    ['x', 'y'],
  )
  assert.equal(b.state.planId, 'x')
  a.sync()
  same(a, b)
})

test('a sample deleted before online saving came does not come back either', () => {
  const server = makeServer()
  const old = full()
  const a = phone(server, { ...old, plans: old.plans.slice(1), planId: 'x' })
  a.sync()
  const b = phone(server)
  b.sync()
  a.sync()
  same(a, b)
  assert.deepEqual(
    b.state.plans.map((p) => p.id),
    ['x', 'y'],
  )
  // But a first phone keeps its sample.
  const c = phone(makeServer())
  c.sync()
  assert.equal(c.state.plans.length, 1)
})

test('a new device that logs in first never changes what the phone had', () => {
  const server = makeServer()
  const b = phone(server) // only the sample
  b.sync()
  const old = full()
  old.plans[0] = { ...old.plans[0], goal: 'My GENAI', logo: 'atom' }
  const a = phone(server, structuredClone(old))
  a.sync()
  b.sync()
  same(a, b)
  assert.deepEqual({ ...a.state, sync: 0 }, { ...old, sync: 0 })
})

test('ticks and links from two devices are joined', () => {
  const server = makeServer()
  const [a, b] = [phone(server, full()), phone(server)]
  a.sync()
  b.sync()
  a.set(100, tickDay('x', 0, '2026-12-21'))
  b.set(200, tickDay('x', 1, '2026-12-22'))
  b.set(210, (s) => ({ plans: s.plans.map((p) => (p.id === 'x' ? { ...p, goal: 'New name' } : p)) }))
  a.sync()
  b.sync()
  a.sync()
  same(a, b)
  const x = a.state.plans.find((p) => p.id === 'x')
  assert.deepEqual([x.days[0].doneOn, x.days[1].doneOn, x.goal], ['2026-12-21', '2026-12-22', 'New name'])
})

test('one tick can be taken back', () => {
  const server = makeServer()
  const [a, b] = [phone(server, full()), phone(server)]
  a.sync()
  b.sync()
  b.set(5, tickDay('first', 0, null))
  b.sync()
  a.sync()
  assert.equal(a.state.plans[0].days[0].doneOn, null)
})

test('messages from two devices in one chat are all kept', () => {
  const server = makeServer()
  const [a, b] = [phone(server, full()), phone(server)]
  a.sync()
  b.sync()
  const say = (id) => (s) => ({
    chats: s.chats.map((c) => (c.id === 'c1' ? { ...c, turns: [...c.turns, turn(id)] } : c)),
  })
  a.set(10, say('from-a'))
  b.set(20, say('from-b'))
  a.sync()
  b.sync()
  a.sync()
  same(a, b)
  const ids = a.state.chats.find((c) => c.id === 'c1').turns.map((t) => t.id)
  assert.deepEqual(ids.sort(), ['from-a', 'from-b', 't1'])
})

test('delete, and a change after it on the other device', () => {
  const server = makeServer()
  const [a, b] = [phone(server, full()), phone(server)]
  a.sync()
  b.sync()
  a.set(10, drop('chats', 'c1'))
  a.sync()
  b.sync()
  assert.ok(!b.state.chats.some((c) => c.id === 'c1'))
  // Deleted here first, changed there later: the change stays.
  a.set(20, drop('plans', 'x'))
  b.set(30, tickDay('x', 3, '2026-12-23'))
  a.sync()
  b.sync()
  a.sync()
  same(a, b)
  assert.ok(a.state.plans.some((p) => p.id === 'x'))
  // Changed there first, deleted here later: it is gone.
  b.set(40, tickDay('y', 3, '2026-12-23'))
  b.sync()
  a.set(50, drop('plans', 'y'))
  a.sync()
  b.sync()
  same(a, b)
  assert.ok(!b.state.plans.some((p) => p.id === 'y'))
})

test('delete and Undo brings it back everywhere', () => {
  const server = makeServer()
  const [a, b] = [phone(server, full()), phone(server)]
  a.sync()
  b.sync()
  const old = a.state.plans
  a.set(10, drop('plans', 'x'))
  a.sync()
  b.sync()
  a.set(20, () => ({ plans: old }))
  a.sync()
  b.sync()
  same(a, b)
  assert.deepEqual(
    b.state.plans.map((p) => p.id),
    ['first', 'x', 'y'],
  )
})

test('an answer that is still coming waits, and is not lost', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  const wait = (status) => (s) => ({
    chats: s.chats.map((c) => (c.id === 'c1' ? { ...c, turns: [turn('t1'), turn('new', { status })] } : c)),
  })
  a.set(10, wait('thinking'))
  a.sync()
  assert.equal(server.rows.get('chat:c1').data.turns.length, 1)
  assert.equal(a.state.chats.find((c) => c.id === 'c1').turns.length, 2)
  a.set(20, wait('done'))
  a.sync()
  assert.equal(server.rows.get('chat:c1').data.turns.length, 2)
})

test('a change while it is sending is sent next', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  a.set(10, tickDay('x', 0, '2026-12-21'))
  a.sync(() => a.set(20, tickDay('x', 1, '2026-12-22')))
  const { days } = server.rows.get('plan:x').data
  assert.deepEqual([days[0].doneOn, days[1].doneOn], ['2026-12-21', '2026-12-22'])
})

test('if the app closes before the answer comes, nothing old wins', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  a.set(10, tickDay('x', 0, '2026-12-21'))
  const before = structuredClone(a.state)
  a.sync() // the answer comes, but the phone forgets it
  const b = phone(server)
  b.sync()
  b.set(20, tickDay('x', 1, '2026-12-22'))
  b.sync()
  a.state = before
  a.sync()
  b.sync()
  same(a, b)
  const { days } = a.state.plans.find((p) => p.id === 'x')
  assert.deepEqual([days[0].doneOn, days[1].doneOn], ['2026-12-21', '2026-12-22'])
})

test('an empty online copy never empties the phone', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  const before = sums(a)
  server.wipe()
  a.sync()
  assert.deepEqual(sums(a), before)
  assert.equal(server.rows.size, 9)
})

test('two phones with things from before are joined, and skill words here stay', () => {
  const server = makeServer()
  const a = phone(server, full())
  a.sync()
  const b = phone(server, {
    ...full(),
    plans: [tick({ ...makePlan('GENAI'), id: 'first' }, 4, '2026-12-19'), plan('z')],
    chats: [chat('c9', [turn('t9')])],
    skillEdits: { compare: 'Words on this phone' },
    study: { subject: '', units: '', pyqs: 'Q1' },
  })
  b.sync()
  a.sync()
  same(a, b)
  const days = a.state.plans[0].days
  assert.deepEqual([days[0].doneOn, days[4].doneOn], ['2026-12-20', '2026-12-19'])
  assert.equal(a.state.plans.length, 4)
  assert.equal(a.state.chats.filter((c) => c.turns.length).length, 3)
  assert.equal(b.state.skillEdits.compare, 'Words on this phone')
  assert.deepEqual(a.state.study, { subject: 'Control', units: 'Unit 1\nUnit 2', pyqs: 'Q1' })
})

test('tiny pictures and strange letters', () => {
  const server = makeServer()
  const item = { id: 'i1', kind: 'photo', name: 'a.jpg', size: 5, thumb: 'data:image/jpeg;base64,xx' }
  const a = phone(server, { ...full(), chats: [chat('c1', [turn('t1', { items: [item] })])] })
  a.set(5, () => ({ study: { subject: 'bad\0 \ud83d letters', units: '', pyqs: '' } }))
  a.sync()
  assert.ok(!JSON.stringify([...server.rows.values()]).includes('data:image'))
  assert.doesNotMatch(JSON.stringify([...server.rows.values()]), /\\u0000|\\ud83d/)
  const b = phone(server)
  b.sync()
  b.set(9, (s) => ({ chats: s.chats.map((c) => ({ ...c, turns: [...c.turns, turn('t2')] })) }))
  b.sync()
  a.sync()
  assert.equal(a.state.chats[0].turns.length, 2)
  assert.equal(a.state.chats[0].turns[0].items[0].thumb, item.thumb)
})

test('many mixed changes on three devices always end the same', () => {
  let seed = 7
  const random = (n) => (seed = (seed * 48271) % 2147483647) % n
  for (let game = 0; game < 60; game++) {
    const server = makeServer()
    const phones = [phone(server, full()), phone(server), phone(server)]
    let now = 100
    for (let i = 0; i < 60; i++) {
      const p = phones[random(3)]
      const at = (now += 10)
      const { plans, chats } = p.state
      const one = plans[random(plans.length || 1)]
      const talk = chats[random(chats.length || 1)]
      const moves = [
        () => p.sync(),
        () => p.sync(),
        () => one && p.set(at, tickDay(one.id, random(30), '2026-12-24')),
        () => one && p.set(at, drop('plans', one.id)),
        () => p.set(at, (s) => ({ plans: [...s.plans, plan(`p${at}`)] })),
        () => p.set(at, (s) => ({ chats: [chat(`c${at}`, [turn(`t${at}`)], at), ...s.chats] })),
        () => talk && p.set(at, drop('chats', talk.id)),
        () => p.set(at, () => ({ look: ['auto', 'light', 'dark'][random(3)] })),
        () => p.set(at, (s) => ({ skillEdits: { ...s.skillEdits, compare: `words ${at}` } })),
        () => p.set(at, ({ skillEdits: { compare, ...rest } }) => ({ skillEdits: rest })),
        () => p.set(at, (s) => ({ study: { ...s.study, units: `unit ${at}` } })),
      ]
      moves[random(moves.length)]()
    }
    for (let i = 0; i < 3; i++) for (const p of phones) p.sync()
    same(phones[0], phones[1])
    same(phones[0], phones[2])
    for (const p of phones) assert.deepEqual(p.state.sync.edits, {})
  }
})
