import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,S,A,Q,module} from './util.mjs'
import {plans,journey} from './campaign.mjs'
import {studies} from '../docs/play/studies.js'
import {encode,decode,Vault,PREFIX,settingsOf} from '../docs/play/storage.js'

test('freestanding module, zero imports, no missing bytecode bindings',()=>{
  assert.deepEqual(WebAssembly.Module.imports(module),[])
  const g=newGame()
  assert.ok(g.valid())
  assert.equal(g.state.length,S.LENGTH)
  assert.equal(g.step(1000),0)
  assert.equal(g.state[S.MONEY],0)
  assert.equal(g.act(A.TURN,1),false)
  assert.equal(g.act(A.POUR,0,1),false)
  assert.equal(g.act(A.TURN,0),true)
  assert.equal(g.act(A.TURN,0),false)
  g.step(6)
  assert.ok(g.act(A.POUR,0,1))
  assert.equal(g.state[S.TICKET],1)
  g.step(26)
  assert.equal(g.act(A.BUY,0),false)
  g.step(2)
  assert.equal(g.act(A.BUY,0),true)
  assert.equal(g.read(Q.NODES),1)
})
test('all strategies reach Room Zero and complete all four remixed tours',()=>{
  for(const key of Object.keys(plans)){
    const {sim,marks,trace}=journey(key)
    assert.ok(marks.thaw<6 && marks.study>=14 && marks.study<41)
    assert.ok(marks.delivery<150)
    assert.ok(marks.ending>600 && marks.ending<5400)
    assert.ok(marks.loop && marks.loan && marks.rerun && marks.meld)
    assert.equal(sim.state[S.LEVEL],4)
    assert.ok(sim.valid())
    assert.ok(trace.length>10)
  }
})
test('all studies live, all ranks purchasable by play, exact refunds',()=>{
  assert.equal(studies.length,96)
  assert.equal(new Set(studies.map(x=>x[0])).size,96)
  const {sim}=journey('society',{exhaust:true})
  const {state:s}=sim
  assert.equal(sim.read(Q.NODES),96)
  for(let id=0;id<96;id++){
    const cap=sim.read(Q.MAX_LEVEL,id)
    while(s[S.RESEARCH+id]<cap){
      let guard=0
      while(sim.read(Q.REASON,id)===7 && guard++<24)sim.step(600)
      const fee=sim.read(Q.COST,id),was=s[S.MONEY]
      assert.ok(sim.act(A.BUY,id),studies[id][0])
      assert.equal(s[S.MONEY],was-fee)
    }
    assert.equal(sim.act(A.BUY,id),false)
    assert.equal(sim.read(Q.REASON,id),1)
  }
  assert.ok(sim.valid())
  const before=s[S.MONEY]
  let total=before
  for(let i=0;i<8;i++){
    total+=sim.read(Q.REFUND,i)
    assert.ok(sim.act(A.DISMANTLE,i))
    assert.equal(sim.act(A.DISMANTLE,i),false)
    assert.ok(sim.valid(),i+' refund')
  }
  assert.ok(total>before && Math.abs(s[S.MONEY]-total)<.001)
  assert.equal(sim.read(Q.NODES),0)
  assert.equal(sim.read(Q.LAWS),8)
  assert.ok(sim.act(A.BUY,0))
})
test('postcards all require the right law, delivery and charter',()=>{
  const {sim}=journey('society',{exhaust:true})
  const {state:s}=sim
  for(let j=0;j<8;j++){sim.act(A.LINK,j,0);sim.act(A.LIFT,j);sim.act(A.LEND,j,0)}
  for(let i=0;i<8;i++){
    const src=sim.read(Q.CARD_SENDER,i),law=sim.read(Q.CARD_LAW,i),style=sim.read(Q.CARD_STYLE,i)
    sim.act(A.CHARTER,0)
    sim.step(240)
    assert.ok(sim.act(A.LEND,i,law+1))
    assert.ok(sim.act(A.POUR,src,i))
    assert.equal(s[S.CARDS+i],0)
    assert.ok(sim.act(A.CHARTER,style))
    if(style===2){
      assert.ok(sim.act(A.LINK,src,i+1))
      sim.step(22)
      assert.ok(sim.act(A.LINK,src,0))
    } else assert.ok(sim.act(A.POUR,src,i))
    assert.equal(s[S.CARDS+i],1,'postcard '+i)
    assert.ok(sim.valid())
  }
  assert.equal(sim.read(Q.SIGNATURE),8)
})
test('a paused preview can be discarded without disturbing the cabinet',()=>{
  const g=newGame()
  g.act(A.TURN)
  g.step(8)
  const fake=g.copy(), before=g.snapshot()
  assert.ok(fake.act(A.POUR,0,1))
  assert.deepEqual(g.snapshot(),before)
  const reward=g.read(Q.REWARD,0,1), gain=g.read(Q.STEP,0,1)
  assert.ok(g.act(A.POUR,0,1))
  assert.deepEqual(g.snapshot(),fake.snapshot())
  assert.equal(g.state[S.AGE+1],gain)
  assert.equal(g.state[S.LAST_GAIN],reward)
})
test('real clocks, seamless resumption and the offline ceiling',()=>{
  const sim=newGame()
  sim.act(A.TURN)
  sim.step(6)
  sim.act(A.POUR,0,1)
  sim.step(120)
  for(const k of [0,1])assert.ok(sim.act(A.BUY,k))
  assert.ok(sim.act(A.LINK,0,2))
  const text=encode(sim,{selected:1},1000)
  const item=decode(sim,text,86400000)
  assert.equal(item.recap.credited,3600)
  assert.ok(item.recap.deliveries>0)
  const real=sim.copy()
  real.step(7200)
  assert.deepEqual(item.data,real.snapshot())
  assert.equal(decode(sim,text,0).recap.credited,0)
  const paused=decode(sim,encode(sim,{paused:true},1000),86400000)
  assert.deepEqual(paused.data,sim.snapshot())
})
test('saves reject malformed, oversized, nonfinite and out-of-range data before mutation',()=>{
  const sim=newGame(), before=sim.snapshot(), item=JSON.parse(encode(sim))
  for(const corrupt of [null,'','{}','x'.repeat(48001),'{',JSON.stringify({...item,game:'other'}),JSON.stringify({...item,version:2}),JSON.stringify({...item,data:[0]})])assert.equal(decode(sim,corrupt),null)
  for(const [index,bad] of [[S.COUNT,9],[S.COUNT,1.1],[S.SLOT+1,0],[S.STOCK,-1],[S.ROUTE,256],[S.LAW,1],[S.AGE,200],[S.RESEARCH+11,1],[S.CHALLENGE,4],[S.WON,1],[S.EDICT,2],[S.ELAPSED,Infinity],[S.MONEY,NaN],[S.TARGET,1e13],[S.SEAL,0.2]]){
    const a=before.slice()
    a[index]=bad
    assert.equal(sim.restore(a),false,'index '+index)
    assert.deepEqual(sim.snapshot(),before)
  }
  assert.equal(settingsOf({music:3,mute:'true'}).music,1)
  assert.equal(settingsOf({mute:'true'}).mute,false)
})
test('alternating local saves recover and an explicit checkpoint can be restored',()=>{
  const data=new Map(), storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null}
  let now=1500
  const sim=newGame(),vault=new Vault(sim,storage,()=>now)
  assert.equal(vault.resume().empty,true)
  sim.act(A.TURN)
  assert.ok(vault.save({}))
  now+=100
  sim.step(8)
  vault.save({})
  assert.ok(vault.checkpoint({selected:1}))
  data.set(PREFIX+'b','{')
  sim.reset()
  assert.equal(vault.resume().recovered,true)
  assert.equal(sim.state[S.STARTED],1)
  assert.equal(sim.state[S.ELAPSED],0)
  const entry=vault.replace(vault.get('undo'),{})
  assert.equal(entry.meta.selected,1)
  assert.equal(sim.state[S.ELAPSED],4)
  const denied=new Vault(sim,{setItem(){throw Error('quota')},getItem(){throw Error('busy')}})
  assert.equal(denied.save({}),false)
  assert.ok(denied.failed)
})
test('actions tolerate bad ids, illegal actions do not mutate state, wasm stays bounded',()=>{
  const {sim}=journey('courier',{exhaust:true})
  const bytes=sim.wasm.memory.buffer.byteLength
  let x=19072
  const next=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x%n}
  for(let t=0;t<5000;t++){
    const before=sim.state.slice()
    const op=1+next(44)
    if(!sim.act(op,next(4)?next(11):4294967295,next(4)?next(12):4294967295))assert.deepEqual(sim.state,before)
    sim.step(next(7))
    assert.ok(sim.valid(),'random action '+op+' at '+t)
  }
  assert.equal(sim.wasm.memory.buffer.byteLength,bytes)
})

test('transaction totals, last assignments and active tour tickets are cross-checked',()=>{
  const {sim}=journey('courier',{exhaust:true})
  assert.ok(sim.act(A.ACCEPT,3))
  const before=sim.snapshot()
  const copy=newGame()
  assert.equal(copy.restore(before),true)
  for(const [index,bad] of [[S.AUTO,before[S.AUTO]+1],[S.TRANSFERS,before[S.TRANSFERS]+1],
    [S.MONEY,before[S.EARNED]+9999],[S.TURNS,.5],[S.STREAK,1000],[S.PULSE,90],
    [S.MAIL,77],[S.GOAL,0],[S.TARGET,(before[S.TARGET]+1)%8],[S.LAST_FROM,0],
    [S.COMMISSIONS,1+before[S.COMMISSIONS]],[S.TOTAL,.3],[S.ARCHIVES,before[S.ARCHIVES]+1],
    [S.NORTH,before[S.EAST]],[S.STAMP,3.7],[S.SIGNS,7],[S.RUN_INCOME,before[S.AUTO]+1]]){
    const badState=before.slice()
    badState[index]=bad
    assert.equal(copy.restore(badState),false,'bad field '+index)
    assert.deepEqual(copy.snapshot(),before)
  }
})
test('delayed storage events cannot overwrite a more recent writer or its checkpoint',()=>{
  const data=new Map(), storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null}
  const now=()=>14000, owner=new Vault(newGame(),storage,now)
  owner.resume()
  owner.sim.act(A.TURN)
  assert.ok(owner.save({}))
  const other=new Vault(newGame(),storage,now)
  other.resume()
  owner.sim.step(8);owner.sim.act(A.POUR,0,1)
  assert.ok(owner.save({})&&owner.checkpoint({}))
  const expected=Array.from(data)
  assert.equal(other.save({}),false)
  assert.equal(other.checkpoint({}),false)
  assert.equal(other.conflict,true)
  assert.deepEqual(Array.from(data),expected)
  other.resume()
  assert.equal(other.conflict,false)
  assert.equal(other.sim.state[S.TICKET],1)
})
test('a return after a refund and reversible layout changes always produces a playable save',()=>{
  const {sim}=journey('time',{exhaust:true})
  for(let id=0;id<8;id++){
    sim.act(A.SWAP,id,(id+5)%8)
    assert.ok(sim.act(A.DISMANTLE,id))
    const copy=newGame(),record=encode(sim,{},100)
    const returnVisit=decode(copy,record,1000*60*60*24)
    assert.ok(returnVisit,'department '+id)
    assert.ok(copy.restore(returnVisit.data))
    copy.step(14400)
    assert.ok(copy.valid())
  }
})
