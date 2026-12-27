import {Act as A,Q,S} from './engine.js'
import {exhibits as worlds,fmt,fixed,duration,roman,tours,charters} from './catalog.js'
import {script,speakerOf,poseOf} from './audio.js'
import {icon,pressed,disabled,B,go,apply,paper,choices,head,note,lead,eyebrow,money,meter,rule,cameo,sigil,list,row,check,face} from './print.js'
import {tabs} from './cabinet.js'
import {TAU,oval,stops,halo,burst,rand} from './worlds.js'
import {glassTexture} from './objects.js'

const morningTabs=d=>tabs(d,[['tours','Tours','trophy'],['charter','House rules','law'],['postcards','Postcards','letter'],['ending','The platform','train']])
const mirror='<canvas id="mirror" width="800" height="800" role="img" aria-label="A working replica of your own cabinet inside a clock with three interlocking rings"></canvas>'
const clues=[
  ['The hearth','What keeps a mountain burning?'],
  ['The latch','What lifts a city from its streets?'],
  ['The hands','What turns hours into sand?']
]
const wheel=['Outer','Middle','Inner']
const target=[3,1,2]
export const lines=keys=>keys.map(key=>B('voice',row(face(poseOf(key)),speakerOf(key),script[key],icon('sound')),0,0,'utterance',' data-voice="'+key+'"')).join('')
export function room(d){
  const {g}=d,{s,q}=g
  if(s[S.WON])return ending(d)
  if(s[S.REPLICA]===2){
    return paper('Eleven fifty-nine','clock','<div class="columns narrative"><div class="expand">'+mirror+'</div><div class="expand">'+eyebrow('The clock has stopped')+
      '<h3>The ticket is still warm.</h3>'+lead('A woman on the last train leans out of the carriage. She is wearing exactly the same coat as Ada.')+
      lines(['favor','letgo'])+choices(apply(A.LEAVE,0,0,icon('train')+' Let the minute go','cta'),'pile')+
      note('You keep your museum. Ada gets her morning.')+'</div></div>')
  }
  if(!d.mechanism){
    return paper('The last delivery','crate','<div class="columns narrative"><div class="expand">'+mirror+'</div><div class="expand">'+
      eyebrow('Exhibit 00 · Room Zero')+'<h3>Here you are, standing here.</h3>'+
      lead('The crate contains the museum. Inside it, you lift a tiny lid. Ada puts a hand over the clock.')+
      lines(['kit','minute','waiting'])+choices(B('mechanism',icon('clock')+' Examine the clock',0,0,'cta'),'pile')+'</div></div>')
  }
  const sockets=clues.map(([name,hint],j)=>{
    const pick=s[S.NORTH+j]-1,ok=q(Q.DIAL_OK,j+3)
    return B('socket','<span class="number">'+(ok?icon('tick'):roman[j])+'</span><span class="expand"><strong>'+name+'</strong><small>'+hint+'</small></span>'+
      (pick>=0?sigil(pick,worlds[pick].short):icon('plus')),j,0,'socket'+(ok?' aligned':''),pressed(d.socket===j))
  }).join('')
  const keys=worlds.map((w,k)=>apply(A.INLAY,d.socket,k+1,sigil(k,w.short),'law-key',pressed(s[S.NORTH+d.socket]===k+1)+' aria-label="Inlay '+w.law+' from '+w.name+'"')).join('')
  const controls=wheel.map((name,j)=>apply(A.DIAL,j,0,'<span>'+name+'</span><strong>'+s[S.RING+j]+' <small>/ '+target[j]+'</small></strong>'+(q(Q.DIAL_OK,j)?icon('tick'):icon('turn')),'wind-dial'+(q(Q.DIAL_OK,j)?' aligned':''),' aria-description="Turn '+name+' ring, at '+s[S.RING+j]+', target '+target[j]+'"')).join('')
  return paper('Room Zero','dial','<div class="puzzle"><div class="wheels">'+mirror+
    '<div class="dials">'+controls+'</div>'+
    note('Each turn moves this ring and the next. Inner leads to Outer. Match the second number on each dial, wrapping from 3 to 0.')+'</div>'+
    '<div class="sockets">'+head('Return three laws',q(Q.HOUR)+' / 6 aligned')+
    sockets+note('Select a socket, then fit one of your laws.')+'<div class="keys">'+keys+'</div>'+
    choices(apply(A.STRIKE,0,0,icon('bell')+' Strike midnight','cta')+apply(A.RESET_CLOCK,0,0,icon('undo')+' Reset','outline')+B('hint',icon('help')+' Hint',0,0,'inline'))+
    (d.hint?note(d.hint===1?'The three witnesses are fire, a floating city and a buried clock. Every dial must line up too.':
      'From reset, turn Outer once and Inner twice. Fit Cinder in the hearth, Upfall in the latch and Sands in the hands.','good'):
      s[S.TRIES]?note('Last strike · '+s[S.SIGNS]+' aligned. The museum is patient. Nothing was lost.'):'')+
    '</div></div>',B('story',icon('book')+' Ada’s story',0,0,'inline'),'large')
}
// A room within itself. The miniature uses the current, animated cabinet,
// including its real order, stored stock effects, visitors and couriers.
export function mirrorFrame(d,time){
  const canvas=d.el.querySelector('#mirror')
  if(!canvas)return
  const {g}=d,{s,q}=g
  d.glass??=glassTexture(620)
  const scene=g.stage.canvas,c=canvas.getContext('2d')
  const t=g.stage.still?0:time*.001
  const ring=(r,start,end,color,width)=>{
    c.strokeStyle=color;c.lineWidth=width
    c.beginPath();c.arc(0,0,r,start,end);c.stroke()
  }
  c.clearRect(0,0,800,800);c.save();c.translate(400,400)
  c.fillStyle='#091d1c';oval(c,0,0,373)
  halo(c,0,0,405,'#38eabc',.2)
  const gold=stops(c.createLinearGradient(-300,-240,300,210),[[0,'#ffd992'],[.16,'#97602c'],[.29,'#ffeda8'],[.6,'#926738'],[.85,'#eab257'],[1,'#6e431e']])
  const globe=(depth)=>{
    c.save()
    c.beginPath();c.arc(0,0,267,0,TAU);c.clip()
    c.fillStyle='#082421';c.fillRect(-270,-270,540,540)
    const w=scene.width,h=scene.height,ratio=Math.min(512/w,440/h)
    // Use the same architecture as the hall behind the smaller shelf.
    c.globalAlpha=.72;c.drawImage(g.stage.art.gallery,-390,-285,780,530);c.globalAlpha=1
    halo(c,0,110,280,'#91ecdf',.15)
    c.drawImage(scene,-w*ratio/2,-h*ratio/2-17,w*ratio,h*ratio)
    if(depth<3){
      c.save();c.translate(0,118);c.scale(.36,.36)
      globe(depth+1);c.restore()
    }
    c.drawImage(d.glass,-267,-267,534,534)
    c.restore();ring(267,0,TAU,gold,6)
  }
  globe(0)
  for(let j=0;j<3;j++){
    const r=362-j*32,k=s[S.RING+j],ok=q(Q.DIAL_OK,j),goal=target[j]
    ring(r,0,TAU,'#081b19',30)
    ring(r-15,0,TAU,gold,4)
    ring(r+15,0,TAU,gold,4)
    const n=72-j*8
    for(let a=0;a<n;a++){
      c.save();c.rotate(a*TAU/n)
      c.fillStyle=a%(n/4)===0?'#fcda90':'#927e5e';c.fillRect(-1.25,-r-12,2.5,a%4?6:16)
      c.restore()
    }
    c.save()
    c.rotate(goal*TAU/4)
    c.strokeStyle='#e7ba6c';c.lineWidth=4
    c.strokeRect(-14,-r-12,28,24)
    c.restore()
    c.save();c.rotate(k*TAU/4)
    c.fillStyle=ok?'#80ffde':'#fff0c4'
    halo(c,0,-r,45,ok?'#54ffdc':'#ffaa43',.9)
    burst(c,0,-r,17,ok?'#cefff0':'#ffdda0',t*.15)
    c.restore()
  }
  for(let i=0;i<3;i++){
    const a=-TAU*.16+i*TAU/3, x=Math.cos(a)*384,y=Math.sin(a)*384
    const v=s[S.NORTH+i],color=v?worlds[v-1].color:'#694b2c'
    c.fillStyle=gold;oval(c,x,y,17);c.fillStyle=color;oval(c,x,y,12)
    if(v)halo(c,x,y,40,color,.7)
  }
  for(let i=0;i<20;i++){
    const a=rand(i+2)*TAU+t*.045, r=rand(i+4)*246
    burst(c,Math.sin(a)*r,Math.cos(a)*r,1.7+1.6*Math.sin(i+t), '#fff6c2',t*.07)
  }
  c.restore()
}
export function ending(d){
  return paper('The first morning','train','<div class="sunrise" role="img" aria-label="At sunrise Ada runs towards her sister Kit on a green train beside the sea."></div>'+
    '<div class="farewell"><div>'+eyebrow('Last Winter · Platform one')+'<h3>The first minute of tomorrow</h3>'+
    lead('“Ada Vell,” calls a woman from the train. “Have you any idea what time it is?”')+
    '<p>For the first time in sixty years, the small hand moves. Ada leaves her keys on the counter. The ticket has two neat holes in it.</p>'+
    choices(go('credits','Roll credits '+icon('next'),-1,'cta')+go('tours',icon('trophy')+' Keep the museum'))+
    '</div><div class="last-words">'+lines(['clock','locking','card','desk'])+'</div></div>','','cinema')
}
export function charter(d){
  const {g}=d,{s}=g
  const choicesText=charters.map(([name,desc],mode)=>apply(A.CHARTER,mode,0,row(icon(['shelf','pour','route','clock'][mode]),name,desc,s[S.EDICT]===mode?icon('tick'):''),'option',pressed(s[S.EDICT]===mode)+disabled(false))).join('')
  return paper('House rules','law',lead('Pip has found the morning rulebook. There are blank pages.')+
    note('Choose one charter. Change it at any time, even during a tour. Each of Ada’s postcards requires a particular charter.')+choicesText,morningTabs(d))
}
const measures=['','incoming deliveries','completed histories','units spilled across the hall','return loops anywhere']
function tourBlurb(g,m,active=false){
  const {s,q}=g,world=active?s[S.TARGET]:q(Q.TOUR,m),law=active?s[S.SPECIAL]:q(Q.TOUR_LAW,m)
  const goal=active?s[S.GOAL]:q(Q.REQUIRED,m)
  const best=s[S.RECORDS+m-1]
  return head(tours[m][0],best?'<small>'+icon('tick')+' Best '+fixed(best)+'s</small>':'')+sigil(world)+' · '+fmt(goal)+' '+measures[m]+
    note(tours[m][1]+(m===2?' Use '+worlds[law].law+' from '+worlds[law].name+'.':''))
}
export function toursPage(d){
  const {g}=d,{s,q}=g,mode=s[S.CHALLENGE],i=s[S.TARGET]
  const stamps=[0,1,2,3].filter(k=>s[S.RECORDS+k]).length
  const tally='<div class="tour-number">'+eyebrow('Morning tour '+(s[S.LEVEL]+1))+
    '<span>'+charters[s[S.EDICT]][0]+' · '+stamps+' / 4 stamps</span></div>'
  let page
  if(!mode)page=lead('Choose a new problem for an old collection.')+
    note('Each ticket changes the rules. Only events after acceptance count. Abandon a tour at any time without cost. No time limit. '+go('plans','Compare cabinet plans',-1,'inline'))+
    '<div class="roster ticket-row">'+[1,2,3,4].map(m=>'<div class="tour-ticket">'+tourBlurb(g,m)+
      choices(apply(A.ACCEPT,m,0,'Start tour '+icon('arrow'),'outline'))+'</div>').join('')+'</div>'
  else{
    const ok=q(Q.CONTRACT_MET)&&q(Q.RUSH)>=s[S.GOAL]
    const special=['',q(Q.STAMPS)+' / 2 different courier senders','Finish with '+worlds[s[S.SPECIAL]].law,
      fixed(s[S.METER])+' / 5 spilled here · '+fmt(s[S.SENT+i]-s[S.ORDER])+' / 3 sent','Land a return here at 25–80 pressure'][mode]
    page='<div class="columns"><div class="plate-caption">'+cameo(i,'large')+eyebrow('Elapsed · '+duration(s[S.ELAPSED]-s[S.RUN_START]))+
      '<h3>'+worlds[i].name+'</h3></div><div class="expand">'+tourBlurb(g,mode,true)+rule+
      check(q(Q.RUSH)>=s[S.GOAL],fmt(q(Q.RUSH))+' / '+fmt(s[S.GOAL])+' '+measures[mode])+meter(q(Q.RUSH),s[S.GOAL])+
      check(q(Q.CONTRACT_MET),special)+
      choices(ok?apply(A.CLAIM,0,0,icon('trophy')+' Complete tour','cta'):
        go(['','network','laws','overflow','pressure'][mode],icon('gear')+' Set up the cabinet',i,'cta'))+
      choices(go('abandon','Abandon tour',-1,'inline'))+'</div></div>'
  }
  return paper('Morning tours','trophy',tally+page+note('Reward · '+money(20000*(1+s[S.LEVEL]))+' and '+(s[S.LEVEL]<50?'another 5% to trust earnings for each of the first 50 tours.':'your next tour number. Trust bonus at maximum.')),morningTabs(d),'large')
}
export function postcards(d){
  const {g,i}=d,{q,s}=g
  const complete=q(Q.SIGNATURE)===8
  const sender=q(Q.CARD_SENDER,i),law=q(Q.CARD_LAW,i),style=q(Q.CARD_STYLE,i),found=s[S.CARDS+i],w=worlds[i]
  const cards=worlds.map((w,k)=>B('select',(s[S.CARDS+k]?icon('letter'):icon('lens'))+sigil(k,w.short),k,0,'pick',pressed(i===k))).join('')
  const inlay=s[S.LAW+i]===law+1||s[S.FUSED+i]===law+1
  const method=['','Pour by hand from ','Accept a courier delivery from ','Fill the receiving tank completely, then pour from '][style]
  const line=found?'<div class="label-paper postcard">'+eyebrow('From Kit & Ada · '+w.name)+'<h3>'+w.postcard[0]+'</h3><p>'+w.postcard[1]+'</p><em>Yours, Ada</em></div>':
    '<div class="blank-card">'+cameo(i,'large')+head('A postmark from '+w.short)+note('Recreate this moment to receive a letter and 90 banked seconds.')+'</div>'
  return paper('Letters from Ada','letter',head('The postcard album',q(Q.SIGNATURE)+' / 8')+
    (complete?note('On the back of the last envelope, a new return address in Ada’s hand. “Two rooms above the bakery, overlooking the sea.”','good'):'')+
    '<div class="exhibit-list">'+cards+'</div>'+
    '<div class="columns"><div class="expand">'+line+'</div><div class="expand">'+
    head('Deliver to '+w.name)+
    '<div class="ledger-row">'+check(s[S.EDICT]===style,charters[style][0])+go('charter','Charter '+icon('next'),-1,'inline')+'</div>'+
    '<div class="ledger-row">'+check(inlay,'Borrow '+worlds[law].law)+go('laws','Laws '+icon('next'),i,'inline')+'</div>'+
    '<p>'+method+sigil(sender)+'.</p>'+
    choices(style===2?go('network','Plan delivery',sender,'cta'):go('pour','Pour '+worlds[sender].material.toLowerCase(),sender,'cta') )+
    (!q(Q.NEAR,sender,i)?note('Out of reach. '+go('layout','Swap positions',i,'inline')):'')+
    '</div></div>',morningTabs(d))
}
