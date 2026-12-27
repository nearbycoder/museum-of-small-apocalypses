// A deliberate, hands-off run for the browser QA driver. Each command here
// must also be completed through the production UI in each input modality.
import assert from 'node:assert/strict'
import {newGame,S,A,Q} from './util.mjs'
export function publicPath(){
  const sim=newGame(),s=sim.state,q=sim.read.bind(sim),log=[],marks={}
  let elapsed=0
  const act=(command,a=0,b=0)=>{
    assert.ok(sim.act(command,a,b),'action '+[command,a,b]+' at '+s[S.ELAPSED]+' with '+s[S.MONEY]+' missing '+q(Q.MISSING))
    assert.ok(sim.valid(),'invalid state')
    log.push({elapsed,command,a,b,state:sim.snapshot()})
    elapsed=0
  }
  const wait=seconds=>{elapsed+=seconds;sim.step(seconds*2)}
  const until=condition=>{
    let t=0
    while(!condition()){
      if(++t>3600)throw Error('stuck at '+JSON.stringify([log.length,q(Q.MISSING),q(Q.DISCOVERIES),s[S.COUNT],s[S.MONEY]]))
      wait(1)
    }
  }
  const study=i=>{until(()=>q(Q.REASON,i)===0);act(A.BUY,i)}
  const file=(i,command=A.FILE,b=0)=>{until(()=>s[S.AGE+i]>=q(Q.DURATION,i));act(command,i,b)}
  const checkout=()=>{until(()=>q(Q.MISSING)===0);act(A.OPEN)}
  const pour=(i,j)=>{until(()=>q(Q.PROOF,i,j));act(A.POUR,i,j)}
  const mark=label=>{marks[label]=s[S.ELAPSED]}
  act(A.TURN,0)
  wait(3);pour(0,1)
  study(0);mark('firstPurchase')
  study(1);act(A.LINK,0,2);mark('route')
  study(2)
  file(0);file(1)
  checkout()
  act(A.LEND,2,1)
  act(A.SKETCH,0);act(A.SWAP,0,1);act(A.INSTALL,0)
  study(3);act(A.LINK,1,1)
  study(24);act(A.FOCUS,3)
  until(()=>q(Q.MATCH,3)===1);act(A.SUBMIT,3)
  file(0,A.MELD,1)
  checkout()
  file(1,A.AGAIN)
  study(25);act(A.HIRE,2,1)
  file(2)
  study(26);act(A.PARTY)
  study(28)
  checkout()
  file(3)
  study(30);study(32)
  study(48);study(49);study(51);study(53)
  study(55);study(57)
  checkout()
  for(const i of [4,5])pour(i-1,i)
  checkout()
  study(36);act(A.SPEED,1,1)
  study(37);act(A.SPEED,6,2)
  pour(5,6)
  checkout()
  mark('wholeCabinet')
  act(A.FOCUS,8)
  pour(6,7)
  until(()=>q(Q.MISSING)===0)
  act(A.UNPACK)
  act(A.STRIKE)
  act(A.INLAY,0,1);act(A.INLAY,1,6);act(A.INLAY,2,8)
  act(A.DIAL,0);act(A.DIAL,2);act(A.DIAL,2)
  act(A.STRIKE)
  act(A.LEAVE);mark('ending')
  act(A.ACCEPT,1)
  act(A.CHARTER,2)
  act(A.LINK,0,0);act(A.LINK,1,0)
  act(A.LINK,2,4);act(A.LINK,4,4)
  until(()=>q(Q.CONTRACT_MET)&&q(Q.RUSH)>=s[S.GOAL])
  act(A.CLAIM)
  mark('firstTour')
  return {log,marks}
}
