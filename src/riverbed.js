// The He and the Luo — two independent gravel fields, laid on the actual
// tessellated water beds. Position and contact lighting use the same sample.
// A footprint is reserved before geometry is made. No invisible colliders.
import {T,PI,tau,sin,cos,abs,hypot,sqrt,pow,clamp,smooth,lerp,min,max,floor,rng,vec,col,WHITE,Batch,mesh,surface} from './base'
import {weld} from './craft'
import {soilProbe} from './plantground'
import {driftGlass,paintGravel} from './riverlight'
import {pierMap} from './riversill'

const hues=[0x59746d,0xb9a792,0x8b9d87,0x394b4f,0x778983,0xd1b785,0x755549,0x647890]
const weedTints=[[0x183d33,0x709b43,0xb0bd64],[0x143834,0x388259,0x88b87b],
   [0x22372a,0x92964e,0xc58d54],[0x13352e,0x4d9051,0x96bc5e]]
const footing=(x,z,d)=>hypot(x-d.x,z-d.z)
function occupied(x,z,r,placed){
 for(let b of placed)if(footing(x,z,b)<r+b.foot+.007)return true
 return false
}
// Only the gently sloping gravel fields carry these plants. Keep the brass
// edges of the stair treads, grotto, lamp bases and walkable shaft clear.
function open(id,x,z,r,inWell){
 const a=abs(x)
 if(id===2){
    if(z< -6.38+r&&a<2.51+r)return false
    if(z>3.265-r&&z<5.027+r&&a<4.061+r)return false
    if(abs(a-5.345)<.742+r&&z> -5.511-r&&z< -2.566+r)return false
    if(z< -3.822+r&&a<1.231+r)return false
 }else{
    if(inWell(x,z,r+.316)||a<3.07&&abs(z)<3.884)return false
    if(z>7.268-r&&a<5.13+r||a<1.34+r&&z< -5.025+r)return false
    if(abs(a-6.095)<.886+r&&z> -4.982-r&&z<3.197+r)return false
 }
 return abs(z+1.31)>1.52+r&&(z<0||a>1.934+r)
}
function scatter(pond,bed,inWell){
 const {r,center,level,id,compact}=pond,roll=rng(20836+id)
 const clusters=[]
 // Keep the original seeds and positions of the prominent clumps. Mesh
 // resolution and the number of ribs are independent of this layout.
 for(let i=0;i<(compact?73:134);i++){
    const a=roll(0,tau),d=roll(2.68,r-.51),x=sin(a)*d,z=cos(a)*d+center
    if(id===3&&inWell(x,z,.518))continue
    if(id===2&&z< -6.515&&abs(x)<2.32||abs(x)<2.15&&z>0||abs(z+1.31)<1.68||id===3&&d<4.58)continue
    const q={x,z,key:i,stones:[],grass:[]}
    for(let j=0;j<(compact?3:6);j++){
       const X=x+roll(-.42,.42),Z=z+roll(-.44,.44),y=bed(id,X,Z)
       const s=roll(.035,.193)*(j===0?1.24:.71)
       if(y<level-.19)q.stones.push({x:X,z:Z,size:s,pick:floor(roll(0,6)),tilt:roll(-.28,.28),a:roll(-3,3),skew:roll(-.4,.4)})
    }
    clusters.push(q)
    if(i%3===0||abs(x)<1.34)continue
    const y=bed(id,x,z)
    for(let j=0;j<(compact?4:7);j++){
       const ang=roll(0,tau),k=roll(.22,.86),H=min(level-y-.08,roll(.18,.646)+(i%4===1?.301:0))
       if(H>.16)q.grass.push({ang,k,H,shade:roll(.72,1.212)})
    }
 }
 return clusters
}
function plantings(pond,bed,inWell,hit){
 const {id,level}=pond,tussocks=[],stones=[],fields=scatter(pond,bed,inWell)
 const placed=pierMap(id).map(([x,z])=>({x,z,foot:.322}))
 if(id===2)for(let x of [-5.361,4.826])placed.push({x,z:-5.873,foot:.634})
 const supports=placed.slice()
 for(const item of fields){
    const {x,z,grass}=item
    if(grass.length<3||!open(id,x,z,.139,inWell)||occupied(x,z,.159,placed))continue
    const base=hit(x,z)
    if(!base||base.y>level-.348||base.n<.66)continue
    const berth=min(...supports.map(q=>footing(x,z,q)-q.foot))
    if(berth<.307)continue
    const root={...item,y:base.y,foot:.111,berth}
    tussocks.push(root);placed.push(root)
 }
 // Set the largest pebbles first. Settle their long axis downhill and
 // try nearby pockets instead of piling several stones on the same spot.
 const jitter=rng(9431+id)
 const plans=fields.flatMap(q=>q.stones).sort((a,b)=>b.size-a.size)
 for(let plan of plans){
    const {size,pick,a}=plan,foot=size*(1.102+.093*cos(4*a))
    for(let j=0;j<7;j++){
       const phi=j*2.39996+a,k=j?(.103+.123*sqrt(j)):0
       const x=plan.x+k*sin(phi),z=plan.z+k*cos(phi)
       if(!open(id,x,z,foot,inWell)||occupied(x,z,foot,placed))continue
       const base=hit(x,z)
       if(!base||base.n<.754||base.y>level-max(.154,size*.971))continue
       const rx=foot*.939,rz=size*jitter(.614,.844),h=size*jitter(.336,.653),seed=jitter(0,10)
       const tintId=pick===5?jitter()>.5?6:5:jitter()>.884?7:pick
       const stone={x,y:base.y,z,rx,rz,h,size,seed,a,tintId,foot,n:base.normal}
       placed.push(stone);stones.push(stone)
       break
    }
 }
 return {tussocks,stones}
}
function cobble(b,q,compact,grids,lanes){
 const {x,y,z,rx,rz,h,size,seed,a,n,tintId}=q
 const tilt=new T.Quaternion().setFromUnitVectors(vec(0,1,0),n)
 const N=size>.148?compact?13:23:size>.078?compact?9:15:compact?7:10
 const D=size>.148?compact?8:13:size>.078?compact?7:10:compact?5:7
 const shade=col(hues[tintId]),ph=seed*.523
 const P=vec(),c=cos(a),s=sin(a)
 const geom=surface(N,D,(u,v,i,j)=>{
    const r=tau*(i%N)/N,cur=PI*(v-.5)
    const factor=1+.042*cos(r*3+ph)+.032*sin(r*4+ph*5)+.024*sin(2*r+v*3+ph)
    const flat=pow(max(0,cos(cur)),.918)
    const band=sin(cur)
    const ring=j===0||j===D?0:factor*flat
    const U=rx*(sin(r)*ring+.061*band),V=rz*(cos(r)*ring+.107*band)
    const relief=.042*sin(3*r+ph)*cos(cur*4-.13)+.08*sin(r+ph)
    const k=h*(band*(1.016-.059*band*band)+relief*ring+.033)
    P.set(c*U+s*V,k,c*V-s*U).applyQuaternion(tilt)
    const C=shade.clone().multiplyScalar((.336+.711*smooth(band,-.147,.914))*(1+ring*.089*cos(4*r+ph)))
    return [x+P.x,y+P.y,z+P.z,U/rx*.491+band*.236,V/rz*.416+band*.581,C]
 })
 // Keep a single triangle per sector at each polar fan.
 const a0=geom.index.array,idx=new Uint16Array(a0.length-6*N)
 let size0=0
 for(let k=0;k<a0.length;k+=3){
    if(k<6*N&&k%6===0||k>=a0.length-6*N&&k%6===3)continue
    idx[size0++]=a0[k];idx[size0++]=a0[k+1];idx[size0++]=a0[k+2]
 }
 geom.setIndex(new T.BufferAttribute(idx,1))
 geom.computeBoundingBox()
 for(let {area,strips} of lanes){
    if(!area.intersectsBox(geom.boundingBox))continue
    if(strips.some(row=>row.intersectsBox(geom.boundingBox)))return false
 }
 const normal=geom.attributes.normal
 for(let i=0;i<=N;i++){
    normal.setXYZ(i,-n.x,-n.y,-n.z)
    normal.setXYZ(D*(N+1)+i,n.x,n.y,n.z)
 }
 const from=b.n
 b.add(weld(geom,N),WHITE,1+.081*seed)
 grids.push({from,n:N,m:D,stone:true})
 q.from=from;q.end=b.n
 return true
}
function ribbon(b,q,pond,grids){
 const {x,y,z,grass,key}=q,{compact,id,level}=pond
 const count=grass.length
 const type=key%5===1?2:key%3===2?1:key%4===2?3:0
 const [shade,middle,light]=weedTints[type].map(col)
 const seed=rng(341+key*1147+id*281)
 q.from=b.n
 for(let j=0;j<count;j++){
    const t=grass[j],turn=j/count,ang=tau*turn+key*2.111+.184*sin(t.ang*2)
    const dx=sin(ang),dz=cos(ang),phase=seed(0,tau)
    const W=seed(.0104,.0259)*(type===2?1.091:type===1?.719:.862)
    const outward=lerp(.147,.508,t.k)+.048*cos(3.881*j)
    const curl=seed(.96,3.48)*(j%2?1:-1),twirl=seed(.65,1.666)
    let H=min(level-y-.114,t.H*(type===2?.941:1.051))
    // The koi take a short dive to yield to a passing foot. The tallest
    // leaves grow outside that lane, shorter rosettes stay below the fins.
    if(id===2){
       const edge=hypot((abs(x)-4.006)/1.37,(z-2.215)/1.171)
       const ceiling=lerp(-.498,-.081,smooth(edge,1.133,1.796))
       H=min(H,max(.152,ceiling-y))
    }
    if(H<.14)continue
    const rows=compact?10:H>.37?18:14,cols=compact?4:6
    // Build a transported width frame. Turning a fixed XZ strip alone
    // can flip the centre crease when a curled tip becomes horizontal.
    const points=[]
    const loose=min(1,max(.127,q.berth-.254)/(outward*H*1.49+.168*H+.029))
    for(let k=0;k<=rows;k++){
       const v=k/rows,t0=v**1.59,fade=sin(v*PI)
       const travel=loose*H*(outward*(.931*t0+.559*v)+.047*sin(v*4.552+phase)*fade)+.024
       const lateral=loose*H*v*(.106*sin(v*6.137+phase)+.067*twirl*sin(t0*3.774+phase))
       const lift=H*(v-.113*t0+.082*sin(2.79*v)*v+.028*sin(v*4.521+phase)*v)
       points.push(vec(x+dx*travel+dz*lateral,y-.036+lift,z+dz*travel-dx*lateral))
    }
    const U=vec(dz,0,-dx),V=vec(),last=vec(),axis=vec(),p=vec()
    const rotate=new T.Quaternion(),dir=vec()
    const g=surface(cols,rows,(u,v,i,k)=>{
       if(i===0){
          axis.subVectors(points[min(rows,k+1)],points[max(k-1,0)]).normalize()
          if(k===0)U.addScaledVector(axis,-axis.dot(U)).normalize()
          else U.applyQuaternion(rotate.setFromUnitVectors(last,axis))
          last.copy(axis)
          dir.copy(U).applyAxisAngle(axis,.155+v*curl+.277*sin(phase+v*5.32))
          V.crossVectors(dir,axis).normalize()
       }
       const radius=.044+.856*pow(max(0,sin(PI*pow(v,1.086))),.487)
       const h=2*u-1,fold=1-h*h
       const vein=1-abs(h)
       const span=h*W*radius*(1+.074*sin(v*24.11+phase))
       const ridge=(fold*.291+vein**6*.124+.076*sin(v*21.53+h*1.437+phase)*h*h)*W*radius
       p.copy(points[k]).addScaledVector(dir,span).addScaledVector(V,ridge)
       const C=shade.clone().lerp(middle,smooth(v,.047,.59)).lerp(light,.817*smooth(v,.352,1))
       C.multiplyScalar(t.shade*(.643+.446*v+.167*vein**5+.147*sin(v*2.17+phase)))
       return [p.x,p.y,p.z,u,v,C]
    })
    const first=b.n
    b.add(g,WHITE,2+type+.113*phase)
    grids.push({from:first,n:cols,m:rows,stone:false})
 }
 q.end=b.n
}
// Bound the whole deformation over time before placing a stone. The
// shader limits horizontal wind to .070, wake to .143 and dip to .082,
// weighted by v². Bounding the connecting strip includes both triangles.
function waterLane(b,{from,n,m}){
 const strips=[],area=new T.Box3(),p=vec(),a=b.pos
 let before
 for(let j=0;j<=m;j++){
    const R=(j/m)**2,row=new T.Box3()
    for(let k=0;k<=n;k++){
       const i=3*(from+j*(n+1)+k)
       row.expandByPoint(p.set(a[i]-.222*R,a[i+1]-.084*R,a[i+2]-.222*R))
       row.expandByPoint(p.set(a[i]+.222*R,a[i+1],a[i+2]+.222*R))
    }
    area.union(row)
    if(before)strips.push(before.union(row))
    before=row
 }
 return {area,strips}
}
export function sediment(pond,ground,bed,inWell){
 const proxy=mesh(null,ground,new T.MeshBasicMaterial({side:T.DoubleSide}))
 proxy.name='河床 '+pond.id
 const sample=soilProbe(proxy,.694)
 const start=vec()
 const plants=plantings(pond,bed,inWell,(x,z)=>{
    const ray=sample(start.set(x,pond.level+1,z))
    if(!ray)return null
    const n=ray.face.normal.clone()
    if(n.y<0)n.negate()
    return {y:ray.point.y,n:n.y,normal:n}
 })
 const b=new Batch(),grids=[]
 for(const q of plants.tussocks)ribbon(b,q,pond,grids)
 const lanes=grids.map(item=>waterLane(b,item))
 plants.stones=plants.stones.filter(q=>cobble(b,q,pond.compact,grids,lanes))
 const g=b.geo()
 return {...plants,g,grids}
}
export function plantRiver(s,info,ground,bed,inWell){
 const {b,p,w,data:{id}}=s,pond={...info,id,compact:w.compact}
 const data=sediment(pond,ground,bed,inWell)
 b.lakeFinish=paintGravel(w,p,pond,data)
 const {material,ripples}=driftGlass(w,pond)
 const o=mesh(p,data.g,material)
 o.name=id===2?'水底 · 青荇与溪玉':'星潭 · 流苏与砂砾'
 o.updateWorldMatrix(true,false)
 const g=o.geometry
 g.computeBoundingBox();g.boundingSphere.radius+=.27
 const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.273)
 o.userData.windRange=.27
 ;(w.stageCells??=[]).push({o,bounds,reflect:id===2})
 ;(w.inlets??=[]).push({o,bounds,grids:data.grids})
 if(id===2)w.carpWake=ripples
 w.actors.push(({pos})=>{
    o.visible=bounds.distanceToPoint(pos)<46
    ripples[0].set(pos.x-p.position.x,0,pos.z-p.position.z,
       w.journey.bathing?.id===id&&!w.journey.fly?1:0)
 })
 if(__DEBUG__)(w.gravel??={})[id]={o,bounds,data,ripples,ground}
}
