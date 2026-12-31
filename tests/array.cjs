const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    const {T,w}=dev,{center,main,flank,pose}=w.arrayProps
    const orb=center.children.find(o=>o.name==='十二辰 · 玉璧')
    const g=flank.geometry.attributes.position,m=new T.Matrix4(),v=new T.Vector3()
    const roof=w.layout.find(l=>l.site===4).structures.find(x=>x.kind==='tiles'&&x.x>0)
    const controls=w.blocks.slice().filter(a=>a.kind==='box'&&a.x>21&&a.x<33&&a.z<-176&&a.z>-181&&a.low>8.5)
    const lowest={y:99,halo:99,tip:99,blade:99,back:99,central:99,roof:99}
    const toArray=v=>v.toArray().map(x=>+x.toFixed(3))
    const errors=[]
    let outside=0,worstAt=0
    const angles=Array.from({length:22},(_,j)=>({x:Math.cos(j*.064),y:Math.sin(j*.064)}))
    for(let i=0;i<=150;i++){
      const t=i*.08
      pose({active:t>.33},t+21.858,t-.33,0)
      lowest.halo=Math.min(lowest.halo,orb.position.y-2.813*orb.scale.x-.559)
      lowest.tip=Math.min(lowest.tip,main.position.y-5.66*main.scale.z-1.22)
      for(const side of [0,1]){
        let last=null
        for(let k=side;k<10;k+=2){
           flank.getMatrixAt(k,m)
           const low=angles.map(()=>99),high=angles.map(()=>-99)
           for(let j=0;j<g.count;j++){
              v.fromBufferAttribute(g,j).applyMatrix4(m)
              lowest.roof=Math.min(lowest.roof,Math.max(roof.x-roof.w-Math.abs(v.x),roof.y-v.y,v.y-roof.y-roof.h))
              lowest.y=Math.min(lowest.y,v.y-.559)
              if(Math.hypot(v.x,v.y-orb.position.y)<3.31)lowest.back=Math.min(lowest.back,v.z+2.741-.16)
              if(Math.abs(v.y-main.position.y)<.66)lowest.central=Math.min(lowest.central,Math.abs(v.x)-.72)
              if(!controls.some(a=>Math.abs(v.x+27-a.x)<=a.rx&&v.y+8>=a.low&&v.y+8<=a.y&&Math.abs(v.z-176.774-a.z)<=a.rz)){
                 outside++
                 if(errors.length<4)errors.push([i,k,toArray(v)])
              }
              const x=side?v.x:-v.x
              for(let l=0;l<angles.length;l++){
                const u=x*angles[l].x-v.y*angles[l].y
                if(u<low[l])low[l]=u
                if(u>high[l])high[l]=u
              }
           }
           if(last){
              const sep=Math.max(...low.map((n,j)=>n-last[j]))
              if(sep<lowest.blade){
                lowest.blade=sep
                worstAt={t,k}
              }
           }
           last=high
        }
      }
    }
    return {lowest,worstAt,outside,errors}
 })
 console.log(JSON.stringify(report))
 if(process.argv.includes('--check')){
    assert.ok(Math.min(...Object.values(report.lowest))>.012)
    assert.equal(report.outside,0)
 }
},{width:1024,height:576})
