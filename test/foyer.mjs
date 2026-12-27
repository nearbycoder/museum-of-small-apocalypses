// Exercise the entrance, hidden exhibit, gallery and player at project paths.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,runClock,ready} from './browser-kit.mjs'
import {serve} from '../tools/serve.mjs'
const args=process.argv.slice(2),shots=args.includes('--shots')
const {server,url}=await serve()
const browser=await launch(args.includes('--webkit')?'webkit':'chromium')
const issues=[]
const dir='.work/foyer/'
if(shots)await mkdir(dir,{recursive:true})
const sizes=[[320,568],[360,640],[390,844],[414,896],[568,320],[667,375],[740,412],[741,412],[768,1024],[820,1180],[844,390],[932,430],[1024,768],[1280,720],[1366,768],[1536,864],[1920,1080],[2560,1080]]
async function inspect(width,height){
  const touch=width<=1024,short=height<540
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
  p.setDefaultTimeout(5500)
  p.on('pageerror',e=>issues.push([width,e.message]))
  p.on('response',r=>{if(r.status()>=400)issues.push([width,r.status(),r.url()])})
  const hit=selector=>p.locator(selector)[touch?'tap':'click']()
  const snap=async (name,fullPage=false)=>{
    if(shots)await p.screenshot({path:dir+width+'-'+name+'.png',fullPage})
  }
  const check=async (label,selector)=>{
    const result=await p.evaluate(({label,selector})=>{
      const issues=[]
      if(document.documentElement.scrollWidth>innerWidth+1)issues.push('Document overflow')
      const open=document.querySelector('dialog[open]')
      if(open&&open.scrollWidth>open.clientWidth+2)issues.push('Horizontal overflow')
      if(open&&open.scrollHeight>open.clientHeight+2)issues.push('Vertical scroll '+open.scrollHeight+' / '+open.clientHeight)
      const controls=[...document.querySelectorAll(selector)]
      for(const el of controls){
        if(!el.offsetWidth)continue
        const r=el.getBoundingClientRect(),name=el.id||el.getAttribute('aria-label')||el.nodeName
        if(r.x<-.5||r.right>innerWidth+1)issues.push('horizontal '+name)
        if(r.top<-.5||r.bottom>innerHeight+1){
          issues.push('vertical '+name+' '+Math.round(r.bottom))
        }else{
          const over=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          if(!el.contains(over))issues.push(name+' covered by '+(over?.id||over?.nodeName))
        }
      }
      return issues
    },{label,selector})
    if(result.length)issues.push([width,label,...result])
  }
  try{
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await check('cover','#play,#watch,#moon,#menu')
    assert.equal(await p.locator('#play').innerText(),'Play now')
    await snap('front')
    if([390,820,1366].includes(width)){
      await hit('#enlarge')
      await check('photo','#photograph button')
      await hit('#photograph [data-step="1"]')
      assert.match(await p.locator('#original').getAttribute('href'),/express.webp/)
      await hit('#photograph [data-dismiss]')
      for(let i=0;i<7;i++)await hit('.caption [data-step="1"]')
      assert.match(await p.locator('#enlarge img').getAttribute('src'),/ash.webp/)
      await p.evaluate(()=>scrollTo(0,0))
      await snap('long',true)
    }
    await hit('#moon')
    await p.waitForFunction(()=>document.querySelector('#book').getContext('2d').getImageData(335,405,1,1).data[3]>0)
    await hit('#lamp')
    assert.match(await p.locator('#inscription').textContent(),/Home/)
    await check('secret','#lamp,#library [data-dismiss]')
    await snap('secret')
    await hit('#library [data-dismiss]')
    await hit('#watch')
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.1||document.querySelector('video').error)
    assert.ok(await p.evaluate(()=>document.querySelector('video').videoWidth>0),'no video')
    await check('film','#quality,#film,#theatre [data-dismiss],.film-tools a')
    await snap('film')
    await hit('#theatre [data-dismiss]')
    if(width===390){
      await hit('#menu');await hit('#mobile-nav [href="#guide"]')
      await p.waitForURL(/#guide$/)
      await hit('#hear')
      await p.waitForFunction(()=>document.querySelector('audio').currentTime>.12)
      await hit('#hear')
      assert.equal(await p.locator('audio').evaluate(a=>a.paused),true)
    }
    if(!short&&[390,768,1366].includes(width)){
      await hit('#play');await ready(p)
      assert.equal(p.url(),url+'play/')
    }
  }catch(e){
    issues.push([width,e.message.slice(0,245)])
    await snap('issue')
  }finally{await p.close()}
}
async function controller(){
  const p=await browser.newPage()
  try{
    await p.addInitScript(runClock,{pad:true})
    await p.goto(url)
    await p.evaluate(()=>{window.connectPad(true);window.pressPad(5)})
    assert.equal(await p.evaluate(()=>document.activeElement.id),'watch')
    await p.evaluate(()=>window.pressPad(0))
    await p.waitForSelector('dialog[open]#theatre')
    await p.evaluate(()=>window.pressPad(1))
    assert.equal(await p.locator('dialog[open]').count(),0)
    await p.evaluate(()=>window.pressPad(4))
    assert.equal(await p.evaluate(()=>document.activeElement.id),'play')
    await Promise.all([p.waitForURL(url+'play/'),p.evaluate(()=>window.pressPad(0))])
    await ready(p)
  }finally{await p.close()}
}
try{
  const chosen=args.includes('--quick')?[320,390,667,820,1366]:sizes.map(x=>x[0])
  for(const pair of sizes)if(chosen.includes(pair[0]))await inspect(...pair)
  if(!args.includes('--layout'))await controller()
  console.log(browser.browserType().name(),chosen.length,'foyer sizes',issues.length,'issues')
  if(issues.length){console.log(issues);process.exitCode=1}
}finally{await browser.close();server.close()}
