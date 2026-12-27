import {icon} from '../icons.js'

const focusable='button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), textarea, summary, select, [tabindex="0"]'
const keys={p:'pause',m:'sound',i:'inspect',r:'studies',c:'network',l:'archive',j:'journal',t:'turn',f:'pour',g:'goal',o:'options'}
const arrows={ArrowUp:12,ArrowDown:13,ArrowLeft:14,ArrowRight:15}
const isText=el=>el.matches('textarea,input:not([type="range"]),select')
const center=el=>{
  const {x,y,width:w,height:h}=el.getBoundingClientRect()
  return {x:x+w/2,y:y+h/2,w,h}
}
const byId=id=>document.getElementById(id)
// Use coordinates for directional movement and document order for shoulders.
// The latter also reaches text controls behind a scroll boundary.
export class Controls {
  constructor(game) {
    this.g=game
    this.last=[]
    this.initialized=false
    this.next=0
    this.activePad=-1
    document.addEventListener('keydown',e=>this.key(e))
    document.addEventListener('pointerdown',()=>this.pointer(),{capture:true,passive:true})
    window.addEventListener('gamepadconnected',e=>this.connect(e.gamepad))
    window.addEventListener('gamepaddisconnected',e=>{
      if(e.gamepad.index===this.activePad)this.disconnect()
    })
    window.addEventListener('blur',()=>{this.next=0})
  }
  get root(){return this.g.desk.opened?this.g.desk.el:byId('museum')}
  all(){
    return [...this.root.querySelectorAll(focusable)].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[inert]'))
  }
  pointer(){
    this.pad=false
    document.querySelector('.pad-focus')?.classList.remove('pad-focus')
    document.documentElement.removeAttribute('data-pad')
    byId('padtip').hidden=true
  }
  focus(el){
    if(!el)return
    document.querySelector('.pad-focus')?.classList.remove('pad-focus')
    if(this.pad)el.classList.add('pad-focus')
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  initial(){
    const d=this.g.desk
    return d.opened?d.el.querySelector('[autofocus],.sheet-body .cta:not(:disabled),.sheet-body button:not(:disabled)'):byId('goal')
  }
  move(code){
    const active=document.activeElement, list=this.all()
    const idx=list.indexOf(active)
    if(idx<0){this.focus(this.initial()||list[0]);return}
    const step=code===4||code===12||code===14?-1:1
    if(code===4||code===5){this.focus(list[(idx+step+list.length)%list.length]);return}
    const xs=code>=14, a=center(active)
    if(xs&&active.matches('input[type=range]')){
      step>0?active.stepUp():active.stepDown()
      active.dispatchEvent(new Event('input',{bubbles:true}))
      return
    }
    let min=Infinity, best
    for(const candidate of list){
      if(candidate===active)continue
      const b=center(candidate)
      const dist=step*(xs?b.x-a.x:b.y-a.y)
      if(dist<4)continue
      const cross=Math.abs(xs?b.y-a.y:b.x-a.x)
      const off=Math.max(0,cross-(xs?a.h+b.h:a.w+b.w)*.44)
      // A small tie-breaker favours an aligned control over a long label.
      const score=dist+off*3+cross*.36+Math.max(0,dist-350)*.4
      if(score<min){min=score;best=candidate}
    }
    if(best)this.focus(best)
    else this.scroll(step*115)
  }
  key(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    if(this.pad)this.pointer()
    const g=this.g,d=g.desk,t=e.target,k=e.key.toLowerCase()
    if(k==='escape'){
      e.preventDefault()
      if(e.repeat)return
      if(d.opened)d.back()
      else if(g.paused)g.run('pause')
      else d.open('house')
      return
    }
    if(isText(t))return
    if(d.opened&&(k==='pageup'||k==='pagedown')){
      e.preventDefault()
      this.scroll((k==='pageup'?-1:1)*this.root.querySelector('.sheet-body').clientHeight*.85)
      return
    }
    if(t.matches('.sheet-body[tabindex="0"]')&&(k==='arrowup'||k==='arrowdown'))return
    if(e.key in arrows&&!t.matches('input[type=range]')){
      e.preventDefault();this.move(arrows[e.key]);return
    }
    if(k==='?'&&!d.opened){e.preventDefault();d.open('help');return}
    if(d.opened){
      if(k==='p'&&d.canTick&&!e.repeat){e.preventDefault();d.hold()}
      return
    }
    if(e.repeat&&k!=='tab'&&k!=='shift'){e.preventDefault();return}
    if(k in keys){e.preventDefault();g.run(keys[k]);return}
    if(k===' '&&!t.matches('button,a,input')){e.preventDefault();g.run('turn');return}
    if(k==='enter'&&!t.matches('button,a,input')){e.preventDefault();g.run('goal');return}
    if(/^[1-8]$/.test(k)&&Number(k)<=g.count){e.preventDefault();g.choose(g.stage.order()[+k-1])}
  }
  scroll(amount){
    const panel=this.g.desk.el.querySelector('.sheet-body')
    if(panel)panel.scrollTop+=amount
  }
  connect(pad){
    if(!this.g.opts.pad||!pad||pad.mapping!=='standard')return
    this.activePad=pad.index
    this.last=[]
    this.initialized=false
    this.g.hint(icon('pad')+' Controller ready · A selects · B returns',3000)
  }
  disconnect(){
    this.activePad=-1;this.pointer()
    this.last=[]
    this.g.hint('Controller disconnected. Touch, mouse and keyboard are still active.',4200)
  }
  press(code){
    const g=this.g,d=g.desk
    this.pad=true
    document.documentElement.dataset.pad='true'
    g.audio.unlock()
    const el=document.activeElement
    const inScope=el!==document.body&&this.root.contains(el)
    if(code===1){
      if(d.opened)d.back()
      else if(g.paused)g.run('pause')
      else d.open('house')
    }else if(code===0){
      const target=inScope&&el.matches(focusable)?el:this.initial()
      if(target){this.focus(target);target.click()}
    }else if(code===9){
      if(d.opened){if(d.canTick)d.hold();else d.close()}
      else g.run('pause')
    }else if(code===8){if(!d.opened)d.open('options');else d.close()}
    else if(code===4||code===5||code>=12&&code<=15)this.move(code)
    else if(code===6||code===7){
      if(d.opened)this.scroll((code===6?-1:1)*145)
      else g.choose(g.stage.order()[(g.stage.order().indexOf(g.pick)+g.count+(code===6?-1:1))%g.count])
    }else if(code===2||code===3){
      if(d.opened){
        if(code===2)this.focus(d.el.querySelector('.sheet-body .cta:not(:disabled)'))
        else d.close()
      }else g.run(code===2?'turn':'pour')
    }
    const tip=byId('padtip')
    tip.textContent='A Select   ·   B Menu   ·   X Turn   ·   Y Pour   ·   LB / RB Focus'
    tip.hidden=false
    clearTimeout(this.tipTimer)
    this.tipTimer=setTimeout(()=>tip.hidden=true,5500)
    if(document.activeElement.matches(focusable))document.activeElement.classList.add('pad-focus')
  }
  poll(t){
    if(!this.g.opts.pad||!navigator.getGamepads||this.g.hidden)return
    if(this.activePad<0&&t<this.discover)return
    this.discover=t+650
    let pads
    try {pads=Array.from(navigator.getGamepads())}catch{return}
    let pad=pads[this.activePad]
    if(!pad){
      if(this.activePad!==-1)this.disconnect()
      pad=pads.find(p=>p?.mapping==='standard')
      if(!pad)return
      this.connect(pad)
    }
    const pressed=Array.from(pad.buttons,b=>b.pressed||b.value>.6)
    const x=pad.axes[0]||0,y=pad.axes[1]||0
    if(Math.max(Math.abs(x),Math.abs(y))>.56)pressed[Math.abs(y)>Math.abs(x)?y>0?13:12:x>0?15:14]=true
    if(this.initialized){
      for(const code of [1,9,8,0,2,3,4,5,12,13,14,15,6,7]){
        const repeat=(code>=4&&code<=7||code>=12)&&t>=this.next
        if(pressed[code]&&(!this.last[code]||repeat)){
          this.next=t+(this.last[code]?150:380)
          this.press(code);break
        }
      }
      if(Math.abs(pad.axes[3]||0)>.25)this.scroll(12*pad.axes[3])
    }
    this.initialized=true;this.last=pressed
  }
}
