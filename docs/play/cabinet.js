import {Act as A,Q,S} from './engine.js'
import {exhibits as worlds,fmt,fixed,roman,duration,categories,trades,tradesInfo,tempos,spillways,charters,quantity} from './catalog.js'
import {studies} from './studies.js'
import {icon,pressed,disabled,B,go,tab,apply,paper,choices,head,note,lead,eyebrow,money,detail,meter,rule,cameo,sigil,list,progress,required,bank,aside,row,simDelta} from './print.js'

const study=i=>required(i,studies)
const name=i=>worlds[i].name
const routes=[['network','Pip’s routes','route'],['layout','Arrange','shelf'],['automation','Switches','gear'],['overflow','Overflow','drop'],['pressure','Paradox','infinity']]
const internals=[['inspect','Exhibit','lens'],['clocks','Clocks','clock'],['guests','Visitors','people'],['laws','Laws','law']]
export const tabs=(d,options)=>options.map(([key,label,glyph])=>tab(key,icon(glyph)+label,d.i,key===d.key)).join('')
export const innerTabs=d=>tabs(d,internals)
const routeTabs=d=>tabs(d,d.g.count<3?routes:[...routes,['plans','Plans','book']])
const toggle=(g,field,label,desc='')=>apply(A.TOGGLE,field,0,row('',label,desc,'<span class="lever">'+(g.s[field]?'On':'Off')+'</span>'),'switch',pressed(g.s[field]))
function liveWorld(g,i){
  const {s,q}=g,w=worlds[i]
  return '<div class="bust">'+cameo(i,'',!!q(Q.SPECIMEN,i))+
    '<div class="expand">'+eyebrow('Exhibit '+roman[s[S.SLOT+i]])+'<h3>'+w.name+'</h3>'+progress(g,i)+'</div></div>'
}
export function inspect(d){
  const {g,i}=d,{s,q}=g,w=worlds[i],from=q(Q.UNLOCK,i),pace=q(Q.PACE,i),isActive=q(Q.SPECIMEN,i)
  const material=w.material.toLowerCase()
  const wind=s[S.WIND+i], full=g.full(i)
  return paper(w.name,w.icon,
    '<div class="columns"><div class="plate-caption">'+cameo(i,'large',!!isActive)+lead(w.scene)+
    (isActive?progress(g,i)+
      '<div class="facts">'+detail('World time',fixed(s[S.AGE+i])+' / '+q(Q.DURATION,i)+'s')+
      detail('Pace',fixed(pace,2)+'×')+detail(w.material,fixed(s[S.STOCK+i])+' / '+q(Q.LIMIT,i))+detail('Output','+'+fixed(q(Q.OUTPUT,i),2)+'/s')+'</div>':'')+
    '</div><div class="expand">'+
    (isActive?
    head('This history',full?icon('tick'):'')+
    note('Current print · <b>'+categories[s[S.PRINT+i]]+'</b>'+(s[S.POLICY+i]?' · fixed by a blank label':'')+
    (full?' · ready to file':pace?' · '+duration((q(Q.DURATION,i)-s[S.AGE+i])/pace)+' at this pace':''))+
    '<div class="ledger-row"><span>Signature recipe</span>'+sigil(from,worlds[from].material+' from '+name(from))+'</div>'+
    '<div class="ledger-row"><span>Specialist</span><b>'+trades[s[S.PATRON+i]]+'</b></div>'+
    '<div class="ledger-row"><span>On loan</span><b>'+(s[S.LAW+i]?worlds[s[S.LAW+i]-1].law:'—')+'</b></div>'+
    '<div class="ledger-row"><span>Fused</span><b>'+(s[S.FUSED+i]?worlds[s[S.FUSED+i]-1].law:'—')+'</b></div>'+
    choices((full?go('finish',icon('archive')+' File history',i,'cta'):
    apply(A.TURN,i,0,icon('turn')+(wind?'Wound · '+duration(wind):'Turn globe'),'cta',disabled(wind)))+
    go('pour',icon('pour')+' Pour '+material,i)+
    (s[S.TICKET]?go('network',icon('route')+' Set route',i):''))+
    rule+apply(A.FREEZE,i,0,icon(s[S.HOLD+i]?'play':'pause')+(s[S.HOLD+i]?'Release hold':'Hold this history'),'outline',pressed(s[S.HOLD+i]))+
    note('Holding stops age and auto-filing. Material and deliveries continue. A later pour can change the print until the history is complete.') :
    lead(i?'Send a dose of ash from Mount Cinder to melt the tracks.':'Wind the spring. The volcano will make enough ash in about three seconds.')+
    choices(B('objective',g.objective().text,0,0,'cta')))+'</div></div>',innerTabs(d))
}
export function pour(d){
  const {g,i}=d,{s,q}=g,w=worlds[i],dose=q(Q.DOSE)
  const enough=s[S.STOCK+i]>=dose
  const target=d.target
  if(!s[S.TICKET])return paper('The first dose','pour',liveWorld(g,0)+lead('Pour 5 ash from Mount Cinder into Last Winter to thaw the frozen railway.')+choices(B('objective',icon('pour')+' Pour ash',0,0,'cta',disabled(!q(Q.PROOF,0,1)))),'','small')
  const reachable=g.cases.filter(k=>q(Q.NEAR,i,k))
  const from='<div class="source">'+cameo(i)+'<div class="expand">'+eyebrow('From '+g.name(i))+
    '<strong>'+fixed(s[S.STOCK+i])+' '+w.material.toLowerCase()+' in stock</strong>'+
    meter(s[S.STOCK+i],q(Q.LIMIT,i),w.color)+'</div><span class="measure">−'+dose+' '+icon(w.icon)+'</span></div>'
  const buttons=reachable.map(k=>{
    const chosen=target===k,pressure=q(Q.PRESSURE,i,k)
    const label=pressure?'Return loop':q(Q.RESONANCE,i,k)?'Signature':'Crossed'
    const badge=(pressure?icon('infinity'):q(Q.RESONANCE,i,k)?icon('star'):icon('pour'))
    return B('destination',row(cameo(k),name(k),label+' · '+Math.floor(g.fraction(k)*100)+'%',badge),k,0,'destination',pressed(chosen))
  }).join('')
  const j=target, ok=q(Q.PROOF,i,j)
  const sim=ok&&d.trial(A.POUR,i,j)
  const t=sim?.state,heat=q(Q.PRESSURE,i,j),wait=Math.max(0,(dose-s[S.STOCK+i])/q(Q.OUTPUT,i))
  const delta=t?t[S.AGE+j]-s[S.AGE+j]:s[S.HOLD+j]?0:Math.min(q(Q.DURATION,j)-s[S.AGE+j],q(Q.STEP,i,j))
  const extra=t?g.cases.filter(k=>k!==j&&t[S.AGE+k]>s[S.AGE+k]).map(k=>sigil(k,worlds[k].short)+' '+simDelta(t[S.AGE+k]-s[S.AGE+k],1,'s')).join(' · '):''
  const newPrint=q(Q.RESULT,i,j)
  const result='<div class="preview">'+eyebrow('Transfer forecast')+'<h3>'+sigil(j)+'</h3>'+
    '<div class="facts">'+detail('History',simDelta(delta,1,'s'))+
    detail('Curiosity',money(t?t[S.MONEY]-s[S.MONEY]:q(Q.REWARD,i,j),1))+
    detail('New print',categories[newPrint])+detail('Pressure',fixed(s[S.PARADOX])+' → '+fixed(t?t[S.PARADOX]:s[S.PARADOX]+heat))+'</div>'+
    meter(s[S.AGE+j]+delta,q(Q.DURATION,j),worlds[j].color)+
    (extra?note('Also '+extra):'')+
    (t&&t[S.STOCK+j]>s[S.STOCK+j]?note('Also '+simDelta(t[S.STOCK+j]-s[S.STOCK+j],1,' '+worlds[j].material.toLowerCase())):'')+
    note(g.full(j)?'Already complete. The transfer still earns tips.':s[S.HOLD+j]?'The history is on hold. Release it in Inspect to advance.':q(Q.RESONANCE,i,j)?'A matching recipe adds time and doubles the tip.':'The last pour sets the print until this history finishes.')+
    (heat&&s[S.PARADOX]+heat>=100?note(t?.[S.COMBO]?'The loop will trip for 12 seconds.':'The pressure will vent.','warning'):'')+
    choices(apply(A.POUR,i,j,icon('pour')+' Send '+dose+' '+w.material.toLowerCase(),'cta',disabled(!ok)),'pile')+
    (!ok?note(!enough?'Need '+fixed(dose-s[S.STOCK+i])+' more · '+(g.frozen?'resume the clock to gather it.':'about '+duration(wait)):'Loop cooling · '+duration(s[S.COMBO])+(g.frozen?' · resume the clock to cool it.':''),'warning'):'')+'</div>'
  return paper('Pour '+w.material.toLowerCase(),'pour',from+'<div class="columns"><div class="expand">'+
    head('Choose a neighbour')+'<div class="destinations">'+buttons+'</div>'+
    (g.count>reachable.length+1?go('layout',icon('shelf')+' Move a distant globe closer',i,'inline'):'')+'</div>'+result+'</div>')
}

export function clocks(d){
  const {g,i}=d,{s,q}=g,cap=q(Q.CAP_TIME),rate=q(Q.COOL,i)
  const buttons=tempos.map((label,k)=>k<=cap?apply(A.SPEED,i,k,label,'btn',pressed(s[S.TIME+i]===k)):'').join('')
  const cost=g.has(47)?0:Math.max(0,s[S.TIME+i]-1)*(g.has(45)?.5:1)
  const rateText=s[S.TIME+i]===1?'Bank 0.5 seconds every second.':s[S.TIME+i]>1?cost?'Spend '+fixed(cost)+'s per second. Revert to normal when the bank runs dry.':'No cost at this speed.':'Ordinary museum time.'
  return paper('World clocks','clock',list(g,i)+
    '<div class="columns"><div class="expand">'+liveWorld(g,i)+
    '<div class="facts">'+detail('Clock',fixed(rate,2)+'×')+detail('Total pace',fixed(q(Q.PACE,i),2)+'×')+detail('Banked',bank(g))+detail('Spent',fixed(s[S.SECONDS_USED])+'s')+'</div>'+
    note('Clock speed affects output and aging. Winding, specialists and laws change the final pace.')+'</div><div class="expand">'+
    head('Escapement')+(cap?choices(buttons)+note(rateText):note('Study '+study(36)+' to slow one world and lend its spare time to another.'))+
    (cap>0&&cap<3?note('Next · '+study(cap===1?37:39)):'')+rule+
    (g.has(42)?choices(
      apply(A.RELEASE,i,0,icon('clock')+' Release up to 30s','cta',disabled(!d.trial(A.RELEASE,i)))+
      (g.has(46)?apply(A.TRAIN,0,0,icon('train')+' Give each globe 15s','outline',disabled(s[S.BANK]<15)):''))+
      note('Release spends only what this history needs. The noon train costs a flat 15 seconds.'):
      note('Study '+study(42)+' for an instant release of banked time.'))+
    '</div></div>',innerTabs(d))
}
export function guests(d){
  const {g,i}=d,{s,q}=g,max=q(Q.MAX_PATRON),on=s[S.LENS]===i+1,focus=g.has(24)||g.has(2)
  const bell=g.has(26)?apply(A.PARTY,0,0,icon('bell')+' '+(s[S.GALA]?'Gala · '+duration(s[S.GALA]):s[S.GALA_WAIT]?'Bell in '+duration(s[S.GALA_WAIT]):'Ring the gala bell'),'cta',disabled(s[S.GALA_WAIT])):go('node',icon('bell')+' Study Late opening',26)
  return paper('Visitors','people',list(g,i)+'<div class="columns"><div class="expand">'+
    liveWorld(g,i)+
    '<div class="facts">'+detail('In the hall',icon('people')+' '+fmt(q(Q.GUESTS)))+detail('Admission',money(q(Q.INCOME),1)+'/s')+'</div>'+
    choices((focus?apply(A.FOCUS,on?0:i+1,0,icon('star')+(on?' Release spotlight':' Set spotlight'),'outline',pressed(on)):'')+bell)+
    note(focus?'The spotlight '+(g.has(2)?'winds this spring automatically when switched on':'marks this exhibit')+(g.has(24)?' and adds 0.5 to its base pace.':'.'):'Unlock the spotlight with '+study(24)+' or '+study(2)+'.')+
    (g.has(32)?toggle(g,S.BANK_AUTO,'Automatic gala'):'')+'</div><div class="expand">'+
    head('Assign a specialist')+
    (max?trades.slice(0,max+1).map((title,k)=>apply(A.HIRE,i,k,row('',title,tradesInfo[k],s[S.PATRON+i]===k?icon('tick'):''),'option',pressed(s[S.PATRON+i]===k))).join(''):'')+
    (max<4?note('Study '+study([25,27,29,31][max])+' to invite a '+trades[max+1].toLowerCase()+'.'):'')+
    (g.has(35)&&on?note('Society of friends gives this desk all four bonuses.','good'):'')+
    choices(go('commissions','Visitor commissions '+icon('next')))+
    '</div></div>',innerTabs(d))
}
function status(g,i) {
  const s=g.s,q=g.q,to=s[S.ROUTE+i]-1
  if(to<0)return 'No route'
  if(!q(Q.NEAR,i,to))return 'Out of reach'
  if(!s[S.COURIER])return 'Paused'
  const heat=q(Q.PRESSURE,i,to)
  const wait=Math.max(s[S.TIMER+i],heat?s[S.COMBO]:0,(q(Q.DOSE)+s[S.RESERVE+i]-s[S.STOCK+i])/q(Q.OUTPUT,i))
  return (wait>0?'Next in ~'+duration(wait):'Ready')+' · '+fixed(q(Q.INTERVAL,i))+'s interval'
}
export function network(d) {
  const {g,i}=d,{q,s}=g,courier=g.has(1),used=q(Q.RUNS),cap=q(Q.SERVICE)
  const to=s[S.ROUTE+i]-1,other=s[S.SECOND+i]-1
  const routes=g.stage.order().map(j=>{
    const k=s[S.ROUTE+j]-1
    const line= k<0?'—':worlds[k].short
    return B('select','<span class="slot-no">'+roman[s[S.SLOT+j]]+'</span><span class="expand"><strong>'+sigil(j,worlds[j].short)+' '+icon('arrow')+' '+line+'</strong><small>'+status(g,j)+'</small></span>'+(s[S.SECOND+j]?icon('plus'):''),j,0,'option',pressed(j===i))
  }).join('')
  const destinations=g.stage.order().filter(k=>q(Q.NEAR,i,k))
  const touch=(k,fork=false)=>{
    const on=fork?k===other:k===to,when=g.full(k)||s[S.HOLD+k]
    const delta=when?0:fork?q(Q.GAIN,i,to)/2:q(Q.GAIN,i,k)
    const loop=!fork&&s[S.ROUTE+k]===i+1
    return apply(fork?A.FORK:A.LINK,i,on?0:k+1,(on?icon('tick'):'')+sigil(k,worlds[k].short)+
      (!fork?(loop?icon('infinity'):'')+'<small>+'+fixed(Math.min(delta,q(Q.DURATION,k)-s[S.AGE+k]))+'s</small>':''),'btn',pressed(on)+disabled(!fork&&to<0&&cap<=used))
  }
  let plan
  if(courier){
    const intro=to<0?'Choose a destination':'Change destination'
    plan='<div class="route-hero">'+cameo(i)+icon('arrow')+(to>=0?cameo(to):'<span class="unknown">?</span>')+'</div>'+
      head(name(i),to>=0?apply(A.LINK,i,0,'Remove route','inline'):'')+
      note(intro+' · '+q(Q.DOSE)+' '+worlds[i].material.toLowerCase()+' each trip')+
      choices(destinations.map(k=>touch(k)).join(''))+
      (to<0&&used>=cap?note('All slots occupied. Remove a route or study '+study(3)+'.','warning'):note('Shows base progress per delivery. Select a lit destination again to stop.'))+
      (g.has(5)&&to>=0&&destinations.some(k=>k!==to)?
        '<div class="route-detail">'+eyebrow('Fork · half power')+choices(destinations.filter(k=>k!==to).map(k=>touch(k,true)).join(''))+
        (other>=0&&!q(Q.NEAR,i,other)?apply(A.FORK,i,0,'Remove distant fork','inline'):'')+'</div>':'')+
      (g.has(66)?'<div class="number-adjust">'+eyebrow('Keep in reserve')+
        apply(A.SET_RESERVE,i,s[S.RESERVE+i]-1,icon('minus'),'round',' aria-label="Reduce reserve"'+disabled(!s[S.RESERVE+i]))+
        '<strong>'+s[S.RESERVE+i]+'</strong>'+
        apply(A.SET_RESERVE,i,s[S.RESERVE+i]+1,icon('plus'),'round',' aria-label="Increase reserve"'+disabled(s[S.RESERVE+i]>=10))+'</div>':'')+
      (to>=0&&!q(Q.NEAR,i,to)?note('This route is waiting for two globes to come closer.','warning'):'')
  }else{
    plan=aside('“Complete discretion, guaranteed delivery and a very small turning circle.”',3)+
      head('Hire a mechanical courier')+note('First study the Coiled spring. Pip will take one dose whenever a globe has enough stock, even while the museum is closed.')+
      choices(go('node',icon('studies')+' Study '+studies[g.has(0)?1:0][0],g.has(0)?1:0,'cta'))
  }
  const loopTip=q(Q.MISSING)===9?
    head('Make a return loop')+note('Send a dose to a neighbour, then pour back before the chain fades. Pause the cabinet to take your time. Two opposing routes work too.')+
    choices(go('pour',icon('pour')+' Pour from '+worlds[i].short,i,'inline')):''
  return paper('Delivery network','route',loopTip+'<div class="columns route-book"><div class="expand">'+
    head('Send from',courier?'<span class="bank">'+used+' / '+quantity(cap,'route')+'</span>':'')+
    '<div class="route-list">'+routes+'</div>'+
    (courier?toggle(g,S.COURIER,'Pip’s deliveries',fmt(s[S.AUTO])+' completed'):'')+
    (courier&&cap<g.count?note('More routes · '+study(3)):'')+
    '</div><div class="expand route-plan">'+plan+'</div></div>',routeTabs(d))
}
export function layout(d){
  const {g,i}=d,s=g.s
  const countOut=sim=>g.cases.filter(a=>sim.state[S.ROUTE+a]&&!sim.read(Q.NEAR,a,sim.state[S.ROUTE+a]-1)).length
  const rail=g.stage.order().map(k=>B('select',cameo(k)+'<span>'+roman[s[S.SLOT+k]]+' · '+worlds[k].short+'</span>',k,0,'mini-case',pressed(k===i))).join('')
  const targets=g.stage.order().filter(k=>k!==i).map(k=>{
    const after=d.trial(A.SWAP,i,k)
    const lost=after?countOut(after):0
    return apply(A.SWAP,i,k,row(sigil(k,''),worlds[k].name,
      lost?lost+' out of reach after swap':'All routes in reach',icon('loop')),'option',disabled(!after))
  }).join('')
  return paper('Arrange the rail','shelf',(g.count>=3?head('Cabinet order',go('plans',icon('book')+' Save a plan',-1,'inline')):'')+
    lead('Select a globe, then choose where to put it. Consecutive numbers are neighbours.')+
    '<div class="rail">'+rail+'</div>'+head('Swap '+name(i)+' with…')+
    (s[S.TICKET]?'<div class="roster">'+targets+'</div>':note('Thaw Last Winter to release the second plinth.'))+
    note('Swapping is free. Routes follow their senders and wait when out of reach. Use '+study(62)+' to join the two ends or '+study(68)+' to connect any pair.'),routeTabs(d))
}
export function automation(d){
  const {g}=d,{s}=g
  const switches=[
    [1,S.COURIER,'Automatic deliveries','All routes'],
    [2,S.AUTO_TURN,'Automatic winding',g.has(6)?'Every world':s[S.LENS]?'Spotlight · '+name(s[S.LENS]-1):'Choose a spotlight under Visitors'],
    [32,S.BANK_AUTO,'Automatic galas','Ring whenever the bell is ready'],
    [53,S.AUTO_ARCHIVE,'Automatic filings',g.has(57)?'Files every history, including new laws':'Only files worlds with an extracted law'],
    [78,S.FORWARD,'Relay progress','Another half-dose along the next route'],
    [81,S.RELIEF,'Automatic vent','At 80 pressure, add 8 seconds to every globe']
  ]
  const controls=switches.map(([node,k,label,desc])=>g.has(node)?toggle(g,k,label,desc):
    go('node',row(icon('lock'),label,studies[node][0]),node,'option')).join('')
  return paper('Automatic systems','gear',head('Master switches')+note('Adjust each service separately. Select a locked service to see its study.')+
    '<div class="roster">'+controls+'</div>'+
    (g.has(9)?choices(apply(A.DISPATCH,0,0,icon('route')+(s[S.PULSE]?' Ready in '+duration(s[S.PULSE]):' Dispatch all ready routes'),'cta',disabled(!d.trial(A.DISPATCH)))):'')+
    choices(go('guests',icon('star')+' Spotlight',d.i)+go('clocks',icon('clock')+' Clocks',d.i)+go('archive',icon('archive')+' Filing desk')),
    routeTabs(d))
}
export function overflow(d){
  const {g,i}=d,{s,q}=g,j=s[S.ROUTE+i]-1,linked=j>=0&&q(Q.NEAR,i,j),tip=q(Q.INTEREST,i)
  const valve=s[S.OVERFLOW]
  const f=d.forecast(30)
  const delta=f.state[S.SPILL]-s[S.SPILL]
  const sweep=d.trial(A.DISCHARGE,i)
  const earned=sweep?sweep.state[S.MONEY]-s[S.MONEY]:0
  const tips=['Each extra unit earns '+fixed(tip,2)+' curiosity here.',
    'Store 0.15 seconds per unit. '+(g.has(69)?'Anything above the bank limit earns tips.':'Surplus above the bank limit is lost.'),
    'Add 0.65 seconds per unit to the destination. '+(linked?'Flows to '+name(j)+'.':'With no reachable route, earn tips here.')]
  return paper('Overflow','drop',list(g,i)+'<div class="columns"><div class="expand">'+
    head(worlds[i].material+' tank',fixed(s[S.STOCK+i])+' / '+q(Q.LIMIT,i))+
    meter(s[S.STOCK+i],q(Q.LIMIT,i),worlds[i].color)+
    note('+'+fixed(q(Q.OUTPUT,i),2)+'/s · '+fixed((q(Q.LIMIT,i)-Math.min(q(Q.LIMIT,i),s[S.STOCK+i]))/Math.max(.01,q(Q.OUTPUT,i)))+'s to full without deliveries')+
    rule+head('Next 30 seconds')+note('Whole cabinet · if you leave things as they are')+
    '<div class="facts">'+detail('Spilled',fixed(delta,1))+detail('All earnings',money(f.state[S.EARNED]-s[S.EARNED]))+detail('Time left in bank',fixed(f.state[S.BANK])+'s')+detail('Deliveries',fmt(f.state[S.AUTO]-s[S.AUTO]))+'</div>'+
    '</div><div class="expand">'+head('Overflow valve')+note('One setting for the whole museum.')+
    spillways.map((label,k)=>k&&!g.has(k===1?61:67)?go('node',row(icon('lock'),label,'Study '+studies[k===1?61:67][0]),k===1?61:67,'option'):
      apply(A.VALVE,k,0,row('',label,tips[k],valve===k?icon('tick'):''),'option',pressed(valve===k))).join('')+
    (g.has(71)?note('Closed system · all modes also pay full tips.','good'):'')+
    (g.has(65)?choices(apply(A.DISCHARGE,i,0,'Sweep full tank'+(sweep?' · '+money(earned):''),'cta',disabled(!sweep))):note('Empty a full globe for triple tips with '+study(65)+'.'))+
    '</div></div>',routeTabs(d))
}
export function pressure(d){
  const {g,i}=d,{s,q}=g
  const heat=s[S.PARADOX],forecast=d.forecast(15),vent=d.trial(A.VENT,i)
  return paper('Paradox pressure','infinity','<div class="columns"><div class="expand">'+
    head('Loop pressure',fixed(heat)+' / 100')+meter(heat,100,heat>70?'#ff9862':'#8beac6')+
    note(s[S.COMBO]?'Cooling · '+duration(s[S.COMBO]):'In 15 seconds · '+fixed(forecast.state[S.PARADOX])+' pressure, '+fmt(forecast.state[S.CYCLES]-s[S.CYCLES])+' returns at present settings.')+
    '<div class="facts">'+detail('Two-way pairs',q(Q.PAIRS))+detail('Return pours',fmt(s[S.CYCLES]))+detail('Chain',fmt(s[S.STREAK])+(s[S.CHAIN_LEFT]?' · '+duration(s[S.CHAIN_LEFT]):''))+detail('Best chain',fmt(s[S.BEST]))+'</div>'+
    note('Pour back along the last link before the chain ends, or connect A → B and B → A. At 100, pressure resets and only return pours stop for 12 seconds.')+
    (g.has(72)?note('Broken mirror · returns pay a dividend based on pressure.','good'):note('Study '+study(72)+' to turn pressure into profit.'))+'</div><div class="expand">'+
    head('Pressure relief')+(g.has(75)?
      list(g,i)+choices(apply(A.VENT,i,0,icon('infinity')+' Vent into '+worlds[i].short+(vent?' · '+simDelta(vent.state[S.AGE+i]-s[S.AGE+i],1,'s'):''),'cta',disabled(!vent)))+
      note('Spend all pressure to add 0.6 seconds per point to the selected world.'):
      note('Use '+study(75)+' to direct a burst of time at one globe.'))+
    (g.has(81)?toggle(g,S.RELIEF,'Governor','At 80 pressure, fall to 20 and give every globe 8 seconds.'):note('Use '+study(81)+' to keep reciprocal routes flowing.'))+
    choices(go('network',icon('route')+' Plan a loop',i))+'</div></div>',routeTabs(d))
}

const arrangement=(g,sim)=>{
  const s=sim.state
  const order=g.cases.sort((a,b)=>s[S.SLOT+a]-s[S.SLOT+b])
  return '<div class="plan-rail">'+order.map(i=>{
    const dest=s[S.ROUTE+i]-1
    return '<div>'+cameo(i)+'<small>'+worlds[i].short+'</small>'+
      (dest>=0?'<small class="'+(sim.read(Q.NEAR,i,dest)?'good':'warning')+'">→ '+worlds[dest].short+'</small>':'<small>—</small>')+'</div>'
  }).join('')+'</div>'
}
function settings(g,sim){
  const s=sim.state,q=sim.read.bind(sim)
  const waiting=g.cases.filter(i=>s[S.ROUTE+i]&&!q(Q.NEAR,i,s[S.ROUTE+i]-1)).length
  const count=field=>g.cases.filter(i=>s[field+i]).length
  const list=[quantity(q(Q.RUNS),'route'),quantity(count(S.TIME),'altered clock'),quantity(count(S.PATRON),'specialist'),quantity(count(S.LAW),'loan')]
  if(s[S.WON])list.unshift(charters[s[S.EDICT]][0])
  if(q(Q.RUNS)&&!s[S.COURIER])list.push('Pip paused')
  if(waiting)list.push(quantity(waiting,'route')+' out of reach')
  if(s[S.AUTO_ARCHIVE])list.push('auto-filing')
  if(s[S.OVERFLOW])list.push('surplus → '+spillways[s[S.OVERFLOW]])
  return note(list.join(' · '))
}
function race(d,after){
  const before=d.forecast(30).state
  const g=d.g,s=g.s
  after.step(60)
  const measure=(key,label,unit='',total=false)=>{
    const base=total?0:s[key]
    return '<div><span>'+label+'</span><strong>'+fmt(before[key]-base)+unit+' → '+fmt(after.state[key]-base)+unit+'</strong></div>'
  }
  return head('Next 30 seconds')+eyebrow('Current → plan '+roman[d.plan])+
    '<div class="forecast">'+measure(S.EARNED,'Curiosity earned')+measure(S.AUTO,'Pip’s deliveries')+measure(S.ARCHIVES,'Filings')+
    measure(S.SPILL,'Overflow')+measure(S.BANK,'Time left','s',true)+measure(S.PARADOX,'Pressure','',true)+'</div>'
}
export function plans(d){
  const {g,plan:i}=d,{q,s}=g
  const issue=q(Q.PLAN_ISSUE,i),size=q(Q.PLAN_SIZE,i)
  const tabs=[0,1,2].map(k=>B('drawer',icon(q(Q.PLAN_SIZE,k)?'book':'plus')+' Plan '+roman[k],k,0,'btn',pressed(k===i))).join('')
  const title='Plan '+roman[i]
  const copy=size?go('replacePlan',icon('undo')+' Replace plan',i):apply(A.SKETCH,i,0,icon('book')+' Save as '+title,'cta')
  const intro=note('Plans remember the rail, routes, loans, clocks, specialists, reserves, switches and house rules. Resources, fusions, holds and histories stay with you.')
  let view
  if(!size){
    view=head('Your current cabinet')+arrangement(g,g.sim)+settings(g,g.sim)+
      choices(copy)+note('You can try another arrangement and compare both before switching back.')
  }else if(issue){
    view=head(title+' needs a study')+note('Your sketch is safe. Study '+study(issue-100)+' to use it again, or replace it with today’s arrangement.')+choices(copy)
  }else{
    const planned=d.trial(A.INSTALL,i)
    const same=s.every((v,k)=>planned.state[k]===v)
    const summary=arrangement(g,planned)+settings(g,planned)
    const confirm=apply(A.INSTALL,i,0,icon('shelf')+(same?'In use':'Use this plan'),'cta',disabled(same))
    view='<div class="columns"><div class="expand">'+head(title)+summary+
      (size<g.count?note('New globes go at the end with their own settings cleared.','warning'):'')+
      choices(confirm+copy)+note('The last change is reversible in Settings → Saves.')+'</div><div class="expand">'+race(d,planned)+'</div></div>'
  }
  return paper('Cabinet plans','book',choices(tabs,'drawers')+intro+rule+view,routeTabs(d),'large')
}
export function replacePlan(d){
  const i=d.arg
  return paper('Replace Plan '+roman[i]+'?','book',
    lead('Keep this arrangement in drawer '+roman[i]+' instead of the previous sketch.')+
    arrangement(d.g,d.g.sim)+choices(B('back','Cancel')+apply(A.SKETCH,i,0,'Replace sketch','cta')),'','medium')
}
