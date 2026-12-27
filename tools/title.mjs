import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'
import {serve} from './serve.mjs'
import {launch} from '../test/browser-kit.mjs'
import {output,filmSize,fps} from './camera.mjs'
const {url,server}=await serve(),browser=await launch()
const page=await browser.newPage({viewport:filmSize})
const errors=[]
page.on('pageerror',e=>errors.push(e))
await mkdir('docs/media',{recursive:true})
await mkdir('.work/camera',{recursive:true})
try{
  await page.route(url+'title-shot',r=>r.fulfill({contentType:'text/html',path:'source/trailer/title.html'}))
  await page.goto(url+'title-shot')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const encoder=process.argv.includes('--stills')?null:output('.work/camera/title.mp4')
  try{
    for(let i=0;i<7*fps;i++){
      if(!encoder&&i!==160)continue
      await page.evaluate(t=>window.frame(t),i/fps)
      if(i===160)await page.screenshot({path:'.work/camera/title.png'})
      if(encoder)await encoder.put(await page.screenshot({type:'jpeg',quality:96}))
    }
  }finally{if(encoder)await encoder.close()}
  await page.evaluate(()=>window.frame(4,true))
  const poster=await page.screenshot()
  await sharp(poster).webp({quality:94}).toFile('docs/media/poster.webp')
  if(errors.length)throw errors[0]
}finally{
  await browser.close()
  server.close()
}
