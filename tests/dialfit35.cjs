'use strict'
// Bounds in the pivot frame. Intended contacts at the shafts, press-fit
// bushings and stone mounts are classified separately from swinging parts.
const assert=require('node:assert/strict'),{load}=require('./incense34.cjs')
const {smallDial,group,flat,T,vec}=load({base:'T,group,flat,vec',westdial:'smallDial'})
function make(compact=false){
 const w={compact,pal:{light:flat()},actors:[],maps:{glow:new T.Texture()},dark:{value:0},masonry:[]}
 const s={w,p:group(null)}
 smallDial(s,0,0,0)
 w.pocketSky.sky=w.dark
 return w.pocketSky
}
function stats(g,policy){
 const v=g.attributes.position,idx=g.index.array
 const tri=new T.Triangle(),O=vec(),P=vec()
 let min=10,max=0,top=-2,bot=2,breadth=0,flat=0,count=0
 for(let j=0;j<idx.length;j+=3){
   const verts=[tri.a,tri.b,tri.c]
   verts.forEach((a,k)=>a.fromBufferAttribute(v,idx[j+k]))
   if(policy&&!policy(verts))continue
   const small=tri.getArea()<1e-13
   if(small)flat++
   const d=tri.closestPointToPoint(O,P).length()
   if(!small)min=Math.min(min,d)
   for(let p of verts){
      max=Math.max(max,p.length())
      breadth=Math.max(breadth,Math.hypot(p.x,p.z))
      top=Math.max(top,p.y)
      bot=Math.min(bot,p.y)
   }
   count++
 }
 return {min,max,top,bot,breadth,flat,count}
}
function audit(compact=false){
 const q=make(compact)
 const {layers:ys,pearl:g,base}=q,anchor=vec(0,.793,0)
 const cast=[...ys,g,base].map(u=>stats(u.geometry))
 // Pins commute with the joint rotation. Points outside the 36 mm radius
 // around each bearing cannot be a contact on its support pin.
 const outside=(axis)=>v=>!v.every(p=>Math.hypot(p.z,p[axis])<.036)
 const shells=ys.map((u,i)=>stats(u.geometry,outside(i===1?'x':'y')))
 const gap=shells.map((s,i)=>s.min-cast[i+1].max)
 const anchorGap=.793+cast[0].bot-stats(base.geometry,v=>!v.every(p=>Math.hypot(p.x,p.z)<.058)).top
 const m=.608-Math.max(cast[0].breadth,cast[1].max)
 const rest=.793-Math.max(-cast[0].bot,cast[1].max)
 const support=stats(base.geometry)
 let miss=0,yaw=0,worst=0,prior
 const origin=vec(),point=vec()
 for(let k=0;k<=4320;k++){
    const t=k/120
    if([132,318,361,382,420,842,1016,1136,1563].includes(k))q.wind(t)
    q.sky.value=.5+.5*Math.cos(.57*t)
    q.move(t);q.root.updateMatrixWorld(true)
    let poses=[]
    for(let [i,u]of [...ys,g].entries()){
       const axis=i%2?vec(1,0,0):vec(0,1,0)
       const matrix=u.matrixWorld,parent=u.parent.matrixWorld
       const a=axis.clone().transformDirection(matrix),b=axis.clone().transformDirection(parent)
       yaw=Math.max(yaw,a.distanceTo(b))
       u.getWorldPosition(point);origin.copy(anchor);q.root.localToWorld(origin)
       miss=Math.max(miss,point.distanceTo(origin))
       poses.push(u.quaternion.clone())
       if(prior)worst=Math.max(worst,u.quaternion.angleTo(prior[i]))
    }
    prior=poses
 }
 return {compact,faces:cast.reduce((s,x)=>s+x.count,0),flat:cast.reduce((s,x)=>s+x.flat,0),gap,anchorGap,rest,wall:m,ground:support.bot,miss,yaw,worst,cast,shells}
}
module.exports={make,stats,audit}
if(require.main===module)for(let compact of [false,true]){
 const q=audit(compact)
 console.log(JSON.stringify(q))
 if(process.argv.includes('--check')){
    assert(q.miss<1e-6&&q.yaw<1e-6&&q.worst<.19)
    assert(!q.flat&&q.gap.every(g=>g>.007))
    assert(q.anchorGap>.014&&q.wall>.033&&q.rest>.19&&Math.abs(q.ground)<1e-7)
 }
}
