'use strict'
// Dense foot probes on the exposed keratin rows, including the rear of
// the head. Keep the full collision bank even when the index LOD changes.
const long=process.argv.includes('--long'),guard=process.argv.includes('--check')
for(let small of process.argv.includes('--one')?[false]:[false,true]){
 const {w,buildClearance,cap}=require('./aorig.cjs')(small)
 const {terrain,body}=buildClearance(w)
 const N=long?360:144,M=long?115:62,lip=process.argv.includes('--lip')
 let missing=0,hits=0,drop=0,worst=0,first=[],zones={},along=0
 for(let k=0;k<N;k++){
    const a=lip?Math.PI-.61+1.22*(k+.136)/N:2*Math.PI*(k+.136)/N
    let y0=null,Y0=null
    for(let j=0;j<=M;j++){
       const r=lip?.846+.154*j/M:.656+.306*j/M
       const [x,y,z]=cap(a,r),h=terrain(x,z,2)
       let kind=''
       if(h?.site!==-4||h.y<y-.756){
          missing++;kind='hole'
       }else{
          const b=body(x,h.y+1.65,z,true)
          if(b){hits++;kind='overlap'}
          if(y0!==null){
             const d=Math.abs(y0-h.y)
             worst=Math.max(worst,d)
             if(d>.44){drop++;kind='step'}
          }
       }
       if(kind){
          const key=Math.round(10*a)/10
          zones[key]=(zones[key]||0)+1
          if(first.length<5)first.push([kind,+a.toFixed(3),+r.toFixed(3),+x.toFixed(3),+z.toFixed(3),+y.toFixed(3),h?.y,y0])
       }
       y0=h?.y??null;along++
    }
 }
 console.log(JSON.stringify({small,along,missing,hits,drop,worst,first,zones}))
 if(guard&&(missing||hits||drop))process.exitCode=1
}
