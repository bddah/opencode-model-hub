import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'

// Exercise the real plugin entrypoints with in-memory OpenCode services.
test('Pareto card, catalog and availableOnly ranking use the same provider and model ID', async t => {
  const hook = registerHooks({ resolve(id, ctx, next) {
    return next(['./rpc.js','./state.js'].includes(id) && ctx.parentURL === new URL('./index.ts', import.meta.url).href ? id.replace('.js','.ts') : id, ctx)
  }})
  const {default: plugin} = await import('./index.ts')
  hook.deregister()
  const prices = ['a/b','missing'].map(id => JSON.stringify({route_quotes: [], id, display_name: 'Price-' + id, owned_by:'Vendor', context_tier_pricing:id==='a/b'?{threshold_tokens:100,input_multiplier:2}:null, cost:{input:1,output:id==='a/b'?2:5}, output_modalities:['text']})).join('\n')
  t.mock.method(globalThis, 'fetch', async () => new Response(prices))
  const storage = new Map(), tools = new Map()
  let rpc, panel
  const ids = ['teamorouter','other']
  const rows = ids.map(id => ({provider:{id, name:id, activation:'enabled'}, models:[{id:'a/b', name:'Local model',providerID:id, enabled:true}]}))
  const registry = list => ({transform(fn) { fn({list, update(){}}); return {dispose(){}} }, reload(){}, list:()=>({data:rows.map(r=>r.provider)})})
  const dispose = await plugin.setup({
    storage, provider:registry(()=>rows), model:registry(()=>rows.flatMap(r=>r.models)),
    event:{subscribe:async function*(){}}, rpc:{register(def,methods){assert.equal(def.id,'model-hub');rpc=methods}},
    tool:{transform(fn){fn({namespace(){},add(tool){tools.set(tool.name,tool)}})}},
  })
  t.after(dispose)
  assert.equal(tools.size,11)
  const rank = async () => (await tools.get('best_value').execute({availableOnly:true},{})).content
  assert.match(await rank(),/Price-a\/b/)
  assert.doesNotMatch(await rank(),/Price-missing/)
  const source = stripTypeScriptTypes(readFileSync(new URL('./gui/init.ts',import.meta.url),'utf8'))
  const setup = Function('plugin','ui',source.replace(/^import .*$/gm,'').replace('export default','return'))(
    {defineWindow:fn=>fn},new Proxy({}, {get:(_,kind)=>(props,children)=>({kind,props,children})}))
  const signal = {Connect(){},Version:()=>1,Fire(){}}
  const services = {Server:{Connected:signal, RpcAsync:async (id,method,input)=>({ok:true,json:{output:await rpc[method](input,{})}})},Store:{Value:()=>({Get:()=> 'en',Changed:signal,Version:()=>1})}}
  setup({GetService:key=>services[key],CreateSignal:()=>signal,CreateEditor:()=>({Text:()=>'',Changed:signal,Version:()=>1}),AddPanel:p=>panel=p,AddMenuItem(){},AddCommand(){}})
  const flush = ()=>new Promise(resolve=>setImmediate(resolve))
  await flush()
  function render(){
    const nodes=[]
    function walk(node){if(!node?.kind)return;nodes.push(node);if(Array.isArray(node.children))node.children.forEach(walk)}
    walk(panel.render({Memo:(_,__,fn)=>fn()},{width:440}))
    return nodes
  }
  const catalog=render()
  assert.equal(catalog.filter(n=>String(n.props).includes('↑ $1')).length,1)
  catalog.find(n=>n.props?.label==='Model Hub').props.onChange({value:'analysis'})
  const canvas = () => render().find(n=>n.kind==='canvas').props
  const dots = () => canvas().shapes.filter(s=>s.kind==='circle')
  const unpriced = render().filter(n=>n.kind==='canvas')[1].props
  assert.equal(unpriced.shapes.length,1)
  unpriced.onPointerDown({nx:0.01,ny:0.5,button:'right'})
  await flush()
  assert.deepEqual((await rpc.list()).disabledModels,['other/a/b'])
  unpriced.onPointerDown({nx:0.01,ny:0.5,button:'right'})
  await flush()
  assert.deepEqual((await rpc.list()).disabledModels,[])
  const red = dots().find(s=>s.fill?.props==='#ef4444')
  assert.ok(red && !red.stroke)
  const pointer = {button:'right', nx:red.center[0]/640, ny:red.center[1]/420}
  canvas().onPointerDown(pointer)
  await flush()
  assert.deepEqual((await rpc.list()).disabledModels,['teamorouter/a/b'])
  assert.ok(dots().some(s=>s.fill?.props==='#ef444455' && !s.stroke))
  assert.ok(!render().some(n=>n.props?.key==='f:teamorouter/a/b'))
  canvas().onPointerDown(pointer)
  await flush()
  assert.deepEqual((await rpc.list()).disabledModels,[])
  const filter = () => render().find(n=>n.props?.text==='No long-context surcharge').props
  filter().onChange({checked:true})
  assert.equal(dots().length,1)
  assert.ok(!dots().some(s=>s.fill?.props==='#ef4444'))
  filter().onChange({checked:false})
  render().find(n=>n.props?.key==='f:teamorouter/a/b').props.onPress()
  render().find(n=>n.props?.label==='Enabled in OpenCode: Price-a/b · vendor').props.onChange({checked:false})
  await flush()
  assert.deepEqual((await rpc.list()).disabledModels,['teamorouter/a/b'])
  assert.equal((await rpc.list()).providers.find(p=>p.id==='other').models[0].enabled,true)
  assert.doesNotMatch(await rank(),/Price-a\/b/)
  await rpc.reset()
  assert.match(await rank(),/Price-a\/b/)
  await rpc.setProvider({providerID:'teamorouter',enabled:false})
  assert.doesNotMatch(await rank(),/Price-a\/b/)
})
