// All camera positions originate in a normal playthrough. To change a shot,
// change the actions rather than setting a balance or editing a save.
import assert from 'node:assert/strict'
import {A,S,Q,newGame} from '../test/util.mjs'
import {publicPath} from '../test/path.mjs'
import {journey} from '../test/campaign.mjs'
import {advance} from '../test/browser-kit.mjs'

const {log}=publicPath()
const before=(op,id=0)=>{
  const g=newGame()
  for(const event of log){
    const {command,a,b,elapsed}=event
    g.step(2*elapsed)
    if(command===op&&a===id)return g
    assert.ok(g.act(command,a,b))
  }
  throw Error('No such event '+[op,id])
}
const shown=['welcome','eruption','departure','ticket','visitors']
const heard=[...shown,'pip','delivered','permanent','tide','loop']
const late=[...heard,'gravity','writing']
const choir=()=>{
  const g=before(A.OPEN),s=g.state,q=g.read.bind(g)
  const act=(...a)=>assert.ok(g.act(...a),'Choir: '+a)
  act(A.OPEN)
  g.step(800)
  act(A.OPEN)
  act(A.LINK,0,0)
  g.step(4200)
  const learn=k=>{
    for(let n=0;q(Q.REASON,k)===7&&n<20;n++)g.step(300)
    act(A.BUY,k)
  }
  for(const id of [3,3,4,6,12,13,14,15,16,17,18,19,20,21,22])learn(id)
  while(q(Q.REASON,23)===7)g.step(50)
  for(let i=0;i<4;i++)act(A.FILE,i)
  // Stagger the routes. The shot begins just before all three timers come due.
  for(let i=0;i<3;i++){act(A.LINK,i,i+2);g.step(1)}
  g.step(5)
  assert.ok(g.valid()&&s[S.MONEY]>=q(Q.COST,23))
  return g.snapshot()
}
const loan=before(A.LEND,2)
const shots=journey('courier',{exhaust:true}).frames
const regular={captions:false}
const studying=(dept,id)=>async ui=>{
  await ui.btn('studies')
  await ui.hit('#sheet [data-do="dept"][data-a="'+dept+'"]')
  await ui.hit('#sheet [data-do="study"][data-a="'+id+'"]')
}
const catalogue=before(A.UNPACK)
export const takes={
  press:{
    duration:7.8,full:true,crf:18,
    script:{10:ui=>ui.hit('.case[data-a="0"]'),108:ui=>ui.hit('.case[data-a="1"]')},
    stills:{0:'empty',35:'eruption',95:'hot',118:'ash',153:'thaw',229:'rail'}
  },
  welcome:{
    duration:16,full:true,
    script:{174:ui=>ui.hit('.case[data-a="0"]'),279:ui=>ui.hit('.case[data-a="1"]')},
    stills:{14:'welcome',192:'red',221:'explosion',290:'pour',436:'express'}
  },
  pip:{
    duration:5,state:before(A.BUY,1).snapshot(),meta:{seen:shown},options:regular,
    setup:studying(0,1),
    script:{17:ui=>ui.inSheet('buy'),46:ui=>ui.go('network'),78:ui=>ui.act(A.LINK,0,2)},
    stills:{12:'courier-study',40:'courier-hired',60:'courier-route',116:'delivery'}
  },
  choir:{
    duration:7+11/30,state:choir(),meta:{selected:3,seen:heard},options:regular,
    setup:studying(1,23),
    script:{49:ui=>ui.inSheet('buy'),83:ui=>ui.close()},
    stills:{24:'choir-study',67:'choir-unlocked',110:'swarm',154:'chorus',189:'chime'}
  },
  filing:{
    duration:4,state:before(A.FILE,0).snapshot(),meta:{seen:shown.concat('pip','delivered')},options:regular,
    script:{11:ui=>ui.btn('turn'),99:ui=>ui.act(A.FILE)},
    stills:{7:'ripe',42:'filing'}
  },
  loan:{
    duration:4,state:loan.snapshot(),meta:{seen:heard,selected:2},options:regular,
    setup:ui=>ui.btn('laws'),
    script:{32:ui=>ui.act(A.LEND,2,1),62:ui=>ui.close(),68:ui=>ui.btn('turn')},
    stills:{5:'library',49:'loan',111:'high-tide'}
  },
  hall:{
    duration:2.5,full:true,state:shots.globe8,meta:{seen:late,selected:6},options:regular,
    setup:async ui=>{await advance(ui.p,32000)},
    stills:{11:'gallery',54:'all-worlds'}
  },
  crate:{
    duration:8.5,state:catalogue.snapshot(),meta:{seen:late.concat('crate'),selected:6},options:regular,
    setup:ui=>ui.btn('goal'),
    script:{46:ui=>ui.act(A.UNPACK),150:ui=>ui.inSheet('mechanism'),194:ui=>ui.act(A.DIAL),216:ui=>ui.act(A.DIAL,1)},
    stills:{7:'mystery',89:'replica',180:'clock'}
  }
}
