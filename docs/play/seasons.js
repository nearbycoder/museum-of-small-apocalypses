// Foreground models grow with the age of a world. All positions are in the
// local 100-unit globe. These layers move independently of the backdrop.
import {ease,TAU,rand,fract,oval,line,halo,stops,burst} from './worlds.js'
const cream='#ffefbd'
function ship(c,x,y,size,t,dir=1){
  c.save();c.translate(x,y);c.rotate(.052*Math.sin(t));c.scale(dir*size,size)
  c.fillStyle='#162027';c.beginPath();c.moveTo(-4,-1);c.lineTo(4,-1);c.lineTo(2.4,.34);c.lineTo(-3,.34);c.fill()
  c.strokeStyle='#ffce88';c.lineWidth=.14;line(c,-3.7,-1,3.7,-1)
  c.strokeStyle='#302433';line(c,.1,-1,.1,-6)
  c.fillStyle='#f8dca4';c.beginPath();c.moveTo(-.15,-1.35);c.lineTo(-.18,-5.76);c.quadraticCurveTo(-1.85,-4,-2.62,-1.35);c.fill()
  c.fillStyle='#cb6538';c.beginPath();c.moveTo(.58,-5.3);c.lineTo(2.87,-1.36);c.lineTo(.54,-1.35);c.fill()
  c.fillStyle=cream;oval(c,3.1,-1.04,.33);halo(c,3,-1.04,2.4,'#ffb240',.83)
  c.lineWidth=.19;c.strokeStyle='#efe5beaa'
  for(let j=0;j<6;j++){
    const u=fract(t*.4+j*.42)
    c.globalAlpha=1-u;line(c,-3-u*7,u*1.7,-4-u*6.4,u*1.7)
  }
  c.restore()
}
function cinder(c,t,age,print,detail){
  // Lanterns lifting off from the quay. A loop draws them back uphill.
  const total=1+Math.floor(ease(age*1.8-.24)*(detail?13:6))
  for(let k=0;k<total;k++){
    const m=fract(t*(.075+.042*rand(k+32))+rand(k+3)),origin=15+rand(k+80)*70
    const x=origin+Math.sin(m*5+k)*3+(print===3?(47-origin)*m:0)
    const y=65-m*(print===3?36:57)+2*Math.sin(k*7)
    c.globalAlpha=ease(m*7)*ease((1-m)*6)
    const color=print===1?'#56dfff':print===2?'#ffa6e5':'#ff882f'
    halo(c,x,y,2.1+rand(k),color,.72)
    c.fillStyle=color;oval(c,x,y,.48,.7)
    c.fillStyle=cream;oval(c,x,y+.4,.24,.23)
  }
  c.globalAlpha=1
  if(age>.24)ship(c,20+fract(t*.011+.15)*47,78+Math.sin(t*2)*.38,.55,t*2)
}
function winter(c,t,age,print,detail){
  // The train has thawed the first rail. A second band of aurora
  // gradually appears over the western ridge.
  c.globalCompositeOperation='lighter'
  c.strokeStyle=print===3?'#ffcf83':'#57eac4';c.lineWidth=.48
  const alpha=ease(age*1.6)
  for(let k=0;k<(detail?80:34);k++){
    const u=k/(detail?80:34)
    const x=16+u*65,y=15+Math.sin(6*u+t*.24)*5+Math.cos(u*14+t*.7)*2
    c.globalAlpha=(.045+.095*Math.sin(u*13+t*.7)**2)*alpha*(detail?1:1.6)
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y-6,x+9+Math.cos(t*.26),y-13);c.stroke()
  }
  if(age>.61){
    c.globalAlpha=.7
    for(let k=0;k<6;k++)halo(c,25+k*10,65.4,1.3,'#ffc862',.42)
  }
}
function tide(c,t,age,print){
  const lineY=79-15*ease(age)
  const surface=x=>lineY+1.1*Math.sin(x*.25-t*1.46)+.48*Math.sin(x*.73+t*2.1)
  const blue=print===1?'#acebff':'#80fffe'
  c.fillStyle=stops(c.createLinearGradient(0,lineY,0,lineY+16),[[0,'#24889393'],[.52,'#0b4058ac'],[1,'#071f3100']])
  c.beginPath();for(let j=0;j<100;j++)c.lineTo(j,surface(j));c.lineTo(100,97);c.lineTo(0,97);c.fill()
  c.strokeStyle=blue;c.lineWidth=.28
  for(let k=0;k<21;k++){
    const x=fract(rand(k*17)+t*.032)*100
    c.globalAlpha=.38+rand(k)*.43;line(c,x,surface(x),x+2,surface(x+2))
  }
  c.globalAlpha=1
  const bx=97-fract(t*.023+.3)*93
  ship(c,bx,surface(bx),.81+.32*age,t*2.8,-1)
}
function wireless(c,t,age,print){
  const towers=[[17,56],[42,37],[55,61],[72,51],[89,57]]
  c.globalCompositeOperation='lighter'
  for(let i=1;i<towers.length;i++){
    const [x,y]=towers[i-1],[a,b]=towers[i]
    const u=fract(t*.48+i*.29)
    const sag=(t)=>y+(b-y)*t+10*t*(1-t)
    c.strokeStyle='#edb4ff';c.lineWidth=.13
    c.globalAlpha=.08+age*.38
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+a)*.5,(b+y)*.5+5,a,b);c.stroke()
    c.globalAlpha=age
    const px=x+u*(a-x),py=sag(u)
    halo(c,px,py,3,'#ac62ff',.72);ovalSpark(c,px,py)
  }
}
function ovalSpark(c,x,y){c.fillStyle='#fff3ff';oval(c,x,y,.43)}
function garden(c,t,age,print,detail){
  // Monarchs follow looping flight paths with separate wing beats.
  for(let k=0;k<(detail?7:3)*age;k++){
    const a=t*.4+k*2.99, x=48+Math.sin(a)*38+Math.cos(t+k)*2
    const y=48+Math.cos(a*2.3)*21+Math.sin(a*7)*2
    const w=.25+.85*Math.abs(Math.cos(t*8+k))
    c.save();c.translate(x,y);c.rotate(Math.sin(a*4)*.54)
    for(const sign of [-1,1]){
      c.fillStyle='#36263a';oval(c,sign*w,-.33,w,.89,sign*-.35)
      c.fillStyle=print===1?'#74e6f4':'#ffd77b';oval(c,sign*w,-.31,.74*w,.7,sign*-.35)
      c.fillStyle='#fe8467';oval(c,sign*w*.64,.69,w*.57,.63,sign*.53)
    }
    c.restore()
  }
}
function flight(c,t,age,print){
  for(let k=0;k<Math.floor(2+7*age);k++){
    const u=fract((t*.041+k*.41)*(.85+rand(k)*.36)), x=19+63*rand(k*4.81)
    c.save();c.translate(x+Math.cos(k+t*.64)*2,103-u*97)
    c.rotate(k%2===1?.25*Math.sin(u*10+k):-.2)
    const s=.48+rand(k+23)*.72;c.scale(s,s)
    c.fillStyle='#1c222b';c.fillRect(-1.4,-2,3,3)
    c.fillStyle='#c87542';c.beginPath();c.moveTo(-2,-2);c.lineTo(0,-4);c.lineTo(2,-2);c.fill()
    c.fillStyle='#ffc664';c.fillRect(-.81,-1.5,.65,.94);c.fillRect(.43,-1.5,.65,.94)
    c.fillStyle='#2f2134';c.beginPath();c.moveTo(-2,1);c.lineTo(.3,3.55);c.lineTo(2,1);c.fill()
    c.strokeStyle='#88d4d2';c.lineWidth=.26;line(c,1,1,1+Math.sin(t*1.7)*.44,5)
    c.restore()
  }
}
function eclipse(c,t,age,print){
  if(age>.1){
    const r=12.8,a=t*.38+age*2.3, x=49.5+Math.cos(a)*r, y=15.6+Math.sin(a)*r
    c.save();c.globalCompositeOperation='lighter'
    halo(c,x,y,5+age*4,'#ffac46',.45)
    burst(c,x,y,1.75+age*2.5,cream,a)
    c.restore()
  }
  const bx=78-fract(t*.009)*34
  ship(c,bx,77+Math.sin(t*1.83)*.85,.75+age*.21,t*2,-1)
}
function dunes(c,t,age,print){
  const h=82-10*age
  for(let k=0;k<3;k++){
    c.fillStyle=stops(c.createLinearGradient(0,h+k*2-4,0,h+k*2+12),[[0,'#efa449a8'],[.62,'#a0431e6b'],[1,'#631b0a00']])
    c.beginPath()
    for(let i=0;i<=100;i+=2)c.lineTo(i,h+k*3+Math.sin(i*.085-k+t*.44)*3.8+Math.cos(i*.22+t)*.4)
    c.lineTo(100,100);c.lineTo(0,100);c.fill()
  }
}
const seasons=[cinder,winter,tide,wireless,garden,flight,eclipse,dunes]
export function ageWorld(c,i,t,age,print,detail){
  if(age<=0)return
  c.save()
  seasons[i](c,t,age,print,detail)
  c.restore()
}
// An extracted law changes what orbits the borrower. The trails of an
// ingredient arriving in a dose remain distinguishable from a fusion.
export function lawOrbit(c,j,t,r,direction,detail){
  c.save();c.globalCompositeOperation='lighter'
  for(let k=0;k<(detail?18:10);k++){
    const a=direction*t*(.58+.05*j)+k*TAU/(detail?18:10)
    const radius=r+1.9*Math.cos(3*a+t*.4)
    const x=50+Math.cos(a)*radius,y=50+Math.sin(a)*radius
    const color=['#ff7f29','#81ddff','#41f9e0','#e095ff','#ff8790','#ffc284','#f9eaa2','#ffb76d'][j]
    c.fillStyle=color;c.strokeStyle=color;c.lineWidth=.22
    switch(j){
      case 0: oval(c,x,y,.49,1+rand(k),a);break
      case 1: for(let p=0;p<3;p++)line(c,x-Math.cos(p*TAU/3),y-Math.sin(p*TAU/3),x+Math.cos(p*TAU/3),y+Math.sin(p*TAU/3));break
      case 2: c.beginPath();c.arc(x,y,.49+rand(k)*.5,0,TAU);c.stroke();break
      case 3: line(c,x,y-1,x+.4,y);line(c,x+.4,y,x-.4,y+.1);line(c,x-.4,y+.1,x,y+1);break
      case 4: oval(c,x,y,1,.5,t+a);break
      case 5: line(c,x-1,y+.5,x,y-.5);line(c,x,y-.5,x+1,y+.5);break
      case 6: c.beginPath();c.arc(x,y,1.1,a,a+4);c.stroke();break
      default: burst(c,x,y,.83,color,a)
    }
    if(detail&&k%3===0)halo(c,x,y,2.1,color,.65)
  }
  c.restore()
}
