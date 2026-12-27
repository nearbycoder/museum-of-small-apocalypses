// Non-destructive edit list. Input WAVs are the original Sound takes.
// In-game masters in docs/audio are already edited and ready to remix.
import {spawnSync} from 'node:child_process'
import {mkdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
const raw=resolve(process.argv[2]||'.work/audio'),output=resolve('docs/audio')
mkdirSync(output,{recursive:true})
const music={night:['night',0,105],afterhours:['afterhours',0,98],platform:['platform',.15,55],roomzero:['roomzero',0,79.3],hall:['hall',0,35]}
const effects={
  clink:['foley',0,1.45],toast:['foley',1.96,3.46],wind:['foley',5.99,7.4],stamp:['foley',10.22,10.87],chime:['foley',16.04,19],
  erupt:['disasters',0,4.42],pour:['disasters',5.68,7.33],thaw:['disasters',9.56,11.63],
  train:['disasters',13.24,18.75],wave:['disasters',18.9,22.51],zap:['disasters',23.82,28.55],
  tick:['roomzero',70.4,70.75]
}
const speech={
  welcome:['welcome',1.91,6.77],eruption:['ada1',6.7,10.62],departure:['ada1',11.25,15.91],ticket:['ada1',16.73,20.67],
  visitors:['ada1',21.37,25.5],permanent:['ada2',.1,5.85],gravity:['ada2',6.57,10.65],tide:['ada2',11.58,15.78],
  loop:['ada2',16.57,20.77],writing:['ada2',21.99,26.97],tonight:['ada2',28.04,31.7],
  pip:['pip',.18,.73,1.97,5.62],delivered:['pip',6.31,10.69],crate:['pip',11.57,14.62,16.09,16.99],desk:['pip',19.52,23.52],
  kit:['lastnight',3.22,6.99],minute:['lastnight',7.63,9.84,11.49,14.72],waiting:['lastnight',15.49,20.07],
  favor:['lastnight',23.17,26.35],letgo:['dawn',2.68,3.98],clock:['dawn',12.27,14.48],
  locking:['dawn',18.14,20.85],card:['dawn',24.24,29.48]
}
// Silence is trimmed between phrases, keeping a breath before the last words.
function run(a){
  const result=spawnSync('ffmpeg',['-hide_banner','-nostats','-y',...a],{encoding:'utf8'})
  if(result.status)throw Error(result.stderr)
  return result.stderr
}
for(const [kind,entries] of Object.entries({music,effects,speech})){
  for(const [name,[master,...ranges]] of Object.entries(entries)){
    const origin=join(raw,master+'.wav')
    if(!existsSync(origin)||process.argv[3]&&name!==process.argv[3])continue
    const parts=ranges.length/2
    const chains=[]
    let dur=0
    for(let i=0;i<parts;i++){
      const start=ranges[2*i],end=ranges[2*i+1]
      dur+=end-start
      chains.push('[0:a]atrim=start='+start+':end='+end+',asetpts=PTS-STARTPTS[p'+i+']')
    }
    const ends=Array.from({length:parts},(_,i)=>'[p'+i+']').join('')
    const len=kind==='music'?1.15:kind==='effects'?.05:.08
    const mid=kind==='speech'?'highpass=f=76,':''
    const prep=chains.join(';')+';'+ends+'concat=n='+parts+':v=0:a=1,'+mid+'afade=t=in:d='+(kind==='music'?.05:.003)+',afade=t=out:st='+(dur-len)+':d='+len+','
    const input=['-i',origin,'-filter_complex']
    const loudness=run([...input,prep+'ebur128=peak=true','-f','null','-'])
    const peak=+loudness.split('Summary:').at(-1).match(/Peak:\s+([-0-9.]+)/)?.[1]
    const avg=+loudness.split('Summary:').at(-1).match(/I:\s+([-0-9.]+)/)?.[1]
    const gain=Math.min(-2.3-peak,kind==='effects'?36:(kind==='speech'?-16:-18.5)-avg)
    if(!Number.isFinite(gain))throw Error(name+' bad measurement')
    const normalize=prep+'volume='+gain+'dB,aresample=44100'
    const filename=join(output,name+'.mp3')
    run([...input,normalize,'-ac',kind==='music'?'2':'1','-c:a','libmp3lame','-q:a',kind==='music'?'2':'3','-map_metadata','-1',filename])
    console.log(name,dur.toFixed(2), 'peak',Math.round(peak+gain),'LUFS',Math.round(avg+gain))
  }
}
