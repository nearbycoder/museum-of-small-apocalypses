// Editable capture sheet. Frames are numbered from zero at 30 fps.
import {serve} from './serve.mjs'
import {launch} from '../test/browser-kit.mjs'
import {take} from './camera.mjs'
import {takes as shots} from './takes.mjs'
const options=process.argv.slice(2),names=options.filter(s=>!s.startsWith('--'))
const {server,url}=await serve()
const browser=await launch()
try{
  for(const name of (names.length?names:Object.keys(shots))){
    if(!shots[name])throw Error('Unknown shot '+name)
    const filename=name==='press'?'press/gameplay.mp4':'.work/camera/'+name+'.mp4'
    await take(browser,url,shots[name],filename,{stills:options.includes('--stills')})
  }
}finally{
  await browser.close()
  server.close()
}
