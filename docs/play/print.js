// The museum's small set of printed forms. Text comes from our own catalogue,
// numeric WASM queries and known settings. Imported strings never become HTML.
import {icon} from '../icons.js'
import {Q, S} from './engine.js'
import {exhibits as worlds, fmt, fixed, roman} from './catalog.js'
export {icon}
export const pressed=b=>' aria-pressed="'+!!b+'"'
export const dim=b=>b?' aria-disabled="true"':''
export const disabled=b=>b?' disabled':''
export const B=(op,label,a=0,b=0,style='btn',args='')=>
  '<button class="'+style+'" data-do="'+op+'" data-a="'+a+'" data-b="'+b+'"'+args+'>'+label+'</button>'
export const go=(key,label,i=-1,style='outline',args='')=>B('to',label,i,0,style,' data-view="'+key+'"'+args)
export const tab=(key,label,i=-1,active=false)=>B('tab',label,i,0,'tab',' data-view="'+key+'"'+pressed(active))
export const apply=(op,a,b,label,style='btn',args='')=>B('act',label,a,b,style,' data-act="'+op+'"'+args)
export const paper=(title,mark,body,tabs='',width='')=>({title,mark,body,tabs,width})
export const choices=(html,style='')=>'<div class="choices '+style+'">'+html+'</div>'
export const head=(title,aside='')=>'<div class="section-title"><h3>'+title+'</h3>'+aside+'</div>'
export const eyebrow=label=>'<div class="eyebrow">'+label+'</div>'
export const note=(text,cls='')=>'<p class="note '+cls+'">'+text+'</p>'
export const lead=text=>'<p class="lead">'+text+'</p>'
export const money=(v,p=0)=>'<span class="cost">'+icon('curiosity')+(p?fixed(v,p):fmt(v))+'</span>'
export const exact=v=>'<span class="cost">'+icon('curiosity')+Math.floor(v).toLocaleString('en-US')+'</span>'
export const rule='<div class="hr"></div>'
export const detail=(k,v,cls='')=>'<span class="fact '+cls+'"><small>'+k+'</small><strong>'+v+'</strong></span>'
export const relic=i=>'<span class="relic" aria-hidden="true" style="--at:'+(i%3*50)+'% '+(Math.floor(i/3)*50)+'%"></span>'
export const cameo=(i,cls='',awake=true)=>{
  const plate=awake?(i<4?'first':'second'):(i<4?'quiet':'hush')
  return '<span class="cameo '+cls+'" aria-hidden="true" style="--plate:url(../art/'+plate+'.webp);--at:'+(i%2*100)+'% '+(Math.floor((i%4)/2)*100)+'%"></span>'
}
export const sigil=(i,label=worlds[i].name,style='')=>'<span class="sigil '+style+'" style="--ink:'+worlds[i].color+'">'+icon(worlds[i].icon)+label+'</span>'
export const meter=(val,max=1,tone='')=>'<span class="meter" aria-hidden="true" style="--value:'+Math.max(0,Math.min(100,100*val/max))+'%;'+(tone?'--ink:'+tone:'')+'"><i></i></span>'
export const face=(p=0)=>'<span class="face" aria-hidden="true" data-pose="'+p+'"></span>'
export const aside=(line,p=0)=>'<div class="aside">'+face(p)+'<span>'+line+'</span></div>'
export const row=(sign,txt,desc='',end=icon('next'))=>sign+'<span class="expand"><strong>'+txt+'</strong>'+(desc?'<small>'+desc+'</small>':'')+'</span>'+end
export const check=(test,txt)=>'<span class="check '+(test?'yes':'')+'">'+icon(test?'tick':'lock')+txt+'</span>'
export const list=(g,selected,kind='select')=>'<div class="exhibit-list" role="group" aria-label="Choose an exhibit">'+
  g.stage.order().map(i=>B(kind,'<span class="slot-no">'+roman[g.s[S.SLOT+i]]+'</span>'+sigil(i,worlds[i].short)+
    (g.full(i)?icon('tick'):''),i,0,'pick',pressed(i===selected)+' aria-description="'+worlds[i].name+(g.full(i)?', ready to file':'')+'"')).join('')+'</div>'
export const progress=(g,i)=>{
  const w=worlds[i],s=g.s,q=g.q
  return '<div class="scale"><span>'+g.ageName(i)+'</span><strong>'+Math.floor(100*g.fraction(i))+'%</strong></div>'+
    meter(s[S.AGE+i],q(Q.DURATION,i),w.color)
}
export const required=(node,studies)=>go('node',icon('studies')+studies[node][0],node,'inline')
export const bank=(g)=>'<span class="bank">'+icon('clock')+fixed(g.s[S.BANK])+' / '+fmt(g.q(Q.BANK_CAP))+'s</span>'
export const simDelta=(n,p=1,unit='')=>'<span class="'+(n<0?'warning':'good')+'">'+(n<0?'−':'+')+fixed(Math.abs(n),p)+unit+'</span>'
