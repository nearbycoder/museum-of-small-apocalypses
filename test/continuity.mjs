// Exercise persistence through the shipping UI and actual browser storage.
// The lifecycle events are synthetic so no wall-clock wait or OS sleep is needed.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {advance,gamePage,launch,Pilot,ready,record,saved,runClock} from './browser-kit.mjs'
import {serve} from '../tools/serve.mjs'
import {journey} from './campaign.mjs'
import {S,newGame} from './util.mjs'
import {PREFIX} from '../docs/play/storage.js'
const {frames}=journey('courier')
const {server,url}=await serve()
const {argv}=process
const engines=argv.includes('--quick')?['chromium']:['chromium','webkit']
const screen=async(p,name)=>assert.equal(await p.locator('dialog[open]').getAttribute('data-page'),name)
const onFile=async(p,fn)=>{
  const [download]=await Promise.all([p.waitForEvent('download'),fn()])
  assert.match(download.suggestedFilename(),/^museum-.*\.json$/)
  const data=await readFile(await download.path(),'utf8')
  await download.delete()
  return data
}
const visibility=(p,value)=>p.evaluate(hidden=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
  document.dispatchEvent(new Event('visibilitychange'))
},value)
async function roundTrip(ui){
  const {p}=ui
  await ui.btn('turn')
  await advance(p,3500);await ui.btn('pour')
  await advance(p,21000);await ui.btn('studies');await ui.inSheet('buy');await ui.close()
  await ui.btn('pause')
  const original=await saved(p)
  assert.equal(original.data[S.RESEARCH],1)
  assert.equal(original.meta.paused,true)
  const saves=async()=>{await ui.btn('options');await ui.go('saves')}
  await saves()
  const text=await onFile(p,()=>ui.inSheet('export')),item=JSON.parse(text)
  assert.deepEqual(item.data,original.data)
  await ui.go('restart');await ui.inSheet('restart')
  assert.equal((await saved(p)).data[S.STARTED],0)
  await saves();await ui.inSheet('undo')
  assert.deepEqual((await saved(p)).data,original.data)
  await saves();await ui.inSheet('undo')
  const blank=await saved(p)
  assert.equal(blank.data[S.STARTED],0)
  await saves();await ui.go('transfer')
  const paste=p.locator('#import-data')
  await paste.fill('{"game":"<script>"}')
  await ui.inSheet('import')
  assert.match(await p.locator('#transfer-error').textContent(),/Invalid/)
  await paste.fill(JSON.stringify({...item,data:item.data.map((x,i)=>i===S.COUNT?10:x)}))
  await ui.inSheet('import')
  assert.match(await p.locator('#transfer-error').textContent(),/Invalid/)
  assert.deepEqual((await saved(p)).data,blank.data)
  const file=buffer=>p.locator('#import-file').setInputFiles({name:'museum-test.json',mimeType:'application/json',buffer})
  await file(Buffer.alloc(48005))
  assert.match(await p.locator('#transfer-error').textContent(),/too large/)
  await file(Buffer.from(text))
  await p.waitForSelector('dialog[data-page="confirmImport"]')
  await ui.inSheet('back')
  await paste.fill(JSON.stringify({...item,saved:1000}))
  await ui.inSheet('import');await ui.inSheet('confirm-import')
  const restored=await saved(p)
  assert.deepEqual(restored.data,item.data)
  assert.equal(restored.meta.paused,true)
  await p.reload();await ready(p)
  assert.ok(await p.locator('#curtain').isVisible())
  await advance(p,120000)
  assert.deepEqual((await saved(p)).data,item.data)
  await ui.hit('#pause');await advance(p,16500)
  assert.equal((await saved(p)).data[S.ELAPSED],item.data[S.ELAPSED]+16.5)
}
async function background(ui){
  const {p}=ui
  const expected=newGame()
  expected.restore(frames.link)
  await visibility(p,true)
  const before=await saved(p)
  expected.restore(before.data)
  await advance(p,12*3600000)
  assert.deepEqual((await saved(p)).data,before.data)
  await visibility(p,false)
  await screen(p,'recap')
  const paid=expected.offline(12*3600)
  const income=(await saved(p)).data
  assert.equal(paid,3600)
  assert.deepEqual(income,expected.snapshot())
  assert.ok(income[S.AUTO]>before.data[S.AUTO])
  assert.match(await p.locator('dialog').innerText(),/50%/)
  await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
  assert.deepEqual((await saved(p)).data,income)
  await ui.close()
  await ui.btn('pause')
  await visibility(p,true);await advance(p,400000);await visibility(p,false)
  assert.deepEqual((await saved(p)).data,income)
  assert.equal(await p.locator('dialog[open]').count(),0)
  await ui.hit('#pause')
  await ui.btn('options')
  await visibility(p,true);await advance(p,70000);await visibility(p,false)
  assert.deepEqual((await saved(p)).data,income)
  await screen(p,'options')
  await ui.close()
  await advance(p,8500)
  expected.step(17)
  assert.deepEqual((await saved(p)).data,expected.snapshot())
}
async function fallback(ui){
  const {p}=ui
  await screen(p,'recap')
  assert.match(await p.locator('dialog').innerText(),/Recovered the previous intact save/)
  const expected=newGame()
  expected.restore(frames.link);expected.offline(86400)
  assert.deepEqual((await saved(p)).data,expected.snapshot())
  await ui.close()
  await p.reload();await ready(p)
  assert.equal(await p.locator('dialog[open]').count(),0)
  const verified=newGame()
  assert.ok(verified.restore((await saved(p)).data))
}
async function broken(ui){
  const {p}=ui
  await screen(p,'damaged')
  const slots=()=>p.evaluate(prefix=>[localStorage.getItem(prefix+'a'),localStorage.getItem(prefix+'b')],PREFIX)
  assert.deepEqual(await slots(),['bad','null'])
  await advance(p,60000)
  assert.deepEqual(await slots(),['bad','null'])
  await ui.inSheet('undo')
  assert.deepEqual((await saved(p)).data,frames.globe3)
}
async function conflict(ui){
  const {p}=ui
  await ui.btn('turn')
  await advance(p,8000)
  const other=await p.context().newPage()
  try{
    await other.addInitScript(runClock,{pad:false})
    await other.goto(url+'play/');await ready(other)
    const copy=new Pilot(other,'mouse')
    await advance(other,4500)
    await copy.btn('pour')
    await p.waitForSelector('#sheet[open][data-page="other"]')
    await p.keyboard.press('Escape')
    await screen(p,'other')
    const latest=await saved(other)
    assert.equal(latest.data[S.TICKET],1)
    const exported=JSON.parse(await onFile(p,()=>ui.inSheet('export')))
    assert.equal(exported.data[S.TICKET],0)
    await advance(p,5000)
    await visibility(p,true);await advance(p,5000);await visibility(p,false)
    assert.deepEqual(await saved(p),latest)
    await p.reload();await ready(p)
    assert.match(await p.locator('#task').innerText(),/coiled spring/i)
  }finally{await other.close()}
}
async function denied(ui){
  const {p}=ui
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}})
  await ui.btn('turn')
  assert.match(await p.locator('#notice').innerText(),/saving is unavailable/)
  await advance(p,3500)
  await ui.btn('pour')
  await ui.btn('options');await ui.go('saves')
  const data=JSON.parse(await onFile(p,()=>ui.inSheet('export')))
  assert.equal(data.data[S.TICKET],1)
}
try{
  for(const name of engines){
    const browser=await launch(name)
    try{
      const cases=[
        [roundTrip,{}],
        [background,{record:record(frames.link)}],
        [fallback,{storage:{a:'torn',b:record(frames.link,{},1000)}}],
        [broken,{storage:{a:'bad',b:'null',undo:record(frames.globe3)}}],
        [conflict,{shared:true}],
        [denied,{}]
      ]
      for(const [probe,extra] of cases){
        const mode=name==='webkit'?'touch':'mouse'
        const p=await gamePage(browser,url,{mode,...(mode==='touch'?{width:390,height:844}:{}),...extra,options:{mute:true}})
        const ui=new Pilot(p,mode)
        try{
          await probe(ui)
          assert.deepEqual(p.errors,[])
          console.log('PASS',name,probe.name)
        }catch(e){
          console.error(name,probe.name,await ui.summary())
          throw e
        }finally{await p.context().close()}
      }
    }finally{await browser.close()}
  }
}finally{server.close()}
