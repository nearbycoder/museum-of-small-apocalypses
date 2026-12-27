import {rand,fract,TAU,halo,burst,oval,cl,line} from './play/worlds.js'
// The cover art is a full bleed plate. This page and the title in the film
// share the same atmospheric light, airborne ash and rain on the window.
export function illuminate(canvas,t,quality=true){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  c.save();c.clearRect(0,0,w,h);c.scale(w/1600,h/900)
  c.globalCompositeOperation='lighter'
  const x=1091,y=248
  c.save();c.beginPath();c.arc(1090,353,332,0,TAU);c.clip()
  halo(c,x,y,150,'#f82b07',.19+.09*Math.sin(t*4.5)+.056*Math.cos(t*10))
  halo(c,x,y-2,35,'#fd862c',.6+.35*Math.sin(t*6))
  c.lineCap='round'
  for(let k=0;k<(quality?124:45);k++){
    const age=fract(t*(.31+rand(k*4)*.46)+rand(k*.75))
    const dx=420*(rand(k*3)-.52),vy=140+rand(101+k)*352
    const px=x+age*dx+32*age*age,py=y-vy*age+451*age*age
    if(py>245+Math.abs(px-x)*1.23)continue
    c.strokeStyle=k%3===0?'#ffda87':'#ff792f'
    c.lineWidth=.6+rand(1.16*k)*1.88
    c.globalAlpha=Math.min(.9,(1-age)*1.5)
    line(c,px,py,px-.012*dx,py+.012*(vy-902*age))
    if(k%5===0)halo(c,px,py,7,'#ff832a',.66)
  }
  // Water, and gold glints on the village windows.
  for(let j=0;j<(quality?61:26);j++){
    c.globalAlpha=.15+.47*Math.sin(t*1.7+j*9)**6
    c.fillStyle=j%3?'#76cbea':'#ffa94b'
    c.fillRect(864+rand(j+.98)*437+Math.sin(t+j)*6,510+rand(j*3.67)*64,4+rand(1.52*j)*14,1)
    if(j%3===0)halo(c,955+rand(j*21)*264,405+rand(1.28*j)*108,5,'#ffb749',.85)
  }
  c.restore()
  const theta=3.65+.13*Math.sin(.67*t)
  burst(c,1093+332*Math.cos(theta),353+332*Math.sin(theta),6+5*Math.sin(t*2),'#fbfff4',.08*t)
  halo(c,1093+332*Math.cos(theta),353+332*Math.sin(theta),36,'#d2fdff',.25)
  for(let j=0;j<(quality?108:46);j++){
    const p=fract(rand(j*.97)-t*(.01+.033*rand(2*j)))
    c.globalAlpha=(.1+.6*Math.sin(j+t*.6)**4)*cl(4-4*p)*cl(p*8)
    c.fillStyle=j%7?'#ffc36a':'#c3ffea'
    oval(c,65+rand(j*2.34)*1420+Math.cos(t*.46+j)*14,p*910,.45+rand(j*23)*1.34)
  }
  c.globalAlpha=1
  halo(c,493,665,70,'#ffcc61',.26+.025*Math.sin(3*t))
  for(let j=0;j<(quality?72:24);j++){
    const p=fract(rand(j*.98)+t*(.4+.26*rand(j)))
    const x=1420+rand(j*2.8)*173-p*36,y=450*p
    if(x<1442&&y>164)continue
    c.strokeStyle='#9dccf333';c.lineWidth=.7;line(c,x,y,x-2,y+12+rand(6*j)*9)
  }
  c.restore()
}
export function atmosphere(canvas){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  let active=false,id,last=0
  const resize=()=>{
    const width=Math.max(640,Math.min(2134,Math.ceil(canvas.clientWidth*devicePixelRatio)))
    if(width!==canvas.width){canvas.width=width;canvas.height=Math.round(width*9/16)}
    illuminate(canvas,0)
  }
  function tick(t){
    if(!active||document.hidden||reduced.matches)return
    if(t-last>=(innerWidth<720?50:32)){
      illuminate(canvas,t*.001,innerWidth>=720)
      last=t
    }
    id=requestAnimationFrame(tick)
  }
  const start=()=>{cancelAnimationFrame(id);if(active&&!reduced.matches)id=requestAnimationFrame(tick)}
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;start()}).observe(canvas)
  document.addEventListener('visibilitychange',start)
  reduced.addEventListener('change',start)
  resize()
}
