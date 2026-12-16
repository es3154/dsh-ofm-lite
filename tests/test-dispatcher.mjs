import assert from 'node:assert/strict'

const { createAssignmentStore, createAllocationScheduler } = await import('../src/core/allocation.js')
const { createLaneStreakStore } = await import('../src/core/lane-streaks.js')
const { Dispatcher, commitsAnswer } = await import('../src/dispatcher.js')

const settings = { get: () => ({ allocation: { enabled: true }, defaultMaxTokens: 32768 }) }
const lanes = [
  { provider: 'qoder', model: 'glm', efforts: ['low', 'high'] },
  { provider: 'trae', model: 'glm', efforts: ['light', 'high', 'extra_high'] },
  { provider: 'codearts', model: 'glm', efforts: ['on'] },
]
const entry = {
  id: 'merged:glm', name: 'GLM', channel: 'merged', merged: lanes, stickyTurns: 1, vision: false,
  efforts: ['light', 'high', 'low', 'on'],
  laneHealth: {
    'qoder/glm': { freeAccounts: 3, limitedAccounts: 0, hasAccount: true },
    'trae/glm': { freeAccounts: 2, limitedAccounts: 0, hasAccount: true },
    'codearts/glm': { freeAccounts: 1, limitedAccounts: 0, hasAccount: true },
  },
}
const streakStore = createLaneStreakStore()
const assignmentStore = createAssignmentStore()
const calls = []
let failIds = new Set()
const runtime = {
  groupOf: id => id === 'ofm-test' ? {
    id, name: 'test', enabled: true, models: [entry.id], entries: [entry],
  } : undefined,
}
const channelCatalog = lanes.map(lane => ({ id: `channel:${lane.provider}/${lane.model}`, vision: false }))
let requestedEfforts = []
const dispatcher = new Dispatcher({
  runtime, settings, assignmentStore,
  streakOf: key => streakStore.streakOf(key),
  noteOutcome: (key, ok, limit) => streakStore.note(key, ok, limit),
  prepareChannelCall: async (provider, model, signal, controls) => {
    calls.push(`${provider}/${model}`)
    requestedEfforts.push(controls.reasoningEffort)
    return {
      config: { provider, model, reasoningEffort: controls.reasoningEffort, temperature: controls.temperature, maxTokens: controls.maxTokens, stop: controls.stop },
      stream: async function* () {
        if (failIds.has(provider)) {
          yield { type: 'finish', reason: { kind: 'error', failure: { message: JSON.stringify({ error: { message: 'rate limit exceeded', status: 429 } }), code: 'RATE_LIMIT' } } }
          return
        }
        yield { type: 'reasoning-delta', text: 'thinking...' }
        yield { type: 'text-delta', text: 'answer' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
  },
  getAssignment: (key, variant) => assignmentStore.get(key, variant),
  promoteAssignment: (key, laneId, verdict, reason) => assignmentStore.promote(key, laneId, reason),
  requestAssignment: () => {},
  channelCatalog: () => channelCatalog,
  warn: () => {},
  log: () => {},
})

// planning: healthy sort by freeAccounts, stableSlot
const plans = dispatcher.planAssignments({ catalog: [entry], settings: {} })
const plan = plans.get(entry.id)
assert.equal(plan.text.primary.provider, 'qoder')
assert.equal(plan.text.backup.provider, 'trae')
assignmentStore.replace(plans)

// success run uses primary and translates effort
let chunks = []
for await (const chunk of dispatcher.stream({ groupId: 'ofm-test', modelId: entry.id, messages: [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }], reasoningEffort: 'max' })) chunks.push(chunk)
assert.ok(chunks.some(c => c.type === 'text-delta'))
assert.equal(calls.at(-1), 'qoder/glm')
assert.equal(requestedEfforts.at(-1), 'high', 'qoder declares high, max maps to high')

// pre-commit failure fails over to backup; buffer not leaked
calls.length = 0
failIds = new Set(['qoder'])
chunks = []
for await (const chunk of dispatcher.stream({ groupId: 'ofm-test', modelId: entry.id, messages: [{ role: 'user', content: 'hi' }] })) chunks.push(chunk)
assert.deepEqual(calls, ['qoder/glm', 'trae/glm'])
assert.equal(chunks.filter(c => c.type === 'text-delta').length, 1)
assert.equal(streakStore.streakOf('merged:glm::channel:qoder/glm'), 1)

// invalid effort rejected with 400 before dispatch
await assert.rejects(async () => {
  for await (const _ of dispatcher.stream({ groupId: 'ofm-test', modelId: entry.id, messages: [], reasoningEffort: 'bogus' })) { /* drain */ }
}, error => error.statusCode === 400 && error.code === 'unsupported_reasoning_effort')

// unknown group / model throw 404
assert.throws(() => dispatcher.resolve('ofm-nope', entry.id), e => e.statusCode === 404)
assert.throws(() => dispatcher.resolve('ofm-test', 'merged:nope'), e => e.statusCode === 404 && e.code === 'model_not_found')

// commitsAnswer contract
assert.equal(commitsAnswer({ type: 'text-delta', text: '   ' }), false)
assert.equal(commitsAnswer({ type: 'text-delta', text: 'x' }), true)
assert.equal(commitsAnswer({ type: 'tool-call-delta', index: 0 }), true)
assert.equal(commitsAnswer({ type: 'block-end', block: { type: 'reasoning' } }), false)

// listModels shape
const models = dispatcher.listModels('ofm-test')
assert.equal(models.length, 1)
assert.equal(models[0].id, entry.id)
assert.equal(models[0].owned_by, 'ofm-test')
assert.deepEqual(models[0].input, ['text'])
assert.ok(Array.isArray(models[0].reasoning.efforts))

console.log('test-dispatcher: ok')
