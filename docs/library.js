import {glassTexture} from './play/objects.js'
import {cl,ease,halo,line,mix,oval,rand,TAU,burst} from './play/worlds.js'

// The unlisted exhibit shares the cabinet's polished glass. The last word
// is made of individual paper moths, one for each illuminated printer's dot.
const type=[
  ['10001','10001','11111','10001','10001'],
  ['01110','10001','10001','10001','01110'],
  ['10001','11011','10101','10001','10001'],
  ['11111','10000','11110','10000','11111']
]
const letters=[]
for(let k=0;k<4;k++){
  type[k].forEach((row,j)=>[...row].forEach((bit,i)=>{
    if(bit==='1')letters.push([(6*k+i-11)*18,(j-2)*22-35])
  }))
}
function wing(c,size,angle,fold,front){
  c.save();c.rotate(angle);c.scale(size,size)
  for(const sign of [-1,1]){
    c.save()
    c.scale(sign*fold,1)
    c.fillStyle=front?'#ffe5a6':'#efbe65'
    c.beginPath()
    c.moveTo(0,0);c.quadraticCurveTo(.16,-.6,1.04,-.92)
    c.lineTo(.79,-.13);c.lineTo(.53,.006);c.lineTo(.69,.56);c.lineTo(.32,.53)
    c.closePath();c.fill()
    c.fillStyle=front?'#fffdec':'#fff1ae'
    c.beginPath();c.moveTo(0,0);c.lineTo(1.04,-.92);c.lineTo(.62,-.2);c.closePath();c.fill()
    c.restore()
  }
  c.strokeStyle='#ffedaa';c.lineWidth=.18;line(c,0,-.44,0,.53)
  c.restore()
}
function paint(c,images,t,f,dim){
  c.clearRect(0,0,660,730)
  c.save();c.translate(330,328)
  halo(c,0,0,335,f>.5?'#f6bf5b':'#448977',.35)
  c.save()
  c.beginPath();c.arc(0,0,298,0,TAU);c.clip()
  c.drawImage(images.room,-300,-300,600,600)
  c.fillStyle='rgba(1,12,20,'+(.11+.47*f)+')';c.fillRect(-300,-300,600,600)
  c.globalCompositeOperation='lighter'
  halo(c,0,46,183,'#ffbd50',.19+.48*Math.sin(f*Math.PI)**2)
  halo(c,0,43,50,'#fce171',.65+.12*Math.sin(t*3))
  for(let j=0;j<letters.length;j++){
    const [a,b]=letters[j],p=rand(j+4),angle=t*(.23+rand(j)*.21)+p*TAU
    const q=ease((f-.17*rand(j*.35))/.83)
    const x=mix((72+147*p)*Math.sin(angle),a,q)
    const y=mix(-26+(40+132*rand(j+11))*Math.cos(1.46*angle)+10*Math.sin(3*t+p*85),b,q)+40*Math.sin(q*Math.PI)
    c.globalAlpha=q+(1-q)*(.44+.56*rand(j+20))
    const r=dim?1:.63+.36*Math.sin(t*(7+4*p)+j)
    const size=mix(3.8+6.3*rand(j*1.77),8.7,q)
    halo(c,x,y,14+11*q,'#ffc554',.42+.32*q)
    c.save();c.translate(x,y)
    wing(c,size,Math.cos(angle)*.82*(1-q),r+(1-r)*q*.63,p>.48);c.restore()
    if(q>.92){c.fillStyle='#ffe8a1';oval(c,x,y,2.1)}
  }
  c.globalAlpha=1
  c.restore()
  c.drawImage(images.glass,-303,-303,606,606)
  c.drawImage(images.base,-281,161,562,180)
  burst(c,-224,-196,8+3*Math.cos(2.3*t),'#ffffff',.3*t)
  c.restore()
}
export function installLibrary(moon,dialog){
  const lamp=dialog.querySelector('#lamp'),note=dialog.querySelector('#inscription'),label=dialog.querySelector('#lamp-label')
  const canvas=dialog.querySelector('canvas'),c=canvas.getContext('2d')
  const still=window.matchMedia('(prefers-reduced-motion: reduce)')
  const lines=[note.textContent,'“Home.” Someone has crossed out the due date on the book and written, “When she gets there.”']
  const images={}
  let fetching,frame,last=0,t=0,target=0,amount=0
  const draw=now=>{
    if(!dialog.open||document.hidden)return
    const dt=Math.min(48,Math.max(0,now-last))
    if(dt>=32||still.matches||!last){
      t+=dt*.001
      amount=still.matches?target:cl(amount+dt*.00079*(target?1:-1))
      paint(c,images,t,amount,still.matches)
      last=now
    }
    if(!still.matches)frame=requestAnimationFrame(draw)
  }
  const start=()=>{
    cancelAnimationFrame(frame)
    if(!dialog.open||!images.glass)return
    last=0
    draw(performance.now())
  }
  const request=async()=>{
    const [room,base]=await Promise.all(['library','plinth'].map(name=>new Promise((ok,bad)=>{
      const img=new Image()
      img.onload=()=>ok(img)
      img.onerror=bad
      img.src=new URL('art/'+name+'.webp',import.meta.url).href
    })))
    Object.assign(images,{room,base,glass:glassTexture(606)})
  }
  const mood=()=>{
    note.textContent=lines[target]
    label.textContent=target?'Release the word':'Turn the lamp'
    canvas.setAttribute('aria-label',target?'The moths spell HOME above the lamp.':'Tiny paper moths in a library under glass.')
  }
  moon.addEventListener('click',async()=>{
    document.querySelector('#ada')?.pause()
    dialog.showModal()
    amount=target=0;mood()
    try{
      fetching??=request()
      await fetching
      start()
    }catch{
      fetching=null
      note.textContent='The reading room is closed. Open this window again to retry.'
    }
  })
  lamp.addEventListener('click',()=>{target=1-target;mood();if(still.matches)start()})
  dialog.addEventListener('close',()=>cancelAnimationFrame(frame))
  still.addEventListener('change',start)
  document.addEventListener('visibilitychange',start)
}
