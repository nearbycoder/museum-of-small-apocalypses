// Plays by calling the same exported actions as a human. No writes to WASM
// memory, injected resources or faster clocks. An action interval models the
// time spent reading and deciding. The trace can be replayed for screenshots.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {newGame, S, A, Q} from './util.mjs'

export const plans = {
  courier: [0,1,3,2,4,6,3,3,7,5,11,12,14,16,18,24,26,28,27,48,49,51,53,55,57,60,62,64,68,72,74,76,78,80,82,83,84,85],
  society: [24,25,26,28,0,1,3,27,29,31,28,28,30,32,34,33,35,3,3,48,49,51,53,55,57,60,62,64,68,72,74,76,84,86,88,90,92],
  time: [0,1,12,24,26,2,4,6,3,48,50,52,54,36,37,38,39,40,42,44,46,41,43,45,47,72,74,76,78,60,62,64,68,84,85,87,89],
  leisurely: [0,1,2,3,4,6,24,26,28,30,32,48,49,51,53,55,57,12,14,16,18,60,62,64,68,36,37,38,39,40,42,44,72,74,76,84]
}
export function journey(strategy='courier', {interval=strategy==='leisurely'?15:4, post=true, exhaust=false, log=false, checkpoint=()=>{}, limit=30000}={}) {
  const sim = newGame(), s = sim.state
  const q = sim.read.bind(sim), lv = i=>s[S.RESEARCH+i]
  const marks={}, events=[], frames={}, trace=[]
  const plan = plans[strategy].slice()
  // Add the interleaved lines needed before selected late studies.
  if (strategy==='courier') plan.splice(10, 0, 8,9,10)
  if(strategy==='society') plan.splice(plan.indexOf(33),0,33)
  const mark = name=>{
    marks[name] ??= s[S.ELAPSED]
    frames[name] ??= sim.snapshot()
    if(log) console.log(s[S.ELAPSED], name, Math.round(s[S.MONEY]), Math.round(q(Q.INCOME)), q(Q.NODES),q(Q.DISCOVERIES))
    checkpoint(name,sim)
  }
  let nextCheck=0
  const doIt = (op,a=0,b=0)=>{
    if(!sim.act(op,a,b)) return false
    assert.ok(sim.valid(), 'bad state after '+[op,a,b])
    trace.push([s[S.ELAPSED],op,a,b])
    if(op===A.BUY) {
      if(!marks.study) mark('study')
      if(a===1) mark('pip')
    }
    if(op===A.OPEN) mark('globe'+s[S.COUNT])
    if(op===A.LINK && !marks.link) mark('link')
    if(op===A.FILE && !marks.file) mark('file')
    if(op===A.MELD && !marks.meld) mark('meld')
    if(op===A.LEND && !marks.loan) mark('loan')
    if(op===A.AGAIN && !marks.rerun) mark('rerun')
    if(op===A.POUR && !marks.thaw) mark('thaw')
    if(op===A.UNPACK) mark('replica')
    return true
  }
  function wait(sec=interval) {
    sim.step(2*sec)
    if(!marks.delivery && s[S.AUTO]) mark('delivery')
    if(!marks.loop && s[S.CYCLES]) mark('loop')
    if(log && s[S.ELAPSED]>=nextCheck) {
      nextCheck+=300
      console.log('at', s[S.ELAPSED],s[S.COUNT], q(Q.MISSING), q(Q.NODES),q(Q.DISCOVERIES),q(Q.LAWS),Math.round(s[S.MONEY]),'next',plan[0])
    }
  }
  mark('start')
  doIt(A.TURN); wait(3); doIt(A.POUR,0,1); wait()
  for(let step=0;s[S.ELAPSED]<limit && !s[S.REPLICA];step++,wait()){
    const n=s[S.COUNT]
    const worlds=Array.from({length:n},(_,i)=>i)
    if(!sim.valid()) throw Error('invalid at '+s[S.ELAPSED])
    if(n===8?doIt(A.UNPACK):doIt(A.OPEN)) continue
    if(!s[S.LOANS] && q(Q.LAWS)) {
      const i=worlds.find(i=>s[S.SEAL+i])
      if(doIt(A.LEND,(i+1)%n,i+1)) continue
    }
    for(const i of worlds) {
      if(s[S.AGE+i]<q(Q.DURATION,i)) continue
      if(!s[S.SEAL+i]) {doIt(A.FILE,i); continue}
      if(!s[S.FUSIONS] && n>=3 && doIt(A.MELD,i,n-1===i?0:n-1)) continue
      if(!s[S.RERUNS] && n>=3 && doIt(A.AGAIN,i,lv(51)?2:0)) continue
      doIt(A.FILE,i)
    }
    if(s[S.AUTO_ARCHIVE] && !s[S.FUSIONS]) doIt(A.TOGGLE,S.AUTO_ARCHIVE)
    if(n>=3 && step%3===0){
      for(let c=0;c<8;c++) if(q(Q.MATCH,c)===1) {doIt(A.SUBMIT,c); break}
    }
    if(lv(26) && s[S.GALA_WAIT]===0) doIt(A.PARTY)
    if(lv(1) && q(Q.RUNS)<q(Q.SERVICE)){
      const i=worlds.find(i=>s[S.ROUTE+i]===0)
      if(i!=null && doIt(A.LINK,i,i===0?2:i===1?1:i)) continue
    }
    if(n>2 && s[S.FUSIONS] && s[S.AUTO_ARCHIVE]===0 && lv(53) && q(Q.DISCOVERIES)>=12) doIt(A.TOGGLE,S.AUTO_ARCHIVE)
    if(lv(27)){
      const i=worlds.find(i=>s[S.PATRON+i]===0)
      if(i!=null) doIt(A.HIRE,i,lv(31)&&i<4?i+1:2)
    }
    if(lv(37)) {
      for(const i of worlds) {
        const speed=i===n-1?q(Q.CAP_TIME):lv(47)?3:1
        if(s[S.TIME+i]!==speed) doIt(A.SPEED,i,speed)
      }
    }
    if(lv(24)&&s[S.LENS]!==n) doIt(A.FOCUS,n)
    if(s[S.CHALLENGE]===0 && n>=5 && q(Q.DISCOVERIES)<12 && lv(51)) {
      for (const i of worlds) {
        if(!s[S.SEAL+i] || s[S.AGE+i]!==q(Q.DURATION,i)) continue
        const k=[0,1,2,3].find(k=>!s[S.FOUND+i*4+k])
        if(k!==undefined) doIt(A.AGAIN,i,k)
      }
    }
    if(plan.length){
      const idx=plan.findIndex(id=>q(Q.REASON,id)===0 && (n===2 || q(Q.COST,id)<q(Q.PRICE)*0.55))
      if(idx>-1&&doIt(A.BUY,plan[idx])){plan.splice(idx,1);continue}
    }
    if(step%4===0 && !lv(6)) doIt(A.TURN,n-1)
    // Target a late world, or deliberately vary ingredients for the library.
    let target=n-1
    if(step%3===0 && q(Q.DISCOVERIES)<12) target=worlds.find(i=>s[S.SEAL+i] && !s[S.FOUND+i*4+1])??target
    const source=target===0?1:target-1
    if(step%5===2 && n>=3 && q(Q.DISCOVERIES)<12){
      const other=worlds.find(i=>i>0 && i<n-1 && !s[S.FOUND+i*4+2])
      if(other!=null && doIt(A.POUR,other+1,other)) continue
    }
    if(step%2===1 || n>=7) doIt(A.POUR,source,target)
    if(q(Q.MISSING)===9 && !s[S.CYCLES]){doIt(A.POUR,1,0);doIt(A.POUR,0,1)}
    if(q(Q.MISSING)===11 && step%8===0){
      const id=worlds.find(i=>!s[S.FOUND+i*4] && s[S.ROUTE+(i+1)%n]===i+1)
      if(id!=null)doIt(A.LINK,(id+1)%n,0)
    }
  }
  assert.ok(s[S.REPLICA], 'campaign stalled '+JSON.stringify({strategy,marks,money:s[2],nodes:q(Q.NODES),missing:q(Q.MISSING),found:s.slice(S.FOUND,S.FOUND+32)}))
  doIt(A.STRIKE);assert.equal(s[S.REPLICA],1)
  for(const [i,d] of [1,6,8].entries()){wait();doIt(A.INLAY,i,d)}
  for(const i of [0,2,2]){wait();doIt(A.DIAL,i)}
  wait();doIt(A.STRIKE);wait();doIt(A.LEAVE)
  assert.equal(s[S.WON],1)
  mark('ending')
  if(post) {
    for(let mode=1;mode<=4;mode++){
      assert.ok(doIt(A.ACCEPT,mode))
      const i=s[S.TARGET]
      if(mode===1){
        doIt(A.CHARTER,2)
        for(let k=0;k<8;k++)doIt(A.LINK,k,0)
        doIt(A.LINK,i-1,i+1);doIt(A.LINK,i+1,i+1)
      }
      if(mode===2){doIt(A.CHARTER,1);doIt(A.LEND,i,s[S.SPECIAL]+1)}
      if(mode===3){doIt(A.CHARTER,3);doIt(A.LINK,i,0)}
      if(mode===4){doIt(A.CHARTER,1);doIt(A.TOGGLE,S.COURIER)}
      for(let t=0;t<1200;t+=interval){
        if(doIt(A.CLAIM))break
        const from=i===0?1:i-1
        if(mode===2 && !s[S.WIND+i])doIt(A.TURN,i)
        if(mode===3)doIt(A.POUR,i,from)
        else doIt(A.POUR,from,i)
        if(mode===4){doIt(A.POUR,i,from);doIt(A.POUR,from,i)}
        if(s[S.AGE+i]>=q(Q.DURATION,i))doIt(A.FILE,i)
        wait()
      }
      assert.equal(s[S.LEVEL],mode,'tour '+mode+' stalled')
      mark('tour'+mode)
      if(mode===4){doIt(A.CHARTER,0);doIt(A.TOGGLE,S.COURIER)}
    }
  }
  if(exhaust){
    for(let t=0;t<4000 && q(Q.NODES)<96;t++){
      for(let id=0;id<96;id++)if(!lv(id)&&q(Q.REASON,id)===0)doIt(A.BUY,id)
      wait(15)
    }
    assert.equal(q(Q.NODES),96)
    mark('all')
  }
  return {marks,trace,frames,sim,events}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const strategy of Object.keys(plans)){
    const {marks,trace}=journey(strategy,{log:process.argv.includes('-v'),exhaust:true})
    console.log(strategy,marks,'actions',trace.length)
  }
}

export function endowment(){
  const {sim}=journey('society',{exhaust:true})
  for(let i=0;i<8;i++)assert.ok(sim.act(A.DISMANTLE,i))
  assert.ok(sim.valid())
  return sim
}
