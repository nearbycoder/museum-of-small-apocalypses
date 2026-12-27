// Use only real campaign states. Save optional review stills in the local
// working directory, never in the release folder.
import {mkdir} from 'node:fs/promises'
import {serve} from '../tools/serve.mjs'
import {journey} from './campaign.mjs'
import {advance,gamePage,launch,Pilot,record} from './browser-kit.mjs'
import {S} from './util.mjs'
const {frames}=journey('courier',{exhaust:true})
const directory='.work/checks'
await mkdir(directory,{recursive:true})
const sizes=[[320,568],[360,640],[390,844],[412,915],[568,320],[667,375],[844,390],[768,1024],[820,1180],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1080]]
const flags=process.argv.slice(2)
const capture=flags.includes('--shots')
const heads=flags.filter(x=>!x.startsWith('--'))
const reviewPoints=heads.length?heads:['start','study','globe3','globe4','globe5','globe6','globe7','globe8','replica','ending','all']
const {server,url}=await serve()
const browser=await launch('chromium')
const issues=[]
try{
  for(const step of reviewPoints){
    const data=frames[step]
    if(!data)throw Error('Unknown point '+step)
    const p=await gamePage(browser,url,{record:record(data,{selected:step==="start"?0:data[S.COUNT]-1,seen:step==="start"?["welcome"]:['welcome','eruption','ticket','visitors','pip','permanent','tide','delivered','loop','writing']}),options:{mute:true,size:flags.includes('--large'),contrast:flags.includes('--large')},mode:'touch'})
    const ui=new Pilot(p,'touch')
    const still=async (label)=>{
      if(capture)await p.screenshot({path:directory+'/'+label+'.png',timeout:7000})
    }
    for(const [width,height] of sizes){
      const label=step+'-'+width
      if(flags.includes('--quick')&&![390,844,820,1280,1920].includes(width))continue
      await p.setViewportSize({width,height})
      await p.waitForTimeout(60)
      await advance(p,100)
      const report=await p.evaluate(()=>{
        const problem=[],nodes=[...document.querySelectorAll('#museum button')].filter(el=>el.offsetWidth>0&&el.offsetHeight>0)
        const rect=el=>el.getBoundingClientRect()
        for(const el of nodes){
          const r=rect(el),mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          const id=el.id||el.dataset.do
          if(r.x<-.5||r.right>innerWidth+.5||r.y<-.5||r.bottom>innerHeight+.5)problem.push('Bounds '+id+' '+[r.x|0,r.right|0,r.y|0,r.bottom|0].join(','))
          if(!el.contains(mid)&&!el.closest('[hidden]')&&id!=='speaker')problem.push('Covered '+id+' by '+(mid?.id||mid?.className||mid?.nodeName))
        }
        const cases=[...document.querySelectorAll('.case')].map(rect)
        for(const a of cases)for(const b of cases)if(a!==b&&Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1)problem.push('Case collision')
        const hall=document.querySelector('#room')
        if(!document.querySelector('.case[aria-pressed="true"]'))problem.push('Selected globe absent')
        if(!cases.length||hall.clientHeight<120)problem.push('Missing cabinet')
        return [...new Set(problem)]
      })
      if(report.length)issues.push(label+' '+report.join(' · '))
      if([390,844,820,1280,1920].includes(width)||report.length)await still(label)
      const menu=async key=>{
        const metrics=await p.evaluate(()=>{
          const body=document.querySelector('.sheet-body'),page=document.querySelector('#sheet')
          const issues=[]
          if(body.scrollWidth>body.clientWidth+2)issues.push('overflow '+body.scrollWidth+' vs '+body.clientWidth)
          if(body.clientHeight<100)issues.push('insufficient height '+body.clientHeight)
          if(page.scrollWidth>page.clientWidth+2)issues.push('dialog overflow')
          return issues
        })
        if(metrics.length)issues.push(label+' '+key+' '+metrics.join(', '))
        if([390,844,820,1280].includes(width)||metrics.length)await still(label+'-'+key)
      }
      if(step==='study'||step==='all'){
        for(const op of ['studies','network','archive','options','inspect','journal']){
          try{
            await ui.btn(op);await menu(op)
            if(step==='all'){
              const rest={studies:[],network:['layout','automation','overflow','pressure','plans'],archive:['laws','histories','commissions','postcards'],options:['access','saves'],inspect:['clocks','guests'],journal:['guide','help','accounts']}[op]
              for(const k of rest){await ui.go(k);await menu(k)}
            }
          }catch(e){issues.push(label+' '+op+' '+e.message.slice(0,150))}
          await ui.close()
        }
      }
      if(step==='replica'){
        await ui.btn('goal');await menu('crate');await ui.inSheet('mechanism');await menu('clock');await ui.close()
      }
      if(step==='ending'){
        await ui.btn('goal');await menu('tours');await ui.go('ending');await menu('epilogue');await ui.close()
      }
    }
    issues.push(...p.errors)
    console.log('Checked',step,issues.length,'cumulative layout issues')
    await p.close()
  }
}finally{await browser.close();server.close()}
if(issues.length){
  console.log(issues.join('\n'))
  process.exitCode=1
}
