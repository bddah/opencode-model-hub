import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'

// A TeamoRouter provider configured under a custom id (`teamo`) without model
// costs in OpenCode must still get live TeamoRouter prices in catalog and tools.
test('TeamoRouter provider with custom id shows live prices in catalog and availableOnly ranking', async t => {
  const hook = registerHooks({ resolve(id, ctx, next) {
    return next(['./rpc.js','./state.js'].includes(id) && ctx.parentURL === new URL('./index.ts', import.meta.url).href ? id.replace('.js','.ts') : id, ctx)
  }})
  const { default: plugin } = await import('./index.ts')
  t.after(() => hook.deregister())
  const offer = JSON.stringify({ route_quotes: [], id: 'gpt-6.2-sol', display_name: 'GPT 6.2 Sol', owned_by: 'OpenAI',
    cost: { input: 0.32, output: 1.6 }, output_modalities: ['text'] })
  t.mock.method(globalThis, 'fetch', async () => new Response(offer))
  const storage = new Map(), tools = new Map()
  let rpc, panel
  const rows = [{ provider: { id: 'teamo', name: 'TeamoRouter', activation: 'enabled', settings: { baseURL: 'https://api.teamorouter.com/v1' } },
    models: [{ id: 'gpt-6.2-sol', name: 'gpt-6.2-sol', providerID: 'teamo', enabled: true }] }]
  const registry = list => {
    let run
    return { transform(fn) { run = () => fn({ list, update() {} }); run(); return { dispose() {} } }, reload() { run() }, list: () => ({ data: rows.map(r => r.provider) }) }
  }
  const model = registry(() => rows.flatMap(r => r.models))
  const dispose = await plugin.setup({
    storage, provider: registry(() => rows), model,
    event: { subscribe: async function* () {} }, rpc: { register(def, methods) { assert.equal(def.id, 'model-hub'); rpc = methods } },
    tool: { transform(fn) { fn({ namespace() {}, add(tool) { tools.set(tool.name, tool) } }) } },
  })
  t.after(dispose)
  const source = stripTypeScriptTypes(readFileSync(new URL('./gui/init.ts', import.meta.url), 'utf8'))
  const setup = Function('plugin', 'ui', source.replace(/^import .*$/gm, '').replace('export default', 'return'))(
    { defineWindow: fn => fn }, new Proxy({}, { get: (_, kind) => (props, children) => ({ kind, props, children }) }))
  const signal = { Connect() {}, Version: () => 1, Fire() {} }
  const services = { Server: { Connected: signal, RpcAsync: async (id, method, input) => ({ ok: true, json: { output: await rpc[method](input, {}) } }) },
    Store: { Value: () => ({ Get: () => 'en', Changed: signal, Version: () => 1 }) } }
  setup({ GetService: key => services[key], CreateSignal: () => signal, CreateEditor: () => ({ Text: () => '', Changed: signal, Version: () => 1 }),
    AddPanel: p => panel = p, AddMenuItem() {}, AddCommand() {} })
  const flush = () => new Promise(resolve => setImmediate(resolve))
  await flush()
  const listed = await rpc.list({}, {})
  const quote = listed.quotes.find(q => q.provider === 'teamo' && q.modelID === 'gpt-6.2-sol')
  assert.equal(quote.input, 0.32)
  assert.equal(quote.output, 1.6)
  assert.equal(quote.discount, null)
  const ranked = await tools.get('best_value').execute({ availableOnly: true }, {})
  assert.match(ranked.content, /GPT 6\.2 Sol/)
  function render() {
    const nodes = []
    function walk(node) { if (!node?.kind) return; nodes.push(node); if (Array.isArray(node.children)) node.children.forEach(walk) }
    walk(panel.render({ Memo: (_, __, fn) => fn() }, { width: 440 }))
    return nodes
  }
  const texts = render().map(n => typeof n.props === 'string' ? n.props : JSON.stringify(n.children ?? ''))
  assert.ok(texts.some(t => t.includes('↑ $0.32') && t.includes('↓ $1.6')), 'catalog row shows live TeamoRouter price')
  render().find(n => n.props?.label === 'Model Hub').props.onChange({ value: 'analysis' })
  const models = await rpc.list({}, {})
  const select = render().find(n => n.kind === 'select')
  assert.ok(select.props.options.some(o => o.value === 'teamo'), 'analysis filter lists the TeamoRouter provider id')
})
