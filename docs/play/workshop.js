import {Q,S} from './engine.js'
import {studies, departments} from './studies.js'
import {exhibits,fixed,fmt,duration} from './catalog.js'
import {icon,pressed,disabled,B,go,paper,head,note,money,exact,choices,eyebrow,rule} from './print.js'

function reason(g,id){
  const q=g.q
  const code=q(Q.REASON,id), prior=q(Q.PREREQ,id)-1
  if(code===1)return icon('tick')+' Fully studied'
  if(code===2)return 'Open '+q(Q.NEED,id)+' globes'
  if(code===3)return 'Thaw the railway first'
  if(code===4)return 'File a law in the Archive'
  if(code===5)return 'Requires '+go('node',studies[prior][0],prior,'inline')
  if(code===6)return 'Requires '+[id-2,id-1].filter(i=>!g.has(i)).map(i=>go('node',studies[i][0],i,'inline')).join(' and ')
  if(code===7){
    const remaining=q(Q.COST,id)-g.s[S.MONEY]
    return 'Need '+money(Math.ceil(remaining))+' more'+(q(Q.INCOME)?' · ~'+duration(remaining/q(Q.INCOME))+' at admission rate':'')
  }
  return prior<0?'First in this department':(id%12===11?'Both lines completed':icon('tick')+' Follows '+studies[prior][0])
}
function projection(d,id){
  const g=d.g,q=g.q
  if(![0,7].includes(q(Q.REASON,id)))return ''
  const after=(key,world=0)=>g.sim.quote(id,key,world)
  const changes=[]
  const show=(txt,query,world=0,unit='',precision=1,scale=1)=>{
    const before=q(query,world)*scale,next=after(query,world)*scale
    if(Math.abs(before-next)<1e-6)return
    changes.push('<span>'+txt+'</span><strong>'+fixed(before,precision)+' → '+fixed(next,precision)+unit+'</strong>')
  }
  if(id===1||id===3||id===11)show('Route slots',Q.SERVICE)
  show('Admissions',Q.INCOME,0,'/s',2)
  show('Visitors',Q.GUESTS)
  show('Delivery interval',Q.INTERVAL,g.pick,'s')
  show('Material per dose',Q.DOSE)
  show('Time bank',Q.BANK_CAP,0,'s')
  show('Away credit',Q.OFFLINE,0,'%',0,100)
  show('Professions',Q.MAX_PATRON)
  show('Extra speeds',Q.CAP_TIME)
  show('Capacity · '+exhibits[g.pick].short,Q.LIMIT,g.pick)
  const w=[g.pick,...g.cases.filter(i=>i!==g.pick)]
  for(const i of w){
    if(q(Q.OUTPUT,i)!==after(Q.OUTPUT,i)){show(exhibits[i].material,Q.OUTPUT,i,'/s',2);break}
    if(q(Q.PACE,i)!==after(Q.PACE,i)){show('Pace · '+exhibits[i].short,Q.PACE,i,'×',2);break}
    if(q(Q.LOOT,i)!==after(Q.LOOT,i)){show('File · '+exhibits[i].short,Q.LOOT,i);break}
    if(q(Q.INTEREST,i)!==after(Q.INTEREST,i)){show('Each spill · '+exhibits[i].short,Q.INTEREST,i,'',2);break}
  }
  return changes.length?'<div class="forecast">'+changes.slice(0,2).map(c=>'<div>'+c+'</div>').join('')+'</div>':''
}
export function suggested(g,dept){
  const start=dept*12
  let fallback=-1
  for(let i=start;i<start+12;i++){
    if(!g.has(i)&&(g.q(Q.REASON,i)===0||g.q(Q.REASON,i)===7))return i
    if(fallback<0&&g.q(Q.REASON,i)!==1)fallback=i
  }
  return fallback<0?start:fallback
}
function departmentTabs(g,dept){
  return departments.map(([name,desc,glyph],i)=>{
    const ids=Array.from({length:12},(_,k)=>k+i*12)
    const n=ids.filter(k=>g.has(k)).length
    const open=ids.some(k=>g.q(Q.REASON,k)===0&&!g.has(k))
    const status=g.q(Q.REASON,i*12)
    const sign=[2,3,4].includes(status)?icon('lock'):open?'<i class="dot"></i>':n===12?icon('tick'):''
    return B('dept',icon(glyph)+'<span>'+name+'<small>'+n+' / 12</small></span>'+sign,i,0,'dept',pressed(i===dept))
  }).join('')
}
function tree(d){
  const g=d.g,n=d.dept*12,dept=departments[d.dept]
  const leaf=pos=>{
    const id=n+pos, cost=g.q(Q.COST,id), reason=g.q(Q.REASON,id)
    const owned=g.s[S.RESEARCH+id],done=reason===1,cap=g.q(Q.MAX_LEVEL,id)
    const can=reason===0
    const label=owned&&cap>1?'<small>'+owned+'/'+cap+'</small>':done?icon('tick'):money(cost)
    const status=owned?'inked':can?'lit':reason===7?'open':'locked'
    const rank=owned?'Rank '+owned+' of '+cap+'. ':''
    const offer=done?'Complete.':(can?'Available':reason===7?'Need more curiosity':'Locked')+'. Price '+fmt(cost)+' curiosity.'
    return B('study','<i>'+(owned?icon('tick'):can?icon('plus'):reason===7?icon('curiosity'):icon('lock'))+'</i><span>'+studies[id][0]+'</span>'+label,id,0,'leaf '+status+(pos===0||pos===11?' terminal':''),pressed(id===d.node)+' aria-description="'+rank+offer+'"')
  }
  return '<div class="tree">'+leaf(0)+'<div class="branch-label"><span>'+dept[3]+'</span><span>'+dept[4]+'</span></div><div class="branches">'+
    Array.from({length:10},(_,i)=>leaf(i+1)).join('')+'</div><div class="stem"></div>'+leaf(11)+'</div>'
}
const destinations=new Map([
  [1,['network','Give Pip a route']], [2,['guests','Aim the spotlight']], [3,['network','Add a route']], [5,['network','Split a delivery']],
  [9,['automation','Dispatch couriers']], [24,['guests','Choose a spotlight']], [25,['guests','Seat a specialist']], [26,['guests','Ring the bell']],
  [27,['guests','Seat a specialist']], [29,['guests','Seat a specialist']], [31,['guests','Seat a specialist']], [32,['automation','Set automation']],
  [36,['clocks','Set a clock']], [37,['clocks','Set a clock']], [39,['clocks','Set a clock']], [42,['clocks','Spend seconds']],
  [46,['clocks','Send the train']], [50,['laws','Lend a law']], [51,['archive','Find a finished world']], [53,['automation','Set auto-filing']],
  [61,['overflow','Change the valve']], [65,['overflow','Sweep materials']], [66,['network','Set a reserve']], [67,['overflow','Open the spillway']],
  [68,['network','Plan routes']], [72,['pressure','Check pressure']], [75,['pressure','Vent pressure']], [78,['automation','Set automation']], [81,['pressure','Set the governor']]
])
function focusCard(d){
  const id=d.node, g=d.g,q=g.q,dept=departments[d.dept],cap=q(Q.MAX_LEVEL,id),rank=g.s[S.RESEARCH+id]
  const code=q(Q.REASON,id),price=q(Q.COST,id),done=code===1
  const pos=id%12, next=pos===0?[id+1,id+2]:pos<=8?[id+2]:pos<11?[id-pos+11]:[]
  const target=destinations.get(id)
  const action=target&&rank?go(target[0],target[1]+' '+icon('arrow'),g.pick,'outline'):''
  const upgrade=done?'':B('buy',(rank?'Rank '+(rank+1):'Study')+' '+exact(price),id,0,code?'btn':'cta',disabled(code))
  return '<section class="research-focus" id="study-detail" tabindex="-1">'+
    '<div class="study-seal">'+icon(dept[2])+'</div><div class="study-word">'+
    eyebrow(dept[0]+' · '+(cap>1?'Rank '+rank+' / '+cap:rank?'Acquired':pos===11?'Capstone':pos===0?'Foundation':dept[pos%2?3:4]))+
    '<h3>'+studies[id][0]+'</h3><p>'+studies[id][1]+'</p></div>'+
    projection(d,id)+
    '<div class="quote">'+note(reason(g,id),done?'good':'')+choices(upgrade+action,'pile')+'</div>'+
    (next.length?'<div class="following">'+eyebrow(rank?'Next studies':'Opens')+next.map(k=>B('study',studies[k][0]+' '+icon('next'),k,0,'inline')).join('')+'</div>':'')+'</section>'
}
export function studiesPage(d){
  const g=d.g,dept=departments[d.dept]
  const n=g.q(Q.NODES),refund=g.q(Q.REFUND,d.dept)
  return paper('Studies','studies',
    '<div class="workshop"><nav class="departments" aria-label="Departments">'+departmentTabs(g,d.dept)+'</nav>'+
    '<div class="plan"><div class="section-title"><div><h3>'+dept[0]+'</h3>'+note(dept[1])+'</div>'+
    (refund?go('refund',icon('undo')+' Refund',d.dept,'inline'):'')+'</div>'+tree(d)+'</div>'+
    focusCard(d)+'</div>',
    '<div class="study-count">'+icon('studies')+' '+n+' / '+studies.length+' studies</div><span class="legend"><i class="dot"></i> Affordable</span>','large')
}
export function refundPage(d){
  const dept=d.arg
  const effects=[
    'Pip’s routes and automatic winding will switch off.',
    'Dose size and reaction bonuses will return to normal.',
    'All visiting specialists will leave and the gala will close.',
    'World clocks will return to normal. Banked time above the smaller limit will expire on the next deposit.',
    'Borrowers will return their loans. Fused laws stay in place. Auto-filing will stop.',
    'Reserve settings will clear. Out-of-reach routes will wait. Stock over the new limit spills as usual.',
    'Automatic vents and relay pours will switch off.',
    'Your special exhibition bonuses will end.'
  ]
  return paper('Refund '+departments[dept][0]+'?','undo',
    head('Return '+exact(d.g.q(Q.REFUND,dept))+' to the desk')+
    leadText(effects[dept])+rule+note('Every rank in this department will be returned for its full cost. Keep all exhibits, laws and histories. A checkpoint will be kept in Settings.')+
    choices(B('back','Keep studies')+B('refund','Refund department',dept,0,'cta')),'','small')
}
function leadText(text){return '<p class="lead">'+text+'</p>'}
