// Web Audio is created only inside a user gesture. Short cues share a decode
// cache. Long pieces are streamed and controlled by the same three faders.
export const script={
  welcome:"Good evening, Curator. Do turn the volcano. It’s been sulking.",
  eruption:"A small eruption. Entirely within budget.",
  departure:"There goes the last train. First time in sixty years.",
  ticket:"Do keep the ticket. You might need it.",
  visitors:"Visitors! Quickly, look as though I meant it.",
  permanent:"A permanent exhibit. You can borrow its laws, if you ask politely.",
  gravity:"Well, that’s gravity handed in its notice.",
  tide:"The tide is in. So is the gift shop.",
  loop:"Two Tuesdays in a row. How very economical.",
  writing:"There’s a light in the ticket office. I know that handwriting.",
  tonight:"Oh, don’t open that. That’s tonight.",
  pip:"Pip, at your service. All four legs are under warranty.",
  delivered:"Delivery complete. The parcel arrived before I set off.",
  crate:"There’s a crate for you. I’m inside it. So are you.",
  desk:"I’ll mind the desk. I’ve been practicing her handwriting.",
  kit:"My sister Kit had two tickets. We were going to see the sea.",
  minute:"I couldn’t leave this place. So I put the last minute in the permanent collection.",
  waiting:"She’s been waiting on that platform for sixty years.",
  favor:"Will you do one last thing for me, Curator?",
  letgo:"Let the minute go.",
  clock:"I’d forgotten it could do that.",
  locking:"Yes, I know. I was just locking up.",
  card:"Thank you, Curator. I’ll send you a postcard. A real one."
}
export const poseOf=id=>['pip','delivered','crate','desk'].includes(id)?3:
  ['visitors','clock','gravity','loop','card','locking','tonight'].includes(id)?1:
  ['writing','departure','minute','kit','waiting','favor','letgo'].includes(id)?2:0
export const speakerOf=id=>poseOf(id)===3?'Pip':'Ada Vell'
const url=k=>new URL('../audio/'+k+'.mp3',import.meta.url).href
const gains={train:.15,thaw:.36,wind:.41,pour:.52,toast:.28,clink:.33,chime:.62,erupt:.45,wave:.46,tick:.82,stamp:.57,zap:.37}
export class Soundscape {
  constructor(options,caption){
    this.options=options
    this.caption=caption
    this.cached=new Map()
    this.bus={}
    this.queue=[]
    this.song='night'
    this.sequence=0
    this.asleep=false
  }
  unlock(){
    if(this.asleep)return
    try{
      if(!this.ctx){
        const Context=window.AudioContext||window.webkitAudioContext
        this.ctx=new Context()
        const c=this.ctx
        const master=c.createDynamicsCompressor()
        master.threshold.value=-7;master.ratio.value=6;master.knee.value=8
        master.connect(c.destination)
        for(const name of ['music','effects','speech']){
          const gain=c.createGain();gain.gain.value=0
          gain.connect(master);this.bus[name]=gain
        }
        this.meter=c.createAnalyser()
        this.meter.fftSize=512
        this.values=new Float32Array(this.meter.fftSize)
        this.bus.speech.connect(this.meter)
        this.apply()
        this.music=new Audio()
        this.music.preload='auto'
        this.music.playsInline=true
        c.createMediaElementSource(this.music).connect(this.bus.music)
        this.music.addEventListener('ended',()=>{
          const morning=this.song==='platform'&&this.finishMorning
          this.setSong(this.song==='night'?'afterhours':this.song==='afterhours'||morning?'night':this.song,true)
          if(morning)this.finishMorning=false
        })
        this.setSong(this.song,true)
        for(const id of ['clink','wind','pour','stamp','thaw','welcome','train','erupt'])this.get(id)
        this.get('hall').then(b=>{
          if(!b)return
          const room=c.createBufferSource(), f=c.createGain()
          room.loop=true;room.buffer=b;f.gain.value=.065
          room.connect(f).connect(this.bus.effects)
          room.start()
        })
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
      if(this.music?.paused&&!this.options.mute&&this.options.music>0)this.music.play().catch(()=>{})
    }catch{/* A blocked audio context never prevents play or captions. */}
  }
  apply(){
    const o=this.options, c=this.ctx
    if(!c)return
    for(const [name,gain] of Object.entries(this.bus)){
      const duck=name==='music'?(this.talking&&o.speech>0?.15:.53):name==='effects'?(this.talking?.78:.94):1
      gain.gain.setTargetAtTime(o.mute?0:o[name]*duck,c.currentTime,.065)
    }
  }
  setSong(name,force=false){
    if(!force&&this.song===name)return
    this.song=name
    if(!this.music)return
    this.music.src=url(name)
    if(!this.asleep&&!this.options.mute&&this.options.music>0)this.music.play().catch(()=>{})
  }
  get(name){
    if(!this.ctx)return Promise.resolve(null)
    if(!this.cached.has(name)){
      const load=fetch(url(name)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(raw=>this.ctx.decodeAudioData(raw)).catch(()=>null)
      this.cached.set(name,load)
    }
    return this.cached.get(name)
  }
  async effect(name,{delay=0,volume=1,pitch=1,pan=0}={}){
    if(!this.ctx||this.asleep||this.options.mute||!this.options.effects)return
    const audio=await this.get(name)
    if(!audio||this.asleep)return
    const c=this.ctx, player=c.createBufferSource(), f=c.createGain()
    player.buffer=audio
    player.playbackRate.value=pitch
    const stereo=c.createStereoPanner?.()
    f.gain.value=(gains[name]??.3)*volume
    player.connect(f)
    if(stereo){stereo.pan.value=pan;f.connect(stereo).connect(this.bus.effects)}
    else f.connect(this.bus.effects)
    player.start(c.currentTime+delay)
  }
  level(){
    if(!this.meter||!this.talking||!this.voice)return 0
    this.meter.getFloatTimeDomainData(this.values)
    let sum=0
    for(const v of this.values)sum+=v*v
    return Math.min(1,Math.sqrt(sum/this.values.length)*8.6)
  }
  say(name,interrupt=false){
    if(!script[name])return
    if(interrupt)this.quiet()
    if(!this.queue.includes(name))this.queue.push(name)
    if(!this.talking)this.next()
  }
  async next(){
    if(!this.queue.length||this.asleep||this.talking)return
    const name=this.queue.shift(), seq=++this.sequence
    this.talking=name
    const buf=this.options.speech>0&&!this.options.mute?await this.get(name):null
    if(seq!==this.sequence)return
    this.caption(name,true)
    this.apply()
    const finish=()=>{
      if(seq!==this.sequence)return
      this.caption(name,false)
      this.talking=null
      this.voice=null
      this.apply()
      this.pauseId=setTimeout(()=>this.next(),220)
    }
    if(buf&&this.ctx?.state==='running'){
      const voice=this.ctx.createBufferSource()
      voice.buffer=buf;voice.connect(this.bus.speech)
      voice.onended=finish
      this.voice=voice
      voice.start()
    }else{
      this.timer=setTimeout(finish,Math.max(2600,script[name].length*65))
    }
  }
  quiet(){
    this.sequence++
    this.queue=[]
    this.talking=null
    clearTimeout(this.timer);clearTimeout(this.pauseId)
    if(this.voice){this.voice.onended=null;this.voice.stop();this.voice=null}
    this.apply()
  }
  suspend(){
    this.asleep=true
    this.music?.pause()
    this.ctx?.suspend().catch(()=>{})
  }
  resume(){
    this.asleep=false
    if(this.ctx)this.unlock()
    this.next()
  }
}
