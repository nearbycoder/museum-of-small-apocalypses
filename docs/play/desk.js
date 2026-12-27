import {Act as A,Q,S} from './engine.js'
import {encode} from './storage.js'
import {exhibits as worlds,roman} from './catalog.js'
import {script,speakerOf,poseOf} from './audio.js'
import {studies,departments} from './studies.js'
import {B,icon,money,face,relic} from './print.js'
import {inspect,pour,clocks,guests,network,layout,automation,overflow,pressure,plans,replacePlan} from './cabinet.js'
import {archive,finish,rerun,fusion,laws,histories,requests,openCrate} from './collection.js'
import {room,mirrorFrame,ending,toursPage,charter,postcards} from './morning.js'
import {studiesPage,refundPage,suggested} from './workshop.js'
import {guides} from './guide.js'

const pages={...guides,studies:studiesPage,refund:refundPage,inspect,pour,clocks,guests,network,layout,automation,overflow,pressure,plans,replacePlan,
  archive,finish,rerun,fusion,laws,histories,commissions:requests,open:openCrate,room,ending,tours:toursPage,charter,postcards}
const locks=new Set(['recap','house','credits','damaged','other','guide','help','restart','saves','transfer','confirmImport','options','access','voices','ending','abandon','room','refund','replacePlan'])
const worldsPages=new Set(['inspect','pour','network','layout','clocks','guests','overflow','pressure','laws','histories','finish','fusion','rerun','postcards'])
const aftercare=new Set([A.POUR,A.OPEN,A.TURN,A.FILE,A.AGAIN,A.MELD])
const panelSelector='.sheet-body'
function signature(el){
  if(!el?.dataset)return ''
  return ['do','a','b','view','act','key','value','voice','volume'].map(k=>el.dataset[k]??'').join('/')
}
const defaultFocus='[data-do="close"]'
// Live forecasts and prices must never replace the button under a pointer or
// steal focus from a reader. Patch changed leaves but keep the controls.
function patch(old,next){
  if(!old||!next)return
  if(old.nodeType!==next.nodeType||old.nodeName!==next.nodeName){old.replaceWith(next.cloneNode(true));return}
  if(old.nodeType===3){if(old.data!==next.data)old.data=next.data;return}
  if(old.nodeType!==1||old.isEqualNode(next))return
  if(old.nodeName==='svg'||old.nodeName==='SVG'){old.replaceWith(next.cloneNode(true));return}
  for(const attr of Array.from(old.attributes)){
    if(!next.hasAttribute(attr.name))old.removeAttribute(attr.name)
  }
  for(const attr of next.attributes){
    if(old.getAttribute(attr.name)!==attr.value)old.setAttribute(attr.name,attr.value)
  }
  const count=next.childNodes.length
  for(let i=0;i<count;i++){
    if(old.childNodes[i])patch(old.childNodes[i],next.childNodes[i])
    else old.append(next.childNodes[i].cloneNode(true))
  }
  while(old.childNodes.length>count)old.lastChild.remove()
}
export class Desk {
  constructor(g,el){
    this.g=g;this.el=el
    this.dept=0;this.node=-1;this.edition=0;this.article=0
    this.socket=0;this.hint=0;this.plan=0
    this.path=[]
    this.preview=g.sim.copy()
    this.frame=g.sim.copy()
    this.template=document.createElement('template')
    el.addEventListener('cancel',ev=>{ev.preventDefault();this.back()})
    let backdrop=false
    el.addEventListener('pointerdown',e=>{backdrop=e.target===el})
    el.addEventListener('click',e=>{if(e.target===el&&backdrop)this.close()})
    el.addEventListener('input',e=>{
      const key=e.target.dataset.volume
      if(key){
        this.g.opts[key]=+e.target.value/100
        this.g.setPreferences()
        e.target.nextElementSibling.textContent=e.target.value+'%'
      }
    })
    el.addEventListener('change',async e=>{
      const file=e.target.id==='import-file'&&e.target.files?.[0]
      if(!file)return
      e.target.value=''
      if(file.size>48000){this.importError('That file is too large to be a museum save.');return}
      try{
        const text=await file.text()
        if(this.key==='transfer')this.checkImport(text)
      }catch{this.importError('Could not read this file. Your current cabinet is safe.')}
    })
  }
  get opened(){return this.el.open}
  get canTick(){return !locks.has(this.key)}
  get freeze(){return this.opened&&(!this.canTick||this.held)}
  trial(command,a=0,b=0){
    this.preview.state.set(this.g.s)
    return this.preview.act(command,a,b)?this.preview:null
  }
  forecast(seconds){
    this.frame.state.set(this.g.s)
    this.frame.step(seconds*2)
    return this.frame
  }
  open(key,arg){
    const wasOpen=this.opened
    if(!wasOpen)this.returnTo=document.activeElement
    this.path=[]
    this.held=false
    this.show(key,arg)
    if(!wasOpen){
      this.el.showModal()
      this.g.audio.effect('clink',{volume:.28,pitch:1.36})
    }
    this.startFocus()
    if(key==='room')this.paint(performance.now())
  }
  savePlace(){
    const {key,arg,i,dept,node,target,edition,held,socket,mechanism}=this
    return {key,arg,i,dept,node,target,edition,held,socket,mechanism,
      scroll:this.el.querySelector(panelSelector)?.scrollTop||0,selector:signature(document.activeElement)}
  }
  nav(key,arg,replace=false){
    if(!replace){
      if(key===this.key&&key!=='node')return
      this.path.push(this.savePlace())
      if(this.path.length>14)this.path.shift()
    }
    this.show(key,arg)
    this.startFocus()
    this.paint(performance.now())
  }
  show(key,arg){
    const {g}=this
    if(key==='node'){
      this.node=arg;this.dept=Math.floor(arg/12)
      key='studies'
    }else if(key==='studies'){
      if(Number.isInteger(arg))this.dept=arg
      this.node=suggested(g,this.dept)
    }
    this.key=key;this.arg=arg
    this.i=worldsPages.has(key)&&Number.isInteger(arg)&&arg<g.count&&arg>=0?arg:g.pick
    this.edition=g.s[S.PRINT+this.i]
    if(key==='pour'){
      const options=g.stage.order().filter(j=>g.q(Q.NEAR,this.i,j))
      this.target=options.find(j=>g.q(Q.RESONANCE,this.i,j))??options[0]
      this.held=g.s[S.STOCK+this.i]>=g.q(Q.DOSE)
    }else if(['finish','rerun','fusion','layout','plans'].includes(key))this.held=true
    else this.held=false
    if(key==='laws'&&!Number.isInteger(arg)&&g.q(Q.LAWS)===1&&g.s[S.SEAL+this.i]){
      this.i=g.cases.find(k=>k!==this.i)
    }
    if(key==='room'){
      this.mechanism=!!g.s[S.TRIES]||Array.from(g.s.slice(S.RING,S.WEST+1)).some(Boolean)
      this.socket=0;this.hint=0
      if(!this.mechanism)this.story()
      if(g.s[S.REPLICA]===2)for(const x of ['favor','letgo'])g.say(x)
    }
    if(key==='ending'){
      g.audio.setSong('platform')
      for(const x of ['clock','locking','card','desk'])g.say(x)
    }
    this.render(true)
  }
  story(){for(const x of ['kit','minute','waiting'])this.g.say(x)}
  startFocus(target){
    const h=this.el.querySelector('#sheet-title')
    const el=target||h
    if(this.g.controls?.pad)this.g.controls.focus(target||this.el.querySelector('button[aria-pressed="true"],.sheet-body button.cta:not(:disabled),.sheet-body button:not(:disabled)')||this.el.querySelector(defaultFocus))
    else el?.focus({preventScroll:true})
    this.ensureTab()
  }
  ensureTab(){
    for(const node of this.el.querySelectorAll('.sheet-tabs [aria-pressed="true"],.departments [aria-pressed="true"],.exhibit-list [aria-pressed="true"],.reader nav [aria-pressed="true"]')){
      const r=node.parentNode
      if(r.scrollWidth>r.clientWidth)r.scrollLeft=node.offsetLeft-(r.clientWidth-node.clientWidth)/2
    }
  }
  back(){
    if(!this.path.length){this.close();return}
    const at=this.path.pop()
    Object.assign(this,at)
    this.render(true)
    this.el.querySelector(panelSelector).scrollTop=at.scroll
    const target=[...this.el.querySelectorAll('[data-do]')].find(el=>signature(el)===at.selector&&!el.disabled)
    this.startFocus(target)
  }
  close(){
    if(!this.opened||this.key==='other')return
    clearTimeout(this.toastTimer);clearTimeout(this.voiceTimer)
    this.el.close();this.el.replaceChildren()
    this.path=[];this.key=''
    if(this.g.s[S.WON]&&this.g.audio.song==='platform'&&this.g.seen.includes('desk')){
      // The score has a natural ending. Return to the chamber programme there.
      this.g.audio.finishMorning=true
    }
    const target=this.returnTo
    if(target?.isConnected&&target!==document.body&&target.getClientRects().length)target.focus({preventScroll:true})
    else if(this.g.controls?.pad)this.g.controls.focus(document.getElementById('goal'))
    this.g.last=performance.now()
    this.g.update()
    if(this.g.canSave&&this.g.ready)this.g.save()
  }
  hold(){
    if(!this.canTick)return
    if(this.g.paused){this.g.paused=false;this.held=false;this.g.update()}
    else this.held=!this.held
    this.g.last=performance.now()
    this.refresh()
  }
  render(fresh=false){
    const g=this.g, make=pages[this.key]
    if(!make)throw Error('Missing desk page '+this.key)
    const page=make(this)
    const held=this.held||g.paused||!this.canTick
    const title='<div class="heading">'+(this.path.length?B('back',icon('back'),0,0,'round',' aria-label="Back"'):icon(page.mark))+
      '<h2 id="sheet-title" tabindex="-1">'+page.title+'</h2></div>'
    const counters='<div class="sheet-counters">'+(this.canTick?money(g.s[S.MONEY])+
      B('hold',icon(held?'play':'pause')+'<span>'+(held?'Resume':'Pause')+'</span>',0,0,'freeze'+(held?' stopped':''),' aria-label="'+(held?'Resume':'Pause')+' cabinet"'):'')+
      (this.key==='other'?'':B('close',icon('close'),0,0,'round',' aria-label="Close"'))+'</div>'
    const scrollable=this.key==='help'?'tabindex="0" role="region" aria-labelledby="sheet-title"':'tabindex="-1"'
    const html='<header class="sheet-header">'+title+counters+'</header>'+
      (page.tabs?'<div class="sheet-tabs">'+page.tabs+'</div>':'')+
      '<div class="sheet-body" '+scrollable+'>'+page.body+'</div>'
    this.el.className=page.width||'standard'
    this.el.dataset.page=this.key
    if(fresh||!this.el.firstChild){
      this.el.innerHTML='<div class="binding"><div class="leaves">'+html+'</div><div class="sheet-pad" aria-hidden="true">A Select · B Back · Y Close · LB / RB Focus · RT Scroll</div><div class="spoken" hidden aria-live="polite"></div><div class="message" role="status" hidden></div></div>'
      if(g.audio.talking)this.voice(g.audio.talking)
      return
    }
    const current=document.activeElement, sig=signature(current)
    const heldFocus=current?.closest('.leaves')
    this.template.innerHTML='<div class="leaves">'+html+'</div>'
    patch(this.el.querySelector('.leaves'),this.template.content.firstElementChild)
    if(heldFocus&&(!current.isConnected||current.disabled||sig!==signature(current))){
      const next=[...this.el.querySelectorAll('[data-do]')].find(el=>signature(el)===sig&&!el.disabled)
      if(next)next.focus({preventScroll:true})
      else this.startFocus()
    }
    if(g.controls?.pad&&document.activeElement?.matches('[data-do]'))document.activeElement.classList.add('pad-focus')
  }
  refresh(){
    if(!this.opened)return
    this.render()
    this.paint(performance.now())
    this.ensureTab()
  }
  live(){if(this.opened&&this.canTick)this.render()}
  paint(time){if(this.key==='room')mirrorFrame(this,time)}
  voice(id){
    const box=this.el.querySelector('.spoken')
    if(!box||!this.g.opts.captions||['room','ending','voices'].includes(this.key))return
    clearTimeout(this.voiceTimer)
    box.innerHTML=face(poseOf(id))+'<span><strong>'+speakerOf(id)+'</strong> '+script[id]+'</span>'
    box.hidden=false
    this.voiceTimer=setTimeout(()=>box.hidden=true,Math.max(3300,script[id].length*73))
  }
  message(html){
    const box=this.el.querySelector('.message')
    if(!box)return
    clearTimeout(this.toastTimer)
    box.innerHTML=html;box.hidden=false
    this.toastTimer=setTimeout(()=>box.hidden=true,3600)
  }
  select(i){
    this.i=i
    this.edition=this.g.s[S.PRINT+i]
    this.g.pick=i;this.g.stage.show(i)
    this.g.audio.effect('clink',{volume:.42,pitch:.9+i*.08})
    this.g.update()
    this.refresh()
  }
  study(id){
    this.dept=Math.floor(id/12);this.node=id
    this.g.audio.effect('clink',{volume:.39})
    this.refresh()
    if(window.innerWidth<=760){
      const el=this.el.querySelector('.research-focus')
      el?.scrollIntoView({block:'nearest',behavior:'instant'})
      if(document.activeElement?.matches(':focus-visible')||this.g.controls?.pad)this.g.controls.focus(el?.querySelector('.cta:not(:disabled),.outline')||el)
    }
  }
  execute(op,a,b){
    const g=this.g,s=g.s
    if(op===A.CHARTER&&s[S.EDICT]===a)return
    if(!g.action(op,a,b)){
      this.message('That action isn’t available yet. Check the requirements above.');this.refresh();return
    }
    if(aftercare.has(op)){
      const old=g.name(a)
      if(op!==A.OPEN){g.pick=op===A.MELD?b:a;g.stage.show(g.pick)}
      this.close()
      if(op===A.FILE)g.hint(relic(a)+'<span>'+worlds[a].law+' filed<br><small>'+old+' begins again · lend a law in Archive</small></span>',4300)
      if(op===A.MELD)g.hint('Fused '+worlds[a].law+' into '+g.name(b))
      if(op===A.AGAIN)g.hint('A new history begins at '+old)
      return
    }
    if(op===A.UNPACK){this.open('room');return}
    if(op===A.STRIKE){
      if(s[S.REPLICA]===2){this.open('room');return}
      this.message('The clock chimes '+g.q(Q.HOUR)+' times. Match all six markers.')
    }
    if(op===A.LEAVE){this.open('ending');return}
    if(op===A.ACCEPT){
      if(a>0){g.pick=s[S.TARGET];g.stage.show(g.pick);this.close();g.hint('Tour '+(s[S.LEVEL]+1)+' started · '+g.name(g.pick));return}
      this.open('tours');return
    }
    if(op===A.CLAIM){
      this.message('Tour '+s[S.LEVEL]+' complete · '+money(s[S.LEVEL]*20000))
      g.audio.effect('chime')
    }
    if(op===A.SUBMIT)this.message('Request fulfilled · '+money(g.q(Q.FARE,a)))
    if(op===A.INLAY)this.socket=[1,2,3].map(k=>(a+k)%3).find(k=>!g.q(Q.DIAL_OK,k+3))??a
    if(op===A.RESET_CLOCK)this.socket=0
    if(op===A.SWAP){this.i=a;g.pick=a;g.stage.show(a);g.update();this.message('Swapped '+g.name(a)+' and '+g.name(b))}
    if(op===A.SKETCH){
      if(this.key==='replacePlan')this.back()
      this.message(icon('tick')+' Plan '+roman[a]+' saved')
    }
    if(op===A.INSTALL)this.message(icon('tick')+' Plan '+roman[a]+' installed · undo in Settings')
    if(op===A.LEND)this.message(b?worlds[b-1].law+' is now on loan to '+g.name(a):'Law returned')
    if(op===A.LINK){
      if(!b)this.message('Route removed')
      else{
        const text=g.name(a)+' → '+g.name(b-1)+(s[S.COURIER]?' · Pip is on duty':' · deliveries paused')
        if(g.q(Q.RUNS)===1&&s[S.AUTO]===0&&!g.paused){g.pick=a;g.stage.show(a);this.close();g.hint(text);return}
        this.message(text)
      }
    }
    this.refresh()
  }
  handle(op,a,b,button){
    const g=this.g,{view,act,voice,key,value}=button.dataset
    if(op==='close'){this.close();return}
    if(op==='resume'){g.paused=false;this.close();return}
    if(op==='back'){this.back();return}
    if(op==='to'||op==='tab'){
      if(op==='tab'&&view===this.key)return
      if(view==='node'&&this.key==='studies'){this.study(a);return}
      this.nav(view,a<0?undefined:a,op==='tab');return
    }
    if(op==='hold'){this.hold();return}
    if(op==='act'){this.execute(+act,a,b);return}
    if(op==='objective'){this.close();g.run('goal');return}
    if(op==='select'){this.select(a);return}
    if(op==='destination'){this.target=a;this.refresh();return}
    if(op==='edition'){this.edition=a;this.refresh();return}
    if(op==='drawer'){this.plan=a;this.refresh();return}
    if(op==='article'){this.article=a;this.refresh();return}
    if(op==='dept'){this.study(suggested(g,a));return}
    if(op==='study'){this.study(a);return}
    if(op==='buy'){
      const owned=g.has(a)
      if(g.action(A.BUY,a)){
        this.message(icon('tick')+' '+studies[a][0]+(owned?' · Rank '+g.s[S.RESEARCH+a]:' studied'))
        if(a===0&&!owned)this.node=1
        this.refresh()
        if(g.controls.pad||button.matches(':focus-visible')){
          const link=this.el.querySelector('.research-focus .outline, .research-focus .cta')||this.el.querySelector('.leaf[aria-pressed=true]')
          g.controls.focus(link)
        }
      }else this.message('The study could not be purchased.')
      return
    }
    if(op==='refund'){
      const total=g.q(Q.REFUND,a)
      if(g.action(A.DISMANTLE,a)){
        this.open('studies',a)
        this.message(departments[a][0]+' returned · '+money(total))
      }
      return
    }
    if(op==='mechanism'||op==='story'){
      this.mechanism=op==='mechanism'
      if(!this.mechanism)this.story()
      this.render(true);this.startFocus();this.paint(performance.now());return
    }
    if(op==='hint'){this.hint=this.hint===2?0:this.hint+1;this.refresh();return}
    if(op==='socket'){this.socket=a;this.refresh();return}
    if(op==='voice'){if(Object.hasOwn(script,voice))g.say(voice,true,true);return}
    if(op==='setting'||op==='choose-setting'){
      if(!Object.hasOwn(g.opts,key))return
      g.opts[key]=op==='setting'?!g.opts[key]:value
      g.setPreferences()
      if(key==='pad'&&!g.opts.pad)g.controls.pointer()
      if(!g.opts.mute)g.audio.unlock()
      if(!g.opts.captions)this.el.querySelector('.spoken').hidden=true
      this.refresh();return
    }
    if(op==='test-sound'){g.audio.effect('chime');return}
    if(op==='save'){this.message(g.save()?'Saved in this browser.':'Could not save. Export a copy.');return}
    if(op==='export'){this.download();return}
    if(op==='copy'){this.copy();return}
    if(op==='browse'){this.el.querySelector('#import-file').click();return}
    if(op==='import'){this.checkImport(this.el.querySelector('#import-data').value.trim());return}
    if(op==='confirm-import'){
      if(g.restoreText(this.importing))g.hint('Restored the imported shift.')
      else this.message('Import failed. The current cabinet is intact.')
      return
    }
    if(op==='undo'){
      if(g.restoreText(g.breakpoint||g.vault.get('undo')))g.hint('Restored checkpoint. Use Restore again to swap back.')
      else this.message('Could not read that checkpoint.')
      return
    }
    if(op==='restart'){g.reset();g.hint('A new night begins.');return}
    if(op==='reload')location.reload()
  }
  download(){
    try{
      const blob=new Blob([encode(this.g.sim,this.g.meta)],{type:'application/json'})
      const url=URL.createObjectURL(blob),link=document.createElement('a')
      link.href=url;link.download='museum-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
      this.el.append(link);link.click();link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),10000)
    }catch{this.message('The cabinet failed its checks. Your earlier save has been kept.')}
  }
  async copy(){
    const field=this.el.querySelector('#import-data')
    field.value=encode(this.g.sim,this.g.meta)
    try{
      await navigator.clipboard.writeText(field.value)
      this.message('Copied the current shift.')
    }catch{
      field.select()
      this.message('Save text selected. Use Copy on your device.')
    }
  }
  importError(txt){const error=this.el.querySelector('#transfer-error');if(error)error.textContent=txt}
  checkImport(text){
    if(!this.g.vault.inspect(text)){
      this.importError('Invalid or incompatible save. The current cabinet has not changed.');return
    }
    this.importing=text;this.nav('confirmImport')
  }
}
