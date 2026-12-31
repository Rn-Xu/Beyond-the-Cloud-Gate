// Structural clearance of the miniature. Roof crests versus scenery,
// rolling pins versus the relief, ground and summit support at full size.
// Hinged/attached trim, beams, steps and brush deposits are intentional.
'use strict'
const assert=require('node:assert/strict')
const {load}=require('./incense34.cjs')
const {triangles,split,test}=require('./meshquality.cjs')
const {T,relief,unfold,widen,spill,letterPage}=load({base:'T',papersky:'relief,unfold,widen,spill',scrollpainting:'letterPage'})
function scan(low){
 const [ground,building]=relief(low)
 const submerged=[]
 let paper=Infinity,outer=Infinity,vertex=0
 const page=letterPage(),P=page.attributes.position
 // Interpolate the exact triangulation, not just the analytic wrinkle.
 const sample=(x,z)=>{
    const s=(x/.639+.5)*46,t=(.5-z/.456)*14
    const i=Math.floor(s),j=Math.floor(t),u=s-i,v=t-j,m=47*j+i
    return u+v<=1?P.getY(m)*(1-u-v)+P.getY(m+1)*u+P.getY(m+47)*v:P.getY(m+48)*(u+v-1)+P.getY(m+1)*(1-v)+P.getY(m+47)*(1-u)
 }
 const points=ground.attributes.position
 for(let j=0;j<points.count;j++){
    const x=points.getX(j),y=points.getY(j),z=points.getZ(j)
    for(let t of [.004,.24,.57,.82,1]){
       const h=.00414+t*y+.00079*(1-t)
       const gap=h-sample(x,z)
       if(gap<0&&submerged.length<3)submerged.push({x,y,z,h,gap,t})
       paper=Math.min(paper,gap)
       outer=Math.min(outer,Math.hypot(.359-Math.abs(x),h-.0599)-.057)
       vertex++
    }
 }
 const tr=triangles(ground)
 building.computeBoundingBox()
 const size=building.boundingBox.max.x
 let safe=Infinity
 const infrastructure=[]
 for(let tri of tr){
    const b=tri.box,u=b.min.x,v=b.max.x,z=b.min.z,w=b.max.z
    for(let d of [-1,1]){
       const x=d*.167,dx=Math.max(x-v,u-x),dz=Math.max(-.008-w,z+.008)
       const radius=Math.max(dx,dz)
       if(tri.idx<ground.userData.highEnd)safe=Math.min(safe,radius-size)
       else if(radius<=size+.012&&b.max.y>.031)infrastructure.push([d===1?1:0,radius,b.max.y])
    }
 }
 // Each intermediary animation frame. The recorded distance is a lower
 // bound from a rectangular enclosure spanning the whole eave. The
 // bottom doorstep is intentionally bonded to the bridge foundation.
 let clearance=Infinity,tested=0,closest=[],N=0
 for(let step=0;step<1248;step++){
    const e=step/120,e2=(step+1)/120,spillY=Math.max(spill(e),spill(e2))
    for(let k=0;k<2;k++){
       // The rise and the return are monotonic with a plateau longer
       // than the interval. Bound both ends, including the span between.
       const s=Math.min(unfold(e,k),unfold(e2,k)),upper=Math.max(unfold(e,k),unfold(e2,k))
       if(upper<=.002)continue
       ++N
       const fullWidth=widen(upper)*size,h=.031*spillY+.046*s
       for(let [side,radius,y]of infrastructure){
          if(side!==k)continue
          const gap=Math.max(radius-fullWidth,h-spillY*y)
          if(gap<clearance){clearance=gap;closest=[step,k,s,fullWidth,radius,h,y]}
          ++tested
       }
    }
 }
 const use=tr.filter(q=>q.box.max.y>.062),tree=split(use)
 const results=[]
 for(const d of [-1,1]){
    const tower=building.clone()
    tower.translate(d*.167,.031,-.008)
    const Tt=triangles(tower)
    function check(q,node,L){
       if(!q.box.intersectsBox(node.bounds))return
       if(node.tris){
         for(const r of node.tris){
            if(!r.box.intersectsBox(q.box))continue
            L.pairs++
            if(!test(q,r)&&!test(r,q))continue
            L.hits++
            if(L.at.length<4)L.at.push([r.idx,q.idx,...q.a.toArray().map(x=>+x.toFixed(4))])
         }
       }else{
         check(q,node.left,L);check(q,node.right,L)
       }
    }
    const L={d,hits:0,pairs:0,at:[]}
    // Above the bridge junction all contact with other scenery is unwanted.
    for(let q of Tt)if(q.box.min.y>.061)check(q,tree,L)
    results.push(L)
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3()
 const pines=[]
 for(let [x,y,z]of ground.userData.trees){
    let points=[]
    ray.origin.set(x,1,z)
    for(let q of tr){
      if(q.idx>=ground.userData.rockEnd)break
      if(ray.intersectTriangle(q.a,q.b,q.c,false,hit))points.push(+hit.y.toFixed(6))
    }
    pines.push({x,y,z,h:points,gap:points.length?+(y-Math.max(...points)).toFixed(6):null})
 }
 const faces=ground.index.count/3+2*building.index.count/3
 const info={low,faces,vertex,paper,outer,results,submerged,pines,safe,clearance,N,tested,closest}
 console.log(JSON.stringify(info))
 if(process.argv.includes('--check')){
    assert(paper>0&&paper<.001)
    assert(safe>.003&&clearance>.00022&&N>1700)
    assert(outer>.008)
    assert(!results.some(l=>l.hits))
    assert(pines.every(l=>l.gap!==null&&l.gap<.00001))
    assert(faces<(low?35400:54700))
 }
}
for(let q of [false,true])scan(q)
