'use strict'
// Rebuild the bilingual offline gallery with unmodified local GLBs. No
// downloads or remote data are needed. The optional output is a new file.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const z=require('node:zlib'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
const s=process.argv.indexOf('--kit')
assert(s>0&&process.argv[s+1],'Pass --kit followed by the extracted H35.2 directory')
const kit=path.resolve(process.argv[s+1]),target=process.argv.find(q=>q.startsWith('--output='))?.slice(9)
const dest=target?path.resolve(target):path.join(kit,'五曜留影.html')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\ufeff/,'')
const json=name=>JSON.parse(read(path.join(kit,name)))
const label=require('./gallery352.cjs')
const pear=json('Axis/Pear.json')
const all=json('Axis/模型记录.json').records.concat(pear.records.map(v=>({
 id:'Pear',edition:v.mode,total:v.triangles,sha256:v.sha,name:v.name,validation:v.validation,bytes:v.bytes,animation:[]
})))
const orchard=json('Axis/Willow.json')
all.push(...orchard.records.map(v=>({id:'Willow',edition:v.mode,total:v.triangles,sha256:v.sha,name:v.name,validation:v.validation,bytes:v.bytes,animation:[]})))
const model={},banks=[]
for(const {id,edition,total,sha256,name,validation,bytes,animation}of all){
  const mark=name.slice(0,-4)
  assert(name===id+(edition==='compact'?'-compact':'')+'.glb')
  assert(label.objects[id]&&!model[mark])
  const b=fs.readFileSync(path.join(kit,'Axis',name))
  assert(b.length===bytes&&sha(b)===sha256&&!validation.errors&&!validation.warnings)
  model[mark]={id,count:total,bytes,file:name,duration:animation?.[0]?.seconds||0}
  const text=z.gzipSync(b,{level:6}).toString('base64')
  assert(z.gunzipSync(Buffer.from(text,'base64')).equals(b))
  banks.push('<script type="application/octet-stream" id="mesh'+mark+'">'+text+'</script>')
}
assert.equal(Object.keys(model).length,40)
const meta=json('Records/Trail/Pear.json'),field=json('Records/Trail/Light.json')
assert.equal(meta.lab,field.lab);assert.equal(meta.page,field.page)
assert.equal(meta.page,sha(fs.readFileSync(path.join(kit,'叩天门.html'))))
for(const [table,k] of [['Pear',meta],['Light',field]]){
  const frameIds=Object.keys(label[table])
  for(const row of k.groups){
     let dir='Records/Axis/'+table+'/'+row.name+'/'
     for(const kind of ['Before','After']){
       const arm=table==='Pear'?dir+kind+'/':dir
       const readings=json(arm+'report.json')
       assert((table==='Pear'?readings.page:readings.page[kind.toLowerCase()])===(kind==='Before'?meta.before:meta.lab))
       for(const id of frameIds){
          const item=readings.rows.find(o=>(o.label||o.name)===id)
          const name=table==='Pear'?id+'.jpg':kind.toLowerCase()+'-'+id+'.jpg'
          assert(item&&sha(fs.readFileSync(path.join(kit,arm,name)))===(item.sha||item[kind.toLowerCase()]))
       }
     }
  }
}
const config={label,model,files:'Axis/',page:meta.page,lab:meta.lab}
const script=es.buildSync({absWorkingDir:path.resolve(__dirname,'..'),entryPoints:['dev/bough352.js'],platform:'browser',format:'iife',target:'es2021',bundle:true,write:false,minify:true,
    legalComments:'none',charset:'utf8',define:{__DEBUG__:'false',__EXHIBIT__:JSON.stringify(config)}}).outputFiles[0].text
const html=read('dev/bough352.html').replace('/*CSS*/',()=>read('dev/bough352.css'))
   .replace('<!--DATA-->',()=>banks.join('\n')).replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script'))
   .replace('<!--LICENSE-->',()=>'<!--Three.js\n'+read('THIRD-PARTY-THREE.txt')+'\n-->')
assert(!/file:\/\/\/|[A-Z]:\\\\Users|[A-Z]:\\\\比赛集/i.test(html))
if(fs.existsSync(dest))assert.equal(sha(fs.readFileSync(dest)),sha(html),'Choose an unused --output= file')
else fs.writeFileSync(dest,html,{flag:'wx'})
console.log('Bough',banks.length,'models',Buffer.byteLength(html),sha(html))