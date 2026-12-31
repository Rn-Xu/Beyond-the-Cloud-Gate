'use strict'
const setup=require('./kunrig.cjs'),{cross}=require('./meshclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(let small of [false,true]){
 const {positions,pose,part}=setup(small)
 const steps=long?83:7
 const notes={},first={},wet={}
 function stamp(label,info){
    notes[label]=(notes[label]||0)+(info.hits?1:0)
    if(info.hits&&!first[label])first[label]=info.where[0]
 }
 for(let j=0;j<steps;j++){
    const t=j*.38261+.313
    pose(t)
    for(let [tag,name] of [['wing','垂天双翼'],['tail','双叶尾鳍']]){
       const geo=positions(part(name),t),sub=geo.userData.ranges
       for(let d of [-1,1]){
          const strands=Object.keys(sub).filter(k=>k.startsWith(d+'-silk'))
          for(let [i,key] of strands.entries()){
             for(let next of strands.slice(i+1))stamp(tag+'-tangle',cross(geo,geo,1,sub[key],sub[next]))
             if(j===0||j%15===0){
                const c=cross(geo,geo,1,sub[d+'-blade'],sub[key])
                if(!c.hits)wet[tag+key]=(wet[tag+key]||0)+1
             }
          }
       }
    }
 }
 console.log({small,steps,notes,first,unattached:wet})
 if(check&&(Object.values(notes).some(Boolean)||Object.keys(wet).length))process.exitCode=1
}
