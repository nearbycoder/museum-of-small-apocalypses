import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const dest=new URL('../docs/fonts/',import.meta.url)
mkdirSync(dest,{recursive:true})
for(const font of ['cinzel','cinzel-decorative','cormorant-garamond','dm-sans']){
  const decorative=font==='cinzel-decorative'
  const pkg=decorative?'@fontsource/':'@fontsource-variable/'
  const source=new URL('../node_modules/'+pkg+font+'/',import.meta.url)
  const copy=(from,to)=>copyFileSync(new URL(from,source),new URL(to,dest))
  const license=readFileSync(new URL('LICENSE',source),'utf8')
  writeFileSync(new URL(font+'-OFL.txt',dest),license.replace(/[ \t]+$/gm,''))
  const prefix='files/'+font+'-latin-'+(decorative?'700':'wght')
  copy(prefix+'-normal.woff2',font+'.woff2')
  if(font==='cormorant-garamond')copy(prefix+'-italic.woff2','cormorant-italic.woff2')
}
