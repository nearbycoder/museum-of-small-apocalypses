// Film edit, including subpixel camera moves and the two distribution masters.
// All inputs are local. Capture with tools/capture.mjs, tools/title.mjs and
// tools/mix.mjs before rendering this sequence.
import {spawnSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cuts,seconds} from '../source/trailer/timeline.mjs'
const fps=30,files=[...new Set(cuts.map(([name])=>name))]
const inputs=files.flatMap(name=>['-i','.work/camera/'+name+'.mp4'])
inputs.push('-i','.work/camera/mix.wav')
const filters=[],labels=[]
let cursor=0
function camera(first,last=first,n){
  // Map a moving source rectangle to the four corners of the screen. Using
  // cubic interpolation here avoids the jitter of a rounded crop window.
  const ease='(1-cos(PI*on/'+Math.max(n-1,1)+'))/2'
  const span=([x,y,w])=>[x,y,x+w,y,x,y+w*9/16,x+w,y+w*9/16]
  const a=span(first),b=span(last)
  const coords=a.map((val,i)=>{
    const axis=(i%2?'y':'x')+Math.floor(i/2)
    return axis+"='"+val+(val===b[i]?'':'+('+Number((b[i]-val).toFixed(5))+')*'+ease)+"'"
  })
  return ',perspective=eval=frame:interpolation=cubic:'+coords.join(':')
}
for(const [i,[name,start,end,first,last]] of cuts.entries()){
  const label='[cut'+i+']'
  labels.push(label)
  console.log(String(cursor/fps).padEnd(6),name,start,end)
  const head='['+files.indexOf(name)+':v]trim=start_frame='+start+':end_frame='+end+',setpts=PTS-STARTPTS'
  filters.push(head+(first?camera(first,last,end-start):'')+label)
  cursor+=end-start
}
assert.equal(cursor,seconds*fps)
filters.push(labels.join('')+'concat=n='+cuts.length+':v=1:a=0,fps=30,fade=t=out:st=53.54:d=0.46,format=yuv420p,split=2[hd][small]')
filters.push('[small]scale=1280:720:flags=lanczos[web]')
mkdirSync('docs/media',{recursive:true})
function delivery(stream,file,level,crf,maxrate,audio){
  return ['-map','['+stream+']','-map',files.length+':a','-map_metadata','-1','-c:v','libx264','-profile:v','high','-level:v',level,'-crf',crf,
    '-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-g','60','-maxrate',maxrate+'k','-bufsize',maxrate*2+'k','-c:a','aac','-b:a',audio+'k','-ar','48000','-ac','2',
    '-t',String(seconds),'-movflags','+faststart','docs/media/'+file+'.mp4']
}
const r=spawnSync('ffmpeg',['-y','-v','warning',...inputs,'-filter_complex',filters.join(';'),
  ...delivery('hd','trailer','4.1','17.5',12500,192),...delivery('web','trailer-720','3.1','20',4400,144)],{stdio:'inherit'})
assert.equal(r.status,0)
