import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
import spec from '../source/release.json' with {type:'json'}
mkdirSync('docs/media',{recursive:true})
for(const asset of spec.screenshots){
  const frame=asset.split('/').pop().replace('.webp','.png')
  const picture=sharp('.work/camera/'+frame)
  const meta=await picture.metadata()
  if(meta.width!==1920||meta.height!==1080)throw Error('Unexpected still size '+asset)
  await picture.webp({quality:91,smartSubsample:true}).toFile('docs/'+asset)
}
