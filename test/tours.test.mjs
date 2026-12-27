// Play a full rotation of every contract at maximum ranks. The strategies
// respond to the destination, regardless of where it lands on the rail.
import test from 'node:test'
import assert from 'node:assert/strict'
import {A,S,Q} from './util.mjs'
import {journey} from './campaign.mjs'

test('every tour visits all eight globes, and each variant works at full research',()=>{
  const {sim}=journey('time',{exhaust:true})
  const s=sim.state,q=sim.read.bind(sim)
  const act=(...args)=>assert.ok(sim.act(...args),'action '+args+' at tour '+s[S.LEVEL])
  for(let i=0;i<96;i++){
    while(s[S.RESEARCH+i]<q(Q.MAX_LEVEL,i)){
      for(let j=0;j<60&&q(Q.REASON,i)===7;j++)sim.step(400)
      act(A.BUY,i)
    }
  }
  for(let i=0;i<8;i++){
    sim.act(A.LEND,i,0);sim.act(A.LIFT,i)
    sim.act(A.LINK,i,0);sim.act(A.SPEED,i,3)
  }
  if(!s[S.AUTO_ARCHIVE])act(A.TOGGLE,S.AUTO_ARCHIVE)
  if(!s[S.COURIER])act(A.TOGGLE,S.COURIER)
  for(let m=1;m<=4;m++){
    const worlds=new Set()
    const start=s[S.LEVEL]
    let best=s[S.RECORDS+m-1]
    for(let n=0;n<8;n++){
      const idx=q(Q.TOUR,m)
      worlds.add(idx)
      const from=(idx+1)%8,second=(idx+7)%8
      const goal=q(Q.REQUIRED,m)
      const previous=s[S.LEVEL]
      act(A.ACCEPT,m)
      assert.equal(s[S.TARGET],idx)
      assert.equal(s[S.GOAL],goal)
      assert.equal(q(Q.RUSH),0)
      assert.equal(sim.act(A.CLAIM),false)
      if(n===0){
        sim.step(10)
        act(A.ACCEPT,0)
        assert.equal(s[S.LEVEL],previous)
        act(A.ACCEPT,m)
        assert.equal(q(Q.RUSH),0)
      }
      sim.act(A.CHARTER,[0,2,1,3,2][m])
      if(m===1){
        act(A.LINK,from,idx+1);act(A.LINK,second,idx+1)
      }else if(m===2){
        const loan=q(Q.TOUR_LAW,m)+1
        assert.notEqual(loan,idx+1)
        act(A.LEND,idx,loan)
      }else if(m===4){
        act(A.LINK,from,idx+1);act(A.LINK,idx,from+1)
      }
      for(let seconds=0;seconds<900;seconds++){
        if(sim.act(A.CLAIM))break
        if(m===2)sim.act(A.POUR,from,idx)
        if(m===3&&s[S.SENT+idx]<s[S.ORDER]+3)sim.act(A.POUR,idx,from)
        sim.step(2)
        assert.ok(sim.valid())
      }
      assert.equal(s[S.LEVEL],previous+1,'contract '+m+' at globe '+idx)
      assert.ok(s[S.RECORDS+m-1]<=best)
      best=s[S.RECORDS+m-1]
      if(m===2)act(A.LEND,idx,0)
      for(let i=0;i<8;i++)sim.act(A.LINK,i,0)
      assert.ok(sim.valid())
    }
    assert.equal(s[S.LEVEL],start+8)
    assert.equal(worlds.size,8)
  }
  assert.equal(s[S.LEVEL],36)
  assert.equal(s[S.RUN_RECORD],Math.min(...s.slice(S.RECORDS,S.RECORDS+4)))
})
