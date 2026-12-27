import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,S,A,Q} from './util.mjs'
import {journey,endowment} from './campaign.mjs'
import {exhibits,commissions} from '../docs/play/catalog.js'
import {studies} from '../docs/play/studies.js'

// All samples below begin with an empty save. Reach a well-equipped cabinet
// by playing, then spend the earned refund again to test every possible rank.
test('advance quotes agree with the desk and leave every original field intact',()=>{
  const g=newGame()
  g.act(A.TURN);g.step(6);g.act(A.POUR,0,1)
  const first=g.snapshot()
  assert.equal(g.read(Q.REASON,0),7)
  assert.equal(g.quote(0,Q.GUESTS),g.read(Q.GUESTS)+1)
  assert.ok(g.quote(0,Q.INCOME)>g.read(Q.INCOME))
  assert.ok(g.quote(0,Q.OUTPUT)>g.read(Q.OUTPUT))
  assert.equal(g.quote(1,Q.SERVICE),0) // still locked by its parent
  assert.equal(g.quote(96,Q.GUESTS),0)
  assert.deepEqual(g.snapshot(),first)
  assert.equal(g.act(A.BUY,0),false)
  const sim=endowment()
  let ranks=0,repeatable=0
  const fields=[Q.SERVICE,Q.INCOME,Q.GUESTS,Q.INTERVAL,Q.DOSE,Q.BANK_CAP,Q.LIMIT,Q.OFFLINE,Q.CAP_TIME,
    Q.MAX_PATRON,Q.OUTPUT,Q.PACE,Q.LOOT,Q.INTEREST,Q.NODES,Q.STEP,Q.REFUND,Q.REWARD,Q.COST]
  for(let i=0;i<studies.length;i++){
    const max=sim.read(Q.MAX_LEVEL,i)
    if(max>1)repeatable++
    for(let rank=0;rank<max;rank++){
      for(let j=0;j<12&&sim.read(Q.REASON,i)===7;j++)sim.step(600)
      assert.equal(sim.read(Q.REASON,i),0,studies[i][0])
      const before=sim.snapshot()
      const preview=fields.map(k=>sim.quote(i,k,0,1))
      assert.deepEqual(sim.snapshot(),before)
      assert.ok(sim.act(A.BUY,i))
      assert.deepEqual(fields.map(k=>sim.read(k,0,1)),preview)
      ranks++
    }
    assert.equal(sim.quote(i,Q.COST,i),sim.read(Q.COST,i))
  }
  assert.equal(repeatable,21)
  assert.equal(ranks,180)
  assert.ok(sim.valid())
})
test('returning the key releases the spotlight unless Visitors still operates it',()=>{
  const sim=endowment()
  for(const i of [0,2])assert.ok(sim.act(A.BUY,i))
  assert.equal(sim.state[S.LENS],1)
  assert.ok(sim.act(A.DISMANTLE,0))
  assert.equal(sim.state[S.LENS],0)
  for(const i of [24,0,2])assert.ok(sim.act(A.BUY,i))
  assert.ok(sim.act(A.FOCUS,4))
  assert.ok(sim.act(A.DISMANTLE,0))
  assert.equal(sim.state[S.LENS],4)
  assert.ok(sim.valid())
})
test('all 32 histories without Blank labels, all eight commissions and every relic',()=>{
  const {sim}=journey('society',{exhaust:true})
  const s=sim.state,q=sim.read.bind(sim)
  const act=(...args)=>assert.ok(sim.act(...args),'action '+args)
  assert.equal(q(Q.LAWS),8)
  // Dismantling Archives removes chosen prints. Reproduce every outcome
  // organically from a fresh edition, with only manual transfers.
  act(A.DISMANTLE,4)
  if(s[S.COURIER])act(A.TOGGLE,S.COURIER)
  const seen=new Set()
  for(let i=0;i<8;i++)sim.act(A.LINK,i,0)
  for(const [i,world] of exhibits.entries()){
    assert.ok(world.relic && world.law)
    for(const [k,[name,line]] of world.histories.entries()){
      sim.step(1600)
      act(A.FILE,i)
      assert.equal(s[S.POLICY+i],0)
      let source=q(Q.UNLOCK,i)
      if(k===2)source=(i+2)%8
      if(k===3)act(A.POUR,i,source)
      if(k!==0)act(A.POUR,source,i)
      assert.equal(s[S.PRINT+i],k,world.name+' → '+name)
      sim.step(1600)
      act(A.FILE,i)
      assert.equal(s[S.FOUND+i*4+k],1)
      assert.equal(s[S.HISTORY+i],k+1)
      assert.ok(line && !seen.has(name))
      seen.add(name)
      assert.ok(sim.valid())
    }
  }
  assert.equal(seen.size,32)
  assert.equal(q(Q.DISCOVERIES),32)
  for(const [i,to] of [2,1,4,3].entries())act(A.LINK,i,to)
  for(let i=0;i<4;i++)sim.act(A.HIRE,i,i+1)
  act(A.TOGGLE,S.COURIER)
  sim.step(300)
  for(let j=0;j<5;j++){sim.act(A.TRAIN);sim.step(30)}
  for(const [id,[name]] of commissions.entries()){
    if(q(Q.MATCH,id)!==2){
      assert.equal(q(Q.MATCH,id),1,name)
      act(A.SUBMIT,id)
    }
    assert.equal(q(Q.MATCH,id),2)
    assert.equal(sim.act(A.SUBMIT,id),false)
  }
  assert.equal(s[S.COMMISSIONS],8)
  assert.ok(sim.valid())
})
