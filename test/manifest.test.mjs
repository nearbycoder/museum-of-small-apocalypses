import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {studies,departments} from '../docs/play/studies.js'
test('search guide exactly mirrors every shipped research label, without extra ranks',()=>{
  const data=JSON.parse(readFileSync(new URL('../docs/upgrades.json',import.meta.url)))
  assert.equal(data.title,'Museum of Small Apocalypses')
  assert.equal(data.upgrades.length,studies.length)
  for(const [i,{id,name,branch,description}] of data.upgrades.entries()){
    assert.equal(id,String(i))
    assert.equal(branch,departments[Math.floor(i/12)][0])
    assert.deepEqual([name,description],studies[i])
  }
})

import {statSync,readdirSync} from 'node:fs'
import {script,speakerOf} from '../docs/play/audio.js'
import {exhibits} from '../docs/play/catalog.js'
import {base} from '../tools/serve.mjs'
import {S,newGame,Q} from './util.mjs'

const root=new URL('../docs/',import.meta.url)
const release=JSON.parse(readFileSync(new URL('release.json',root)))
const text=path=>readFileSync(new URL(path,root),'utf8')
test('release paths point to the actual cabinet, cover, screenshots, captions and voice master',()=>{
  const {slug,title,repo,play,voice,voiceText,voiceName,cover,tagline,screenshots,wasm,trailer,poster,captions,transcript,upgradeCount}=release
  assert.equal(title,'Museum of Small Apocalypses')
  assert.ok(tagline.length>30)
  assert.equal(base,'/'+slug+'/')
  assert.equal(repo,'https://github.com/nearbycoder/'+slug)
  assert.equal(play,'play/')
  assert.equal(wasm,play+'game.wasm')
  assert.equal(upgradeCount,studies.length)
  assert.equal(voiceText,script.welcome)
  assert.equal(voiceName,speakerOf('welcome'))
  assert.equal(voice,'audio/welcome.mp3')
  assert.ok(screenshots.length>=5)
  const all=[cover,poster,voice,wasm,trailer,captions,transcript,play+'index.html','media/trailer-720.mp4',...screenshots]
  assert.equal(new Set(all).size,all.length)
  for(const asset of all){
    assert.match(asset,/^[a-z0-9][a-z0-9/.-]*$/)
    const url=new URL(asset,root)
    assert.ok(url.href.startsWith(root.href))
    const file=statSync(url)
    assert.ok(file.isFile()&&file.size>100,asset)
  }
  const home=text('index.html')
  assert.ok(home.includes(repo)&&home.includes('https://buymeacoffee.com/nearbycoder'))
  assert.ok(home.includes('href="'+play+'"')&&home.includes('src="'+voice+'"'))
  assert.ok(home.includes('src="'+captions+'"')&&home.includes('href="'+transcript+'"'))
  const menu=text('entrance.js')
  for(const asset of screenshots)assert.ok(menu.includes(asset.split('/')[1].split('.')[0]))
  const g=newGame()
  assert.ok(g.valid())
  assert.equal(g.state.length,S.LENGTH)
  assert.equal(exhibits.length,g.state.slice(S.SEAL,S.LAW).length)
  assert.equal(departments.length,8)
  assert.equal(studies.filter((_,i)=>g.read(Q.MAX_LEVEL,i)>1).length,21)
})
test('every line has a local recording and every public file fits the host',()=>{
  const files=readdirSync(new URL('audio/',root))
  for(const name of Object.keys(script))assert.ok(files.includes(name+'.mp3'),name)
  assert.ok(text('media/trailer.vtt').startsWith('WEBVTT'))
  assert.equal(files.length,40)
  const available=readdirSync(root,{recursive:true,withFileTypes:true})
  for(const item of available)if(item.isFile()){
    assert.ok(!item.name.endsWith('.dat'))
    assert.ok(statSync(item.parentPath+'/'+item.name).size<100000000)
  }
})
test('HTML, stylesheet and module references stay usable at a project subpath',()=>{
  const home=new URL('https://nearbycoder.github.io'+base)
  for(const path of readdirSync(root,{recursive:true})){
    if(!/\.(?:html|css|js)$/.test(path))continue
    const content=text(path)
    const links=path.endsWith('.html')?content.matchAll(/(?:href|src)="([^"]+)"/g):
      path.endsWith('.css')?content.matchAll(/url\(["']?([^"'()]+)["']?\)/g):
      content.matchAll(/\bfrom ['"](\.{1,2}\/[^'"]+)['"]/g)
    for(const [,url] of links){
      if(url.startsWith('https://'))continue
      const at=new URL(url,new URL(path,home))
      assert.ok(at.href.startsWith(home.href),path+' → '+url)
      const name=at.pathname.slice(base.length)+(at.pathname.endsWith('/')?'index.html':'')
      assert.ok(statSync(new URL(name,root)).isFile(),path+' → '+url)
      if(at.hash)assert.ok(text(name).includes('id="'+at.hash.slice(1)+'"'),url)
    }
  }
})
