'use strict'
// Pairs are hashed again here. The viewer has no network or JSON loading
// dependency and is usable directly on a file URL.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
assert(process.argv[2]&&!process.argv[2].startsWith('--'),'Give a new staging directory')
const root=path.resolve(process.argv[2]),load=n=>fs.readFileSync(path.join(root,n))
const hex=b=>crypto.createHash('sha256').update(b).digest('hex')
const out='青龙近观.html'
function view(){
 const base='Records/Axis/Details/',known=JSON.parse(load(base+'Pairs.json'))
 assert.equal(known.game,hex(load('叩天门.html')))
 const counts=known.counts,groups={}
 let pairs=0
 for(let [k,num] of Object.entries({Desk:72,Touch:24,Eyes:24,Guide:8})){
    let files=known.groups[k]
    assert.equal(files.length,num)
    assert(counts[k][1]>0&&counts[k][2]===0)
    const prior=base+k+'/',current=k==='Guide'?base+'Now/':'Records/Axis/Dragon/'+k+'/'
    groups[k]=files.map(([name,a,b])=>{
       assert(/^[a-z0-9]+$/i.test(name))
       assert.equal(a,hex(load(prior+name+'.jpg')))
       assert.equal(b,hex(load(current+name+'.jpg')))
       pairs++
       return name
    })
    assert.equal(new Set(groups[k]).size,num)
 }
 assert.equal(pairs,known.count)
 const template=fs.readFileSync('dev/silks35.html','utf8')
 assert.equal(template.split('/*PAIRS*/').length,2)
 const page=template.replace('/*PAIRS*/',()=>JSON.stringify({groups,counts}))
 assert(!/file:\/\/\/|[CD]:\\|https?:\/\//i.test(page))
 return page
}
const page=view()
if(process.argv.includes('--check'))assert.equal(hex(load(out)),hex(page))
else {
 const file=path.join(root,out)
 if(fs.existsSync(file))assert(fs.readFileSync(file,'utf8').includes('<title>青龙近观 · 叩天门</title>'))
 fs.writeFileSync(file,page)
}
console.log(out,Buffer.byteLength(page),hex(page))
