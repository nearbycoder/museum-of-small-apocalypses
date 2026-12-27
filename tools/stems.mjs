// Optional ingest utility for the original studio WAVs. Trimmed FLACs used
// for the release are included. Rendering the trailer needs no private files.
import {spawnSync} from 'node:child_process'
import {dialogue} from '../source/trailer/timeline.mjs'
import {join} from 'node:path'
import {mkdirSync} from 'node:fs'
const dest='source/trailer/stems'
mkdirSync(dest,{recursive:true})
function trim(name,session,a,b,stereo=false){
  const source=join(process.argv[2]||'.work/audio','trailer'+session+'.wav')
  const filters=['atrim=start='+a+':end='+b,'asetpts=PTS-STARTPTS']
  if(!stereo)filters.push('highpass=f=80','afade=t=in:d=0.005','afade=t=out:st='+(b-a-.045)+':d=0.045')
  const r=spawnSync('ffmpeg',['-y','-v','error','-i',source,'-af',filters.join(','),'-ac',stereo?'2':'1','-ar','48000','-sample_fmt','s16','-c:a','flac','-compression_level','8','-map_metadata','-1',dest+'/'+name+'.flac'],{stdio:'inherit'})
  if(r.status)throw Error('Failed to trim '+name)
}
for(const [,name,,session,a,b] of dialogue)trim(name,session,a,b)
trim('score','Score',0,54,true)
