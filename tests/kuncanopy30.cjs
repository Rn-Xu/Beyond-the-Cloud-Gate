// Cache a conservative top atlas for the maple, including a buffer for
// wind and individual leaves. Intersect it with the whole animal, not
// just the camera or the line described by the saddle.
const fs=require('node:fs'),{strict:assert}=require('node:assert')
const small=process.argv.includes('--mobile'),read=process.argv.includes('--cache')
const file='work/probe/canopyFlight'+(small?'-m':'')+'.json'
function sample(){
 const {w,T,j,boat,quays,root,part,currentAt}=require('./kunrig.cjs')(small)
 const {rows,N,S,X,Z,top,tris}=JSON.parse(fs.readFileSync(file,'utf8'))
 const map=Float32Array.from(rows)
 const groups=new Map(),p=new T.Vector3(),q=new T.Vector3()
 for(let name of ['云脊','垂天双翼','双叶尾鳍','双垂穗','含光须','流霞织锦']){
    const m=part(name),pos=m.geometry.attributes.position
    const vox=new Map()
    for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i)
       const key=Math.floor(p.x*7)*1e4+Math.floor(p.z*7)
       if(!vox.has(key)||vox.get(key).y>p.y)vox.set(key,p.clone())
    }
    groups.set(name,{mode:m.material.userData.stream,points:Array.from(vox.values())})
 }
 // Chebyshev distance is a lower bound on planar separation. The
 // atlas itself already includes wind, leaf reach and a half-cell.
 const pad=78,K=N+2*pad,field=new Uint16Array(K*K).fill(1000)
 for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(map[z*N+x]>0)field[(z+pad)*K+x+pad]=0
 for(let k=1;k<K-1;k++)for(let i=1;i<K-1;i++){
    const p=k*K+i
    field[p]=Math.min(field[p],1+Math.min(field[p-K],field[p-1],field[p-K-1],field[p-K+1]))
 }
 for(let k=K-2;k>0;k--)for(let i=K-2;i>0;i--){
    const p=k*K+i
    field[p]=Math.min(field[p],1+Math.min(field[p+K],field[p+1],field[p+K+1],field[p+K-1]))
 }
 const hardest={},near={},worst={},horizontal={}
 let samples=0,margin=100
 let checks=0,total=0
 for(let k=0;k<2;k++)for(let v=0;v<2;v++){
    const quay=quays[k]
    boat.update(j.pos,0,true)
    j.t=1.722+.837*k+1.784*v
    j.vr=v===1
    j.pos.set(89,quay.y+j.eyeH,quay.z-quay.dir*1.161)
    assert.ok(boat.summon(k))
    boat.update(j.pos,5,false)
    w.interests.find(j=>j.key==='board-'+k).use()
    assert.ok(boat.aboard)
    while(boat.aboard){
       const dt=1/40
       j.t+=dt
       boat.update(j.pos,dt,false)
       const z=root.position.z
       if(z<Z-11||z>Z+N*S+11||root.position.y>top+4.814)continue
       root.updateMatrix()
       total++
       for(let [key,{points,mode}] of groups){
          for(let r of points){
             currentAt(r,j.t,mode,q)
             q.applyMatrix4(root.matrix)
             const x=Math.floor((q.x-X)/S),z=Math.floor((q.z-Z)/S)
             if(x>=1-pad&&z>=1-pad&&x<N+pad-1&&z<N+pad-1){
                const distance=Math.max(0,field[(z+pad)*K+x+pad]-1)*S
                if(distance<(horizontal[key]??101))horizontal[key]=distance
                margin=Math.min(margin,distance);samples++
             }
             if(x<0||z<0||x>=N||z>=N)continue
             const gap=q.y-map[z*N+x]
             if(gap>40)continue
             if(gap<(hardest[key]??100)){
                hardest[key]=gap
                worst[key]=[k,v,j.t,...r.toArray(),...q.toArray()].map(x=>+x.toFixed(3))
             }
             if(gap<0)near[key]=(near[key]||0)+1
             checks++
          }
       }
    }
 }
 console.log({small,N,top,tris,total,samples,margin,horizontal,overhead:checks,near,hardest,worst})
 if(process.argv.includes('--check')&&(!samples||margin<.588||Object.values(hardest).some(k=>k<=.136)))process.exitCode=1
}
if(read)sample()
else require('./browser.cjs')(async page=>{
 const data=await page.evaluate(()=>{
   const {w,j,T}=dev
   j.start('play')
   const {body,crown}=w.stag.s.autumn
   const X=69,Z=10,S=.281,N=136
   const rows=new Float32Array(N*N).fill(-100)
   let top=-100,tris=0
   const p=new T.Vector3()
   for(let o of [body,crown]){
      o.updateWorldMatrix(true,false)
      const g=o.geometry,idx=g.index.array,P=g.attributes.position
      const vertices=Array.from({length:P.count},(_,i)=>p.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld).clone())
      const pad=o===crown?.736:.329
      for(let i=0;i<idx.length;i+=3){
         const a=vertices[idx[i]],b=vertices[idx[i+1]],c=vertices[idx[i+2]]
         const hi=Math.max(a.y,b.y,c.y)+pad
         if(hi<16)continue
         tris++
         const x0=Math.floor((Math.min(a.x,b.x,c.x)-pad-X)/S),x1=Math.floor((Math.max(a.x,b.x,c.x)+pad-X)/S)
         const z0=Math.floor((Math.min(a.z,b.z,c.z)-pad-Z)/S),z1=Math.floor((Math.max(a.z,b.z,c.z)+pad-Z)/S)
         for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(x>=0&&z>=0&&x<N&&z<N)rows[z*N+x]=Math.max(hi,rows[z*N+x])
         top=Math.max(top,hi)
      }
   }
   return {rows:Array.from(rows),N,S,X,Z,top,tris}
 })
 fs.writeFileSync(file,JSON.stringify(data))
 sample()
},{mobile:small,width:small?795:1280,height:small?448:720})
