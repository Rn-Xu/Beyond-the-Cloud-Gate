// Node built-ins only. Verify the GLB data attached to the viewer, the
// original world-space vertices in the exported .glbs, and the exact
// index stream. glTF validation is performed separately during export.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
function check(dir){
   const base=path.resolve(dir)
   const page=fs.readFileSync(path.join(base,fs.existsSync(path.join(base,'松峰近观.html'))?'松峰近观.html':'Grove.html'),'utf8')
   const rows=[]
   for(const v of ['H31','H32']){
      const meta=JSON.parse(fs.readFileSync(path.join(base,'Grove','Pine-'+v+'.json'),'utf8'))
      assert.equal(meta.version,v)
      assert.equal(meta.file,'Pine-'+v+'.glb')
      const blob=fs.readFileSync(path.join(base,'Grove',meta.file))
      assert.equal(sha(blob),meta.sha256)
      assert.equal(blob.length,meta.bytes)
      assert.equal(meta.numErrors+meta.numWarnings,0)
      const slot=page.match(new RegExp('id="pine-'+v+'" data-total="([0-9]+)">([^<]+)</script>'))
      assert(slot&&+slot[1]===meta.total)
      assert.equal(sha(Buffer.from(slot[2],'base64')),meta.sha256)
      assert.equal(blob.toString('ascii',0,4),'glTF')
      assert.equal(blob.readUInt32LE(4),2)
      assert.equal(blob.readUInt32LE(8),blob.length)
      const end=20+blob.readUInt32LE(12)
      const model=JSON.parse(blob.toString('utf8',20,end))
      const start=end+8
      assert.equal(start+blob.readUInt32LE(end),blob.length)
      assert.equal(model.meshes.length,meta.parts.length)
      assert.equal(model.nodes[0].extras.source,meta.source)
      assert.deepEqual(model.nodes[0].translation,[102,-26,-46])
      const bytes=k=>{
         const v=model.bufferViews[k],i=start+(v.byteOffset||0)
         return blob.subarray(i,i+v.byteLength)
      }
      assert.equal(sha(bytes(model.images[0].bufferView)),meta.textures)
      let sum=0
      for(const [i,part]of meta.parts.entries()){
         const mesh=model.meshes[i],pr=mesh.primitives[0],pos=model.accessors[pr.attributes.POSITION],ix=model.accessors[pr.indices]
         assert.equal(mesh.name,part.name);assert.equal(model.nodes[1+i].name,part.name)
         assert.equal(pos.count,part.vertices);assert.equal(ix.count,part.triangles*3)
         assert.equal(sha(bytes(pos.bufferView)),part.positions)
         assert.equal(sha(bytes(ix.bufferView)),part.indices)
         if(part.proof){
            const {vertices,indices}=part.proof
            assert.equal(vertices[1]-vertices[0],pos.count)
            assert.equal(indices[1]-indices[0],ix.count)
         }
         sum+=part.triangles
      }
      assert.equal(sum,meta.total)
      rows.push(meta)
   }
   assert(!rows[0].parts.some(p=>p.name==='roots')&&rows[1].parts.some(p=>p.name==='roots'))
   console.log('Pine model buffers verified',rows.map(v=>v.total).join(' + '),'triangles')
   return rows
}
module.exports=check
if(require.main===module)check(process.env.EDITION_PATH||process.argv[2]||(fs.existsSync('../松峰近观.html')?'..':'production'))
