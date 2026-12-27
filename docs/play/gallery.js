import {S,Q} from './engine.js'
import {exhibits} from './catalog.js'
import {ageWorld,lawOrbit} from './seasons.js'
import {TAU,cl,fract,rand,ease,mix,stops,oval,line,halo,burst,weather} from './worlds.js'
import {surface,glassTexture,woodPattern,shelf,visitor,courier} from './objects.js'
const artURL=name=>new URL('../art/'+name+'.webp',import.meta.url)
const file=async name=>{
  const img=new Image()
  img.src=artURL(name)
  await img.decode()
  return img
}
const toXY=(p,q,t,height)=>({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t)-Math.sin(Math.PI*t)*height})
const PI=Math.PI
function sideMargin(w,cols) {
  return .025+cl((w-450)/820)*(cols<3?.085:cols===3?.037:.02)
}
function place(group,top,w,cellH,row,cols,count,order,points,dim){
  const h=cellH*row+top
  const a=order.slice(cols*row,cols*row+count)
  const margin=sideMargin(w,cols)
  const unit=Math.min((w-w*margin*2)/count,dim*1.47+(count>2?3:18))
  const center=h+cellH*.5-group*.5
  const y=Math.round(center+dim*.5)
  const edge=y+.546*dim
  for(let n=0;n<a.length;n++){
    const j=(row%2?a.length-1-n:n)
    const x=Math.round(w/2+(j-(a.length-1)*.5)*unit)
    points.push({i:a[n],x,y,d:dim,w:unit,edge,row})
  }
}
export function arrange(w,h,n,gap,order,page=0,landscape=false){
  const low=h<355,slim=w<620, skin=w<460, vertical=h>w*.9
  // Leave a clear sightline below the last plaque for passing visitors
  // and the attendant's captions. Keep it steady while she speaks.
  const footer=landscape?31:w<=950?52:Math.min(74,h*.095)
  const panel=low||slim?40:48
  let cols=n
  if(slim)cols=n===2&&vertical&&h>432?1:2
  else if(n>=5)cols=Math.ceil(n/2)
  else if(n===4 && w<900 && h>570)cols=2
  const tablet=w>=620&&vertical&&h>620
  if(tablet)cols=n===2&&h>w*1.01?1:n<=4?2:n<=6&&h>w*1.14?2:3
  if(low)cols=Math.min(n,Math.floor(w/132)||1,4)
  if(w<335)cols=Math.min(2,n)
  const compactThird=(slim&&n>=5&&n<=6&&h-gap>589)||(tablet&&n>=5&&h-gap>724)
  const maxRows=low?1:h-gap<330&&cols>1?1:compactThird?3:2
  const rows=Math.min(maxRows,Math.ceil(n/cols))
  const pages=Math.ceil(n/(cols*rows))
  const current=Math.min(page,pages-1)
  const ids=order.slice(current*cols*rows,(current+1)*cols*rows)
  const height=h-gap-footer-(pages>1?(landscape?2:42):0)
  const occupied=Math.ceil(ids.length/cols)
  const ch=height/occupied
  const columnWidth=w*(1-sideMargin(w,cols)*2)/cols
  const dim=Math.max(34,Math.floor(Math.min((ch-panel-(low?3:10))/1.087,columnWidth/(skin?1.126:1.16),w<620?280:525)))
  const points=[]
  const group=dim*1.049+panel
  const h0=gap+Math.min(0,(height-group*occupied)*.5)
  for(let row=0;row<occupied;row++){
    place(group,h0,w,ch,row,cols,Math.min(cols,ids.length-row*cols),ids,points,dim)
  }
  return {points,pages,current,cols,rows,limit:cols*rows,panel,dim,low,slim,skin}
}
export class Gallery {
  constructor(canvas,sim,options,onlayout) {
    this.canvas=canvas
    this.c=canvas.getContext('2d',{alpha:false})
    this.sim=sim;this.s=sim.state;this.q=sim.read.bind(sim);this.options=options
    this.onlayout=onlayout;this.page=0;this.selected=0
    this.t=0;this.railTime=0;this.lastDraw=0;this.spin=Array(8).fill(-10)
    this.surge=Array(8).fill(-10);this.evolution=Array(8).fill(0)
    this.paths=[];this.fx=[];this.minutes=Array(8).fill(0);this.ring=Array(8).fill(-10)
    this.hand={x:0,y:0}
    this.art={}
    this.wood=woodPattern()
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)')
    this.load=Promise.all(['gallery','plinth','first','quiet'].map(n=>this.ensure(n)))
    // Cache the first artifact without making boot wait for the whole atlas.
    this.ensure('relics').catch(()=>{})
    this.inView=true
  }
  async ensure(n){
    if(this.art[n])return
    this.art[n]=await file(n)
    if(n==='gallery')this.dirty=true
  }
  get still(){return this.options.motion==='reduced'||(this.options.motion==='system'&&this.reduced.matches)}
  get detail(){return this.options.quality!=='light'&&!this.still&&(this.options.quality==='fine'||this.w>590)}
  order(){
    return Array.from({length:this.s[S.COUNT]},(_,i)=>i).sort((a,b)=>this.s[S.SLOT+a]-this.s[S.SLOT+b])
  }
  refresh(select=this.selected) {
    this.selected=select
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(devicePixelRatio||1,this.options.quality==='light'?1:w>2050?1.2:w>1160?1.55:2)
    const gap=document.querySelector('#goal').offsetHeight + (h<350?1:6)
    const config=[w,h,ratio,gap,this.order(),this.page].join()
    if(config===this.config&&!this.dirty)return
    this.config=config;this.w=w;this.h=h;this.dpr=ratio
    this.canvas.width=Math.ceil(w*ratio);this.canvas.height=Math.ceil(h*ratio)
    this.c.setTransform(ratio,0,0,ratio,0,0)
    const order=this.order()
    const landscape=innerHeight<=500
    const layout=arrange(w,h,this.s[S.COUNT],gap,order,this.page,landscape)
    const selectedPage=Math.floor(this.s[S.SLOT+select]/layout.limit)
    this.layout=selectedPage===layout.current?layout:arrange(w,h,this.s[S.COUNT],gap,order,selectedPage,landscape)
    const {dim,points}=this.layout
    this.page=this.layout.current
    this.byId=new Map(points.map(a=>[a.i,a]))
    if(this.s[S.COUNT]>4&&!this.art.hush&&!this.more){
      this.more=Promise.all([this.ensure('hush'),this.ensure('second')])
    }
    const size=Math.min(1024,Math.max(128,Math.floor(dim*ratio)))
    if(this.glass?.width!==size)this.glass=glassTexture(size)
    this.backdrop=this.scenery()
    this.dirty=false
    this.onlayout(this.layout)
    this.draw(0,true)
  }
  show(i){
    const page=Math.floor(this.s[S.SLOT+i]/this.layout.limit)
    if(this.page!==page){this.page=page;this.refresh(i)}
    this.selected=i
  }
  scenery(){
    const c=surface(this.canvas.width,this.canvas.height)
    const {w,h,dpr,layout}=this
    c.scale(dpr,dpr)
    c.fillStyle='#051616';c.fillRect(0,0,w,h)
    if(this.art.gallery) {
      // Preserve the side windows and both lamps, even on a tall cabinet.
      const gw=Math.max(w,h*1.26)
      c.drawImage(this.art.gallery,(w-gw)/2,0,gw,h*1.1)
    }
    let g=c.createLinearGradient(0,0,0,h)
    stops(g,[[0,'#030f10b0'],[.29,'#0310110c'],[.78,'#041b1d1c'],[1,'#001012e0']])
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.globalCompositeOperation='lighter'
    for(const x of [.12,.88]){
      const span=.085*w
      c.save();c.translate(w*x,0);c.rotate((x-.5)*-.39)
      c.fillStyle=stops(c.createLinearGradient(-span,0,span,0),[[0,'#4fa18b00'],[.52,'#57979c0d'],[1,'#8db1b500']])
      c.fillRect(-span,0,span*2,h)
      c.restore()
    }
    c.globalCompositeOperation='source-over'
    for(let row=0;row<layout.rows;row++){
      const point=layout.points.find(p=>p.row===row)
      if(!point)continue
      shelf(c,w,point.edge,layout.panel+2,this.wood)
      for(const p of layout.points.filter(p=>p.row===row)){
        c.save();c.translate(p.x,p.y)
        const light=exhibits[p.i].color
        c.globalCompositeOperation='lighter'
        halo(c,0,0,p.d*.77,light,.12)
        c.scale(1,.12)
        halo(c,0,p.d*4.25,p.d*.63,light,.41)
        c.globalCompositeOperation='source-over'
        c.fillStyle='#090707d9';oval(c,0,p.d*4.44,p.d*.53,p.d*.2)
        c.restore()
      }
    }
    return c.canvas
  }
  reset(){
    this.spin.fill(-10);this.surge.fill(-10);this.ring.fill(-10);this.fx=[];this.paths=[];this.minutes.fill(0)
    for(let i=0;i<8;i++)this.evolution[i]=this.intensity(i)
    this.page=0;this.railTime=this.s[S.TICKET]?4.3:0
    this.dirty=true
  }
  turn(i) {
    this.spin[i]=this.t;this.surge[i]=this.t
    this.spark(i,exhibits[i].color)
  }
  pour(a,b,automatic=false,matched=this.q(Q.RESONANCE,a,b)){
    this.paths.push({a,b,start:this.t,automatic,span:this.still?.06:automatic?1.45:.7})
    this.surge[b]=this.t+(this.still?0:automatic?1.25:.56)
    const fork=automatic?this.q(Q.FORK_TARGET,a):0,follow=this.q(Q.RELAY_TARGET,b)
    if(fork)this.paths.push({a,b:fork-1,start:this.t+.12,span:1.12,secondary:true})
    if(follow)this.paths.push({a:b,b:follow-1,start:this.surge[b],span:.7,secondary:true})
    if(this.paths.length>30)this.paths.splice(0,this.paths.length-30)
    if(b===1&&this.s[S.RECEIVED+1]===1)this.railTime=-.49
    if(this.s[S.RESEARCH+23]&&matched){
      for(let i=0;i<this.s[S.COUNT];i++){
        const lag=Math.abs(this.s[S.SLOT+i]-this.s[S.SLOT+b])*.095
        this.ring[i]=this.surge[b]+lag
      }
      return true
    }
    return false
  }
  spark(i,color='#fdd07e',text=''){
    this.fx.push({i,start:this.t,color,text})
    if(this.fx.length>20)this.fx.shift()
  }
  intensity(i){
    if(!this.q(Q.SPECIMEN,i))return 0
    if(i===1)return this.railTime<0&&!this.still?0:1
    const age=this.s[S.AGE+i]/this.q(Q.DURATION,i)
    const power=this.s[S.WIND+i]>0 || this.s[S.BOOST+i]>0 || (i===0&&this.s[S.TOTAL]===0)
    return power?1:.21+.79*ease(age*1.6)
  }
  draw(dt,force=false){
    if(!this.layout)return
    const c=this.c,{w,h,s,layout}=this
    this.t+=dt;const t=this.t
    if(s[S.TICKET])this.railTime+=dt*this.q(Q.COOL,1)
    for(let i=0;i<s[S.COUNT];i++){
      const speed=this.q(Q.COOL,i)
      this.minutes[i]+=dt*speed*(1+(s[S.WIND+i]>0?.12:0)+(s[S.BOOST+i]>0?.23:0))
    }
    c.drawImage(this.backdrop,0,0,w,h)
    if(!this.still){
      c.save()
      c.fillStyle='#ffe2a9'
      for(let i=0;i<(this.detail?75:25);i++){
        const x=rand(i*.58)*w+Math.sin(t*.2+i)*12
        const y=h*fract(rand(i*3.1)-t*(.012+.009*rand(i)))
        c.globalAlpha=.04+.32*Math.sin(t*.65+i)**4
        oval(c,x,y,.27+1.13*rand(i*1.9))
      }
      c.restore()
    }
    this.tubes(c)
    for(const p of layout.points)this.globe(c,p,dt,force)
    this.transport(c)
    if(this.s[S.STARTED]>0&&!layout.low){
      const amount=Math.min(layout.slim?5:14,this.q(Q.GUESTS))
      for(let i=0;i<amount;i++){
        const direction=i%2?1:-1
        const pace=(13+rand(i*3)*15)/(w+96)
        const walk=this.still?0:t
        const u=fract(walk*pace+rand(i+3)*.83+.06)
        const x=(direction>0?u:1-u)*(w+96)-48
        visitor(c,x,h+4,(layout.slim?28:39)+Math.min(25,h*.03)*rand(i+8),walk*(1.4+rand(i)),i,direction,true)
      }
    }
    this.effects(c)
    this.fx=this.fx.filter(a=>t-a.start<1.65)
    this.paths=this.paths.filter(a=>t-a.start<a.span+.24)
  }
  globe(c,p,dt,force) {
    const {i,x,y,d}=p,{s,t}=this
    const age=s[S.AGE+i]/this.q(Q.DURATION,i)
    const target=this.intensity(i)
    const v=this.evolution[i]=this.still||force?target:mix(this.evolution[i],target,1-Math.exp(-dt*4.4))
    const hit=t-this.surge[i],power=this.still||hit<0?0:cl(1-hit/1.75)**2
    const spin=t-this.spin[i],flow=this.still?0:Math.sin(spin*10)*Math.exp(-Math.max(0,spin)*4.3)
    const selected=this.selected===i
    const light=exhibits[i].color
    c.save()
    c.translate(x,y)
    c.scale(d/100,d/100)
    if(power>0){
      c.save()
      c.globalCompositeOperation='lighter';halo(c,0,-3,73,light,power*.29)
      c.restore()
    }
    c.save()
    c.translate(0,36);c.rotate(flow*.205);c.translate(0,-36)
    c.scale(1+power*.014,1+power*.014)
    c.beginPath();c.arc(0,0,49.77,0,TAU);c.clip()
    c.fillStyle='#061315';c.fillRect(-50,-50,100,100)
    c.translate(-50,-50)
    const plate=this.art[i<4?'quiet':'hush']
    const lit=this.art[i<4?'first':'second']
    function paint(img){
      const n=img.width/2
      c.drawImage(img,(i%2)*n+1,(Math.floor(i/2)%2)*n+1,n-2,n-2,0,0,100,100)
    }
    if(plate&&lit){
      if(v<.991)paint(plate)
      if(v>.003){c.globalAlpha=v>.99?1:v;paint(lit);c.globalAlpha=1}
      const local=this.still?i*.77+3.4:this.minutes[i]
      weather[i](c,local,v,power,this.detail,this.options.flash||this.still,this.still?3.94:this.railTime)
      if(v>.09)ageWorld(c,i,local,age,s[S.PRINT+i],this.detail)
      const ingredient=s[S.LAST+i],loan=s[S.LAW+i],fusion=s[S.FUSED+i]
      if(s[S.BOOST+i]&&ingredient)lawOrbit(c,ingredient-1,local,38,1,this.detail)
      if(loan)lawOrbit(c,loan-1,local,43,-1,this.detail)
      if(fusion)lawOrbit(c,fusion-1,local,46,1,this.detail)
    }
    c.fillStyle=stops(c.createRadialGradient(50,45,24,50,49,51),[[0,'#0b192000'],[.74,'#0b162215'],[.95,'#02121c84'],[1,'#170e1990']])
    c.fillRect(0,0,100,100)
    c.fillStyle=stops(c.createLinearGradient(0,59,0,94),[[0,'#08202700'],[.71,'#03111c4d'],[1,'#060b11ca']])
    c.fillRect(0,59,100,41)
    c.translate(50,50)
    c.rotate(this.still?0:-flow*.24+this.hand.x*.018)
    c.drawImage(this.glass,-50,-50,100,100)
    c.restore()
    if(!this.still){
      c.save();c.globalCompositeOperation='lighter'
      const theta=3.88+Math.sin(t*.31+i)*.24+this.hand.x*.035
      const hx=48.8*Math.cos(theta),hy=48.8*Math.sin(theta)
      halo(c,hx,hy,5.6,'#cdf8ff',.42)
      burst(c,hx,hy,1.05+cl(Math.sin(t*1.4+i))**4*1.46,'#ffffff',.5)
      c.restore()
    }
    if(this.art.plinth)c.drawImage(this.art.plinth,-47,28.25,94,30.1)
    const pulse=t-this.ring[i]
    if(pulse>=0&&pulse<1.33&&!this.still){
      c.save()
      const u=pulse/1.33
      c.globalAlpha=(1-u)*(.64-.33*this.options.flash)
      c.globalCompositeOperation='lighter'
      c.lineWidth=.29+(1-u)*1.14;c.strokeStyle='#ffdf82'
      c.beginPath();c.arc(0,0,48+ease(u)*6,PI*.77,PI*2.23);c.stroke()
      for(let k=0;k<12;k++){
        const a=PI*(.76+k*.131),r=47+ease(u)*9
        burst(c,Math.cos(a)*r,Math.sin(a)*r,2.5*(1-u),'#fff3a8',a+u)
      }
      c.restore()
    }
    const gold=age>=1?'#ffdea1':'#ddbb74'
    if(selected||age>=1){
      c.save()
      c.strokeStyle=gold;c.lineCap='round';c.lineWidth=cl(1.45*100/d)
      for(const sign of [-1,1]) {
        const a=-PI*.5+sign*.246
        c.beginPath();c.arc(0,0,52,Math.min(a,-PI/2+sign*1.97),Math.max(a,-PI/2+sign*1.97));c.stroke()
        c.beginPath();c.arc(0,0,53.2,Math.min(a,-PI/2+sign*.81),Math.max(a,-PI/2+sign*.81));c.stroke()
      }
      const pos=-52.2-(this.still?0:.5*Math.sin(t*2))
      c.fillStyle=gold;c.beginPath();c.moveTo(-4,pos-1);c.lineTo(0,pos-5);c.lineTo(4,pos-1);c.lineTo(0,pos+2.4);c.fill()
      c.fillStyle='#342818';oval(c,0,pos-1,.95)
      if(age>=1)halo(c,0,pos-1,9,'#ffd070',.59)
      c.restore()
    }
    c.restore()
  }
  tubes(c) {
    const {s,layout}=this
    const path=(p,q,color,active,width=1)=>{
      const dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy),r=p.d*.44
      if(dist<1)return
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx))
      c.lineCap='round'
      const metal=stops(c.createLinearGradient(0,-6,0,6),[[0,'#020908'],[.19,'#6c4219'],[.32,'#f2c883'],[.49,'#8a5c2e'],[.58,'#422e17'],[.9,'#20120d'],[1,'#8b5d30']])
      c.strokeStyle=metal;c.lineWidth=width*11;line(c,r,0,dist-r,0)
      c.strokeStyle='#071e1e';c.lineWidth=width*5;line(c,r,0,dist-r,0)
      if(active){
        c.lineWidth=1.5;c.strokeStyle=color;line(c,r,0,dist-r,0)
        if(!this.still)halo(c,mix(r,dist-r,fract(this.t*.5)),0,6,color)
      }
      for(const x of [p.d*.509,dist-p.d*.509,dist*.5]){
        c.fillStyle='#251e14';oval(c,x,0,8*width)
        c.fillStyle=metal;oval(c,x,0,6.8*width)
        c.fillStyle=active?color:'#142d2c';oval(c,x,0,3.1*width)
      }
      c.restore()
    }
    for(const p of layout.points){
      const q=layout.points.find(b=>s[S.SLOT+b.i]===s[S.SLOT+p.i]+1)
      if(!q||q.row!==p.row)continue
      const a=s[S.ROUTE+p.i]===q.i+1, b=s[S.ROUTE+q.i]===p.i+1
      path(p,q,exhibits[a?p.i:q.i].color,(a||b)&&s[S.COURIER],Math.min(1,p.d/185))
    }
  }
  transport(c) {
    const {s,t,byId}=this
    for(const f of this.paths){
      if(f.start>t)continue
      const a=byId.get(f.a), b=byId.get(f.b)
      if(!a&&!b)continue
      const z=cl((t-f.start)/f.span),color=exhibits[f.a].color
      if(!a||!b||this.still){if(b)halo(c,b.x,b.y-b.d*.22,b.d*.15,color,.45);continue}
      const sign=Math.sign(b.x-a.x)||1
      const side=a.row===b.row
      const loft=Math.min(a.d*.49,Math.max(28,Math.abs(b.x-a.x)*.24))
      const point=u=>{
        if(side)return toXY(a,b,u,loft)
        return {x:mix(a.x,b.x,u)+Math.sin(PI*u)*a.d*.59*sign,y:mix(a.y,b.y,u)}
      }
      c.save();c.globalCompositeOperation='lighter'
      if(f.secondary){
        // Half doses travel as a few distinct droplets, without a second Pip.
        for(let j=0;j<6;j++){
          const u=z-j*.055
          if(u<=0||u>=1)continue
          const pos=point(u),size=Math.max(1,Math.min(a.d*.016,4)-.45*j)
          halo(c,pos.x,pos.y,size*2.4,color,.55)
          c.fillStyle=color;oval(c,pos.x,pos.y,size)
        }
        c.restore()
        continue
      }
      for(let j=0;j<(this.detail?34:17);j++){
        const p=z-j*.011
        if(p<0||p>=1)continue
        const {x,y}=point(p)
        const r=(1-j/36)*Math.min(f.automatic?4.8:7.1,.026*a.d)
        halo(c,x,y,r*2.5,color,.27)
        c.fillStyle=color;oval(c,x+Math.sin(j*.65+t*15)*j*.21,y+Math.cos(j*27+t*14)*j*.25,r*.8)
      }
      if(!f.automatic&&z>0&&z<1){
        const pos=point(z),r=Math.min(14,a.d*.042)
        halo(c,pos.x,pos.y,r*2,color,.56)
        burst(c,pos.x,pos.y,r,'#fff1c9',z*TAU)
      }
      c.restore()
      if(f.automatic&&z<1){
        const loc=point(z)
        courier(c,loc.x,loc.y-9,Math.min(a.d*.24,53),t,sign,z)
      }
    }
    if(s[S.RESEARCH+1]&&!this.still&&this.layout.points.length>0&&!this.paths.some(f=>f.automatic)){
      const a=this.layout.points.at(-1)
      courier(c,Math.min(this.w-21,a.x+a.d*.48),a.y+a.d*.39,Math.min(45,a.d*.235),t*.25,-1)
    }
  }
  effects(c) {
    for(const f of this.fx){
      const a=this.byId.get(f.i)
      if(!a)continue
      const dt=this.t-f.start
      c.save()
      if(!this.still && dt<1.25){
        c.globalCompositeOperation='lighter'
        for(let j=0;j<(this.detail?39:18);j++){
          const angle=TAU*rand(j*4.35),p=dt*(.7+.52*rand(j+4))
          const r=a.d*(.39+.37*ease(p))
          const x=a.x+r*Math.cos(angle),y=a.y+r*Math.sin(angle)+a.d*.145*p*p
          c.globalAlpha=cl(1-p)
          burst(c,x,y,1+rand(j)*3.6,f.color,angle+dt*3)
        }
      }
      if(f.text){
        c.globalCompositeOperation='source-over';c.globalAlpha=cl((1.65-dt)*3)
        c.font='700 '+Math.max(15,Math.min(23,a.d*.09))+'px MuseumSans, sans-serif'
        c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0c131c';c.fillStyle='#fff4be'
        const y=a.y-a.d*.29-(this.still?0:ease(dt/1.65)*36)
        c.strokeText(f.text,a.x,y);c.fillText(f.text,a.x,y)
      }
      c.restore()
    }
  }
}
