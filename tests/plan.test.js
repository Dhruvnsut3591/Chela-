import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sampleAnswer, stepsFor } from '../src/ai/samples.js'
import { layOut } from '../src/roadmap/path.js'
import { doneCount, makePlan, nextDay, tick, todayIndex } from '../src/roadmap/plan.js'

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
  const answer = sampleAnswer('Study', 'Make a revision plan', { study: { units: 'Heat\n\n Work ' } })
  assert.deepEqual(answer.rows, [
    ['Day 1', 'Heat, 10 minutes'],
    ['Day 2', 'Work, 10 minutes'],
    ['Day 3', 'Quick look at everything'],
  ])
  assert.deepEqual(stepsFor('Study', 'Make a revision plan'), ['PDF', 'Topics', 'Revision plan'])
  assert.equal(stepsFor('Assistant', 'plan'), null)
})
