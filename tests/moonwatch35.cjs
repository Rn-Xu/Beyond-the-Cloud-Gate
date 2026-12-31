'use strict'
// Optional camera-space probe for the existing IWER replay. Read positions
// only, AFTER draw(), with the same sky vector and feather as atmosphere.js.
// A crossing in projection is not by itself a loss of contrast or visibility.
module.exports=()=>{
 const {T,w}=dev
 const moon=new T.Vector3(-.278,.241,-.925).normalize()
 const mid=new T.Vector3(),ray=new T.Vector3(),v=new T.Vector3()
 window.auditLunarWire=(g,c,eye)=>{
    if(g.count<1160)throw Error('Unexpected wire sections')
    const samples=[]
    let center=0,halo=0,min=Infinity
    for(let j=0;j<145;j++){
       // 7 distinct points. #8 duplicates #1 along the seam.
       mid.set(0,0,0)
       for(let i=0;i<7;i++)mid.add(v.fromBufferAttribute(g,8*j+i))
       mid.multiplyScalar(1/7)
       const rad=ray.copy(mid).sub(eye).normalize().distanceTo(moon)
       min=Math.min(min,rad)
       if(rad<.064)center++
       if(rad<.0654)halo++
       if(rad<.082){
          mid.project(c)
          samples.push([j,+mid.x.toFixed(6),+mid.y.toFixed(6),+rad.toFixed(6)])
       }
    }
    const m=v.copy(eye).add(moon).project(c)
    return {night:w.dark.value,min,center,halo,moon:[m.x,m.y],samples}
 }
}
