// Buy every rank through visible controls. All starting funds were earned by
// the campaign player and the museum's own timers, without editing a save.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {serve} from '../tools/serve.mjs'
import {studies} from '../docs/play/studies.js'
import {A,Q,S} from './util.mjs'
import {journey} from './campaign.mjs'
import {gamePage,launch,Pilot,record,saved} from './browser-kit.mjs'

const {sim}=journey('society',{exhaust:true})
sim.step(12000)
for(let i=0;i<8;i++)assert.ok(sim.act(A.DISMANTLE,i))
assert.ok(sim.valid())
const baseline=sim.snapshot()
const {url,server}=await serve()
async function test(engine,mode,width,height,large=false){
  const browser=await launch(engine)
  const expected=sim.copy()
  let p,ui,id=-1,steps=0
  try{
    p=await gamePage(browser,url,{mode,width,height,options:{size:large,contrast:large,mute:true},record:record(baseline,{paused:true,seen:['pip','welcome']})})
    ui=new Pilot(p,mode)
    await ui.btn('studies')
    for(const [i,[name,description]] of studies.entries()){
      id=i
      if(i%12===0)await ui.hit('.dept[data-a="'+Math.floor(i/12)+'"]')
      const max=sim.read(Q.MAX_LEVEL,i)
      for(let k=0;k<max;k++){
        await ui.hit('.leaf[data-a="'+i+'"]')
        const [title,detail,price,overflow]=await p.evaluate(()=>{
          const area=document.querySelector('#study-detail'),body=document.querySelector('.sheet-body')
          return [area.querySelector('h3').textContent,area.querySelector('.study-word p').textContent,
            area.querySelector('[data-do="buy"] .cost')?.textContent?.replaceAll(',',''),
            body.scrollWidth-body.clientWidth]
        })
        assert.equal(title,name)
        assert.equal(detail,description)
        assert.ok(overflow<=2,'wide by '+overflow+'px')
        assert.equal(Number(price),expected.read(Q.COST,id))
        await ui.inSheet('buy')
        assert.ok(expected.act(A.BUY,id))
        assert.deepEqual((await saved(p))?.data,expected.snapshot())
        steps++
      }
      if(i===0)await ui.hit('.leaf[data-a="0"]')
      assert.equal(await p.locator('#study-detail [data-do="buy"]').count(),0)
    }
    assert.equal(expected.read(Q.NODES),96)
    for(let dept=7;dept>=0;dept--){
      await ui.hit('.dept[data-a="'+dept+'"]')
      await ui.go('refund',dept)
      await ui.inSheet('refund')
      assert.ok(expected.act(A.DISMANTLE,dept))
      assert.deepEqual((await saved(p)).data,expected.snapshot())
    }
    assert.equal(expected.read(Q.NODES),0)
    assert.equal(expected.state[S.MONEY],baseline[S.MONEY])
    assert.deepEqual(p.errors,[])
    console.log('PASS',engine,mode,width+'×'+height,steps,'purchases, 8 refunds,',ui.events,'activations')
  }catch(error){
    if(p){
      await mkdir('.work/checks',{recursive:true})
      await p.screenshot({path:'.work/checks/workshop-'+mode+'.png'}).catch(()=>{})
      console.log(engine,mode,id,await ui?.summary())
    }
    throw error
  }finally{await browser.close()}
}
try{
  const devices=[['chromium','touch',320,568,true],['webkit','mouse',1280,720],['chromium','pad',1366,768]]
  for(const conf of devices)if(process.argv.length===2||process.argv.slice(2).includes(conf[1]))await test(...conf)
}finally{server.close()}
