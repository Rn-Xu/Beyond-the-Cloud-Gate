'use strict'
// Pairwise contacts of the four feelers, attachment continuity and the
// open cheek ports. All checks operate on the runtime vertex/index arrays.
const {inspect}=require('./meshquality.cjs')
const {cross}=require('./meshclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(let small of [false,true]){
 const {w,T,root,part,pose,positions,currentAt}=require('./kunrig.cjs')(small)
 const ports=root.userData.ports,h=part('云脊'),f=part('含光须')
 const H=h.geometry,F=f.geometry,original=F.index.array
 const errors=[],collisions={},first={},phases=long?512:24,steps=long?72:6
 const a=new T.Vector3(),q=a.clone(),v=a.clone(),u=a.clone()
 const fail=s=>{if(errors.length<12)errors.push(s)}
 let pairs=0,height=0,normal=0,shade=0,motion=0,rows=0,border=0,links=0
 const remap=new Map(),samples=[]
 const indexes=o=>[o.geometry,...w.ranges.filter(p=>p.o===o).map(p=>p.far)]
 function edges(g){
    const s=new Map(),idx=g.index.array
    for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
       const a=idx[i+j],b=idx[i+(j+1)%3],k=Math.min(a,b)*1048576+Math.max(a,b)
       s.set(k,(s.get(k)||0)+(a<b?1:-1))
    }
    return s
 }
 const faces=indexes(h).map(edges),tubes=indexes(f).map(edges)
 function borderSign(g,a,b){
    const k=Math.min(a,b)*1048576+Math.max(a,b)
    return (g.get(k)||0)*(a<b?1:-1)
 }
 for(const {hull,first:offset,rows:n} of ports){
    const N=hull.length
    for(let j=0;j<n;j++){
       const i=offset+(N+1)*j
       for(const key of ['position','normal','color']){
          if(!a.fromBufferAttribute(F.attributes[key],i).equals(q.fromBufferAttribute(F.attributes[key],i+N)))fail(['angular seam',key,i])
       }
       rows++
       remap.set(i+N,i)
    }
    for(let i=0;i<N;i++){
       const k=offset+i,b=hull[i],c=hull[(i+1)%N]
       const separation=key=>a.fromBufferAttribute(H.attributes[key],b).distanceTo(q.fromBufferAttribute(F.attributes[key],k))
       height=Math.max(height,separation('position'))
       normal=Math.max(normal,separation('normal'))
       shade=Math.max(shade,separation('color'))
       samples.push([a.fromBufferAttribute(H.attributes.position,b).clone(),q.fromBufferAttribute(F.attributes.position,k).clone()])
       for(const m of faces)for(const n of tubes){
          let x=borderSign(m,b,c),y=borderSign(n,k,k+1)
          if(Math.abs(x)!==1||x+y!==0)fail(['open edge',k,x,y])
          links++
       }
       border++
    }
 }
 if(ports.length!==4||height||normal||shade||!border||!rows)fail(['matched rim',height,normal,shade])
 for(let j=0;j<phases;j++){
    let t=.197+j*.793
    for(const [x,y] of samples){
       currentAt(x,t,h.material.userData.stream,u);currentAt(y,t,f.material.userData.stream,v)
       motion=Math.max(motion,u.distanceTo(v))
    }
 }
 if(motion>1e-8)fail(['different motion',motion])
 // Identical points split around a texture seam share one index for QA.
 const welded=new T.BufferGeometry()
 welded.setIndex(new T.BufferAttribute(original.map(i=>remap.get(i)??i),1))
 welded.setAttribute('normal',F.attributes.normal)
 // H35 replaces three overlapping sweeps with a continuous hull.
 // Extract lip triangles away from the four intended cheek welds.
 const band=new T.BufferGeometry(),mouth=[]
 const attr=H.attributes.position,source=H.index.array
 const shared=new Set(ports.flatMap(p=>p.hull))
 const inLip=i=>{
    const z=attr.getZ(i),x=Math.abs(attr.getX(i)),y=attr.getY(i)
    return z>2.318&&y<.024&&y>-.512&&
       ((z>=3.476&&z<=3.926)?(y<-.274&&y>-.351):true)
 }
 for(let i=0;i<source.length;i+=3){
    const ids=[source[i],source[i+1],source[i+2]]
    if(!ids.some(id=>shared.has(id))&&ids.every(inLip))mouth.push(...ids)
 }
 if(mouth.length<2000)fail(['lip sample',mouth.length])
 band.setIndex(mouth)
 const range=F.userData.ranges
 for(let j=0;j<steps;j++){
    const t=j===0?0:.301+j*.6591
    pose(t)
    const whisk=positions(f,t),rings=positions(part('须环'),t),lip=band.setAttribute('position',positions(h,t).attributes.position)
    const against=(key,a,b,A,B)=>{
       const r=cross(a,b,1,A,B)
       pairs+=r.pairs
       if(!r.hits)return
       collisions[key]=(collisions[key]||0)+1
       first[key]??=[t,r.hits,...r.where]
    }
    if(j===0||j===steps-1){
       const hull=positions(h,t),fades=positions(part('须根'),t)
       for(const port of ports){
          const r=range[port.d+':'+Number(port.low)]
          against('face',whisk,hull,[r[0]+6*port.hull.length,r[1]])
       }
       against('freckles',whisk,fades)
       against('setting',rings,hull)
       welded.setAttribute('position',whisk.attributes.position)
       const s=inspect((small?'compact ':'regular ')+t,welded)
       if(s.hits||s.invalid||s.collapsed||s.flips)fail(['geometry',t,s.hits,s.invalid,s.collapsed,s.flips])
    }
    for(let d of [-1,1]){
       against('upper/lower',whisk,whisk,range[d+':0'],range[d+':1'])
       against('pendant/lower',rings,whisk,undefined,range[d+':1'])
    }
    against('lips',whisk,lip)
    against('metal/lips',rings,lip)
 }
 const result={small,faces:faces.length,tubes:tubes.length,border,links,rows,phases,height,normal,shade,motion,steps,pairs,collisions,first,errors}
 console.log(JSON.stringify(result))
 if(check&&(errors.length||Object.keys(collisions).length))process.exitCode=1
}
