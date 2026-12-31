'use strict'
// File-local proof of equal positions, eye transforms and illumination.
// A free inspection camera may enter a volume denied to the player's
// capsule. Retain those flags and disclose them in the viewer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {sites,devices,sizes,coin,seals}=require('./panels35.cjs')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const read=name=>JSON.parse(fs.readFileSync(name,'utf8').replace(/^\ufeff/,''))
const before='8dafe2e524ded0d388fdf2d832a50c96fa70ace4077f08e510aa9113a883c184'
const size=b=>{
 assert.equal(b.readUInt16BE(0),0xffd8)
 for(let i=2;i<b.length;){
    assert.equal(b[i++],255)
    const type=b[i++]
    if([192,193,194].includes(type))return [b.readUInt16BE(i+5),b.readUInt16BE(i+3)]
    i+=b.readUInt16BE(i)
 }
 throw Error('Invalid JPEG')
}
function compare(a,b){
 assert.equal(a.length,b.length)
 let e=0
 for(let [i,v] of a.entries()){
    assert(Number.isFinite(v)&&Number.isFinite(b[i]))
    e=Math.max(e,Math.abs(v-b[i]))
 }
 return e
}
function audit(dst,tag='final',draft=false){
 process.chdir(path.resolve(__dirname,'..'))
 assert(/^[a-z0-9]+$/i.test(tag))
 const dest=path.resolve(dst)
 const output=(name,bytes)=>{
    const full=path.join(dest,name)
    assert(full.startsWith(dest+path.sep))
    if(draft)return
    fs.mkdirSync(path.dirname(full),{recursive:true})
    if(!fs.existsSync(full))fs.writeFileSync(full,bytes,{flag:'wx'})
    assert(hash(bytes)===hash(fs.readFileSync(full)),name)
 }
 const after=hash(fs.readFileSync('work/lab.html')),publicHash=hash(fs.readFileSync('production/index.html'))
 const summary={},frames=[],counts={pairs:0,identical:0,flags:0,maxDelta:0,bytes:0}
 const put=(f,k)=>{const b=fs.readFileSync(f);output(k,b);return b}
 // Baselines can remain on their original volume. The report still
 // checks the H34 lab digest, both poses and both JPEG dimensions.
 const reference=process.env.REFERENCE_REVIEW||'work/review'
 const readTag=label=>{
    const file=label+'.json'
    return JSON.parse(put('work/reports/'+file,'Records/Axis/Angles/'+file))
 }
 function save(group,device,names,keys,wh){
    const layout=group+'/'+device
    const display=summary[layout]={labels:names,size:wh,nights:0,shots:0,peak:0,identical:0,inside:[],pairs:[]}
    display.roots=names.map((s,i)=>draft?'../review/'+s+'/':'Axis/'+(i?'H35':'H34')+'/'+layout+'/')
    for(let [k,hit,error,first,second] of keys){
       if(error>1e-5&&!draft)throw Error(layout+'/'+k+' unequal pose '+error)
       counts.maxDelta=Math.max(counts.maxDelta,error)
       display.peak=Math.max(display.peak,error)
       counts.pairs++;display.shots++
       if(hit){display.inside.push(k);counts.flags++}
       if(!k.endsWith('Day'))display.nights++
       const pair=[]
       for(let i=0;i<2;i++){
          const pathName='Axis/H'+(34+i)+'/'+layout+'/'+k+'.jpg'
          const bytes=put(path.join(i?'work/review':reference,names[i],k+'.jpg'),pathName)
          assert.deepEqual(size(bytes),wh)
          const sha=hash(bytes)
          pair.push(sha)
          frames.push({dest:pathName,bytes:bytes.length,sha})
          counts.bytes+=bytes.length
       }
       if(pair[0]===pair[1]){display.identical++;counts.identical++}
       display.pairs.push({key:k,error,first,second})
    }
    console.log(layout,display.shots,'pairs',display.inside.length,'free-camera warnings',display.identical,'identical',display.peak)
 }
 const preview={Court:['guideH35'],Crown:['pearlK35',null,'pearlKx35'],Market:['gateAG35'],Relief:['miniAG35',null,'miniADX35'],Kun:['frontT35'],Galley:['pantryAX35','pantryAVM35','pantryAVX35']}
 for(const site of sites){
    const expected=site.scenes.flatMap(({key})=>[key,key+'Day']).sort()
    for(let [i,baseline] of site.old.entries()){
       if(!baseline)continue
       const device=devices[i],wh=sizes[i]
       const next=draft?preview[site.id][i]:tag+site.id+['','M','X'][i]+'35'
       if(!next)continue
       const a=readTag(baseline),b=readTag(next),keys=[]
       assert.equal(a.sha,before)
       if(!draft)assert.equal(b.sha,after)
       for(let s of [a,b]){
          if(!draft||s===a)assert.deepEqual(Object.keys(s.poses).sort(),expected)
          assert.deepEqual([s.info.w,s.info.h],wh)
          assert.equal(s.info.compact,i===1)
       }
       for(let k of expected){
          const A=a.poses[k],B=b.poses[k]
          if(!B&&draft)continue
          for(let p of [A,B]){
             assert.equal(p.eyes.length,i===2?2:1)
             assert.equal(p.error,0)
             assert(p.tri>0&&p.eyes.every(q=>q.length===16))
             assert.equal(p.dark,k.endsWith('Day')?0:1)
          }
          const flatten=s=>[...s.tr,...s.at,...s.eyes.flat(),s.t,s.dark,s.near]
          keys.push([k,A.hit||B.hit,compare(flatten(A),flatten(B)),A.tri,B.tri])
       }
       save(site.id,device,[baseline,next],keys,wh)
    }
 }
 for(let [i,[label,title,w,h]] of seals.entries()){
    const next='coin'+(draft?'AL':tag)+['','M','Day'][i]+'35'
    const a=readTag(label),b=readTag(next),keys=[]
    assert.equal(a.id,before);if(!draft)assert.equal(b.id,after)
    assert.deepEqual(a.record.detail.swatch,b.record.detail.swatch)
    assert(a.record.detail.swatch.length===49)
    for(let {key}of coin.scenes){
       const p=a.record[key],q=b.record[key]
       const flat=s=>[...s.eye,...s.pos,s.time,s.night,s.age,s.state]
       keys.push([key,false,compare(flat(p),flat(q)),p.objects.reduce((n,t)=>n+t[1],0),q.objects.reduce((n,t)=>n+t[1],0)])
    }
    const folder=f=>i===1?f+'-mobile':f
    save(coin.id,['Desk','Touch','Dye'][i],[folder(label),folder(next)],keys,[w,h])
 }
 if(!draft){
    const names=['WickPrior35','Stars'+tag+'35']
    const marks=names.map(x=>readTag(x+'-lamp'))
    const {scenes}=require('./transit35.cjs').wick
    for(const [i,m] of marks.entries()){
       assert.equal(m.tag,names[i])
       assert.equal(m.id,i?after:before)
       assert.equal(m.frames.length,scenes.length)
    }
    const project=v=>[...v.at,...v.eye,...v.lens,v.clock,v.dark,v.sky,...v.anchor,v.age,v.bloom,v.spin]
    const windows=scenes.map(({key},i)=>{
       const [a,b]=marks.map(v=>v.frames[i])
       for(const p of [a,b]){
          assert(p.id===+key&&p.dark===1&&p.tri>0)
          assert.deepEqual(p.size,[1920,1080])
       }
       return [key,false,compare(project(a),project(b)),a.tri,b.tri]
    })
    save('Wick','Desk',names,windows,[1920,1080])
    assert.equal(windows.length,45)
 }
 const out={before,after,publicHash,tag,counts,summary,frames}
 if(!draft){
    assert.equal(counts.pairs,sites.reduce((s,it)=>s+it.scenes.length*2*it.old.filter(Boolean).length,0)+coin.scenes.length*3+require('./transit35.cjs').wick.scenes.length)
    assert.equal(new Set(frames.map(m=>m.dest)).size,frames.length)
    output('Axis/同机位核对.json',Buffer.from(JSON.stringify(out,null,1)))
 }
 if(draft){
    assert.equal(dest,path.resolve('work/preview'))
    fs.mkdirSync(dest,{recursive:true})
    fs.writeFileSync(path.join(dest,'draft.json'),JSON.stringify(out))
 }
 console.log(counts)
 return out
}
module.exports={audit}
if(require.main===module)audit(process.argv[2]||'production',process.argv[3]||'final',process.argv.includes('--draft'))
