// Each live diorama uses a pair of painted environment plates. Everything
// moving in front of the scenery is projected at its own scale and depth.
export const TAU=Math.PI*2, cl=x=>Math.max(0,Math.min(1,x))
export const fract=x=>x-Math.floor(x)
export const rand=n=>fract(Math.sin(n*437.132+41.187)*42743.198)
export const mix=(a,b,r)=>a+(b-a)*r
export const ease=x=>cl(x)**2*(3-2*cl(x))
export function line(c,x,y,a,b) {c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
export function oval(c,x,y,a,b=a,angle=0) {c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);c.fill()}
export function stops(g,colors){for(const [stop,color] of colors)g.addColorStop(stop,color);return g}
export function halo(c,x,y,r,color,alpha=1) {
  if(r<.001)return
  const a=c.globalAlpha
  c.globalAlpha=a*alpha
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  c.globalAlpha=a
}
export function burst(c,x,y,size,color,rotation=0){
  c.save();c.translate(x,y);c.rotate(rotation)
  c.fillStyle=color
  c.beginPath()
  for(let j=0;j<8;j++){
    const length=j%2?size*.18:size
    c.lineTo(length*Math.cos(j*TAU/8),length*Math.sin(j*TAU/8))
  }
  c.closePath();c.fill();c.restore()
}
const aqua='#b1e9ff',hot='#ffb45c',cream='#fff1be'
function glitter(c,t,y,count,color=cream) {
  c.fillStyle=color
  for(let j=0;j<count;j++){
    const w=1+rand(j+24)*4.5, phase=t*1.7+rand(j)*TAU
    c.globalAlpha=.1+.5*Math.pow(Math.max(0,Math.sin(phase)),3)
    c.fillRect(6+rand(j+3)*86+Math.sin(phase)*1.1,y+rand(j*5.47)*(93-y),w,.18+rand(j*2.1)*.23)
  }
  c.globalAlpha=1
}
function eruption(c,t,v,surge,detail) {
  glitter(c,t,74,detail?44:18)
  if(v<.03){
    c.globalAlpha=.33;c.fillStyle='#eeded2'
    for(let i=0;i<7;i++){
      const h=fract(i/7+t*.11)
      c.globalAlpha=(1-h)*.14
      oval(c,50+h*14+Math.sin(h*10+t)*h*3,30-24*h,1+5*h,1+3*h)
    }
    c.globalAlpha=1;return
  }
  c.save()
  c.globalCompositeOperation='lighter'
  const heat=v*(1+surge)
  halo(c,48,31,15+surge*13,'#fc450e',.28+.08*Math.sin(9*t))
  halo(c,48,31,5+surge*3,'#ff8b24',.86)
  // Ballistic lapilli with a changing lateral component and short tails.
  const count=(detail?78:29)*(.45+heat*.69)
  c.lineCap='round'
  for(let i=0;i<count;i++) {
    const q=fract(t*(.46+.43*rand(i+3))+rand(i*2.1))
    const dx=(rand(i+53)-.5)*53
    const vy=47+rand(i+51)*59+surge*62
    const x=47.5+dx*q+q*q*3, y=31-vy*q+115*q*q
    if(y>32+Math.abs(x-48)*.8)continue
    c.globalAlpha=cl((1-q)*1.3)*v
    c.strokeStyle=i%6===0?'#ffef83':i%2===0?'#ff7515':'#ffad32'
    c.lineWidth=.16+.47*rand(i+424)
    line(c,x,y,x-dx*.016,y+(vy-230*q)*.016)
    if(i%7===0)halo(c,x,y,1.6,'#ff5c18',.49)
  }
  c.globalAlpha=.5
  for(let j=0;j<12;j++){
    const p=fract(t*.33+j*.173)
    const x=j%2===0?50+p*23:47-p*14
    halo(c,x+(2*p*Math.sin(p*7)),32+18*p,1.4,'#ed4e0a',.5)
  }
  c.restore()
  if(detail){
    c.save();c.fillStyle='#22131d'
    for(let j=0;j<15;j++){
      const h=fract(j/15+t*.17)
      c.globalAlpha=.12*(1-h)
      oval(c,48+22*h+6*Math.sin(4*h+t+j)*h,28-36*h,1+8*h,2+7*h)
    }
    c.restore()
  }
}
function snow(c,t,v,detail) {
  const count=(detail?114:60)*(1-.63*v)
  c.fillStyle='#e4fbff'
  for(let k=0;k<count;k++){
    const f=rand(k*7.1),y=fract(rand(k)+t*(.034+f*.14))
    const x=fract(rand(k*5)+Math.sin(y*7+k+t)*.046+y*(.58-.43*v))*100
    c.globalAlpha=.25+f*.66
    oval(c,x,100*y,.11+.34*f,.15+.42*f,-.3)
  }
  c.globalAlpha=1
}
function train(c,t,detail){
  const a=fract((t+1)/11.3)
  const x=158*a-13,y=63.4
  c.save()
  c.translate(x,y)
  c.lineWidth=.22;c.lineCap='round'
  // Four connected bogie carriages and a six-wheeled brass locomotive.
  for(let j=1;j<5;j++){
    const hx=-10-11.5*j
    c.fillStyle='#271d28';c.fillRect(hx+.25,-3.85,12,3.67)
    c.fillStyle='#95362b';c.fillRect(hx+.5,-3.6,10.6,2.7)
    c.fillStyle='#e99d4a';c.fillRect(hx,-4.1,11.3,.34)
    c.fillStyle='#fbe193'
    for(let m=0;m<6;m++) c.fillRect(hx+1.2+m*1.58,-3.32,1.1,1.46)
    c.fillStyle='#1b1d25'
    oval(c,hx+2,-.4,.55);oval(c,hx+9.8,-.4,.55)
  }
  c.fillStyle='#172027';c.fillRect(-10,-4.8,4.4,4);c.fillRect(-7,-3.4,6.7,2.6)
  c.fillRect(-3,-5.3,1.6,2.5);c.fillRect(-3.4,-5.65,2.4,.7)
  c.fillStyle='#992c1a';c.fillRect(-10.6,-5.1,5.5,.45);c.fillRect(-11,-1.5,11.5,.7)
  c.fillStyle=cream;c.fillRect(-9.2,-4.05,2,1.5)
  for(let k=0;k<3;k++){
    const wx=-8+k*2.8
    c.fillStyle='#221719';oval(c,wx,-1,1)
    c.strokeStyle='#e1aa62';line(c,wx,-1,wx+.75*Math.sin(14*t),-1+.75*Math.cos(14*t))
  }
  c.fillStyle='#ffeeab88';c.beginPath();c.moveTo(0,-2.3);c.lineTo(13,-5.25);c.lineTo(13,-.1);c.fill()
  c.globalCompositeOperation='lighter';halo(c,0,-2.3,3.6,'#ffae34',1)
  c.globalCompositeOperation='source-over'
  c.fillStyle='#cde5ef'
  for(let j=0;j<(detail?18:9);j++){
    const p=fract(t*.74+j*.113)
    c.globalAlpha=cl((1-p)*.75)
    oval(c,-2-p*22,-6-10*p+Math.sin(p*7+j)*p*2,.6+3*p,.8+2*p)
  }
  c.restore()
}
function winter(c,t,v,surge,detail,soft,railTime){
  if(v>.04) {
    c.save();c.globalCompositeOperation='lighter'
    halo(c,52,54,12,'#ffb442',cl(v)*(.16+.15*surge))
    c.restore()
    train(c,railTime,detail)
    glitter(c,t,81,15,aqua)
  }
  snow(c,t,v,detail)
}
function gull(c,x,y,t,w) {
  const dy=Math.sin(t*4+x*.11)*w*.55
  c.beginPath();c.moveTo(x-w,y+dy);c.quadraticCurveTo(x-.7*w,y-.4*w,x,y)
  c.quadraticCurveTo(x+.7*w,y-.4*w,x+w,y+dy);c.stroke()
}
function ocean(c,t,v,surge,detail){
  c.save()
  for(let n=0;n<5;n++){
    c.lineWidth=.14+n*.045
    c.strokeStyle='#f8ecdbc4'
    const x=fract(t*.024+n*.035)*140-20
    gull(c,x,30+Math.sin(n*6.75)*6+Math.cos(t+n)*2,t+n,1.3+rand(n))
  }
  if(v>.1) {
    c.globalCompositeOperation='lighter';c.fillStyle='#9bffff'
    for(let j=0;j<(detail?68:30);j++){
      const p=fract(t*(.4+rand(j)*.5)+rand(j+2))
      const x=26+rand(j*1.2)*18+18*p,y=33+rand(j+2)*8-24*p+65*p*p
      c.globalAlpha=(1-p)*.66*v
      oval(c,x,y,.11+rand(j*3)*.36,.21+rand(j)*.42)
    }
    c.globalAlpha=.7
    halo(c,33,45,16+6*Math.sin(t),'#33ddc9',.22*cl(v+surge))
  }
  c.restore()
  for(let n=0;n<5;n++){
    c.lineWidth=.19+.12*Math.sin(n);c.strokeStyle='#90e7f485'
    c.beginPath()
    for(let i=1;i<=100;i+=1.5)c.lineTo(i,72+n*3+(1+v)*Math.sin(i*.16+2*n+t*1.8))
    c.stroke()
  }
  glitter(c,t,70,detail?54:18,aqua)
}
function storm(c,t,v,surge,detail,soft){
  c.save()
  c.globalCompositeOperation='lighter'
  const strike=fract(t*.38)
  if(strike<.18 && v>.18 && !soft){
    const phase=Math.floor(t*.38)
    const a=1-ease(strike/.18)
    halo(c,51,25,20,'#ac6eff',a*.18)
    c.globalAlpha=a*.9;c.strokeStyle='#cfd4ff';c.lineWidth=.53
    c.lineJoin='round';c.beginPath();c.moveTo(52,22)
    for(let j=1;j<8;j++)c.lineTo(52+j*2+(rand(phase*37+j)-.5)*6,22+j*3)
    c.lineTo(61,46);c.stroke()
  }
  c.globalAlpha=.5
  for(let j=0;j<18;j++){
    const p=fract(t*.32+rand(j)), a=TAU*(p+rand(j*3))
    c.fillStyle='#ffa1ff';oval(c,54+32*p*Math.cos(a),24+11*p*Math.sin(a),.38,.14,a)
  }
  c.restore()
  c.strokeStyle='#d3c3ff77';c.lineWidth=.16
  for(let j=0;j<(detail?48:21);j++){
    const y=fract(t*.57+rand(j*6.2))
    const x=fract(rand(j*3.1)-y*.41)*100
    line(c,x,y*100,x-.9,y*100+2)
  }
  // Small observation balloon behind the crane.
  c.save();c.translate(fract(t*.021)*112-6,39+Math.sin(t)*1.9)
  c.fillStyle='#221c31';oval(c,0,0,3.45,1.4);c.fillRect(-1,1,2,.9)
  c.strokeStyle='#eeb16f';line(c,-3.3,0,3.25,0);halo(c,1.1,1.65,1.1,'#ffbc4e');c.restore()
}
function bloom(c,t,v,surge,detail){
  c.save()
  for(let i=0;i<(detail?41:22);i++){
    const p=fract(t*(.046+.034*rand(i*4))+rand(i)),a=TAU*(p+rand(i+7))
    const x=52+Math.cos(a)*9+p*(rand(i)*110-60)+Math.sin(t*2+i)*3
    const y=18+Math.sin(a)*7+p*73
    if(i%3===0)halo(c,x,y,1.45,'#ebf883',.8)
    else {
      c.fillStyle=i%2===0?'#f75a68':'#ffc896'
      c.globalAlpha=cl(v+.16)
      oval(c,x,y,.6+.45*rand(i),.21+.35*Math.abs(Math.sin(t*3+i)),a+t)
      c.globalAlpha=1
    }
  }
  for(let i=0;i<5;i++){
    const x=13+i*17, y=73+Math.sin(i*72)*7, z=ease(v*2-i*.12)
    c.strokeStyle='#63883e';c.lineWidth=.51
    c.beginPath();c.moveTo(x,96);c.bezierCurveTo(x-4,85,x+5,y+5,x,y);c.stroke()
    c.save();c.translate(x,y);c.rotate(Math.sin(t*.97+i)*.21)
    for(let p=0;p<5;p++){
      c.rotate(TAU/5);c.fillStyle=p%2?'#c43539':'#ef6974'
      oval(c,1.3*z,0,1.35*z,.82*z)
    }
    c.fillStyle=cream;oval(c,0,0,.63*z);c.restore()
  }
  c.restore();glitter(c,t,79,18,hot)
}
function upfall(c,t,v,surge,detail){
  c.save()
  c.globalAlpha=v*.65
  c.strokeStyle='#fff7ee'
  for(let j=0;j<19;j++){
    const f=fract(t*.45+rand(j)),x=[35,57,60,84][j%4]+rand(3*j)*1.2
    c.globalAlpha=cl(1-f)*v*.64;c.lineWidth=.09+.2*rand(j)
    line(c,x,40+52*f,x+.46*f,43+53*f)
  }
  c.globalAlpha=v
  for(let j=0;j<(detail?25:10);j++){
    const p=fract(t*.05+rand(28+j)),x=11+rand(j*1.44)*78
    c.save();c.translate(x+Math.sin(j+t)*.8,107-112*p);c.rotate(p*7+j)
    const r=.5+rand(j*3)*1.8
    c.fillStyle='#433347';c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r);c.lineTo(r,.6*r);c.lineTo(.4*r,r);c.fill()
    c.strokeStyle='#ffbe82';c.lineWidth=.24;line(c,-r,0,0,-r);c.restore()
  }
  c.restore()
}
function night(c,t,v,surge,detail){
  c.save();c.globalCompositeOperation='lighter'
  const side=Math.cos(t*.99)
  const g=c.createLinearGradient(50,26,50+side*47,30)
  g.addColorStop(0,'#fff3aaad');g.addColorStop(1,'#fff7ce00')
  c.fillStyle=g;c.beginPath();c.moveTo(50,25.5);c.lineTo(50+side*55,19);c.lineTo(50+side*55,37);c.fill()
  halo(c,50,25.5,6,'#ffbf49',.67+surge*.3)
  for(let j=0;j<18;j++){
    const a=t*.19+j*.37
    c.globalAlpha=.15+.32*Math.sin(a)**4
    burst(c,50+14*Math.cos(a),15.5+14*Math.sin(a),v*(.3+rand(j)*.9),cream,a)
  }
  c.restore()
  glitter(c,t,73,detail?54:23,aqua)
}
function sands(c,t,v,surge,detail){
  c.save()
  c.lineCap='round';c.lineWidth=.59;c.strokeStyle='#fff2b8';c.shadowColor='#451d0e';c.shadowBlur=3
  for(let j=0;j<2;j++){
    const angle=t*(j===0?.17:1.28)-Math.PI/2, r=j===0?6:9
    line(c,50,40.5,50+Math.cos(angle)*r,40.5+Math.sin(angle)*r)
  }
  c.shadowBlur=0
  halo(c,50,40.5,2.5,'#ffe589',1)
  for(let j=0;j<(detail?89:39);j++){
    const p=fract(t*(.09+rand(j*1.3)*.22)+rand(j)),x=102-104*p,y=rand(j+18)*93+Math.sin(t+j)*2.8
    c.globalAlpha=.22+.52*v;c.strokeStyle=j%4?'#ffe9ab':'#ff904c';c.lineWidth=.12+.22*rand(j)
    line(c,x,y,x+1+rand(j+2)*2,y-.5)
  }
  c.restore()
}
export const weather=[eruption,winter,ocean,storm,bloom,upfall,night,sands]
