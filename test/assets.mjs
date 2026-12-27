// Check all production masters, not only the ones encountered on a short run.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readdirSync,statSync} from 'node:fs'
import sharp from 'sharp'
import manifest from '../docs/release.json' with {type:'json'}

const entries=(dir,ext)=>readdirSync(dir).filter(name=>name.endsWith('.'+ext)).map(name=>dir+'/'+name)
const illustrations=entries('docs/art','webp'),photos=entries('docs/media','webp')
const screenshots=manifest.screenshots.map(path=>'docs/'+path)
assert.deepEqual(photos.slice().sort(),[...screenshots,'docs/'+manifest.poster].sort())
const views=[]
for(const path of [...illustrations,...photos]){
  const reader=sharp(path)
  const info=await reader.metadata()
  assert.ok(!info.exif&&!info.xmp&&!info.iptc,path+' metadata')
  if(photos.includes(path))assert.deepEqual([info.width,info.height],[1920,1080])
  const sample=await reader.resize(64,36).removeAlpha().raw().toBuffer()
  assert.ok(sample.some(v=>v>100)&&sample.some(v=>v<45),path)
  if(screenshots.includes(path)){
    for(const prev of views){
      let delta=0
      for(let n=0;n<sample.length;n++)delta+=Math.abs(prev[n]-sample[n])
      assert.ok(delta/sample.length>2.5,path+' needs a distinct subject')
    }
    views.push(sample)
  }
}
console.log('PASS',illustrations.length,'illustration plates, poster and',views.length,'distinct 1080p shots')

function run(name,...args){
  const r=spawnSync(name,args,{encoding:'utf8'})
  if(r.status!==0)throw Error(r.stderr)
  return r
}
const game=entries('docs/audio','mp3'),film=entries('source/trailer/stems','flac')
for(const path of [...game,...film]){
  const meta=JSON.parse(run('ffprobe','-v','error','-of','json','-show_streams','-show_format',path).stdout)
  const [stream]=meta.streams
  assert.equal(meta.streams.length,1)
  assert.equal(stream.codec_type,'audio')
  assert.ok(meta.format.duration>.2)
  assert.equal(Number(stream.sample_rate),game.includes(path)?44100:48000)
  const tags={...stream.tags,...meta.format.tags}
  for(const name of Object.keys(tags))assert.equal(name.toLowerCase(),'encoder',path+' metadata')
  const out=run('ffmpeg','-hide_banner','-nostats','-xerror','-i',path,'-af','volumedetect','-f','null','-')
  const level=Number(out.stderr.match(/max_volume: ([-.0-9]+) dB/)?.[1])
  assert.ok(level> -48 && level<=0,path+' '+level)
  assert.ok(statSync(path).size>1000)
}
console.log('PASS',game.length,'game cues,',film.length,'trailer stems, clean decoding, sample rates and metadata')
