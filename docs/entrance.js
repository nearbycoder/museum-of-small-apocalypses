import {icon,crest} from './icons.js'
import {atmosphere} from './foyer.js'
import {installLibrary} from './library.js'
import {PREFIX} from './play/storage.js'

const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
for(const node of $$('[data-icon]'))node.innerHTML=icon(node.dataset.icon)
for(const node of $$('[data-crest]'))node.innerHTML=crest
atmosphere($('#embers'))
installLibrary($('#moon'),$('#library'))
const menu=$('#menu')
function toggleNav(open){
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
  menu.innerHTML=icon(open?'close':'menu')
  $('#mobile-nav').hidden=!open
}
menu.addEventListener('click',()=>toggleNav($('#mobile-nav').hidden))
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu')&&!$('#mobile-nav').hidden)toggleNav(false)
})
window.addEventListener('pageshow',()=>{
  let saved=false
  try{
    saved=['a','b'].some(key=>{
      try{
        const data=JSON.parse(localStorage.getItem(PREFIX+key))
        return data?.version===1&&data?.data?.[0]&&data?.meta?.seen?.includes('eruption')
      }catch{return false}
    })
  }catch{}
  $('#play').firstChild.textContent=saved?'Resume ':'Play now '
  $('#play').setAttribute('aria-label',saved?'Resume playing':'Play now')
})
for(const dialog of $$('dialog')){
  dialog.querySelector('[data-dismiss]').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  })
  dialog.addEventListener('close',()=>{
    dialog.scrollTop=0
    const origin={theatre:'#watch',photograph:'#enlarge',library:'#moon'}[dialog.id]
    if(origin&&!$('dialog[open]'))$(origin).focus({preventScroll:true})
  })
}
const stills=[
  ['ash','A little ash','Give Mount Cinder a turn. When five ash have collected, tip them into Last Winter. Even a small eruption has its uses.','A stream of ash travels between Mount Cinder and the frozen railway.'],
  ['express','The last train','There’s a ticket in the thawing station. Keep it. The people arriving on that train have been waiting quite some time to see your museum.','A train crosses the viaduct under an aurora in Last Winter.'],
  ['delivery','Meet Pip','Hire a mechanical courier and give him a route. Pip keeps the deliveries coming while you tend to other catastrophes.','A little brass courier carries ash across the space between two globes.'],
  ['choir-study','The sound of glass','There are 96 studies in eight departments. Take both branches in Glassworks and every matching delivery can move the whole cabinet five seconds into the future.','The Glassworks research tree with Singing glass ready to study.'],
  ['chorus','Set off a chain','Line up a volcano, an endless winter, a tidal wave and an electrical storm. The right sequence sets all four singing together.','Three couriers deliver across a shelf with four disasters in progress.'],
  ['filing','The baker is king','When a world ends, its last moments become an object for your archive. A hundred years of hot ovens might just earn a baker a crown.','A crown made of hot coals and three choices for the next history.'],
  ['loan','Lend a law','Let a wave borrow the heat of a volcano. Swap the law back at any time, or fuse it into the borrower to make room for another.','High Tide has borrowed the law of Incandescence from Mount Cinder.'],
  ['all-worlds','One last delivery','Eight worlds. Thirty-two possible histories. An unexpected crate rattling on your doorstep. The voice inside sounds terribly familiar.','Eight living exhibits, from an eclipse to an upside-down city, fill two shelves.']
]
const number=n=>String(n).padStart(2,'0')
const photo=$('#photograph')
let index=0
function change(step=0){
  index=(index+stills.length+step)%stills.length
  const [name,title,copy,alt]=stills[index]
  const count=number(index+1)+' / '+number(stills.length)
  $('#frame-no').textContent=count
  $('#frame-title').textContent=title
  $('#frame-description').textContent=copy
  const url='media/'+name+'.webp'
  $('#enlarge img').src=url
  $('#enlarge img').alt=alt
  $('#stops').innerHTML=stills.map((_,i)=>'<i class="'+(i===index?'live':'')+'"></i>').join('')
  $('#photo-number').textContent=count
  $('#photo-title').textContent=title
  $('#original').href=url
  if(photo.open){$('#original img').src=url;$('#original img').alt=alt}
}
change()
$('#enlarge').addEventListener('click',()=>{photo.showModal();change()})
for(const b of $$('[data-step]'))b.addEventListener('click',()=>change(+b.dataset.step))
const ada=$('#ada'),hear=$('#hear')
function speaking(talking){
  $('#hear-text').textContent=talking?'Stop voice':'Hear Ada'
  hear.querySelector('[data-icon]').innerHTML=icon(talking?'mute':'sound')
  $('.host .face').dataset.pose=talking?'1':'0'
}
hear.addEventListener('click',()=>{
  if(!ada.paused){ada.pause();return}
  ada.currentTime=0;ada.volume=.83
  ada.play().catch(()=>{$('#hear-text').textContent='Voice unavailable'})
})
ada.addEventListener('playing',()=>speaking(true))
ada.addEventListener('pause',()=>speaking(false))
const film=$('#film'),screening=$('#theatre'),quality=$('#quality'),error=$('.film-error')
const cc=$('#captions')
function reflectCaptions(){
  cc.setAttribute('aria-pressed',String(film.textTracks[0]?.mode==='showing'))
}
film.textTracks.addEventListener('change',reflectCaptions)
cc.addEventListener('click',()=>{
  const track=film.textTracks[0]
  if(!track)return
  track.mode=track.mode==='showing'?'disabled':'showing'
  reflectCaptions()
})
let hd=window.innerWidth>=960&&!navigator.connection?.saveData
let revision=0
function playVideo(){
  const request=revision
  film.play().catch(err=>{
    if(request!==revision||!screening.open||err.name==='AbortError')return
    error.hidden=false
    error.textContent=err.name==='NotAllowedError'?'Press Play on the video to begin.':'Playback unavailable here. Try the other quality or open the MP4.'
  })
}
function setFilm(time,rolling){
  const request=++revision
  const url=hd?'media/trailer.mp4':'media/trailer-720.mp4'
  const subtitles=request===1?'showing':film.textTracks[0]?.mode
  const label=hd?'1080p':'720p'
  quality.textContent=label
  quality.title='Switch to '+(hd?'720p':'1080p')
  quality.setAttribute('aria-label','Showing '+label+'. '+quality.title)
  $('#movie-file').href=url
  error.hidden=true
  film.addEventListener('loadedmetadata',()=>{
    if(request!==revision)return
    if(time>0)film.currentTime=Math.min(time,film.duration)
    if(film.textTracks[0])film.textTracks[0].mode=subtitles||'showing'
    reflectCaptions()
  },{once:true})
  film.src=url
  if(rolling)playVideo()
  else film.load()
}
$('#watch').addEventListener('click',()=>{
  ada.pause()
  screening.showModal()
  if(film.hasAttribute('src')&&!film.error){
    if(film.ended)film.currentTime=0
    playVideo()
  }else setFilm(0,true)
})
quality.addEventListener('click',()=>{
  hd=!hd
  setFilm(film.currentTime,!film.paused)
})
film.addEventListener('playing',()=>{error.hidden=true})
film.addEventListener('error',()=>{
  if(!screening.open)return
  error.hidden=false
  error.textContent='This browser could not load the film. Try the other quality or open the MP4.'
})
screening.addEventListener('close',()=>film.pause())
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){film.pause();ada.pause()}
})
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape'&&!$('#mobile-nav').hidden){toggleNav(false);menu.focus()}
  if(photo.open||e.target.closest('.exhibition')){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();change(e.key==='ArrowRight'?1:-1)
    }
  }
})
// Allow an attached standard controller to reach Play without a pointer.
// Native video controls remain available to touch, mouse and keyboard users.
let pad=null,buttons=[],raf=0
const clearPad=()=>{cancelAnimationFrame(raf);pad=null;buttons=[];$('.pad-focus')?.classList.remove('pad-focus')}
function stepPad(){
  raf=0
  if(document.hidden||pad===null)return
  const device=navigator.getGamepads()[pad]
  if(!device){clearPad();return}
  const pressed=device.buttons.map(b=>b.pressed||b.value>.6)
  if(Math.abs(device.axes[1])>.6)pressed[device.axes[1]<0?12:13]=true
  if(Math.abs(device.axes[0])>.6)pressed[device.axes[0]<0?14:15]=true
  const hit=i=>pressed[i]&&!buttons[i]
  const dialog=$('dialog[open]'),active=document.activeElement
  const list=[...(dialog||document).querySelectorAll('button,a[href],summary,video')].filter(el=>el.getClientRects().length&&!el.matches('.skip'))
  const focus=el=>{
    $('.pad-focus')?.classList.remove('pad-focus')
    el.classList.add('pad-focus');el.focus()
    el.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  const k=list.indexOf(active)
  if(hit(1)&&dialog)dialog.close()
  else if(hit(9)&&!dialog)$('#play').click()
  else if(hit(0)){
    if(active===film){if(film.paused)playVideo();else film.pause()}
    else if(k>=0)active.click()
    else focus($('#play'))
  }else if([4,5,12,13,14,15].some(hit)){
    const inc=hit(4)||hit(12)||hit(14)?-1:1
    if(k<0)focus(dialog?list[0]:$('#play'))
    else focus(list[(k+inc+list.length)%list.length])
  }
  buttons=pressed
  raf=requestAnimationFrame(stepPad)
}
function connect(p){
  if(!p||p.mapping!=='standard')return
  clearPad()
  pad=p.index
  buttons=p.buttons.map(b=>b.pressed)
  if(!$('dialog[open]')&&document.activeElement===document.body)$('#play').focus({preventScroll:true})
  raf=requestAnimationFrame(stepPad)
}
window.addEventListener('gamepadconnected',e=>connect(e.gamepad))
window.addEventListener('gamepaddisconnected',e=>{if(pad===e.gamepad.index)clearPad()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pad!==null&&!raf)raf=requestAnimationFrame(stepPad)})
try{connect(Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard'))}catch{}
