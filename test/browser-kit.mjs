// Test-only, outside the published site. Browser events, DOM controls, a
// controllable animation clock and (optionally) a synthetic standard gamepad.
// No game actions, resources, endings or achievements are injected here.
import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {PREFIX,encode} from '../docs/play/storage.js'
import {newGame} from './util.mjs'
export const launch=(name='chromium')=>name==='chrome'?chromium.launch({channel:'chrome'}):({chromium,firefox,webkit})[name].launch()
export function runClock({pad=false}={}){
  let time=1500,queue=[],seq=0
  const clockBase=Date.now()
  Object.defineProperty(performance,'now',{value:()=>time})
  Date.now=()=>clockBase+time-1500
  window.requestAnimationFrame=fn=>{queue.push([++seq,fn]);return seq}
  window.cancelAnimationFrame=id=>{queue=queue.filter(item=>item[0]!==id)}
  window.advanceFrame=ms=>{
    time+=ms
    const current=queue
    queue=[]
    for(const [,fn] of current)fn(time)
  }
  if(!pad)return
  const device={index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  let connected=false
  Object.defineProperty(navigator,'getGamepads',{value:()=>connected?[device]:[]})
  window.connectPad=enabled=>{
    connected=enabled
    const e=new Event('gamepad'+(enabled?'connected':'disconnected'))
    Object.defineProperty(e,'gamepad',{value:device})
    window.dispatchEvent(e)
    window.advanceFrame(0)
  }
  window.pressPad=code=>{
    device.buttons[code]={pressed:true,value:1}
    window.advanceFrame(0)
    device.buttons[code]={pressed:false,value:0}
    window.advanceFrame(0)
  }
  window.moveStick=(x,y,scroll=0)=>{
    device.axes=[x,y,0,scroll]
    window.advanceFrame(16)
    device.axes=[0,0,0,0]
    window.advanceFrame(16)
  }
}
export async function gamePage(browser,url,{width=1366,height=850,mode='mouse',time=true,record=null,storage={},options={},dpr=1,shared=false}={}){
  const isTouch=mode==='touch'
  const settings={viewport:{width,height},deviceScaleFactor:dpr,hasTouch:isTouch,isMobile:isTouch&&browser.browserType().name()!=='firefox',acceptDownloads:true}
  const page=shared?await (await browser.newContext(settings)).newPage():await browser.newPage(settings)
  page.errors=[]
  page.on('pageerror',e=>{page.errors.push(e.message);console.error('Page error',e.message)})
  page.on('response',r=>{if(r.status()>=400)page.errors.push([r.status(),r.url()].join(' '))})
  if(time)await page.addInitScript(runClock,{pad:mode==='pad'})
  const init={...storage}
  if(record)init.a=record
  if(Object.keys(options).length)init.options=JSON.stringify(options)
  if(Object.keys(init).length)await page.addInitScript(({values,prefix})=>{
    if(sessionStorage.getItem('qa-initialized'))return
    for(const [k,v] of Object.entries(values))localStorage.setItem(prefix+k,v)
    sessionStorage.setItem('qa-initialized','true')
  },{values:init,prefix:PREFIX})
  await page.goto(url+'play/',{waitUntil:'load'})
  await ready(page)
  if(mode==='pad')await page.evaluate(()=>window.connectPad(true))
  page.setDefaultTimeout(5000)
  return page
}
export async function ready(p){
  await p.waitForSelector('#boot[hidden]',{state:'attached',timeout:15000})
  await p.evaluate(()=>document.fonts.ready.then(()=>Boolean(document.fonts.status)))
  if(await p.evaluate(()=>!!window.advanceFrame))await advance(p,0)
}
export const advance=(p,ms)=>p.evaluate(ms=>window.advanceFrame(ms),ms)
export const saved=p=>p.evaluate(prefix=>{
  return ['a','b'].map(k=>{try{return JSON.parse(localStorage.getItem(prefix+k))}catch{return null}}).filter(Boolean)
    .sort((x,y)=>y.generation-x.generation||y.saved-x.saved)[0]||null
},PREFIX)
export function record(data,meta={},now=Date.now()){
  const sim=newGame()
  assert.ok(sim.restore(data),'invalid capture save')
  return encode(sim,meta,now)
}
export class Pilot{
  constructor(page,mode){
    this.p=page;this.mode=mode;this.events=0
  }
  async hit(selector){
    const p=this.p,control=p.locator(selector).first()
    if(!await control.count())throw Error('Control missing '+selector+' in '+await this.summary())
    if(!await control.isEnabled())throw Error('Disabled '+selector+' in '+await this.summary())
    if(this.mode==='keys'){
      // Forward Tab, without calling element.focus() or clicking a locator.
      let n=0
      while(!await control.evaluate(el=>el===document.activeElement)){
        if(++n>110)throw Error('Tab could not reach '+selector)
        await p.keyboard.press('Tab')
      }
      await p.keyboard.press('Enter')
    }else if(this.mode==='pad'){
      await control.evaluate(el=>{
        for(let n=0;n<100&&el!==document.activeElement;n++)window.pressPad(5)
        if(el!==document.activeElement)throw Error('Controller could not reach '+el.outerHTML.slice(0,125))
        window.pressPad(0)
      })
    }else{
      const [x,y]=await control.evaluate(el=>{
        el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
        const r=el.getBoundingClientRect()
        const x=r.x+r.width*.5,y=r.y+r.height*.5
        const over=document.elementFromPoint(x,y)
        if(!el.contains(over))throw Error('Covered control '+el.outerHTML.slice(0,135)+' by '+over?.outerHTML.slice(0,140))
        return [x,y]
      })
      if(this.mode==='touch')await p.touchscreen.tap(x,y)
      else await p.mouse.click(x,y)
    }
    this.events++
  }
  btn(key){return this.hit('[data-do="'+key+'"]')}
  inSheet(key){return this.hit('#sheet [data-do="'+key+'"]')}
  go(key,a){return this.hit('#sheet [data-view="'+key+'"]'+(a==null?'':'[data-a="'+a+'"]'))}
  act(op,a=0,b=0){
    return this.hit('#sheet [data-act="'+op+'"][data-a="'+a+'"][data-b="'+b+'"]')
  }
  async close(){
    if(!await this.p.locator('dialog[open]').count())return
    if(this.mode==='keys'){
      for(let j=0;j<20&&await this.p.locator('dialog[open]').count();j++)await this.p.keyboard.press('Escape')
    }else if(this.mode==='pad')await this.p.evaluate(()=>window.pressPad(3))
    else await this.inSheet('close')
    assert.equal(await this.p.locator('dialog[open]').count(),0)
  }
  async select(i){await this.hit('#sheet [data-do="select"][data-a="'+i+'"]')}
  async pick(i){
    const item='.case[data-a="'+i+'"]'
    for(let j=0;j<4&&!await this.p.locator(item).count();j++)await this.btn('next-page')
    if(await this.p.locator(item).getAttribute('aria-pressed')!=='true')await this.hit(item)
  }
  async summary(){return (await this.p.locator('body').innerText()).replace(/\s+/g,' ').slice(-460)}
}
