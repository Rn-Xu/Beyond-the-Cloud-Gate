'use strict'
// Compare the two low-angle dock calls. These are two stages of H35,
// separate from the H34/H35 environment catalogue and from headset data.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const kit=path.resolve(process.argv[2])
const destination=path.join(kit,'Records','Axis','Letter')
fs.mkdirSync(destination,{recursive:true})
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const pin=(file,data)=>{
  const q=path.resolve(destination,file)
  assert(q.startsWith(destination+path.sep))
  fs.mkdirSync(path.dirname(q),{recursive:true})
  if(!fs.existsSync(q))fs.writeFileSync(q,data,{flag:'wx'})
  const digest=sha(data)
  assert.equal(sha(fs.readFileSync(q)),digest,file)
  return digest
}
const labels=['arcMoonBQ','arcMoonBR']
const sides=['before','after']
const proofs=labels.map((key,index)=>{
 const data=fs.readFileSync('work/review/'+key+'/reply.json')
 const info=JSON.parse(data)
 assert(info.detail&&info.dark&&!info.legacy&&!info.circle&&info.baseline===-.158)
 assert(!info.hits.fall&&!info.hits.clip.length&&info.hits.step<.235)
 assert(!/file:\/\/\/|[cd]:\\\\|data:image\/|[cd]:\//i.test(data.toString()))
 pin(sides[index]+'/reply.json',data)
 return info
})
const [a,b]=proofs
assert.equal(a.sha,'864a5cb0806abf3bb5cc846b29384aad8ca26031092cb106ac11c37d30a9a1db')
assert.equal(b.sha,sha(fs.readFileSync('work/lab.html')))
assert.equal(b.sha,sha(fs.readFileSync('work/snap/orbitBR/lab.html')))
assert.notEqual(a.sha,b.sha)
assert.equal(sha(fs.readFileSync(path.join(kit,'叩天门.html'))),sha(fs.readFileSync('production/index.html')))
assert.deepEqual(a.given,b.given);assert.deepEqual(a.second,b.second)
assert.notDeepEqual(a.given,a.second)
assert.equal(a.frames.length,b.frames.length)
const sheet={width:1920,height:1080,labels,hashes:[a.sha,b.sha],pitch:a.baseline,frames:[],same:0,changed:0,maxDelta:0}
for(const [i,p] of a.frames.entries()){
 const q=b.frames[i]
 assert.equal(q.name,p.name);assert.equal(q.suffix,p.suffix);assert.equal(q.time,p.time)
 assert.equal(q.t,p.t);assert.equal(q.written,p.written);assert.equal(p.gl,0);assert.equal(q.gl,0)
 if(q.written){assert.deepEqual(p.mark,a.given);assert.deepEqual(q.mark,b.given)}
 assert.equal(q.aim.length,34)
 assert.deepEqual(p.at,q.at)
 const delta=Math.max(...p.aim.map((v,k)=>Math.abs(v-q.aim[k])))
 assert.equal(delta,0)
 sheet.maxDelta=Math.max(sheet.maxDelta,delta)
 const key=q.name+q.suffix
 assert(/^[a-z0-9]+$/i.test(key))
 const hashes=labels.map((tag,index)=>{
    const pic=fs.readFileSync('work/review/'+tag+'/'+key+'.jpg')
    assert.equal(pic.readUInt16BE(0),0xffd8)
    const header=pic.indexOf(Buffer.from([255,192]))
    assert(header>0)
    assert.equal(pic.readUInt16BE(header+7),sheet.width);assert.equal(pic.readUInt16BE(header+5),sheet.height)
    return pin(sides[index]+'/'+key+'.jpg',pic)
 })
 if(hashes[0]===hashes[1])sheet.same++
 else sheet.changed++
 sheet.frames.push({key,returning:q.suffix==='Out',seconds:q.t??q.time,drawn:q.written,hashes})
}
assert.equal(new Set(sheet.frames.map(a=>a.key)).size,sheet.frames.length)
assert(sheet.frames.length===84&&sheet.changed>30)
assert(sheet.frames.find(q=>q.key==='signalOut')?.drawn)
pin('angles.json',Buffer.from(JSON.stringify(sheet,null,1)))
console.log('Letter',sheet.frames.length,'same camera',sheet.maxDelta,'changed',sheet.changed,'same',sheet.same)
