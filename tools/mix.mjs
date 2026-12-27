// Edit and mix using the shipped lossless narration and score, and the same
// self-hosted game Foley files that the player hears.
import {spawnSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {dialogue,effects,seconds} from '../source/trailer/timeline.mjs'
mkdirSync('.work/camera',{recursive:true})
function run(...args){
  const r=spawnSync('ffmpeg',['-hide_banner','-nostats','-y',...args],{encoding:'utf8'})
  if(r.status)throw Error(r.stderr)
  return r.stderr
}
const measure=name=>{
  const data=run('-i',name,'-af','ebur128=peak=true','-f','null','-').split('Summary:').at(-1)
  return {lufs:Number(data.match(/I:\s+([-0-9.]+)/)[1]),peak:Number(data.match(/Peak:\s+([-0-9.]+)/)[1])}
}
const inputs=[],graph=[]
const open=path=>{inputs.push('-i',path);return '['+(inputs.length/2-1)+':a]'}
const stem=name=>'source/trailer/stems/'+name+'.flac'
function cue(input,filter,at,out){
  const delay=Math.round(at*1000)
  graph.push(input+filter+',adelay='+delay+'|'+delay+'['+out+']')
  return '['+out+']'
}
function sum(labels,out){
  graph.push(labels.join('')+'amix=inputs='+labels.length+':normalize=0:dropout_transition=0,apad=whole_dur='+seconds+',atrim=end='+seconds+'['+out+']')
}
const voices=dialogue.map(([at,name],idx)=>{
  const path=stem(name),l=measure(path)
  const level=(name==='find'?-19.6:-19)-l.lufs
  return cue(open(path),'aformat=sample_fmts=fltp:channel_layouts=mono,volume='+level+'dB,acompressor=threshold=0.36:ratio=3:attack=3:release=125,pan=stereo|c0=c0|c1=c0',at,'vo'+idx)
})
sum(voices,'narration')
graph.push('[narration]asplit=2[direct][key]')
const foley=effects.map(([at,name,dB,pos,speed],idx)=>{
  const path='docs/audio/'+name+'.mp3'
  const p='pan=stereo|c0='+Math.sqrt(.5-.5*pos)+'*c0|c1='+Math.sqrt(.5+.5*pos)+'*c0'
  return cue(open(path),'asetrate='+Math.round(44100*speed)+',aresample=48000,volume='+(dB-2.6)+'dB,'+p,at,'fx'+idx)
})
sum(foley,'effects')
const music=open(stem('score'))
graph.push(music+'atempo=0.899,atrim=end='+seconds+',volume=-0.5dB,afade=t=out:st=49.8:d=4.15[score]')
graph.push('[score][key]sidechaincompress=threshold=0.029:ratio=2.7:attack=18:release=390:knee=3:link=average[ducked]')
graph.push('[direct][effects][ducked]amix=inputs=3:duration=first:normalize=0:dropout_transition=0,afade=t=out:st=53.36:d=0.63[sum]')
const premix='.work/camera/premix.wav',master='.work/camera/mix.wav'
run(...inputs,'-filter_complex',graph.join(';'),'-map','[sum]','-ar','48000','-c:a','pcm_f32le',premix)
const first=measure(premix)
run('-i',premix,'-af','volume='+(-15.3-first.lufs)+'dB,aresample=192000,alimiter=limit=0.78:attack=5:release=65:level=false:latency=true,aresample=48000','-c:a','pcm_s24le',master)
console.log('Mix before limiting',first,'Master',measure(master))
