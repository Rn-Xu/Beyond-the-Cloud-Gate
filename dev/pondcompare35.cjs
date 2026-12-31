'use strict'
// Reconcile a fresh, unretouched pond capture with the pre-fix eye log.
// The archive has every pose but only every sixth image along each fold.
// Never infer geometry or a missing image from a matching timestamp.
const fs=require('node:fs'),assert=require('node:assert/strict'),p=require('node:path')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const root=p.resolve(__dirname,'..')
const [tag,folder,archive]=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag)&&folder&&archive,'name kit old-photos')
const base=p.resolve(root,folder),prior=p.resolve(root,archive)
const input=p.join(root,'work/review',tag),dir=p.join(base,'Axis/Lotus')
const current=sha(fs.readFileSync(p.join(root,'work/lab.html')))
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const old=read(p.join(prior,'eye.json')),now=read(p.join(input,'eye.json')),stamp=read(p.join(input,'poses.json'))
assert(old.length===240&&old.length===now.length&&stamp.frames.length===now.length)
assert(stamp.hash===current&&stamp.width===1920&&stamp.height===1080)
const buf=x=>fs.readFileSync(x)
function keep(src,dst){
 const data=buf(src)
 if(fs.existsSync(dst))assert.equal(sha(buf(dst)),sha(data))
 else fs.writeFileSync(dst,data,{flag:'wx'})
 return sha(data)
}
for(let f of ['Early','H35'])fs.mkdirSync(p.join(dir,f),{recursive:true})
const rows=[]
const size=v=>{
 const i=v.indexOf(Buffer.from([255,192]))
 assert(i>1&&v[0]===255&&v[1]===216&&v[v.length-2]===255&&v[v.length-1]===217)
 return [v.readUInt16BE(i+7),v.readUInt16BE(i+5)]
}
let peak=0
for(let i=0;i<old.length;i++){
 const a=old[i],b=now[i],k=b.key
 assert(/^[a-zA-Z]+\d*$/.test(k)&&k===a.key&&k===stamp.frames[i].key)
 assert(a.plant===b.plant&&a.rank===0&&b.rank===0&&!a.near&&!b.near&&!a.error&&!b.error)
 for(let key of ['point','frame','fov','aspect','flow','bud','time','night']){
    const first=[a[key]].flat(),after=[b[key]].flat()
    assert.equal(first.length,after.length)
    first.forEach((v,t)=>{
       const delta=Math.abs(v-after[t]);peak=Math.max(peak,delta)
       assert(delta<1e-8,k+' '+key+' '+delta)
    })
 }
 const file=k+'.jpg',source=p.join(input,file),before=p.join(prior,file),b2=buf(source)
 assert.equal(sha(b2),stamp.frames[i].sha256);assert.equal(b2.length,stamp.frames[i].bytes)
 assert.deepEqual(size(b2),[stamp.width,stamp.height])
 if(!fs.existsSync(before))continue
 assert.deepEqual(size(buf(before)),[stamp.width,stamp.height])
 const pair={key:k,old:keep(before,p.join(dir,'Early',file)),current:keep(source,p.join(dir,'H35',file)),night:b.night,fold:b.bud}
 assert.notEqual(pair.old,pair.current)
 rows.push(pair)
}
assert.equal(rows.length,60)
for(let [name,folder]of [['Early',prior],['H35',input]])keep(p.join(folder,'eye.json'),p.join(dir,name,'eye.json'))
keep(p.join(input,'poses.json'),p.join(dir,'H35/poses.json'))
const result={page:current,checks:now.length,peak,width:stamp.width,height:stamp.height,rows}
fs.writeFileSync(p.join(dir,'Poses.json'),JSON.stringify(result,null,1))
console.log('Lotus',now.length,'frames',rows.length,'matched images',peak,'maximum numerical camera/light change')
