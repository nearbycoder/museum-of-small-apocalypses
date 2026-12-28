import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {extname,resolve,sep} from 'node:path'
export const base='/museum-of-small-apocalypses/'
const root=fileURLToPath(new URL('../docs/',import.meta.url))
const types={'.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.html':'text/html; charset=utf-8','.wasm':'application/wasm','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.vtt':'text/vtt','.txt':'text/plain; charset=utf-8'}
export const serve=async(port=0)=>{
  const server=createServer(async (req,res)=>{
    const fail=code=>{res.writeHead(code);res.end()}
    try{
      const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      if(route==='/'||route===base.slice(0,-1)){res.writeHead(302,{Location:base});res.end();return}
      if(!route.startsWith(base))return fail(404)
      const path=resolve(root,route.slice(base.length)+(route.endsWith('/')?'index.html':''))
      if(!path.startsWith(root)||path.split(sep).includes('..'))return fail(403)
      const info=await stat(path)
      if(info.isDirectory()){res.writeHead(302,{Location:route+'/'});res.end();return}
      const headers={'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'}
      let start=0,end=info.size-1,code=200
      if(req.headers.range){
        const m=req.headers.range.match(/^bytes=(\d+)-(\d*)$/)
        if(!m||Number(m[1])>end)return fail(416)
        start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))
        if(end<start)return fail(416)
        code=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+info.size
      }
      res.writeHead(code,{...headers,'Content-Length':end-start+1})
      if(req.method==='HEAD'||!info.size){res.end();return}
      createReadStream(path,{start,end}).on('error',()=>res.destroy()).pipe(res)
    }catch{if(!res.headersSent)fail(404);else res.destroy()}
  })
  await new Promise((ok,bad)=>server.once('error',bad).listen(port,'127.0.0.1',ok))
  return {server,url:'http://127.0.0.1:'+server.address().port+base}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {url}=await serve(Number(process.env.PORT)||41873)
  console.log('Museum ready at '+url)
}
