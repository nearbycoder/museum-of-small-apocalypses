import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame,S,A,Q} from './util.mjs'
import {combinations} from '../docs/play/studies.js'

const read=name=>JSON.parse(readFileSync(new URL('../docs/'+name+'.json',import.meta.url)))
const pairs=read('guide-pairs'),{upgrades}=read('upgrades')
test('each published combo references two different stable study IDs',()=>{
  assert.equal(pairs.length,3)
  for(const [idx,{name,ids,tip}] of pairs.entries()){
    assert.deepEqual([name,ids,tip],[combinations[idx].name,combinations[idx].ids.map(String),combinations[idx].tip])
    assert.equal(ids.length,2)
    assert.notEqual(...ids)
    for(const id of ids)assert.equal(upgrades.filter(u=>u.id===id).length,1)
  }
})
function scenario(){
  const game=newGame(),s=game.state,q=game.read.bind(game)
  const act=(...args)=>assert.ok(game.act(...args),'failed '+args)
  const buy=(...ids)=>ids.forEach(id=>act(A.BUY,id))
  act(A.TURN);game.step(6);act(A.POUR,0,1);game.step(210)
  buy(0)
  const checked=index=>{
    for(const id of pairs[index].ids)assert.ok(s[S.RESEARCH+Number(id)]>0)
    assert.ok(game.valid())
  }
  const expand=()=>{
    game.step(1150)
    act(A.FILE,0);act(A.FILE,1);act(A.OPEN);act(A.OPEN)
    act(A.LEND,2,1)
    game.step(1400);act(A.OPEN)
    game.step(6500)
    for(let i=0;i<5;i++)act(A.FILE,i)
  }
  return {game,s,q,buy,act,expand,checked}
}
test(pairs[0].name,()=>{
  const {game,s,act,buy,checked}=scenario()
  buy(1,2);act(A.LINK,0,2)
  assert.equal(s[S.LENS],1)
  const other=game.copy()
  assert.ok(other.act(A.TOGGLE,S.AUTO_TURN))
  game.step(300);other.step(300)
  assert.ok(s[S.AUTO]>other.state[S.AUTO])
  assert.ok(s[S.WOUND]>=10)
  checked(0)
})
test(pairs[1].name,()=>{
  const {game,s,q,buy,act,expand,checked}=scenario()
  expand()
  buy(36,37,39)
  act(A.SPEED,0,1);game.step(30)
  assert.equal(s[S.BANK],7.5)
  act(A.SPEED,1,2)
  const before=q(Q.PACE,1)
  buy(41)
  assert.equal(q(Q.PACE,1),before+1)
  assert.ok(q(Q.COOL,0)===.5)
  checked(1)
})
test(pairs[2].name,()=>{
  const {s,q,buy,act,expand,checked}=scenario()
  expand()
  buy(1,3,12,13,14,15,16,17,18,19,20,21,22,23,72)
  act(A.LINK,2,4);act(A.LINK,3,3)
  assert.equal(q(Q.RESONANCE,3,2),0)
  buy(74)
  assert.equal(q(Q.RESONANCE,3,2),1)
  assert.equal(q(Q.RESONANCE,2,3),1)
  const before=s[S.AGE+4]
  act(A.POUR,3,2);act(A.POUR,2,3)
  assert.equal(s[S.AGE+4]-before,10)
  assert.equal(s[S.CYCLES],2)
  checked(2)
})
