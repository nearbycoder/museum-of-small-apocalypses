import {TAU,cl,rand,stops,line,oval,halo,burst} from './worlds.js'
export function surface(w,h=w) {
  const el=document.createElement('canvas')
  el.width=Math.max(1,Math.round(w));el.height=Math.max(1,Math.round(h))
  return el.getContext('2d')
}
export function woodPattern() {
  const c=surface(800,128)
  const pixels=c.createImageData(800,128)
  // Long fibres follow a distorted sine field. End matching in x makes the
  // continuous bar below the cabinet fit wide monitors without stretching.
  for(let y=0;y<128;y++)for(let x=0;x<800;x++){
    const i=4*(x+800*y),a=TAU*x/800
    const v=y+Math.sin(3*a+y*.04)*1.1+Math.cos(a*2+y*.1)*1.4+.22*Math.sin(a*10+y*.1)
    let r=Math.sin(v*2.8)*.048+Math.sin(v*.94)*.126+Math.cos(v*8)*.09+(rand(i+73)-.5)*.2
    const n=.62+r+.09*Math.sin(2*a+.6*v)
    pixels.data.set([108*n,52*n,32*n,255],i)
  }
  c.putImageData(pixels,0,0)
  return c.canvas
}
export function brass(c,x,y,w,h) {
  const g=c.createLinearGradient(x,y,x,y+h)
  c.fillStyle=stops(g,[[0,'#5a3519'],[.14,'#ffe6a1'],[.3,'#c28a48'],[.6,'#7a4818'],[.85,'#44200d'],[1,'#a97433']])
  c.fillRect(x,y,w,h)
}
export function shelf(c,w,y,h,texture) {
  c.save();c.translate(0,y)
  const lip=cl(h/34)*6
  const top=c.createLinearGradient(0,-h*.65,0,0)
  c.fillStyle=stops(top,[[0,'#1e151100'],[.14,'#372017'],[.95,'#855130'],[1,'#dea562']])
  c.fillRect(0,-h*.65,w,h*.65)
  c.fillStyle=c.createPattern(texture,'repeat')
  c.globalAlpha=.44;c.fillRect(0,-h*.6,w,h*.6)
  c.globalAlpha=1;c.fillRect(0,0,w,h)
  const bevel=c.createLinearGradient(0,0,0,h+3)
  c.fillStyle=stops(bevel,[[0,'#ffcf852d'],[.09,'#0c0807ae'],[.2,'#24120748'],[.67,'#0e0905a7'],[.85,'#220e0ec9'],[1,'#02090b']])
  c.fillRect(0,0,w,h+3)
  brass(c,0,0,w,lip)
  brass(c,0,h*.78,w,lip*.5)
  const dim=c.createLinearGradient(0,0,w,0)
  c.fillStyle=stops(dim,[[0,'#05050499'],[.15,'#a7622508'],[.5,'#41281108'],[.85,'#a7622508'],[1,'#05050499']])
  c.fillRect(0,-h*.6,w,h*1.6)
  c.fillStyle='#120c08'
  for(let i=0;i<w;i+=87){
    oval(c,i+21,h*.45,2.5);c.fillStyle='#ac743d';oval(c,i+21,h*.45,1.5);c.fillStyle='#120c08'
  }
  c.restore()
}
// A sphere seen from the front. Bake the optical coating once, at display
// resolution. Schlick reflection increases near the glass/air boundary.
// A pair of studio windows bends over the upper left of the globe.
export function glassTexture(d) {
  const c=surface(d),data=c.createImageData(d,d),p=data.data
  for(let y=0;y<d;y++)for(let x=0;x<d;x++) {
    const u=(2*x+1)/d-1,v=(2*y+1)/d-1,r=u*u+v*v
    if(r>1)continue
    const z=Math.sqrt(1-r),a=Math.atan2(v,u)
    const k=4*(y*d+x)
    const sheen=.02+.98*(1-z)**4
    const light=Math.max(0,.88*Math.cos(a+2.03)+.22)
    const fresnel=.75*sheen+Math.max(0,r-.52)*.35
    const back=cl((v-.26)*1.35)
    const rim=Math.exp(-(((z-.14)/.05)**2))*.81
    const inner=Math.exp(-(((z-.27)/.03)**2))*.3
    const tint=.5+.32*Math.sin(a*3)+.11*Math.cos(a*11)
    const highlight=rim+inner+sheen*.4+light*.22
    p[k]=35+highlight*170+73*tint
    p[k+1]=76+highlight*166+29*light+back*20
    p[k+2]=96+highlight*146+47*(1-tint)
    p[k+3]=255*cl(fresnel*.63+rim*(.62+.35*light)+inner*.31+back*.1)
  }
  c.putImageData(data,0,0)
  c.scale(d/200,d/200);c.translate(100,100)
  c.save();c.beginPath();c.arc(0,0,99,0,TAU);c.clip()
  const reflection=(rot,stretch,alpha)=>{
    c.save();c.rotate(rot);c.scale(stretch,1)
    const g=c.createLinearGradient(0,-96,0,-57)
    c.fillStyle=stops(g,[[0,'#f8ffff55'],[.21,'#ecffffb8'],[.5,'#def1ff5c'],[1,'#fbffff00']])
    c.globalAlpha=alpha
    for(let i=-2;i<2;i++){
      c.save();c.rotate(i*.128)
      c.beginPath();c.moveTo(-4,-92);c.quadraticCurveTo(1,-94,6,-92)
      c.lineTo(11,-79);c.lineTo(-1,-79);c.closePath();c.fill()
      c.beginPath();c.moveTo(-.5,-77);c.lineTo(12,-77);c.lineTo(17,-57);c.lineTo(4,-57);c.fill()
      c.restore()
    }
    c.restore()
  }
  reflection(-.79,1,.82)
  reflection(.97,-.73,.28)
  c.lineCap='round'
  for(const [r,a,b,color,l] of [
    [98,-3.01,-1.34,'#cdf4ffac',.73],[97.4,-2.67,-2.04,'#f3ffffd6',1.6],
    [98.6,-1.69,-.27,'#ffdfad6c',.95],[95.5,-1.46,-1.19,'#fff5e988',.55],
    [92.4,2.48,3.06,'#fff0c555',1.1],[97,.25,1.63,'#ffefdf93',.76],
    [93.4,.17,.6,'#f0ffff96',1.28],[94.5,.19,.82,'#ffd89278',.55],
    [97.6,2.02,2.42,'#ffc7878c',1.2],[89.1,-2.99,-2.58,'#d7faff76',.6]
  ]){
    c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.arc(0,0,r,a,b);c.stroke()
  }
  for(const [x,y,r] of [[-80,-50,9],[48,-78,4],[91,17,6],[-89,28,6]]){
    halo(c,x,y,r,'#f5ffff',.84);c.fillStyle='#ffffff';oval(c,x,y,1.14,.51,-.7)
  }
  c.restore()
  return c.canvas
}
export function visitor(c,x,y,h,t,id,facing,lit=false) {
  const stride=2.7*t+id*4
  const step=Math.sin(stride)
  const type=id%5
  c.save();c.translate(x,y);c.scale(h*facing/50,h/50)
  const linen=lit?'#30302a':'#090f13', shadow=lit?'#1c1f20':'#060b0e'
  c.lineCap='round';c.lineWidth=3
  c.fillStyle='#0205087a';oval(c,0,-.2,12,1.4)
  c.strokeStyle=shadow
  for(const k of [-1,1]){
    const a=step*k,an=Math.max(0,-k*Math.cos(stride))
    c.beginPath();c.moveTo(0,-18);c.lineTo(a*3.8+an*3,-9);c.lineTo(a*7,-1.6-an*3)
    c.lineTo(a*7+2.4,-1.6-an*3);c.stroke()
  }
  c.translate(0,-.7*Math.abs(step))
  c.fillStyle=linen
  c.beginPath();c.moveTo(-4,-34)
  c.quadraticCurveTo(-8,-31,-6,-24)
  c.lineTo(type===1||type===4?-10:-7,type===1?-5:-13)
  c.lineTo(type===1||type===4?8:6,type===1?-5:-13)
  c.lineTo(5,-27);c.quadraticCurveTo(6,-34,2,-35);c.fill()
  c.fillRect(-2,-39,4,6)
  c.fillStyle=lit?'#725348':'#1c1b1b';oval(c,1,-39,4,5);oval(c,4.5,-39,1.35,1)
  c.fillStyle=shadow;oval(c,0,-42,4.7,3.4)
  if(type===0||type===3){
    c.fillRect(-4,type===3?-51:-47,8,type===3?9:5);oval(c,.3,-42.5,7.7,.95)
    c.fillStyle='#ba8a525e';c.fillRect(-4,-44.3,8,.7)
  } else if(type===1){oval(c,-3.4,-39,3.8);oval(c,0,-45,5,2);oval(c,2,-43,7,1)}
  else if(type===4)oval(c,-5,-42,2.65)
  c.strokeStyle=['#267465','#a65b3d','#745734','#355863','#763a31'][type]
  c.lineWidth=1.7;line(c,-3.5,-34,3.5,-35)
  c.strokeStyle=shadow;c.lineWidth=3.75
  const hand=-step*6
  c.beginPath();c.moveTo(-1,-31);c.lineTo(hand*.5-1,-23);c.lineTo(hand+1,-18);c.stroke()
  if(type===0||type===4){c.fillStyle=shadow;c.fillRect(hand-4,-17,11,7)}
  c.strokeStyle=lit?'#f7bd74a0':'#e3ad6866';c.lineWidth=.8
  c.beginPath();c.moveTo(4,-41);c.lineTo(5,-39);c.moveTo(2,-34);c.lineTo(5,-32);c.lineTo(6,-29);c.stroke()
  c.restore()
}
export function courier(c,x,y,r,t,dir=1,p=0) {
  c.save();c.translate(x,y);c.scale(r*dir/40,r/40)
  c.lineCap='round'
  // Two pairs of jointed legs fold up in flight.
  const phase=18*t
  for(let leg=0;leg<4;leg++){
    c.save()
    const k=leg%2,far=leg<2
    c.translate(far?-3:1,far?-2:0)
    if(far)c.globalAlpha=.71
    const angle=Math.sin(phase+k*Math.PI+(far?2.3:0)),stride=angle*4
    const knee=-8+k*12+stride
    c.beginPath();c.moveTo(-9+k*12,8);c.lineTo(knee,15-Math.abs(stride)*.8)
    c.lineTo(knee-3-stride*1.25,20-Math.max(0,angle)*6)
    c.lineTo(knee+2-stride,20-Math.max(0,angle)*6)
    c.lineWidth=4;c.strokeStyle='#211712';c.stroke();c.lineWidth=2;c.strokeStyle='#d09949';c.stroke()
    c.fillStyle='#ffd68d';oval(c,knee,15-Math.abs(stride)*.8,1.8)
    c.restore()
  }
  const enamel=c.createRadialGradient(-4,-8,1,1,3,16)
  stops(enamel,[[0,'#64998a'],[.46,'#205451'],[1,'#071414']])
  c.fillStyle=enamel;oval(c,-2,1,13,12)
  c.strokeStyle='#dca359';c.lineWidth=1.4;c.stroke()
  c.save();c.translate(-9,0);c.rotate(.51+Math.sin(phase)*.72)
  for(let k=0;k<3;k++){
    c.rotate(-.25);c.fillStyle='#163d3c';oval(c,-7,0,9,2.55);c.strokeStyle='#d29644';c.lineWidth=1;c.stroke()
  }
  c.restore()
  c.fillStyle='#eece8b';c.fillRect(6,1,14,10)
  c.strokeStyle='#75401e';line(c,6,1,13,7);line(c,13,7,20,1)
  c.fillStyle='#c33826';oval(c,13,6,1.7)
  c.translate(2,-7+Math.sin(phase)*1.15)
  c.rotate(Math.sin(phase*.5)*.083)
  c.fillStyle='#0b2527';oval(c,0,-1,12,10);c.strokeStyle='#eab960';c.lineWidth=1.4;c.stroke()
  for(let k=-1;k<=1;k+=2){
    c.strokeStyle='#b17131';line(c,k*7,-6,k*11,-16);c.fillStyle='#ffe698';oval(c,k*11,-16,1.65)
    halo(c,k*11,-16,5,'#ffb82f',.8)
    c.fillStyle='#d09340';oval(c,k*5+3,-2,5.7)
    c.fillStyle='#795033';oval(c,k*5+3,-2,4.65)
    c.fillStyle='#ffc054';oval(c,k*5+3,-1.6,3.65)
    c.fillStyle='#201811';oval(c,k*5+4,-2,2.5,2.95)
    c.fillStyle='#fff8da';oval(c,k*5+5,-3,1.04)
  }
  c.fillStyle='#ce8736';c.beginPath();c.moveTo(1,1);c.lineTo(7,1);c.lineTo(4,5);c.fill()
  c.fillStyle='#184743';oval(c,-1,-11,9,3.7);c.fillStyle='#956131';oval(c,1,-9,10,1.4)
  c.fillStyle='#ffde89';oval(c,0,-12,1.5)
  if(p>.81)burst(c,16,-16,4,'#ffc764')
  c.restore()
}
