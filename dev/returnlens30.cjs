// Assemble a small movement record from a real peakpath30 --lens run.
// Never modify the game or the model. Match each animated part by the
// exact vertex and index stream, not by the order it happened to draw.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {hash,unpack,measure,verify}=require('../tests/verifyreturn30.cjs')
process.chdir(path.resolve(__dirname,'..'))
const option=(k,d)=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(k.length+3)||d
const tag=option('label','traceInk32')
assert(/^[A-Za-z0-9_-]+$/.test(tag))
const read=s=>JSON.parse(fs.readFileSync(s,'utf8'))
const dir='work/review/'+tag
const raw=read(dir+'/playback.json'),run=read(dir+'/path.json')
assert.equal(hash(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')),raw.lab)
const reference=option('reference','')
if(reference){
   assert(/^[A-Za-z0-9_-]+$/.test(reference))
   const old=read('work/review/'+reference+'/path.json')
   for(const k of ['trail','frames','inputs','view','issues','mesh'])assert.deepEqual(run[k],old[k],k)
}
const get=(name,local='')=>fs.readFileSync([local,'production/'+name,'../'+name].find(s=>s&&fs.existsSync(s)))
const original=get('Models/Jiguang.glb',process.env.JIGUANG_GLB)
const tree=get('Grove/Pine-H32.glb')
const nearestWood=measure(unpack(tree))
const sequence=raw.sequence.map(frame=>({...frame,...nearestWood(frame.tip)}))
const circle=run.frames.find(q=>q.name==='circle').step,closest=sequence.reduce((a,b)=>a.gap<=b.gap?a:b).step
const sword=require('./returnglb30.cjs')(tree,original,raw,closest)
const parts=unpack(sword).slice(unpack(tree).length).map(({xyz,ids,...info})=>info)
for(const [i,k]of parts.entries()){
  const q=raw.geometry[i]
  assert.equal(k.positions,hash(Buffer.from(q.xyz,'base64')))
  assert.equal(k.indices,hash(Buffer.from(q.ids,'base64')))
  assert.equal(k.verts,q.verts)
  assert.equal(k.tris,q.count)
}
const track={lab:raw.lab,hz:60,circle,closest,treeHash:hash(tree),swordHash:hash(sword),parts,sequence}
async function write(){
const validator=require('gltf-validator')
const status=await validator.validateBytes(sword,{uri:'Return.glb',maxIssues:30})
const {numErrors,numWarnings,numInfos,messages}=status.issues
console.log('GLB',numErrors,numWarnings,numInfos,messages.slice(0,3))
assert(!numErrors&&!numWarnings,'Validator')
track.validation={numErrors,numWarnings,numInfos,messages}
const bytes=JSON.stringify(track)
const result=verify(JSON.parse(bytes),tree,sword,run)
console.log('Measured',result)
const home='production/Grove/'
fs.mkdirSync(home,{recursive:true})
const glb=home+'Return.glb'
if(fs.existsSync(glb))assert.equal(hash(fs.readFileSync(glb)),hash(sword),'A different model exists')
else fs.writeFileSync(glb,sword,{flag:'wx'})
const dest=home+'Return.json'
if(fs.existsSync(dest))assert.equal(hash(fs.readFileSync(dest)),hash(bytes),'A different movement exists')
else fs.writeFileSync(dest,bytes,{flag:'wx'})
console.log('Recorded',dest,bytes.length,hash(bytes),sword.length)
}
write().catch(e=>{console.error(e);process.exitCode=1})
