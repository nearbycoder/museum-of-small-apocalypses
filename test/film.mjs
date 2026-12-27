// Check metadata, actual AAC/H.264 decode, playback and timed text for the
// individual trailer. Includes the unscored edit intended for the collection.
import {strict as assert} from 'node:assert'
import {spawnSync} from 'node:child_process'
import {readFile,stat} from 'node:fs/promises'
import {serve} from '../tools/serve.mjs'
import {launch} from './browser-kit.mjs'
import {seconds,dialogue} from '../source/trailer/timeline.mjs'

function run(name,args){
  const r=spawnSync(name,args,{encoding:'utf8'})
  if(r.status!==0)throw Error(name+' '+r.stderr)
  return r
}
for(const [file,width,duration,tracks] of [
  ['docs/media/trailer.mp4',1920,seconds,2],
  ['docs/media/trailer-720.mp4',1280,seconds,2],
  ['press/gameplay.mp4',1920,7.8,1]
]){
  const meta=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',file]).stdout)
  assert.equal(meta.streams.length,tracks)
  const [video,audio]=meta.streams
  assert.equal(video.codec_name,'h264')
  assert.equal(video.pix_fmt,'yuv420p')
  assert.equal(video.r_frame_rate,'30/1')
  assert.equal(+video.duration,duration)
  assert.equal(+video.nb_frames,Math.round(duration*30))
  assert.equal(video.width,width)
  assert.equal(video.height,width*9/16)
  const size=(await stat(file)).size
  assert.ok(size<(tracks===1?12000000:100000000))
  const bytes=await readFile(file)
  const first=bytes.indexOf('moov'),media=bytes.indexOf('mdat')
  assert.ok(first>0&&first<media,'moov index precedes movie stream')
  run('ffmpeg',['-xerror','-v','error','-i',file,'-f','null','-'])
  if(audio){
    assert.equal(audio.codec_name,'aac')
    assert.equal(audio.channels,2)
    assert.equal(+audio.duration,duration)
    const levels=run('ffmpeg',['-hide_banner','-nostats','-i',file,'-vn','-af','ebur128=peak=true','-f','null','-']).stderr.split('Summary:').at(-1)
    const lufs=+levels.match(/I:\s+([-0-9.]+)/)[1],peak=+levels.match(/Peak:\s+([-0-9.]+)/)[1]
    assert.ok(-16.6<=lufs&&lufs<=-14.1&&peak< -1)
    console.log(file,size+' bytes,',lufs+' LUFS,',peak+' dBTP')
  }else console.log(file,size+' bytes, one silent stream')
}
const vtt=await readFile('docs/media/trailer.vtt','utf8'),transcript=await readFile('docs/media/transcript.txt','utf8')
const captions=vtt.split('\n').filter(x=>x&&!x.includes('-->')&&!x.startsWith('[')).join(' ')
const condensed=transcript.replace(/\s+/g,' ')
for(const [,,line] of dialogue){
  assert.ok(captions.includes(line),line)
  assert.ok(condensed.includes(line),line)
}
const full=process.argv.includes('--full')
const {server,url}=await serve()
async function playback(engine){
  const browser=await launch(engine),touch=engine==='webkit'
  const errors=[]
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:768},hasTouch:touch,isMobile:touch})
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    p.setDefaultTimeout(10000)
    await p.goto(url)
    const hit=selector=>p.locator(selector)[touch?'tap':'click']()
    const movie=p.locator('#film')
    assert.equal(await movie.getAttribute('src'),null)
    await hit('#watch')
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.2)
    await p.waitForFunction(()=>document.querySelector('video').textTracks[0]?.cues?.length>10)
    const data=await movie.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.textTracks[0].language,v.textTracks[0].cues.length,v.controls,v.playsInline])
    // Keep the visible words first so voice control can use the printed label.
    const cc=p.getByRole('button',{name:'CC · English captions',exact:true})
    assert.equal(await cc.innerText(),'CC')
    assert.equal(await cc.getAttribute('aria-pressed'),'true')
    const quality=p.locator('#quality')
    assert.ok((await quality.getAttribute('aria-label')).startsWith(await quality.innerText()))
    assert.equal(data[0],touch?1280:1920)
    assert.ok(Math.abs(data[2]-seconds)<.1&&data[5]&&data[6])
    assert.equal(data[3],'en')
    const cues=await movie.evaluate(v=>Array.from(v.textTracks[0].cues,c=>[c.startTime,c.endTime,c.text]))
    for(const [idx,[start,end,text]] of cues.entries()){
      assert.ok(text&&end<=seconds&&start<end&&(!idx||start>=cues[idx-1][1]))
    }
    await hit('#captions')
    await p.waitForFunction(()=>document.querySelector('video').textTracks[0].mode==='disabled')
    assert.equal(await cc.getAttribute('aria-pressed'),'false')
    await hit('#captions')
    await movie.evaluate(v=>{v.pause();v.currentTime=22.17})
    await p.waitForFunction(()=>document.querySelector('video').textTracks[0].activeCues[0]?.text.includes('glass singing'))
    await hit('#quality')
    await p.waitForFunction(x=>{
      const film=document.querySelector('video')
      return !film.seeking&&film.readyState>=2&&film.videoWidth===x&&Math.abs(film.currentTime-22.17)<.2
    },touch?1920:1280)
    assert.equal(await movie.evaluate(v=>v.paused),true)
    assert.ok((await quality.getAttribute('aria-label')).startsWith(await quality.innerText()))
    await movie.evaluate((v,time)=>{v.currentTime=time;return v.play()},full?0:51)
    if(full){
      await p.waitForFunction(()=>document.querySelector('video').currentTime>=1)
      const start=await movie.evaluate(v=>v.currentTime)
      assert.ok(start<3)
    }
    await p.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:full?85000:15000})
    assert.equal(await movie.evaluate(v=>v.error?.message||null),null)
    await hit('#theatre [data-dismiss]')
    await hit('#watch')
    await p.waitForFunction(()=>document.querySelector('video').currentTime>0&&document.querySelector('video').currentTime<2)
    await hit('#theatre [data-dismiss]')
    await p.waitForFunction(()=>document.querySelector('video').paused)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'watch')
    assert.deepEqual(errors,[])
    console.log('PASS',engine,'both sizes,',data[4],'cues, quality switch,',full?'continuous 54s playback,':'end of stream,','close and replay')
  }finally{await browser.close()}
}
try{
  const results=await Promise.allSettled(['chromium','webkit'].map(playback))
  for(const r of results)if(r.status==='rejected')throw r.reason
}finally{server.close()}
