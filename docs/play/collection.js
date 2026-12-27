import {Act as A,Q,S} from './engine.js'
import {exhibits as worlds,fmt,duration,categories,roman,commissions,quantity} from './catalog.js'
import {studies} from './studies.js'
import {icon,pressed,disabled,B,go,apply,paper,choices,head,note,lead,eyebrow,money,meter,cameo,sigil,list,progress,required,row,check,relic,exact} from './print.js'
import {tabs} from './cabinet.js'
const archiveTabs=d=>tabs(d,[['archive','Collection','archive'],['laws','Laws','law'],['histories','Histories','book'],['commissions','Commissions','letter'],...(d.g.s[S.WON]?[['postcards','Postcards','train']]:[])])
const name=i=>worlds[i].name
const guide=(q,i)=>[
  'Finish without receiving any pours. Use a globe as a source or disconnect incoming routes.',
  'Finish after a pour of '+worlds[q(Q.UNLOCK,i)].material.toLowerCase()+' from '+name(q(Q.UNLOCK,i))+'. Avoid a return loop.',
  'Use material other than '+worlds[q(Q.UNLOCK,i)].material.toLowerCase()+' for the last pour. Avoid a return loop.',
  'Send a pour, then immediately return one to this globe. A pair of reciprocal routes also works.'
]
export function archive(d){
  const {g}=d,{s,q}=g
  const exhibits=g.stage.order().map(i=>{
    const w=worlds[i],sealed=s[S.SEAL+i],ready=g.full(i)
    const descriptor=sealed?w.relic:i===1&&s[S.TICKET]?'Ticket found · law pending':'Law pending · '+Math.floor(g.fraction(i)*100)+'%'
    return go(ready?'finish':'inspect',row(sealed||i===1&&s[S.TICKET]?relic(i):cameo(i),w.name,descriptor,
      ready?'<span class="file-now">File '+icon('next')+'</span>':sealed?icon('tick'):icon('next'))+
      meter(s[S.AGE+i],q(Q.DURATION,i),w.color),i,'object-label')
  }).join('')
  const ready=g.cases.some(k=>g.full(k))
  const title=s[S.WON]?'The permanent collection':ready?'Ready for your signature':'The permanent collection'
  const automatic=g.has(53)?apply(A.TOGGLE,S.AUTO_ARCHIVE,0,row('','Automatic filings',s[S.AUTO_ARCHIVE]?'Turn off to fuse or rerun by hand.':'Pip waits for your instructions.','<span class="lever">'+(s[S.AUTO_ARCHIVE]?'On':'Off')+'</span>'),'switch',pressed(s[S.AUTO_ARCHIVE])):''
  const fusionDue=q(Q.MISSING)===7
  return paper('Archive','archive',head(title,q(Q.LAWS)+' / 8 laws')+
    (fusionDue?note('The next crate needs a fusion. Choose any exhibit at 100%, select “Fuse into another globe” and pick its new home.')+automatic:
      note('At 100%, file a law, rerun a history or fuse one world into another. Only the chosen miniature starts over.'))+
    '<div class="roster">'+exhibits+'</div>'+
    (fusionDue?'':automatic)+
    choices((!s[S.REPLICA]?go('open',icon('crate')+' Next crate'):'')+go('histories',icon('book')+' '+q(Q.DISCOVERIES)+' / 32 histories')+(s[S.WON]?go('tours','Morning tours '+icon('next')):'')),
    archiveTabs(d))
}
function label(i,k){
  const [title,line]=worlds[i].histories[k]
  return '<div class="label-paper">'+eyebrow(name(i)+' · '+categories[k])+'<h3>'+title+'</h3><p>'+line+'</p></div>'
}
export function finish(d){
  const {g,i}=d,{s,q}=g,w=worlds[i],k=s[S.PRINT+i],known=s[S.FOUND+i*4+k]
  if(!g.full(i))return paper('Filing desk','archive',lead('This miniature is already running its next history.')+progress(g,i)+choices(go('archive','To the collection')),'','small')
  const test=d.trial(A.FILE,i)
  const award=test?test.state[S.MONEY]-s[S.MONEY]:q(Q.LOOT,i)
  const copy=s[S.SEAL+i]?'File another edition':'Extract '+w.law
  return paper('A history complete','archive','<div class="columns finalise"><div class="plate-caption">'+
    '<div class="cabinet-object">'+relic(i)+'</div>'+eyebrow((known?'Another edition':'New history')+' · '+w.relic)+
    label(i,k)+'</div><div class="expand">'+head('Choose its fate')+
    note('All three choices record this history and restart just '+name(i)+'. You keep your stock, visitors and studies.')+
    apply(A.FILE,i,0,row(icon('archive'),copy,(s[S.SEAL+i]?'Add to the permanent collection.':w.effect)+' '+(g.has(38)?'Store '+s[S.RESEARCH+38]*20+'s.':''),money(award,1)),'decision primary')+
    go('rerun',row(icon('turn'),'Run a different history','Restart at '+(g.has(49)?30:15)+'% with a wind and a burst of output.'),i,'decision')+
    go('fusion',row(icon('law'),'Fuse into another globe','Give another world this law in addition to a loan.'),i,'decision')+
    note('You can undo this decision in Settings → Saves.')+'</div></div>')
}
export function rerun(d){
  const {g,i}=d,{s}=g
  const blank=g.has(51)
  const start=blank?categories.map((label,k)=>apply(A.AGAIN,i,k,row('',label,s[S.FOUND+i*4+k]?worlds[i].histories[k][0]:'New print available',icon('turn')),'option')).join(''):
    choices(apply(A.AGAIN,i,0,icon('turn')+' Begin rerun','cta'))
  return paper('Write a second edition','turn',head(name(i))+lead(blank?'Choose a print. It will survive every pour until the end of this history.':
    'Start unmixed. Change the print with a matching pour, another ingredient or a return loop.')+
    note('Record this edition, then begin at '+(g.has(49)?30:15)+'% with a 15 second boost. This gives no filing fee or new law.')+start+
    (!blank?note('Study '+required(51,studies)+' to choose and lock a print.'):'') ,'','small')
}
export function fusion(d){
  const {g,i}=d,{s}=g,w=worlds[i]
  const options=g.cases.filter(j=>j!==i).map(j=>{
    const current=s[S.FUSED+j]-1,after=d.trial(A.MELD,i,j)
    return apply(A.MELD,i,j,row(cameo(j),name(j),!after?'This law is already present':current>=0?'Replaces '+worlds[current].law:'Empty fusion socket',icon('law')),'object-label',disabled(!after))
  }).join('')
  return paper('Fuse '+w.law,'law',lead(w.effect)+
    note('Record the history of '+w.name+' and restart it without the filing fee or a permanent law. The recipient keeps its borrowed law and replaces any existing fusion. You can remove it later.')+
    (g.has(54)?note('Shared ink also winds the recipient and advances it by half a cycle.','good'):'')+
    head('Choose the recipient')+'<div class="roster">'+options+'</div>','')
}
export function laws(d){
  const {g,i}=d,{s,q}=g,borrow=s[S.LAW+i]-1,meld=s[S.FUSED+i]-1
  const sealed=g.cases.filter(k=>s[S.SEAL+k])
  const lands=sealed.filter(k=>k!==i)
  const info=(k,kind)=>'<div class="compact-info">'+eyebrow(kind)+(k>=0?'<h4>'+sigil(k,worlds[k].law)+'</h4>'+note(worlds[k].effect):note('Empty'))+'</div>'
  const options=lands.map(k=>{
    const from=g.cases.find(c=>s[S.LAW+c]===k+1)
    const shift=!g.has(50)&&from!==undefined&&from!==i?' Moves from '+name(from)+'.':''
    return apply(A.LEND,i,k===borrow?0:k+1,row(relic(k),worlds[k].law,k===meld?'Already fused here':worlds[k].effect+shift,k===borrow?icon('tick'):icon('plus')),'object-label',pressed(k===borrow)+disabled(k===meld))
  }).join('')
  const other=sealed.length===1&&sealed[0]===i
  return paper('Borrowed laws','law',head('Choose the borrower',q(Q.LAWS)+' / 8 laws')+list(g,i)+
    '<div class="columns"><div class="expand law-book">'+head(name(i))+info(borrow,'Loan')+info(meld,'Fusion')+
    choices((borrow>=0?apply(A.LEND,i,0,'Return loan','outline'):'')+(meld>=0?apply(A.LIFT,i,0,'Remove fusion','outline'):''))+
    note('A loan can move freely between worlds. A fused law has its own socket. '+(g.has(50)?'Travelling cases allows multiple copies.':'Each law has one loan copy.'))+
    '</div><div class="expand">'+head('Lend to '+worlds[i].short)+
    (lands.length?options:other?note('A globe cannot borrow its own law. Choose a different borrower above.')+
      choices(B('select','Choose '+name(i===0?1:0),i===0?1:0,0,'cta')):
      lead('File your first completed world to extract a law.')+choices(go('archive',icon('archive')+' See the collection')))+'</div></div>',archiveTabs(d))
}
export function histories(d){
  const {g,i}=d,{s,q}=g
  const entries=categories.map((title,k)=>{
    const found=s[S.FOUND+i*4+k]
    return B('edition',row(found?icon('book'):icon('lens'),title,found?worlds[i].histories[k][0]:'How to discover',s[S.PRINT+i]===k?'<small class="good">Current</small>':''),k,0,'option',pressed(k===d.edition))
  }).join('')
  const k=d.edition,found=s[S.FOUND+i*4+k]
  return paper('Collected histories','book',head('Index of outcomes',q(Q.DISCOVERIES)+' / 32')+list(g,i)+
    '<div class="columns"><div class="expand">'+entries+'</div><div class="expand">'+
    (found?label(i,k):eyebrow('Undiscovered · '+categories[k])+'<h3>'+name(i)+'</h3>')+
    note(guide(q,i)[k])+note('File, rerun or fuse a completed exhibit to collect its print.')+
    (g.has(51)?note('Blank labels can also secure this print. '+(s[S.AUTO_ARCHIVE]?'Pause automatic filings in '+go('archive','the Archive',-1,'inline')+', then rerun a complete globe.':'Rerun a complete globe and choose '+categories[k]+'.')):'')+
    choices(g.full(i)?go('finish','File history',i,'cta'):go('inspect','Inspect',i))+'</div></div>',archiveTabs(d))
}
export function requests(d){
  const {g}=d,{s,q}=g
  const progress=[fmt(s[S.STOCK])+' ash · '+fmt(s[S.STOCK+1])+' frost',fmt(s[S.BEST])+' chained',fmt(s[S.SPILL])+' spilled',fmt(s[S.AUTO])+' delivered',quantity(q(Q.PAIRS),'pair'),fmt(s[S.SECONDS_USED])+'s spent',
    new Set(g.cases.map(i=>s[S.PATRON+i]).filter(Boolean)).size+' / 4 present',quantity(q(Q.DISCOVERIES),'history','histories')]
  const entries=commissions.map(([name,desc],id)=>({id,name,desc,status:q(Q.MATCH,id)})).sort((x,y)=>(x.status===2)-(y.status===2)).map(({id,name,desc,status})=>
    '<article class="commission '+(status===2?'filed':'')+'"><div class="expand"><h4>'+name+'</h4>'+note(desc)+
    '<small>'+(status===2?'Fulfilled':progress[id])+'</small></div>'+
    (status===2?icon('tick'):apply(A.SUBMIT,id,0,(status?'Claim ':'')+money(q(Q.FARE,id)),status?'cta':'btn',disabled(!status)))+'</article>').join('')
  return paper('Visitor commissions','letter',head('The request book',s[S.COMMISSIONS]+' / 8')+
    note((g.count<3?'Open High Tide to accept visitor commissions. ':'')+'One payment for each request. The first spends the materials when you claim it.')+
    (g.count<3?go('open',icon('crate')+' View next crate',-1,'inline'):'')+
    '<div class="roster">'+entries+'</div>',archiveTabs(d))
}
export function openCrate(d){
  const {g}=d,{s,q,count:n}=g
  if(s[S.REPLICA])return paper('The last crate','crate',lead('It has already been opened.')+choices(s[S.WON]?go('tours','Morning tours'):go('room','Open Room Zero')),'','small')
  const final=n===8,gate=q(Q.MISSING),price=q(Q.PRICE)
  const req=(ok,label,key,arg=-1)=>'<div class="ledger-row">'+check(ok,label)+(!ok?go(key,'View '+icon('next'),arg,'inline'):'')+'</div>'
  const needs=n===8?8:n-2,history=n===8?12:n>=7?8:4
  return paper('Next delivery','crate','<div class="columns"><div class="plate-caption">'+
    (final?'<div class="cabinet-object">'+relic(8)+'</div>':cameo(n,'large',false))+eyebrow(final?'No return address':'Exhibit '+roman[n])+
    '<h3>'+(final?'The last crate':name(n))+'</h3>'+
    lead(final?'From inside, you hear a voice repeating your last sentence. Half a second early.':worlds[n].scene)+
    (final?'':note('Produces '+sigil(n,worlds[n].material)+' · Favours '+sigil(q(Q.UNLOCK,n),worlds[q(Q.UNLOCK,n)].material)))+
    '</div><div class="expand">'+head('Requisition')+
    (s[S.TICKET]?'':req(false,'Thaw the railway','journal'))+
    (q(Q.NODES)?'':req(false,'Buy a study','studies',0))+
    (n>2?req(q(Q.LAWS)>=needs,'Laws · '+q(Q.LAWS)+' / '+needs,'archive'):'')+
    (n>=4?req(s[S.LOANS],'Lend a law','laws'):'')+
    (n>=5?req(q(Q.DISCOVERIES)>=history,'Histories · '+q(Q.DISCOVERIES)+' / '+history,'histories'):'')+
    (n>=6?req(s[S.FUSIONS],'Fuse a law','archive'):'')+
    (n>=7?req(s[S.CYCLES],'Make a return loop','network'):'')+
    (final?req(s[S.COMMISSIONS],'Fulfil a commission','commissions'):'')+
    '<div class="ledger-row">'+check(s[S.MONEY]>=price,'Curiosity')+exact(price)+'</div>'+meter(s[S.MONEY],price)+
    (s[S.MONEY]<price?note(money(Math.ceil(price-s[S.MONEY]))+' short'+(q(Q.INCOME)?' · ~'+duration((price-s[S.MONEY])/q(Q.INCOME))+' at admission rate':'')):'')+
    choices(apply(final?A.UNPACK:A.OPEN,0,0,icon('crate')+' Unpack '+money(price),'cta',disabled(gate)),'pile')+'</div></div>')
}
