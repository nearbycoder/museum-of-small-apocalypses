import {writeFileSync,readFileSync} from 'node:fs'
import {studies,departments,combinations} from '../docs/play/studies.js'
const title='Museum of Small Apocalypses'
const upgrades=studies.map(([name,description],id)=>({
  id:String(id),branch:departments[Math.floor(id/12)][0],name,description
}))
if (new Set(upgrades.map(u=>u.name)).size!==upgrades.length) throw Error('Non-unique study')
const save=(name,obj)=>writeFileSync(new URL('../docs/'+name+'.json',import.meta.url),JSON.stringify(obj,null,2)+'\n')
save('upgrades',{title,upgrades})
const pairs=combinations.map(combo=>({...combo,ids:combo.ids.map(id=>upgrades[id].id)}))
if(pairs.length!==3||pairs.some(({ids})=>ids.length!==2||ids[0]===ids[1]))throw Error('Invalid study pair')
save('guide-pairs',pairs)
const release=new URL('../source/release.json',import.meta.url)
save('release',{title,...JSON.parse(readFileSync(release,'utf8')),upgradeCount:upgrades.length})
