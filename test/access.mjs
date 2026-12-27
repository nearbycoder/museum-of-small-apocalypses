// Automated accessibility checks on the served UI. axe-core is a local test
// dependency. It is never loaded by the game or the public site.
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {gamePage,launch,record,Pilot} from './browser-kit.mjs'
import {journey} from './campaign.mjs'
import {newGame,A} from './util.mjs'

const {frames}=journey('courier',{exhaust:true})
const first=newGame()
first.act(A.TURN);first.step(6);first.act(A.POUR,0,1);first.step(360)
frames.first=first.snapshot()
const {server,url}=await serve()
const browser=await launch('chromium')
const axe=fileURLToPath(import.meta.resolve('axe-core/axe.min.js'))
const issues=new Map()
let checked=0
async function scan(p,label){
  assert.deepEqual(p.errors,[],label+' page errors')
  if(!await p.evaluate(()=>Boolean(window.axe)))await p.addScriptTag({path:axe})
  const found=await p.evaluate(async()=>{
    await document.fonts.ready
    const result=await window.axe.run(document,{resultTypes:['violations']})
    return result.violations.map(({id,impact,nodes})=>[id,impact,nodes.map(n=>[n.target.join(' '),n.html.slice(0,170),n.failureSummary])])
  })
  checked++
  assert.deepEqual(p.errors,[],label+' scan errors')
  for(const [rule,impact,nodes] of found){
    const key=impact+' '+rule
    if(!issues.has(key))issues.set(key,new Map())
    const group=issues.get(key)
    for(const [selector,html,detail] of nodes){
      if(!group.has(selector))group.set(selector,{label,html,detail})
    }
  }
}
async function foyer(width,height){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  p.errors=[]
  p.on('pageerror',e=>p.errors.push(e.message))
  try{
    await p.goto(url)
    await scan(p,'entrance')
    if(await p.locator('#menu').isVisible()){
      await p.locator('#menu').click()
      await scan(p,'navigation')
      await p.locator('#menu').click()
    }
    for(const id of ['watch','enlarge','moon']){
      await p.locator('#'+id).click()
      if(id==='watch')await p.waitForFunction(()=>document.querySelector('video').currentTime>0)
      if(id==='moon')await p.locator('#lamp').click()
      await scan(p,id)
      await p.locator('dialog[open] [data-dismiss]').click()
    }
  }finally{await p.close()}
}
async function cabinet(width,height,state){
  const p=await gamePage(browser,url,{width,height,time:false,record:record(frames[state]),options:{motion:'reduced',mute:true}})
  const ui=new Pilot(p,'mouse')
  const panel=async key=>{
    assert.equal(await p.locator('#sheet[open]').getAttribute('data-page'),key)
    await scan(p,key)
  }
  const visit=async key=>{await ui.go(key);await panel(key)}
  try{
    await scan(p,state)
    if(state==='first'){
      await ui.btn('turn');await panel('finish')
      await visit('fusion');await ui.inSheet('back')
      await visit('rerun');await ui.close()
      await ui.btn('archive');await visit('open');await ui.close()
      await ui.btn('studies');await panel('studies')
    }
    if(state==='replica'){
      await ui.btn('goal')
      await scan(p,'crate')
      await ui.inSheet('mechanism')
      await scan(p,'puzzle')
    }
    if(state==='ending'){
      await ui.btn('goal')
      await panel('tours')
      await visit('charter');await visit('ending');await visit('credits')
    }
    if(state!=='all')return
    const groups={house:[],studies:[],network:['layout','automation','overflow','pressure','plans'],archive:['laws','histories','commissions','postcards'],options:['access','saves'],inspect:['clocks','guests'],journal:['voices','guide','help','accounts']}
    for(const [action,pages] of Object.entries(groups)){
      await ui.btn(action)
      await panel(action)
      for(const page of pages)await visit(page)
      if(action==='studies'){
        for(let dept=1;dept<8;dept++){
          await ui.hit('.dept[data-a="'+dept+'"]')
          await panel('studies')
        }
        await visit('refund')
      }
      if(action==='options'){
        await visit('transfer');await ui.inSheet('back')
        await visit('restart')
      }
      await ui.close()
    }
  }finally{await p.close()}
}
try{
  for(const [width,height] of [[1366,768],[390,844],[667,375]]){
    await foyer(width,height)
    for(const state of ['start','first','replica','ending','all'])await cabinet(width,height,state)
  }
  console.log(checked,'views scanned')
  for(const [key,items] of issues){
    console.log(key,items.size)
    for(const [selector,{label,html,detail}] of items)console.log(label,selector,html,detail)
  }
  if(issues.size)process.exitCode=1
}finally{await browser.close();server.close()}
