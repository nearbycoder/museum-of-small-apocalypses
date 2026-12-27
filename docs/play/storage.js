import {S, Q} from './engine.js'

export const PREFIX = 'nearbycoder.small-apocalypses.1.'
const FORMAT = 'Museum of Small Apocalypses'
const MAX_BYTES = 48000
export const defaults = {
  music: .56, effects: .72, speech: .88, mute: false,
  motion: 'system', flash: false, captions: true, contrast: false,
  hints: true, size: false, pad: true, quality: 'auto'
}
export function settingsOf(source) {
  const out = {...defaults}
  if (!source || typeof source !== 'object') return out
  for (const [key, val] of Object.entries(defaults)) {
    const input=source[key]
    if (typeof val==='boolean' && typeof input==='boolean') out[key]=input
    if (typeof val==='number' && Number.isFinite(input)) out[key]=Math.max(0,Math.min(1,input))
  }
  if (['system','reduced','full'].includes(source.motion)) out.motion=source.motion
  if (['auto','light','fine'].includes(source.quality)) out.quality=source.quality
  return out
}
export function encode(sim, meta={}, now=Date.now(), generation=0) {
  if (!sim.valid()) throw Error('The cabinet failed its safety check. Your earlier save is intact.')
  return JSON.stringify({game:FORMAT, version:1, saved:now, generation, data:sim.snapshot(), meta:cleanMeta(meta)})
}
function cleanMeta(meta) {
  const seen = Array.isArray(meta?.seen) ? [...new Set(meta.seen.filter(x=>typeof x==='string' && /^[a-z0-9-]{1,32}$/.test(x)))].slice(0,128) : []
  return {seen, selected:Number.isInteger(meta?.selected) && meta.selected>=0 && meta.selected<8?meta.selected:0, paused:meta?.paused===true, hold:meta?.hold===true}
}
export function decode(sim, raw, now=Date.now(), allowTime=true) {
  if (typeof raw!=='string' || !raw || raw.length>MAX_BYTES) return null
  try {
    const item=JSON.parse(raw)
    if (!item || item.game!==FORMAT || item.version!==1 || !Number.isSafeInteger(item.saved) || item.saved<0) return null
    const scratch=sim.copy()
    if (!scratch.restore(item.data)) return null
    const meta=cleanMeta(item.meta)
    if(meta.selected>=scratch.state[S.COUNT]) meta.selected=0
    const elapsed=Math.max(0, Math.floor((now-item.saved)/1000))
    const was=scratch.snapshot(), oldLabels=scratch.read(Q.DISCOVERIES), rate=scratch.read(Q.OFFLINE)
    const credited=allowTime && !meta.paused && !meta.hold ? scratch.offline(elapsed) : 0
    if(!scratch.valid())return null
    const delta=index=>scratch.state[index]-was[index]
    const recap={elapsed, credited, rate, income:delta(S.EARNED), deliveries:delta(S.AUTO), archives:delta(S.ARCHIVES), labels:scratch.read(Q.DISCOVERIES)-oldLabels}
    const generation=Number.isSafeInteger(item.generation)&&item.generation>=0&&item.generation<1e13?item.generation:0
    return {data:scratch.snapshot(), meta, saved:item.saved, generation, recap}
  } catch { return null }
}
export class Vault {
  constructor(sim, store, now=Date.now) {
    this.sim=sim
    this.store=store
    this.now=now
    this.failed=!store
    this.generation=0
    this.conflict=false
  }
  get(key) {
    try { return this.store.getItem(PREFIX+key) } catch { this.failed=true; return null }
  }
  write(key, value) {
    try { this.store.setItem(PREFIX+key,value); return true } catch { this.failed=true; return false }
  }
  options() {
    let settings
    try { settings=JSON.parse(this.get('options')) } catch {}
    return settingsOf(settings)
  }
  configure(opts){ return this.write('options',JSON.stringify(settingsOf(opts))) }
  // A tab waking from the back/forward cache can resume before it receives
  // storage events. Compare both slots with our last view before any write.
  current(){
    if(!this.observed||this.failed)return !this.conflict
    const a=this.get('a'),b=this.get('b')
    if(!this.failed&&(a!==this.observed.a||b!==this.observed.b))this.conflict=true
    return !this.conflict
  }
  // Two alternating slots. Keep the last *valid* generation when recovering
  // from an incomplete or corrupt newest write. The checkpoint is separate.
  resume() {
    const now=this.now(), a=this.get('a'), b=this.get('b')
    this.observed={a,b}
    this.conflict=false
    const attempts=[a,b].map((raw,i)=>({i,entry:decode(this.sim,raw,now)}))
    const valid=attempts.filter(x=>x.entry).sort((x,y)=>y.entry.generation-x.entry.generation||y.entry.saved-x.entry.saved)
    if(!valid.length) return {empty:!a&&!b,broken:!!(a||b)}
    const {i,entry}=valid[0]
    this.generation=entry.generation
    this.next=i?'a':'b'
    this.sim.restore(entry.data)
    return {...entry, recovered:valid.length===1 && !!(a&&b)}
  }
  save(meta) {
    try {
      if(!this.current())return false
      const text=encode(this.sim,meta,this.now(),this.generation+1)
      const dest=this.next||'a'
      if(!this.write(dest,text))return false
      if(this.observed)this.observed[dest]=text
      this.generation++
      this.next=dest==='a'?'b':'a'
      return true
    } catch { this.failed=true; return false }
  }
  checkpoint(meta,raw) {
    try { return this.current()&&this.write('undo',raw||encode(this.sim,meta,this.now())) } catch { return false }
  }
  inspect(raw=this.get('undo')) { return decode(this.sim,raw,this.now(),false) }
  replace(raw,oldMeta) {
    const entry=this.inspect(raw)
    if(!entry||!this.current()) return null
    this.checkpoint(oldMeta)
    this.sim.restore(entry.data)
    this.save(entry.meta)
    return entry
  }
}
