'use strict'
// Track the ornament, ear and keratin shells independently. Parts such as
// a whisker are embedded in their socket on purpose. Only its free length
// beyond the clasp is a contact failure against the skull.
const {cross}=require('./meshclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(let compact of process.argv.includes('--one')?[false]:[false,true]){
 const {geo,set,ranges,part,w}=require('./aorig.cjs')(compact)
 geo.lip=w.ao.rims.geometry;geo.plates=part('覆甲').geometry
 const steps=long?73:process.argv.includes('--one')?1:6
 const fail={},first={},counts={},samples={}
 let pairs=0,n=0
 for(let i=0;i<steps;i++){
    const t=i===0?3.114:i<6?2.708+i*.052:(i-5)*.39618+.23
    set(t)
    function test(a,b,cut=0){
       const k=a+' / '+b
       let r=ranges[a]
       if(cut)r=[r[0]+3*Math.floor((r[1]-r[0])*cut/3),r[1]]
       const hit=cross(geo[a],geo[b],1,r,ranges[b])
       pairs+=hit.pairs;n++
       counts[k]=(counts[k]||0)+1
       if(hit.hits){
          fail[k]=(fail[k]||0)+1
          samples[k]=(samples[k]||0)+hit.hits
          if(!first[k])first[k]=[+t.toFixed(5),hit.where[0],hit.hits]
       }
    }
    for(let d of [-1,1]){
       for(let k of ['fan','tfan','brows','tbrows','gold','tgold']){
          const a=k+d
          for(let b of ['pendant','tear'])test(a,b+d)
          test(a,'horn')
          if(k.endsWith('gold')){
             for(let name of ['fan','tfan','ear'])test(a,name+d)
             test(a,'skull',.174)
             test(a,'beard'+d,.176)
          }
          if(k.endsWith('brows')){
             test(a,'ear'+d);test(a,'lid')
          }
          if(k.endsWith('fan'))for(let shell of ['shell','lip','plates'])test(a,shell)
       }
       test('beard'+d,'shell')
       test('beard'+d,'tear'+d)
       test('beard'+d,'pendant'+d)
    }
 }
 console.log(JSON.stringify({compact,steps,pairs,n,fail,samples,first}))
 if(check&&Object.keys(fail).length)process.exitCode=1
}
