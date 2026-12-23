import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sampleAnswer, stepsFor } from '../src/ai/samples.js'
import { editSkill, SKILLS, skillFor, skillText } from '../src/ai/skills.js'
import { convert } from '../src/data/convert.js'
import { layOut } from '../src/roadmap/path.js'
import { cleanLink, doneCount, freeShape, makePlan, nextDay, tick, todayIndex } from '../src/roadmap/plan.js'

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

test('each new roadmap gets a shape of its own while there are any left', () => {
  assert.equal(freeShape([{ shape: 0 }, { shape: 2 }]), 1)
  assert.equal(freeShape([]), 0)
  assert.ok(freeShape([0, 1, 2, 3, 4].map((shape) => ({ shape }))) < 5)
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
