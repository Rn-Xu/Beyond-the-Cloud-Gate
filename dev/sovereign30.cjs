// Bake the current animated body, eyelids, mane and flexing talons. This
// exporter is separate from the archived 2.x object library.
const fs=require('node:fs'),path=require('node:path'),validator=require('gltf-validator')
process.chdir(path.resolve(__dirname,'..'))
const dir=process.env.MODEL_DIR||'production/Models'
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
require('../tests/browser.cjs')(async p=>{
 const data=Buffer.from(await p.evaluate(()=>window.cloudExport('SwordDragon')),'base64')
 const {issues}=await validator.validateBytes(data,{uri:'SwordDragon.glb',maxIssues:100})
 const {numErrors,numWarnings,numInfos,messages}=issues
 const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
 const clip=doc.animations[0]
 const meta={name:'SwordDragon',...doc.scenes[0].extras,channels:clip.channels.length,bytes:data.length,numErrors,numWarnings,numInfos,
   duration:Math.max(...clip.samplers.map(s=>doc.accessors[s.input].max[0])),
   nodes:doc.nodes.length,skins:doc.skins.length,triangles:doc.nodes.reduce((T,n)=>n.mesh===undefined?T:T+doc.meshes[n.mesh].primitives.reduce((t,o)=>t+doc.accessors[o.indices].count/3,0),0)}
 console.log(meta)
 fs.writeFileSync('work/reports/dragon30.json',JSON.stringify({meta,messages},null,2))
 if(numErrors||numWarnings){
    console.log(messages.slice(0,10))
    throw Error('Invalid GLB')
 }
 if(meta.spine<30||!meta.skins||meta.channels<36)throw Error('Dragon skeleton missing')
 fs.writeFileSync(path.join(dir,'SwordDragon.glb'),data)
},{file:'work/prop-lab.html',width:1216,height:684})
