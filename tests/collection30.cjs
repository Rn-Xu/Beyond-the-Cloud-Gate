// Verify the actual bytes used by the offline model viewer, not just
// the models next to it. Only one payload is inflated/checked at a time.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const zlib=require('node:zlib'),readline=require('node:readline'),assert=require('node:assert/strict')
const validator=require('gltf-validator')
process.chdir(path.resolve(__dirname,'..'))
const {all}=require('../dev/catalog30.cjs')
const root=process.env.MODEL_DIR||'production/Models',book=process.env.CABINET||'production/Cabinet.html'
const label=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'collection'
const sha=d=>crypto.createHash('sha256').update(d).digest('hex')
const record=[]
fs.mkdirSync('work/reports',{recursive:true})
async function run(){
 const reader=readline.createInterface({input:fs.createReadStream(book,{encoding:'utf8'}),crlfDelay:Infinity})
 for await (const line of reader){
    const pos=line.indexOf('id="data-')
    if(pos<0)continue
    const id=line.slice(pos+9,line.indexOf('"',pos+9)),start=line.indexOf('>',pos)+1,end=line.indexOf('</script>',start)
    assert.equal(id,all[record.length])
    assert(end>start)
    const blob=fs.readFileSync(path.join(root,id+'.glb'))
    assert(blob.equals(zlib.gunzipSync(Buffer.from(line.slice(start,end),'base64'))),id+' embedded bytes differ')
    assert.equal(blob.toString('utf8',0,4),'glTF');assert.equal(blob.readUInt32LE(4),2);assert.equal(blob.readUInt32LE(8),blob.length)
    const gltf=JSON.parse(blob.toString('utf8',20,20+blob.readUInt32LE(12)))
    assert(![...gltf.buffers,...(gltf.images||[])].some(i=>i.uri&&!i.uri.startsWith('data:')),'external resource '+id)
    const {issues,info}=await validator.validateBytes(blob,{uri:id+'.glb',maxIssues:64})
    const {numErrors,numWarnings,numInfos,messages}=issues
    const summary={id,bytes:blob.length,sha256:sha(blob),triangles:info.totalTriangleCount,vertices:info.totalVertexCount,
      animations:gltf.animations?.length||0,skins:gltf.skins?.length||0,joints:new Set((gltf.skins||[]).flatMap(s=>s.joints)).size,
      numErrors,numWarnings,numInfos,remarks:messages.filter(m=>m.severity<2),info:[...new Set(messages.filter(m=>m.severity>=2).map(m=>m.code))]}
    console.log(id,summary.triangles,summary.animations,numErrors,numWarnings,numInfos)
    record.push(summary)
    if(global.gc)global.gc()
 }
 assert.deepEqual(record.map(v=>v.id),all)
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(record,null,1))
 console.log('Models',record.length,'animated',record.filter(v=>v.animations).length,'errors',record.reduce((s,i)=>s+i.numErrors,0),'warnings',record.reduce((s,i)=>s+i.numWarnings,0))
 assert(!record.some(r=>r.numErrors))
}
run().catch(error=>{console.error(error);process.exitCode=1})
