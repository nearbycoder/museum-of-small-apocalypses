// Record unmodified browser pixels from the same app that ships. The browser
// animation clock steps one frame at a time, so capture speed never causes
// dropped frames. Every click goes to a visible production control.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'
import {advance,gamePage,record,Pilot} from '../test/browser-kit.mjs'
export const fps=30
export const filmSize={width:1920,height:1080}
const clock=()=>{
  let now=0,serial=0
  const timers=new Map(),frame=window.advanceFrame
  window.setTimeout=(fn,delay=0,...args)=>{
    timers.set(--serial,{fn,at:now+Number(delay),args})
    return serial
  }
  const realClear=window.clearTimeout
  window.clearTimeout=id=>{if(id<0)timers.delete(id);else realClear(id)}
  window.advanceFrame=ms=>{
    now+=ms
    for(const [id,job] of timers)if(job.at<=now){
      timers.delete(id);job.fn(...job.args)
    }
    frame(ms)
  }
}
export async function openCamera(browser,url,shot){
  const options={speech:0,quality:'fine',...shot.options}
  const r=shot.state?record(shot.state,shot.meta||{},Date.now()):null
  const size=shot.full?filmSize:{width:1280,height:720,dpr:1.5}
  const p=await gamePage(browser,url,{...size,options,record:r})
  await p.evaluate(clock)
  const ui=new Pilot(p,'mouse')
  if(shot.setup)await shot.setup(ui)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.waitForTimeout(225)
  return {p,ui}
}
export function output(filename,quality=15){
  const ffmpeg=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-preset','fast','-crf',String(quality),'-g',String(fps*2),'-movflags','+faststart','-map_metadata','-1',filename],{stdio:['pipe','inherit','inherit']})
  const done=once(ffmpeg,'close')
  return {
    async put(frame){if(!ffmpeg.stdin.write(frame))await once(ffmpeg.stdin,'drain')},
    async close(){ffmpeg.stdin.end();assert.equal((await done)[0],0)}
  }
}
export async function take(browser,url,shot,filename,{stills=false}={}){
  await mkdir(dirname(filename),{recursive:true})
  const {p,ui}=await openCamera(browser,url,shot)
  const encoder=stills?null:output(filename,shot.crf)
  const length=Math.round(shot.duration*fps)
  const start=Date.now()
  try{
    for(let i=0;i<length;i++){
      const t=i/fps
      if(shot.script?.[i])await shot.script[i](ui)
      await advance(p,i?1000/fps:0)
      if(shot.stills?.[i]){
        await mkdir('.work/camera',{recursive:true})
        await p.screenshot({path:'.work/camera/'+shot.stills[i]+'.png',timeout:15000})
      }
      if(!stills)await encoder.put(await p.screenshot({type:'jpeg',quality:96,timeout:15000}))
      if(p.errors.length)throw Error('Capture error at '+t+'s '+p.errors.join(', '))
    }
    console.log(filename,length+' frames, '+((Date.now()-start)/1000).toFixed(1)+'s capture')
  }finally{
    if(encoder)await encoder.close()
    await p.close()
  }
}
