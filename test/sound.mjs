// Browser Web Audio integration check. An analyser listens to the existing
// compressor's output in the test context. Nothing touches system volume.
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {launch,ready} from './browser-kit.mjs'
import {PREFIX} from '../docs/play/storage.js'

function tapMeters(){
  const API=window.AudioContext||window.webkitAudioContext
  const channels=[],songs=[]
  let ctx,output
  const actual=API.prototype
  for(const key of ['createDynamicsCompressor','createGain','createMediaElementSource']){
    const original=actual[key]
    actual[key]=function(...args){
      const node=original.apply(this,args)
      ctx=this
      if(key==='createDynamicsCompressor'){
        output=this.createAnalyser()
        node.connect(output)
      }
      if(key==='createGain'&&channels.length<3)channels.push(node)
      if(key==='createMediaElementSource')songs.push(args[0])
      return node
    }
  }
  window.readSound=()=>{
    const samples=new Float32Array(2048)
    output?.getFloatTimeDomainData(samples)
    const rms=Math.sqrt(samples.reduce((n,x)=>n+x*x,0)/samples.length)
    return {state:ctx?.state||'unopened',gain:channels.map(c=>c.gain.value),rms,time:songs[0]?.currentTime||0,track:songs[0]?.currentSrc.split('/').at(-1)}
  }
}
const {url,server}=await serve()
async function sound(engine){
  const browser=await launch(engine)
  const mobile=engine==='webkit'
  const p=await browser.newPage({hasTouch:mobile,isMobile:mobile,viewport:mobile?{width:390,height:844}:{width:1240,height:820}})
  const urls=[],errors=[]
  const snapshot=()=>p.evaluate(()=>window.readSound())
  const click=selector=>p.locator(selector)[mobile?'tap':'click']()
  const until=fn=>p.waitForFunction(fn,null,{timeout:6500})
  try{
    p.setDefaultTimeout(6500)
    p.on('response',r=>{if(r.url().includes('/audio/'))urls.push(r.url().split('/').at(-1))})
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(tapMeters)
    await p.goto(url+'play/')
    await ready(p)
    assert.equal((await snapshot()).state,'unopened')
    assert.equal(urls.length,0)
    await click('#speaker')
    await until(()=>readSound().state==='running'&&readSound().time>.37&&readSound().rms>.002&&readSound().gain[0]<.16)
    const talk=await snapshot()
    assert.equal(talk.track,'night.mp3')
    assert.ok(urls.includes('welcome.mp3'))
    await until(()=>readSound().gain[0]>.245)
    const normal=await snapshot()
    assert.ok(normal.gain[0]>talk.gain[0]*1.5)
    // Muting must also silence dialogue that is in progress. A disconnected
    // gain can retain its last reported value until it has an active source.
    await click('#speaker')
    await until(()=>readSound().gain[0]<.16&&readSound().rms>.01)
    await click('#mute')
    await until(()=>readSound().gain.every(v=>v<.0001)&&readSound().rms<.0003)
    await click('#mute')
    await until(()=>readSound().rms>.0005)
    await click('[data-do="options"]')
    for(const name of ['speech','music','effects']){
      const range=p.locator('#volume-'+name)
      await range.press('Home')
      assert.equal(await range.inputValue(),'0')
    }
    await until(()=>readSound().gain.slice(0,2).every(v=>v<.001)&&readSound().rms<.0003)
    await p.locator('#volume-effects').press('End')
    await click('[data-do="test-sound"]')
    await until(()=>readSound().gain[1]>.78&&readSound().rms>.002)
    await p.locator('#volume-effects').press('Home')
    await p.locator('#volume-speech').press('End')
    await click('[data-voice="welcome"]')
    await until(()=>readSound().gain[2]>.95&&readSound().rms>.002)
    assert.match(await p.locator('.spoken').textContent(),/Do turn the volcano/)
    await click('[data-key="captions"]')
    assert.equal(await p.locator('.spoken').isVisible(),false)
    await click('[data-view="access"]')
    await click('[data-key="motion"][data-value="reduced"]')
    for(const option of ['flash','contrast','size'])await click('[data-key="'+option+'"]')
    await p.locator('#sheet [data-do="close"]').click()
    const options=await p.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'options')),PREFIX)
    assert.deepEqual([options.effects,options.music,options.speech,options.captions],[0,0,1,false])
    assert.deepEqual([options.motion,options.flash,options.contrast,options.size],['reduced',true,true,true])
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
    await until(()=>readSound().state==='suspended')
    await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
    await click('#turn')
    await until(()=>readSound().state==='running')
    await p.reload()
    await ready(p)
    assert.equal(await p.locator('html').getAttribute('data-motion'),'reduced')
    assert.equal((await snapshot()).state,'unopened')
    assert.deepEqual(errors,[])
    console.log('PASS',engine,'audio gesture, analyser RMS, duck, mute, separate faders, captions, suspension, assist settings')
  }catch(e){
    console.error(engine,await snapshot(),urls,errors)
    throw e
  }finally{await browser.close()}
}
try{for(const engine of ['chromium','webkit'])await sound(engine)}finally{server.close()}
