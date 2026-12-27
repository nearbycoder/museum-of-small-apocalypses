import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {serve} from '../tools/serve.mjs'
import {A,S} from './util.mjs'
import {publicPath} from './path.mjs'
import {advance,gamePage,launch,Pilot,saved} from './browser-kit.mjs'

const devices=[
  ['chromium','mouse',1440,900],
  ['chromium','touch',390,844],
  ['webkit','touch',820,1180],
  ['chromium','keys',1280,800],
  ['webkit','mouse',1280,720],
  ['chromium','pad',1366,768],
  ['webkit','touch',320,568,true],
  ['chromium','touch',568,320,true],
  ['webkit','touch',844,390,true],
  ['chromium','pad',768,1024,true]
]
if(process.argv.includes('firefox'))devices.push(['firefox','keys',1280,800])
if(process.argv.includes('chrome'))devices.push(['chrome','keys',1366,768,true])
const title=cmd=>Object.keys(A).find(k=>A[k]===cmd)
async function play(ui,event){
  const {p}=ui
  const {command:op,a,b,elapsed}=event
  if(elapsed)await advance(p,elapsed*1000)
  switch(op){
    case A.TURN:await ui.btn('turn');break
    case A.POUR:
      await ui.pick(a)
      await ui.btn('pour')
      if(await p.locator('dialog[open]').count()){
        await ui.hit('#sheet [data-do="destination"][data-a="'+b+'"]')
        await ui.act(op,a,b)
      }
      break
    case A.BUY:
      await ui.btn('studies')
      await ui.hit('#sheet [data-do="dept"][data-a="'+Math.floor(a/12)+'"]')
      await ui.hit('#sheet [data-do="study"][data-a="'+a+'"]')
      await ui.inSheet('buy')
      break
    case A.LINK:
      await ui.btn('network')
      await ui.select(a)
      await ui.act(op,a,b)
      break
    case A.SKETCH:case A.INSTALL:
      await ui.btn('network');await ui.go('plans')
      await ui.hit('[data-do="drawer"][data-a="'+a+'"]')
      if(op===A.SKETCH)assert.match(await p.locator('#sheet').innerText(),/1 route · 0 altered clocks · 0 specialists · 1 loan\b/)
      if(op===A.INSTALL)assert.ok((await p.locator('#sheet .forecast').innerText()).includes('Pip’s deliveries'))
      await ui.act(op,a,b)
      break
    case A.SWAP:
      await ui.btn('network');await ui.go('layout')
      await ui.hit('.mini-case[data-a="'+a+'"]');await ui.act(op,a,b)
      break
    case A.FILE: case A.AGAIN: case A.MELD:
      await ui.btn('archive');await ui.go('finish',a)
      if(op!==A.FILE)await ui.go(op===A.AGAIN?'rerun':'fusion',a)
      await ui.act(op,a,b)
      break
    case A.OPEN: case A.UNPACK:
      await ui.btn('archive');await ui.go('open');await ui.act(op)
      if(op===A.UNPACK)await ui.inSheet('mechanism')
      break
    case A.LEND:
      await ui.btn('laws');await ui.select(a);await ui.act(op,a,b)
      break
    case A.FOCUS: case A.PARTY: case A.HIRE: case A.SPEED:
      await ui.btn('inspect');await ui.go(op===A.SPEED?'clocks':'guests')
      if(op!==A.PARTY)await ui.select(op===A.FOCUS?a-1:a)
      await ui.act(op,a,b)
      break
    case A.SUBMIT:
      await ui.btn('archive');await ui.go('commissions');await ui.act(op,a,b)
      break
    case A.INLAY:
      await ui.hit('#sheet [data-do="socket"][data-a="'+a+'"]');await ui.act(op,a,b)
      break
    case A.DIAL:case A.STRIKE:case A.LEAVE:
      await ui.act(op,a,b)
      break
    case A.CHARTER:
      await ui.btn('goal');await ui.go('charter');await ui.act(op,a,b)
      break
    case A.ACCEPT:case A.CLAIM:
      await ui.btn('goal');await ui.act(op,a,b)
      break
    default: throw Error('No UI path for '+title(op))
  }
  if(op===A.LEAVE){
    assert.equal(await p.locator('dialog').getAttribute('data-page'),'ending')
    await ui.go('credits')
    await ui.go('tours')
  }
  if(![A.UNPACK,A.INLAY,A.DIAL,A.STRIKE].includes(op))await ui.close()
}
const {log,marks}=publicPath()
async function journey(browser,url,[engine,mode,width,height,assisted=false]){
  const options=assisted?{mute:true,contrast:true,size:true,motion:'reduced'}:{mute:true}
  const p=await gamePage(browser,url,{mode,width,height,options})
  const ui=new Pilot(p,mode)
  let index=0
  try{
    for(const event of log){
      await play(ui,event)
      const actual=(await saved(p))?.data
      if(!actual)throw Error('No save after '+title(event.command))
      const mismatch=event.state.map((v,k)=>Math.abs(actual[k]-v)>.0001?[k,actual[k],v]:null).filter(Boolean)
      if(mismatch.length)throw Error('State divergence in '+title(event.command)+' [index, actual, expected] '+JSON.stringify(mismatch.slice(0,8)))
      if(p.errors.length)throw Error(p.errors.join(', '))
      index++
    }
    assert.equal((await saved(p)).data[S.LEVEL],1)
    if(mode==='pad'){
      await p.evaluate(()=>window.connectPad(false))
      assert.match(await p.locator('#notice').innerText(),/disconnected/)
    }
    console.log('PASS',engine,mode,width+'×'+height,index,'state comparisons,',ui.events,'UI activations'+(assisted?', assist settings':''))
  }catch(e){
    console.error(engine,mode,'action',index+1,title(log[index]?.command),log[index]?.a,log[index]?.b,await ui.summary())
    await mkdir('.work/checks',{recursive:true})
    await p.screenshot({path:'.work/checks/fail-'+engine+'-'+mode+'.png',timeout:8000}).catch(()=>{})
    throw e
  }finally{await p.close()}
}
async function run(){
  const {url,server}=await serve()
  const filter=process.argv.slice(2)
  try{
    for(const cfg of devices){
      if(filter.length&&!filter.includes(cfg[0])&&!filter.includes(cfg[1]))continue
      const browser=await launch(cfg[0])
      try{await journey(browser,url,cfg)}finally{await browser.close()}
    }
    console.log('Deterministic cabinet time in seconds',marks)
  }finally{server.close()}
}
await run()
