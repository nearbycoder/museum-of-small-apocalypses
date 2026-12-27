// Isolated A/B tests. Campaign reachability and price tests use only earned
// states in simulation.test.mjs. Here a fixture holds everything else equal
// and turns one study on, to detect an inert or incorrectly wired effect.
import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,S,A,Q} from './util.mjs'
import {studies} from '../docs/play/studies.js'

const set=(s,...ids)=>{for(const id of ids)s[S.RESEARCH+id]=1}
const wind=s=>{s[S.WIND]=10}
const full=s=>{s[S.STOCK]=16}
const link=s=>{set(s,1);s[S.ROUTE]=2}
const loop=s=>{link(s);s[S.ROUTE+1]=1}
const gala=s=>{set(s,26);s[S.GALA_WAIT]=0}
const ripe=s=>{s[S.AGE]=95}
const bank=s=>{s[S.BANK]=120}
const boxes=s=>{for(let i=0;i<8;i++)s[S.SEAL+i]=1}
const field=k=>(s)=>s[k]
const step=(k,t=1)=>(s,g)=>{g.step(t);return s[k]}
const read=(k,i=0,j=0)=>(s,g)=>g.read(k,i,j)
const action=(op,a=0,b=0)=>(s,g)=>g.act(op,a,b)
const after=(op,a,b,k)=>(s,g)=>{g.act(op,a,b);return s[k]}
const omit=()=>{}
const probes=[
  [wind,read(Q.OUTPUT)], [omit,action(A.LINK,0,2)],
  [s=>{s[S.LENS]=1;s[S.AUTO_TURN]=1},step(S.WIND)], [link,read(Q.SERVICE)],
  [omit,after(A.TURN,0,0,S.WIND+1)], [s=>{link(s);set(s,68)},action(A.FORK,0,3)],
  [s=>{set(s,2);s[S.AUTO_TURN]=1},step(S.WIND+2)], [omit,read(Q.INTERVAL)],
  [omit,after(A.TURN,0,0,S.AGE)], [link,action(A.DISPATCH)],
  [s=>set(s,4),after(A.TURN,0,0,S.WIND+6)], [s=>{link(s);s[S.AUTO]=3},step(S.AGE+1)],
  [omit,read(Q.OUTPUT)], [omit,read(Q.OUTPUT,3)],
  [omit,read(Q.OUTPUT,2)], [omit,read(Q.DOSE)],
  [omit,read(Q.STEP,0,1)], [s=>{wind(s);full(s)},step(S.WIND)],
  [s=>{s[S.WIND+1]=2},after(A.POUR,0,1,S.STOCK+1)], [omit,read(Q.STEP,3,4)],
  [omit,read(Q.STEP,1,7)], [full,read(Q.STEP,0,1)],
  [s=>{s[S.LAW]=5},read(Q.OUTPUT)], [omit,after(A.POUR,0,1,S.AGE+4)],
  [omit,read(Q.GUESTS)], [omit,action(A.HIRE,0,1)],
  [omit,action(A.PARTY)], [omit,action(A.HIRE,0,2)],
  [omit,read(Q.INCOME)], [omit,action(A.HIRE,0,3)],
  [gala,after(A.PARTY,0,0,S.GALA)], [omit,action(A.HIRE,0,4)],
  [s=>{gala(s);s[S.BANK_AUTO]=1},step(S.GALA)], [s=>{for(let i=1;i<=4;i++)s[S.PATRON+i]=i},read(Q.PACE)],
  [gala,after(A.PARTY,0,0,S.WIND)], [s=>{s[S.LENS]=1},read(Q.OUTPUT)],
  [omit,action(A.SPEED,0,1)], [omit,action(A.SPEED,0,2)],
  [ripe,after(A.FILE,0,0,S.BANK)], [omit,action(A.SPEED,0,3)],
  [omit,read(Q.BANK_CAP)], [s=>{bank(s);s[S.TIME]=2;s[S.TIME+1]=1},read(Q.PACE)],
  [bank,action(A.RELEASE)], [s=>{s[S.TIME]=1},read(Q.OUTPUT)],
  [omit,step(S.BANK,16)], [s=>{bank(s);s[S.TIME]=2},step(S.BANK)],
  [bank,action(A.TRAIN)], [s=>{s[S.TIME]=3},read(Q.PACE)],
  [omit,read(Q.LOOT)], [ripe,after(A.AGAIN,0,0,S.AGE)],
  [s=>{boxes(s);s[S.LAW]=3},after(A.LEND,1,3,S.LAW)], [ripe,action(A.AGAIN,0,2)],
  [s=>{s[S.LAW]=3},read(Q.GUESTS)], [s=>{ripe(s);boxes(s);s[S.AUTO_ARCHIVE]=1},step(S.ARCHIVES)],
  [ripe,after(A.MELD,0,1,S.AGE+1)], [ripe,after(A.FILE,0,0,S.AGE)],
  [s=>{s[S.LAW]=3;s[S.LAW+1]=4},read(Q.PACE)], [s=>{set(s,53);ripe(s);s[S.AUTO_ARCHIVE]=1},step(S.ARCHIVES)],
  [s=>{s[S.LAW]=3;s[S.FUSED]=4},read(Q.LOOT)], [s=>{ripe(s);s[S.ELAPSED]=89.5},step(S.MONEY)],
  [omit,read(Q.LIMIT)], [omit,action(A.VALVE,1)],
  [omit,read(Q.NEAR,0,7)], [omit,read(Q.INTEREST)],
  [omit,read(Q.NEAR,0,2)], [full,action(A.DISCHARGE)],
  [omit,action(A.SET_RESERVE,0,5)], [omit,action(A.VALVE,2)],
  [omit,read(Q.NEAR,0,6)], [s=>{bank(s);s[S.OVERFLOW]=1;full(s)},step(S.MONEY)],
  [s=>{full(s);s[S.STOCK+1]=0},step(S.STOCK+1)], [s=>{full(s);s[S.OVERFLOW]=1},step(S.MONEY)],
  [loop,read(Q.REWARD,0,1)], [loop,read(Q.PRESSURE,0,1)],
  [s=>{s[S.ROUTE+3]=5;s[S.ROUTE+4]=4},read(Q.RESONANCE,4,3)], [s=>{s[S.PARADOX]=20},action(A.VENT)],
  [s=>{s[S.STREAK]=3},read(Q.STEP,0,1)], [s=>{s[S.TIME]=1;s[S.PARADOX]=20},step(S.PARADOX)],
  [s=>{s[S.ROUTE+1]=3;s[S.FORWARD]=1},after(A.POUR,0,1,S.AGE+2)], [s=>{loop(s);s[S.PARADOX]=90},after(A.POUR,0,1,S.BANK)],
  [omit,after(A.POUR,0,1,S.CHAIN_LEFT)], [s=>{loop(s);s[S.RELIEF]=1;s[S.PARADOX]=70},after(A.POUR,0,1,S.PARADOX)],
  [s=>{s[S.STREAK]=4},after(A.POUR,0,1,S.WIND)], [s=>{s[S.PARADOX]=50},read(Q.PACE)],
  [omit,read(Q.PACE)], [ripe,after(A.FILE,0,0,S.MONEY)],
  [s=>{s[S.COMMISSIONS]=2},read(Q.GUESTS)], [omit,after(A.TURN,0,0,S.BANK)],
  [omit,read(Q.OFFLINE)], [ripe,after(A.FILE,0,0,S.GALA)],
  [omit,after(A.SUBMIT,0,0,S.BONUS)], [s=>{s[S.ELAPSED]=59.5;s[S.AGE+7]=150},step(S.AGE+7)],
  [omit,read(Q.INCOME)], [s=>{s[S.AGE+1]=100},read(Q.STEP,0,1)],
  [s=>{s[S.WON]=1;s[S.PATRON]=3},read(Q.GUESTS)], [s=>{s[S.CHALLENGE]=3},read(Q.OUTPUT)]
]
assert.equal(probes.length,studies.length)
for(const [id,[prepare,probe]] of probes.entries())test('effect '+(id+1)+' • '+studies[id][0],()=>{
  const g=newGame(), s=g.state
  s[S.COUNT]=8
  s[S.STARTED]=1
  s[S.TICKET]=1
  for(let i=0;i<8;i++)s[S.STOCK+i]=10
  prepare(s)
  const learned=g.copy()
  set(learned.state,id)
  const before=probe(s,g), after=probe(learned.state,learned)
  assert.notEqual(before,after)
})
