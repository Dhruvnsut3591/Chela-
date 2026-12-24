import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { addFiles, kindOf, linkItem, titleOf, usedIds } from '../src/add/items.js'
import { test } from 'node:test'
import { sampleAnswer, stepsFor } from '../src/ai/samples.js'
import { editSkill, SKILLS, skillFor, skillText } from '../src/ai/skills.js'
import { convert } from '../src/data/convert.js'
import { KEY } from '../src/login/keys.js'
import { clearNo, problem } from '../src/login/words.js'
import { letterFor, logoFor, logoForGoal, LOGOS } from '../src/roadmap/logos.js'
import { anyName, nameFor } from '../src/roadmap/name.js'
import { layOut } from '../src/roadmap/path.js'
import { cleanLink, doneCount, makePlan, nextDay, tick, todayIndex } from '../src/roadmap/plan.js'

test('a plan has 30 days, and only GENAI gets sample topic names', () => {
  for (const goal of ['GENAI', 'gen ai', ' Generative AI '])
    assert.equal(makePlan(goal).days[0].title, 'What GenAI is')
  const other = makePlan('Thermodynamics')
  assert.equal(other.days.length, 30)
  assert.ok(other.days.every((d, i) => d.title === `Topic ${i + 1}`))
})

test('today stays on the finished day until tomorrow', () => {
  let plan = makePlan('GENAI')
  assert.equal(todayIndex(plan, '2026-12-23'), 0)
  plan = tick(plan, 0, '2026-12-23')
  assert.equal(todayIndex(plan, '2026-12-23'), 0)
  assert.equal(nextDay(plan), 1)
  assert.equal(todayIndex(plan, '2026-12-24'), 1)
})

test('undoing a day brings it back, and missed days do not skip anything', () => {
  let plan = tick(tick(makePlan('GENAI'), 0, '2026-12-20'), 1, '2026-12-21')
  assert.equal(todayIndex(plan, '2026-12-29'), 2)
  plan = tick(plan, 0, null)
  assert.equal(doneCount(plan), 1)
  assert.equal(todayIndex(plan, '2026-12-29'), 0)
})

test('after all 30 days there is no next day', () => {
  let plan = makePlan('GENAI')
  for (let i = 0; i < 30; i++) plan = tick(plan, i, '2026-12-01')
  assert.equal(todayIndex(plan, '2026-12-24'), -1)
})

test('every day on the path fits on a small phone and does not touch its neighbour', () => {
  for (const width of [320, 360, 430]) {
    const { days } = layOut(width)
    days.forEach((d, i) => {
      assert.ok(d.x >= 24 && d.x <= width - 24, `day ${i + 1} at ${width}px`)
      if (i)
        assert.ok(
          Math.hypot(d.x - days[i - 1].x, d.y - days[i - 1].y) >= 48,
          `days ${i} and ${i + 1} at ${width}px`,
        )
    })
  }
})

test('a revision plan uses only the units that were typed', () => {
  const answer = sampleAnswer({
    agent: 'Study',
    skill: 'revision-plan',
    text: 'Make it',
    context: { study: { units: 'Heat\n\n Work ' } },
  })
  assert.deepEqual(answer.rows, [
    ['Day 1', 'Heat, 10 minutes'],
    ['Day 2', 'Work, 10 minutes'],
    ['Day 3', 'Quick look at everything'],
  ])
  assert.deepEqual(stepsFor('Study', 'revision-plan', 'Make it'), ['PDF', 'Topics', 'Revision plan'])
  assert.equal(stepsFor('Assistant', null, 'plan'), null)
})

test('every skill has a sample answer, words and two examples', () => {
  const context = { study: { subject: '', units: '', pyqs: '' }, today: null }
  for (const { id, agent, text, examples } of SKILLS) {
    const answer = sampleAnswer({ agent, skill: id, text: examples[0], context })
    assert.ok(answer.text, id)
    assert.ok(text && examples.length === 2, id)
    assert.ok(!/https?:|www\./.test(JSON.stringify(answer)), `${id} must not make up links`)
  }
})

test('skill words: yours are kept apart, and the first version can come back', () => {
  const { id, text } = skillFor('Research', 'Compare')
  const edits = editSkill({}, id, ' My words ')
  assert.equal(skillText(id, edits), 'My words')
  assert.equal(skillText(id, {}), text)
  assert.deepEqual(editSkill(edits, id, text), {})
  assert.deepEqual(editSkill(edits, id, '  '), {})
})

test('only real web links are kept', () => {
  assert.equal(cleanLink(' example.com/page '), 'https://example.com/page')
  assert.equal(cleanLink('http://example.com'), 'http://example.com/')
  assert.equal(cleanLink(''), '')
  for (const bad of [
    'javascript:alert(1)',
    'data:text/html,hi',
    'hello',
    'two words',
    'file:///etc',
    'https://a@b.com',
  ])
    assert.equal(cleanLink(bad), null, bad)
})

test('a goal gets the logo that fits its words', () => {
  for (const [goal, id] of [
    ['GENAI', 'chip'],
    ['AI course', 'chip'],
    ['Learn machine learning', 'chip'],
    ['Control systems', 'gear'],
    ['Instrumentation & Control', 'gauge'],
    ['thermodynamics', 'flame'],
    ['Fluid mechanics', 'drop'],
    ['Quantum physics', 'atom'],
    ['Learn Python in 30 days', 'code'],
    ['Video editing', 'play'],
    ['Semester exam', 'book'],
    ['Biomedical instrumentation', 'heart'],
  ])
    assert.equal(logoForGoal(goal).id, id, goal)
})

test('only whole words count, and other goals get their first letter', () => {
  for (const [goal, letter] of [
    ['a chair', 'A'], // not AI
    ['kathak', 'K'],
    ['  "zebra"', 'Z'],
    ['100 push ups', '1'],
    ['गणित', 'ग'],
    ['किताब', 'कि'], // the vowel sign stays with its letter
  ])
    assert.equal(logoForGoal(goal).letter, letter, goal)
  assert.equal(logoForGoal('!!').id, 'star')
  assert.equal(letterFor('').id, 'star')
})

test('a short name is found in a whole prompt', () => {
  for (const [prompt, name] of [
    ['I want to learn GENAI from zero. I know basic Python and have one hour a day.', 'GENAI'],
    ['Make a 30 day roadmap for control systems for my GATE exam', 'Control systems'],
    ['I want a custom course in which I learn Python with projects', 'Python'],
    ['I want to learn machine learning and deep learning with projects', 'Machine learning'],
    ['I am weak in thermodynamics. Please make an easy plan', 'Thermodynamics'],
    ['mujhe python seekhna hai 30 din me', 'Python'],
    ['Learn C++', 'C++'],
    ['create a course to master PLC programming, ladder logic and SCADA', 'PLC programming'],
    ['Fluid mechanics', 'Fluid mechanics'],
    ['kathak', 'Kathak'],
    ['I want to le', ''], // still typing
    ['', ''],
  ])
    assert.equal(nameFor(prompt), name, prompt)
  assert.equal(anyName('I want to be a better person'), 'I want to be')
  assert.ok(anyName('x'.repeat(4000)).length <= 40)
})

test('things added to a prompt', async () => {
  assert.deepEqual(['image/png', 'video/mp4', 'audio/mpeg', 'application/pdf', ''].map(kindOf), [
    'photo',
    'video',
    'sound',
    'file',
    'file',
  ])
  assert.equal(linkItem('https://www.youtube.com/watch?v=a').name, 'youtube.com/watch?v=a')
  assert.equal(titleOf({ ask: 'Hi', items: [{ name: 'a.pdf' }] }), 'Hi')
  assert.equal(titleOf({ ask: '', items: [{ name: 'a.pdf' }, { name: 'b.jpg' }] }), 'a.pdf, b.jpg')
  assert.equal(titleOf({ ask: 'From an older Chela' }), 'From an older Chela')

  let list = []
  const problem = await addFiles([{ name: 'film.mp4', type: 'video/mp4', size: 201e6 }], 10, (change) => {
    list = change(list)
  })
  assert.match(problem, /film\.mp4 is too big/)
  assert.deepEqual(list, [])
})

test('a file is kept as long as anything uses it', () => {
  const item = (id) => [{ id }]
  const used = usedIds({
    adding: { goal: item('a') },
    chats: [{ turns: [{ items: item('b') }, {}] }], // {}: a question from an older Chela
    works: [{ items: item('c') }, {}],
    plans: [{ items: item('d') }, {}],
  })
  assert.deepEqual([...used], ['a', 'b', 'c', 'd'])
})

test('a roadmap keeps its whole prompt', () => {
  assert.equal(makePlan('GENAI', ' Line one\nLine two ').prompt, 'Line one\nLine two')
  assert.equal(makePlan('GENAI').prompt, '')
})

test('a logo you choose wins, and older roadmaps without one still get theirs', () => {
  assert.equal(logoFor({ goal: 'GENAI', logo: 'rocket' }).id, 'rocket')
  assert.equal(logoFor({ goal: 'GENAI', logo: 'letter' }).letter, 'G')
  assert.equal(logoFor({ goal: 'GENAI', logo: 'gone' }).id, 'chip')
  assert.equal(logoFor({ goal: 'GENAI', shape: 2 }).id, 'chip')
})

test('every logo has its own name, and no word belongs to two logos', () => {
  assert.equal(new Set(LOGOS.map((l) => l.id)).size, LOGOS.length)
  const words = LOGOS.flatMap((l) => [l.words, l.weak].filter(Boolean).flatMap((w) => w.split('|')))
  assert.deepEqual(
    words.filter((w, i) => words.indexOf(w) !== i),
    [],
  )
  for (const logo of LOGOS) assert.ok(logo.fill || (logo.line && logo.wide), logo.id)
})

test('things saved by the first version are not lost', () => {
  const plan = tick(makePlan('GENAI'), 0, '2026-12-20')
  const old = {
    plan: {
      goal: plan.goal,
      parts: plan.parts,
      days: plan.days.map(({ title, doneOn }) => ({ title, doneOn })),
    },
    chats: { Study: [{ id: 'a', ask: 'Hi' }], Assistant: [] },
    drafts: { home: 'half', Study: 'typed', goal: 'Maths' },
    study: { subject: 'Heat' },
  }
  const now = convert(old, 5)
  assert.equal(doneCount(now.plans[0]), 1)
  assert.equal(now.plans[0].days[3].blog, '')
  assert.deepEqual(now.chats, [
    { id: 'old-study', agent: 'Study', skill: null, at: 5, turns: old.chats.Study },
  ])
  assert.equal(now.typing['chat-old-study'], 'typed')
  assert.equal(now.typing['agent-assistant'], 'half')
  assert.equal(now.typing.goal, 'Maths')
  assert.equal(now.study.subject, 'Heat')
  assert.equal(convert(now), now)
  assert.deepEqual(convert({}), { version: 2 })
})

test('only a clear no logs you out', async () => {
  const answer = (status, body) =>
    new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  assert.equal(await clearNo(answer(400, { error_code: 'refresh_token_not_found' })), true)
  assert.equal(await clearNo(answer(403, { error_code: 'session_not_found' })), true)
  assert.equal(await clearNo(answer(401, { message: 'Invalid API key' })), false)
  assert.equal(await clearNo(answer(429, { error_code: 'over_request_rate_limit' })), false)
  assert.equal(await clearNo(answer(400, '<html>')), false)
})

test('login problems are told in simple words', () => {
  assert.match(problem({ code: 'invalid_credentials', status: 400 }), /not right/)
  assert.match(problem({ status: 429 }), /few minutes/)
  assert.match(problem({ status: 0 }, false), /offline/)
  assert.match(problem({ status: 540 }, true), /not paused/)
  assert.match(problem({ code: 'who_knows', status: 422 }, true), /went wrong/)
})

test('no secret key is in the app', () => {
  assert.match(KEY, /^sb_publishable_/)
  const files = readdirSync('src', { recursive: true }).filter((f) => /\.(js|jsx)$/.test(f))
  for (const f of files)
    assert.doesNotMatch(readFileSync(`src/${f}`, 'utf8'), /sb_secret_[A-Za-z0-9]|eyJhbGciOi|service_role/, f)
})
