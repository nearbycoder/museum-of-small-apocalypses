import {icon,crest} from '../icons.js'
import {Simulation, Act as A, S, Q} from './engine.js'
import {Vault,PREFIX,decode,encode} from './storage.js'
import {Soundscape,script,poseOf,speakerOf} from './audio.js'
import {Gallery} from './gallery.js'
import {Desk} from './desk.js'
import {Controls} from './input.js'
import {exhibits as worlds,eras,fmt,fixed,roman,duration,quantity} from './catalog.js'
import {relic} from './print.js'
import {studies} from './studies.js'

const $=id=>document.getElementById(id)
const set=(node,html)=>{if(node.innerHTML!==html)node.innerHTML=html}
const put=(node,value)=>{const v=String(value);if(node.textContent!==v)node.textContent=v}
const button=(node,html)=>{if(node.dataset.html!==html){node.innerHTML=html;node.dataset.html=html}}
const hasSeen=(a,x)=>a.includes(x)
const elapsed=()=>performance.now()
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
for(const el of document.querySelectorAll('[data-crest]'))el.innerHTML=crest

class Museum {
  constructor(sim){
    this.sim=sim;this.s=sim.state;this.q=sim.read.bind(sim)
    let storage
    try {storage=window.localStorage}catch{}
    this.vault=new Vault(sim,storage)
    this.opts=this.vault.options()
    this.restore=this.vault.resume()
    this.pick=this.s[S.STARTED]?this.restore.meta?.selected||0:0
    this.paused=this.restore.meta?.paused||false
    this.seen=this.restore.meta?.seen||[]
    this.canSave=!this.restore.broken
    this.breakpoint=null
    this.ready=false;this.hidden=false
    this.lag=0;this.last=elapsed();this.nextSave=Date.now()+8000;this.paintAt=0
    this.audio=new Soundscape(this.opts,(key,start)=>this.caption(key,start))
    this.stage=new Gallery($('scene'),sim,this.opts,layout=>this.plates(layout))
    this.desk=new Desk(this,$('sheet'))
    this.setPreferences()
  }
  get count(){return this.s[S.COUNT]}
  get meta(){return {selected:this.pick,seen:this.seen,paused:this.paused}}
  get frozen(){return this.paused||this.hidden||this.desk.freeze}
  get cases(){return Array.from({length:this.count},(_,i)=>i)}
  has(id){return this.s[S.RESEARCH+id]>0}
  full(i){return this.s[S.AGE+i]>=this.q(Q.DURATION,i)}
  fraction(i){return this.s[S.AGE+i]/this.q(Q.DURATION,i)}
  name(i){return worlds[i].name}
  ageName(i){
    if(!this.q(Q.SPECIMEN,i))return worlds[i].stages[0]
    if(this.full(i))return 'Ready to file'
    return worlds[i].stages[1+Math.min(2,Math.floor(this.fraction(i)*3))]
  }
  mark(id){if(!this.seen.includes(id))this.seen.push(id)}
  caption(id,speaking){
    this.currentLine=id
    const p=poseOf(id)
    $('portrait').dataset.pose=p
    set($('person'),speakerOf(id)+' '+icon('sound'))
    put($('subtitle'),script[id])
    $('speaker').setAttribute('aria-label','Replay '+speakerOf(id)+' • '+script[id])
    $('speaker').classList.toggle('talking',speaking&&this.opts.captions&&!this.desk.opened)
    if(speaking)this.desk.voice(id)
  }
  say(id,interrupt=false,repeat=false){
    if(repeat||!hasSeen(this.seen,id)){
      this.mark(id)
      this.audio.say(id,interrupt)
    }
  }
  hint(html,time=2900){
    clearTimeout(this.dismissId)
    $('notice').innerHTML=html;$('notice').hidden=false
    this.dismissId=setTimeout(()=>$('notice').hidden=true,time)
    if(this.desk.opened)this.desk.message(html)
  }
  updateStory(){
    const s=this.s
    if(s[S.TICKET]&&s[S.ELAPSED]>16&&!this.seen.includes('visitors')&&!this.audio.talking)this.say('visitors')
    if(s[S.AUTO] && !this.seen.includes('delivered'))this.say('delivered')
    if(s[S.CYCLES]&&!this.seen.includes('loop'))this.say('loop')
    if(s[S.COUNT]===8 && this.q(Q.LAWS)>=7 && !this.seen.includes('writing'))this.say('writing')
    if(s[S.COUNT]===8 && this.q(Q.MISSING)===0 && !s[S.REPLICA] && !this.seen.includes('crate'))this.say('crate')
  }
  save(){
    if(!this.canSave)return false
    const ok=this.vault.save({...this.meta,hold:this.desk.freeze&&this.desk.key!=="recap"})
    if(!ok&&this.vault.conflict){this.otherDesk();return false}
    if(!ok&&!this.storageWarned){
      this.storageWarned=true
      this.hint('Local saving is unavailable. Keep a copy with Settings → Export.',6500)
    }
    this.nextSave=Date.now()+8000
    return ok
  }
  otherDesk(){
    this.canSave=false;this.paused=true;this.audio.suspend()
    this.desk.open('other')
  }
  backup(text){
    if(!this.canSave)return
    this.breakpoint=text||encode(this.sim,this.meta)
    this.vault.checkpoint(this.meta,this.breakpoint)
  }
  restoreText(text){
    const item=decode(this.sim,text,Date.now(),false)
    if(!item)return false
    this.backup()
    if(!this.sim.restore(item.data))return false
    this.replace(item.meta)
    return true
  }
  reset(){
    this.backup()
    this.sim.reset()
    this.replace({selected:0,seen:[],paused:false})
  }
  replace(meta){
    this.audio.quiet()
    Object.assign(this,{pick:meta.selected,seen:meta.seen,paused:meta.paused,canSave:true,lag:0})
    this.stage.reset();this.stage.refresh(this.pick);this.stage.show(this.pick)
    this.audio.setSong(this.s[S.REPLICA]&&!this.s[S.WON]?'roomzero':'night')
    this.caption(this.seen.filter(id=>Object.hasOwn(script,id)).at(-1)||'welcome',false)
    this.desk.close()
    this.last=elapsed();this.update();this.save()
  }
  setPreferences(){
    const doc=document.documentElement
    doc.dataset.motion=this.opts.motion
    doc.dataset.contrast=this.opts.contrast
    doc.dataset.size=this.opts.size
    $('mute').innerHTML=icon(this.opts.mute?'mute':'sound')
    $('mute').setAttribute('aria-label',this.opts.mute?'Unmute':'Mute')
    this.audio.apply()
    if(this.ready){this.vault.configure(this.opts);this.stage.refresh(this.pick)}
  }
  async start(){
    await this.stage.load
    this.ready=true
    this.stage.reset()
    this.stage.refresh(this.pick);this.stage.show(this.pick)
    this.caption(this.seen.filter(id=>Object.hasOwn(script,id)).at(-1)||'welcome',false)
    this.mark('welcome')
    if(this.s[S.REPLICA]&&!this.s[S.WON])this.audio.setSong('roomzero')
    this.controls=new Controls(this)
    this.watchEvents()
    this.update()
    this.stage.refresh(this.pick)
    this.last=elapsed()
    requestAnimationFrame(t=>this.loop(t))
    $('boot').classList.add('out')
    setTimeout(()=>$('boot').hidden=true,420)
    if(this.restore.broken)this.desk.open('damaged')
    else if(this.restore.recap?.elapsed>=30&&this.restore.recap.credited>0)this.desk.open('recap',this.restore)
    else if(this.restore.recovered)this.hint('Recovered the previous intact save.',5000)
    else if(this.vault.failed)this.hint('Local storage is unavailable. Use Settings to export your shift.',5500)
    if(this.restore.recap?.credited)this.save()
    if(document.hidden)this.sleep()
  }
  watchEvents(){
    const wake=()=>{if(this.ready)this.audio.unlock()}
    for(const event of ['pointerdown','keydown','touchend'])window.addEventListener(event,wake,{passive:true})
    const size=()=>this.stage.refresh(this.pick)
    new ResizeObserver(size).observe($('room'))
    new ResizeObserver(size).observe($('goal'))
    window.addEventListener('resize',size)
    document.fonts.ready.then(size)
    document.addEventListener('pointermove',e=>{
      this.stage.hand={x:e.clientX/window.innerWidth-.5,y:e.clientY/window.innerHeight-.5}
    },{passive:true})
    // One delegation point for mouse, keyboard, touch, AT and controller.
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-do]')
      if(!b||b.disabled||!this.ready)return
      if(this.desk.opened&&!this.desk.el.contains(b))return
      const {do:op,a,b:opt}=b.dataset
      this.run(op,Number(a||0),Number(opt||0),b)
    })
    const asleep=this.sleep=()=>{
      if(this.hidden)return
      this.hidden=true;this.away=Date.now();this.skipped=this.paused||this.desk.freeze&&this.desk.key!=="recap"
      this.save();this.audio.suspend()
    }
    const awake=()=>{
      if(!this.hidden)return
      this.hidden=false;this.last=elapsed()
      if(!this.vault.current()){this.otherDesk();return}
      const away=Math.floor((Date.now()-this.away)/1000)
      if(!this.skipped&&this.canSave&&away>0){
        const item=decode(this.sim,encode(this.sim,this.meta,this.away))
        if(item&&this.sim.restore(item.data)){
          if(item.recap.elapsed>=30&&item.recap.credited>0)this.desk.open('recap',item)
          this.save()
        }
      }
      this.audio.resume();this.update()
    }
    window.addEventListener('pagehide',asleep)
    window.addEventListener('pageshow',()=>{if(!document.hidden)awake()})
    document.addEventListener('visibilitychange',()=>document.hidden?asleep():awake())
    window.addEventListener('storage',e=>{
      if(e.key!==null&&![PREFIX+'a',PREFIX+'b'].includes(e.key))return
      if(!this.vault.current()&&this.desk.key!=='other')this.otherDesk()
    })
  }
  loop(t){
    requestAnimationFrame(next=>this.loop(next))
    const dt=Math.max(0,t-this.last)
    this.last=t
    if(this.hidden)return
    if(!this.frozen){
      this.lag+=dt
      if(this.lag>=500){
        const beats=Math.min(14400,Math.floor(this.lag/500))
        this.lag-=beats*500
        this.advance(beats)
      }
    }
    if((!this.desk.opened||!this.desk.freeze)&&Date.now()>this.nextSave&&this.s[S.STARTED])this.save()
    const interval=this.stage.still?160:this.desk.opened?100:(this.opts.quality==='light'?40:this.stage.detail?16:32)
    if(t-this.paintAt>=interval-.35){
      const moment=this.paintAt?t-this.paintAt:0
      this.paintAt=t
      const recording=this.desk.key==='room'&&this.s[S.REPLICA]===1
      this.stage.draw(this.frozen&&!recording?0:Math.min(.15,moment/1000))
      this.desk.paint(t)
      if(!this.stage.still&&!this.desk.opened)this.animatePortrait(t)
    }
    this.controls.poll(t)
  }
  animatePortrait(t){
    const portrait=$('portrait')
    this.opening=(this.opening||0)*.54+this.audio.level()*.46
    const open=Math.round(this.opening*20)/20
    if(this.lastMouth!==open){
      portrait.style.setProperty('--voice',open)
      this.lastMouth=open
    }
    const lit=(Math.sin(.0023*t)+1)*.5
    portrait.style.setProperty('--shine',Math.round(30*lit)/30)
  }
  advance(beats){
    if(!this.s[S.STARTED])return
    const s=this.s,was=s.slice(S.SENT,S.SENT+8),prev=s.slice(S.AGE,S.AGE+8), oldAuto=s[S.AUTO],cards=this.q(Q.SIGNATURE)
    this.sim.step(beats)
    for(let i=0;i<this.count;i++){
      if(s[S.SENT+i]>was[i])this.deliver(i,s[S.ROUTE+i]-1,true)
      if(prev[i]<this.q(Q.DURATION,i)&&this.full(i)){
        this.stage.spark(i,worlds[i].color,'Ready')
        this.audio.effect('chime',{volume:.34,pitch:1+i*.045})
      }
    }
    if(s[S.AUTO]>oldAuto)this.audio.effect('tick',{pitch:1.2,volume:.43})
    if(this.q(Q.SIGNATURE)>cards)this.newCard()
    this.updateStory();this.update()
    this.desk.live()
  }
  deliver(from,to,auto,matched){
    const singing=this.stage.pour(from,to,auto,matched)
    if(!singing||this.stage.t<(this.nextChime??0))return
    this.nextChime=this.stage.t+3.8
    const pan=((this.stage.byId.get(to)?.x??this.stage.w*.5)/this.stage.w-.5)*1.1
    this.audio.effect('chime',{delay:auto?1.25:.56,volume:auto?.23:.37,pan})
  }
  newCard(){
    this.audio.effect('chime')
    this.hint('A postcard from Ada · '+worlds[this.s[S.MAIL]-1].postcard[0],5400)
  }
  action(op,a=0,b=0){
    const s=this.s,cards=this.q(Q.SIGNATURE),first=!s[S.TICKET],begin=!s[S.STARTED]
    const from=op===A.DISPATCH?s.slice(S.SENT,S.SENT+8):null
    const matched=op===A.POUR&&this.q(Q.RESONANCE,a,b)
    const protect=[A.DISMANTLE,A.FILE,A.AGAIN,A.MELD,A.LEND,A.SWAP,A.OPEN,A.UNPACK,A.LEAVE,A.LIFT,A.CLAIM,A.ACCEPT,A.SKETCH,A.INSTALL]
    const checkpoint=protect.includes(op)?encode(this.sim,this.meta):null
    const ok=this.sim.act(op,a,b)
    if(!ok)return false
    if(checkpoint)this.backup(checkpoint)
    const sound=(k,opts)=>this.audio.effect(k,opts)
    switch(op){
      case A.TURN:
        this.stage.turn(a);sound('wind',{pitch:1.1});sound(a===0?'erupt':a===3?'zap':a===2?'wave':'toast',{delay:.24,volume:a===0?.87:.46})
        if(begin)this.say('eruption',true)
        break
      case A.POUR:
        this.deliver(a,b,false,matched)
        sound('pour',{pitch:1.2})
        sound('clink',{delay:.58,pitch:.88+.05*b})
        if(first){
          this.pick=1;this.stage.show(1)
          sound('thaw',{delay:.46});sound('train',{delay:1.33,volume:.63})
          this.say('departure');this.say('ticket')
          this.hint(relic(1)+'<span>Ticket for Yesterday<br><small>First artifact · filed in the Archive</small></span>',3700)
        }else{
          this.stage.spark(b,worlds[b].color,'+'+fmt(s[S.LAST_GAIN]))
          if(this.q(Q.SIGNATURE)>cards)this.newCard()
        }
        break
      case A.DISPATCH:
        for(const i of this.cases)if(s[S.SENT+i]>from[i])this.deliver(i,s[S.ROUTE+i]-1,true)
        if(this.q(Q.SIGNATURE)>cards)this.newCard()
        sound('tick',{volume:.63});break
      case A.OPEN:
        this.pick=this.count-1;this.stage.refresh(this.pick);this.stage.show(this.pick)
        this.stage.spark(this.pick);sound('chime')
        if(this.pick===2)this.say('tide')
        if(this.pick===5)this.say('gravity')
        break
      case A.BUY:
        sound('stamp');sound('toast',{delay:.1})
        if(a===1)this.say('pip')
        this.stage.spark(this.pick)
        break
      case A.FILE:case A.MELD:case A.AGAIN:
        sound('stamp');sound('chime',{delay:.18})
        this.stage.spark(a)
        if(op===A.FILE)this.say('permanent')
        break
      case A.SWAP:this.stage.refresh(a);this.stage.show(a);sound('wind');break
      case A.SKETCH:sound('stamp');break
      case A.INSTALL:this.stage.refresh(this.pick);this.stage.show(this.pick);sound('wind');sound('clink',{delay:.34});break
      case A.UNPACK:this.audio.setSong('roomzero');sound('stamp');this.say('tonight',true);break
      case A.LEAVE:this.audio.setSong('platform');sound('train',{volume:.6});break
      case A.STRIKE:sound(s[S.REPLICA]===2?'chime':'stamp');break
      case A.LEND:case A.HIRE:case A.LINK:case A.FORK:case A.SPEED:
        sound('toast',{volume:.67});this.stage.spark(a);break
      default:sound('clink',{pitch:1.03,volume:.75})
    }
    this.update()
    this.save()
    return true
  }
  choose(i,inspect=false){
    if(i>=this.count)return
    if(!this.s[S.STARTED]&&i===0){this.action(A.TURN,0);return}
    if(!this.s[S.TICKET]&&i===1){
      if(this.q(Q.PROOF,0,1)){this.action(A.POUR,0,1);return}
      this.hint(this.s[S.STARTED]?'Gather 5 ash to thaw the station.':'Turn Mount Cinder to make ash.')
      return
    }
    const again=this.pick===i
    this.pick=i;this.stage.show(i);this.update()
    this.audio.effect('clink',{pitch:.87+.08*i,volume:.72})
    if((again||inspect)&&this.opts.hints&&!this.s[S.TICKET]){this.run('pour');return}
    if(again||inspect)this.desk.open(this.full(i)?'finish':'inspect',i)
  }
  run(op,a=0,b=0,btn){
    if(this.desk.opened){this.desk.handle(op,a,b,btn);return}
    const s=this.s,i=this.pick
    if(op==='pause'){
      this.paused=!this.paused
      this.update();this.save();$('pause').focus({preventScroll:true})
      return
    }
    if(op==='sound'){this.opts.mute=!this.opts.mute;this.setPreferences();if(!this.opts.mute)this.audio.unlock();return}
    if(op==='replay'){this.say(this.currentLine||'welcome',true,true);return}
    if(op==='case'){this.choose(a);return}
    if(op==='prev-page'||op==='next-page'){
      const g=this.stage
      g.page=(g.page+g.layout.pages+(op==='prev-page'?-1:1))%g.layout.pages
      this.pick=g.order()[g.page*g.layout.limit];g.refresh(this.pick);this.update();return
    }
    if(op==='turn'){
      if(!s[S.STARTED])this.pick=0
      if(this.full(i)){this.desk.open('finish',i);return}
      if(!this.action(A.TURN,i))this.hint('Already wound · producing '+fixed(this.q(Q.OUTPUT,i),2)+' '+worlds[i].material.toLowerCase()+'/s')
      return
    }
    if(op==='pour'){
      if(!s[S.TICKET]){
        if(!this.action(A.POUR,0,1))this.hint(!s[S.STARTED]?'Turn the volcano first.':'Ash will be ready in '+duration((this.q(Q.DOSE)-s[S.STOCK])/this.q(Q.OUTPUT)))
      } else this.desk.open('pour',i)
      return
    }
    if(op==='goal'){this.objective().go();return}
    if(op==='inspect'){this.desk.open('inspect',i);return}
    if(op==='archive'){this.desk.open('archive');return}
    this.desk.open(op)
  }
  objective(){
    const s=this.s,q=this.q,n=this.count,gate=q(Q.MISSING)
    const desk=(op,arg)=>()=>this.desk.open(op,arg)
    const goal=(text,go,ready=false)=>({text,go,ready})
    const price=x=>'<em>'+icon('curiosity')+fmt(x)+'</em>'
    if(s[S.WON])return s[S.CHALLENGE]?
      goal('Tour '+(s[S.LEVEL]+1)+' · '+worlds[s[S.TARGET]].name+' '+fmt(q(Q.RUSH))+' / '+fmt(s[S.GOAL]),desk('tours'),q(Q.CONTRACT_MET)&&q(Q.RUSH)>=s[S.GOAL]):
      goal('Plan the next morning tour',desk('tours'),true)
    if(s[S.REPLICA])return goal(s[S.REPLICA]===2?'Let the minute go':'Open Room Zero',desk('room'),true)
    if(gate===1)return goal('Turn the volcano',()=>this.action(A.TURN,0))
    if(gate===2)return goal('Pour ash into Last Winter',()=>this.run('pour'),q(Q.PROOF,0,1))
    if(gate===3)return goal('Study the coiled spring'+price(q(Q.COST,0)),desk('studies',0),s[S.MONEY]>=q(Q.COST,0))
    if(gate===0)return goal(n<8?'Unpack '+worlds[n].name+price(q(Q.PRICE)):'Open the last crate'+price(q(Q.PRICE)),desk('open'),true)
    const fresh=this.cases.find(i=>this.full(i)&&!s[S.SEAL+i])
    if(fresh!=null)return goal('File '+this.name(fresh)+' in the collection',desk('finish',fresh),true)
    if(n===2 && !this.has(1)){
      const id=this.has(0)?1:0
      return goal(id?'Hire Pip the courier'+price(q(Q.COST,id)):'Unlock the courier workshop',desk('studies',0),s[S.MONEY]>=q(Q.COST,id))
    }
    if(this.has(1)&&!q(Q.RUNS)&&!s[S.AUTO])return goal('Give Pip a delivery route',desk('network'),true)
    if(gate===4||gate===10)return goal('File '+q(Q.LAWS)+' / '+quantity(gate===10?8:n-2,'law')+' in the Archive',desk('archive'))
    if(gate===5)return goal('Lend a law to another world',desk('laws'),true)
    if(gate===6||gate===8||gate===11)return goal('Collect '+q(Q.DISCOVERIES)+' / '+(gate===6?4:gate===8?8:12)+' histories',desk('histories'))
    if(gate===7)return goal('Fuse a finished world into another',desk('archive'))
    if(gate===9)return goal('Complete a return loop',desk('network'))
    if(gate===12)return goal('Fulfil a visitor commission',desk('commissions'))
    return goal('Next · '+(worlds[n]?.name||'The last crate')+price(q(Q.PRICE)),desk('open'))
  }
  plates(layout){
    const {points,pages,current,low,panel}=layout
    this.markers=[]
    $('cases').innerHTML=points.map(({i,d,w,x,y,edge})=>{
      const h=panel+(low?0:2)
      const start=y-.525*d
      const boxW=Math.round(Math.min(w-3,Math.max(110,d*1.07))),labelW=Math.round(Math.min(w-6,Math.min(265,Math.max(d*.89,158))))
      const font=Math.min(18,Math.max(10,labelW/11.9)),sub=Math.min(14,Math.max(10,labelW/14))
      return '<button data-do="case" data-a="'+i+'" class="case" style="left:'+(x-boxW/2)+'px;top:'+start+'px;width:'+boxW+'px;height:'+(edge-start+h)+'px;--label-y:'+(edge-start)+'px;--label-w:'+labelW+'px;--label-h:'+h+'px;--case-font:'+font+'px;--sub-font:'+sub+'px;--climate:'+worlds[i].color+'">'+
      '<span class="plaque"><span class="name">'+(labelW<117?worlds[i].short:worlds[i].name)+'</span><span class="material"></span><b></b></span><span class="ribbon" hidden></span><span class="route-name" hidden></span></button>'
    }).join('')
    this.markers=[...$('cases').children].map(el=>({el,i:+el.dataset.a,material:el.querySelector('.material'),ribbon:el.querySelector('.ribbon'),route:el.querySelector('.route-name')}))
    $('pager').hidden=pages===1
    put($('page-no'),'Shelf '+(current+1)+' / '+pages)
    this.markersUpdate()
  }
  markersUpdate(){
    const s=this.s
    for(const {el,i,material,ribbon,route} of this.markers||[]){
      const fraction=this.fraction(i)
      const done=fraction>=1
      el.style.setProperty('--fraction',String(fraction))
      el.setAttribute('aria-pressed',i===this.pick)
      el.classList.toggle('complete',done)
      let status=done?'Ready to file':s[S.HOLD+i]?'On hold':(s[S.TICKET]||!i)?fmt(s[S.STOCK+i])+' '+worlds[i].material: 'Frozen'
      button(material,icon(done?'tick':worlds[i].icon)+' '+status)
      // Use the actual plaque (including any shelf numeral) as the name.
      // Short labels on small screens still have the complete description.
      let details=this.name(i)+', '+Math.floor(100*fraction)+'% complete.'
      const symbol=done?'archive':s[S.LENS]===i+1?'star':s[S.LAW+i]||s[S.FUSED+i]?'law':s[S.SEAL+i]?'tick':''
      ribbon.hidden=!symbol
      if(symbol)button(ribbon,icon(symbol))
      const to=s[S.ROUTE+i]-1
      route.hidden=to<0
      if(to>=0){
        const on=this.q(Q.NEAR,i,to)&&s[S.COURIER]
        button(route,icon(on?'arrow':'pause')+' '+roman[s[S.SLOT+to]])
        details+=' Route to '+this.name(to)+(on?' active.':' paused.')
      }
      el.setAttribute('aria-description',details)
    }
  }
  update(){
    const {s,q,pick:i}=this
    const w=worlds[i],done=this.full(i),wound=s[S.WIND+i]>0,cost=q(Q.DOSE)
    const ready=s[S.STOCK+i]>=cost
    const stage=q(Q.STAGE)
    this.markersUpdate()
    const obj=this.objective()
    button($('task'),obj.text+' '+icon('next'))
    $('goal').classList.toggle('ready',!!obj.ready)
    put($('chapter'),(stage===6?'After hours':'Act '+roman[stage-1])+' · '+eras[stage])
    put($('balance'),fmt(s[S.MONEY]))
    put($('rate'),'+'+fixed(q(Q.INCOME),1)+'/s')
    put($('visitors'),fmt(q(Q.GUESTS)));put($('laws'),q(Q.LAWS))
    const power=done||!s[S.STARTED]||!wound&&!ready&&s[S.TICKET]
    const canPour=ready&&s[S.STARTED]
    button($('turn'),icon(done?'archive':wound?'clock':'turn')+(done?'File history':wound?'Wound · '+duration(s[S.WIND+i]):'Turn globe'))
    $('turn').className=power?'cta':'outline'
    $('turn').setAttribute('aria-disabled',String(!!(wound&&!done)))
    button($('pour'),icon('pour')+'Pour '+w.material.toLowerCase())
    $('pour').className=(!power&&canPour)?'cta':'outline'
    $('pour').setAttribute('aria-disabled',String(!s[S.TICKET]&&!canPour))
    button($('selected'),icon(w.icon)+' '+w.name)
    put($('progress'),s[S.HOLD+i]?'On hold':s[S.STARTED]?this.ageName(i)+' · '+Math.floor(100*this.fraction(i))+'%':'Awaiting a turn')
    button($('pause'),icon(this.paused?'play':'pause'))
    $('pause').setAttribute('aria-label',this.paused?'Resume':'Pause')
    $('curtain').hidden=!this.paused
    $('research-dot').hidden=!s[S.TICKET]||!studies.some((_,k)=>!this.has(k)&&!q(Q.REASON,k))
    $('route-dot').hidden=!this.has(1)||q(Q.RUNS)>=Math.min(this.count,q(Q.SERVICE))
    $('archive-dot').hidden=!this.cases.some(k=>this.full(k))||(!s[S.TICKET])
    $('journal-dot').hidden=!Array.from({length:8},(_,k)=>k).some(k=>q(Q.MATCH,k)===1)
    this.stage.selected=i
  }
}
async function boot(){
  try{
    const sim=await Simulation.load()
    await new Museum(sim).start()
  }catch(error){
    console.error(error)
    $('boot').hidden=false
    $('boot').classList.remove('out')
    $('loading').textContent='The museum could not open. Check your connection, then reload in a browser with WebAssembly.'
    const b=document.createElement('button');b.className='cta';b.textContent='Try again';b.onclick=()=>location.reload();$('boot').append(b)
  }
}
boot()
