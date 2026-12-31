// A single piece of wire. The two tips continue the same sections as
// the body. On a crossing the later stroke rises and the earlier stroke
// keeps its place. The inscription can therefore be lifted, vertex for
// vertex, from the guard to the curved forehead and back to open air.
import {T,tau,PI,cos,sin,hypot,max,min,sqrt,smooth,vec,col} from './base'
import {sealProfile} from './starcase'

function centreline(points,n,low){
 const dots=points.map(([x,y])=>vec((x-127.5)*.002981,(127.5-y)*.002981,0))
 const path=new T.CatmullRomCurve3(dots)
 path.arcLengthDivisions=288
 const p=[],rise=[]
 for(let i=0;i<=n;i++)p.push(path.getPointAt(i/n))
 // Avoid cusps smaller than a wire gauge. Leave both tips unfiltered.
 for(let round=0;round<(low?1:2);round++){
    const tmp=p[0].clone()
    for(let k=1;k<n;k++){
       const {x,y}=p[k],v=.148
       p[k].x+=v*(tmp.x+p[k+1].x-2*x)
       p[k].y+=v*(tmp.y+p[k+1].y-2*y)
       tmp.set(x,y,0)
    }
 }
 const separation=low?.062:.047
 for(let i=0;i<=n;i++){
    const q=p[i]
    let lift=0
    for(let k=0;k<i-2;k++){
       const a=p[k],b=p[k+1],x=b.x-a.x,y=b.y-a.y
       const dx=q.x-a.x,dy=q.y-a.y
       const t=max(0,min(1,(dx*x+dy*y)/(x*x+y*y||1)))
       const d=hypot(dx-x*t,dy-y*t)
       if(d>.104)continue
       if(i-k<=(low?5:10)){
          const side=p[i-1]
          if(x*(q.x-side.x)+y*(q.y-side.y)>=0||d>.069)continue
          lift=max(lift,(separation+rise[k]*(1-t)+rise[k+1]*t)*(1-smooth(d,.015,.069)))
       }else lift=max(lift,(separation+rise[k]*(1-t)+rise[k+1]*t)*(1-smooth(d,.018,.104)))
    }
    rise.push(min(lift,.119))
    q.z=sealProfile(hypot(q.x,q.y))+.023+rise[i]
 }
 // Temper the vertical ramps as well as the planar turns.
 for(let step=0;step<2;step++){
    const prev=p[0].clone(),cur=vec()
    for(let i=1;i<n;i++){
       cur.copy(p[i])
       const s=low?.19:.212
       p[i].multiplyScalar(1-2*s).addScaledVector(prev,s).addScaledVector(p[i+1],s)
       prev.copy(cur)
    }
 }
 return p
}

export function formWire(points,low){
 const n=low?96:144,side=low?5:7,width=low?.0159:.0129
 const center=centreline(points,n,low)
 const direction=[],lengths=[],radius=[],N=[]
 const U=vec(),V=vec(),a=vec(),point=vec()
 const q=new T.Quaternion()
 // Angled parts are fitted at the bisecting plane. Limit the diameter
 // so its projection cannot pass the midpoint of either adjacent chord.
 for(let j=0;j<n;j++){
    const edge=center[j+1].clone().sub(center[j]),length=edge.length()
    if(length<1e-7)edge.copy(direction[j-1]||vec(0,1,0))
    else edge.divideScalar(length)
    lengths.push(length);direction.push(edge)
 }
 for(let j=0;j<=n;j++){
    const A=direction[max(0,j-1)],B=direction[min(n-1,j)]
    const t=A.clone().add(B)
    if(t.lengthSq()<1e-10)t.copy(B)
    t.normalize();N.push(t)
    const factor=sqrt(max(.0001,1-t.dot(A)**2))
    const step=min(lengths[max(0,j-1)],lengths[min(n-1,j)])
    let r=min(width,.39*step/factor)
    // Resolve close returns even when the first point is not a turn.
    for(let k=0;k<n;k++){
       if(k>j-3&&k<j+2)continue
       a.subVectors(center[j],center[k])
       const at=max(0,min(lengths[k],a.dot(direction[k])))
       r=min(r,.4*a.addScaledVector(direction[k],-at).length())
    }
    radius.push(max(.0014,r))
 }
 // Separate neighbouring profiles by each other's turn plane. At an
 // acute star point the adjacent sections must also taper before they
 // reach a nearly reversed tangent.
 for(let j=0;j<=n;j++){
    for(let k of [j-1,j+1])if(k>=0&&k<=n){
       const reach=Math.abs(a.subVectors(center[j],center[k]).dot(N[k]))
       const off=sqrt(max(.00001,1-N[j].dot(N[k])**2))
       radius[j]=min(radius[j],max(.00047,.812*reach/off))
    }
 }
 // Feather a taper across one extra ring. Do not re-expand a tight bend.
 for(let j=0;j<=n;j++)radius[j]=min(radius[j],(radius[j-1]??width)+.0064,(radius[j+1]??width)+.0064)
 const pos=[],indices=[],uv=[],color=[],line=[]
 const honey=col(0xffe7b2),tip=col(0xf7d28b)
 const end=[]
 function add(j,c,p,u){
    pos.push(p.x,p.y,p.z);line.push(j/n);uv.push(j/n,u)
    color.push(c.r,c.g,c.b)
 }
 function circle(j,rise,span,c){
    const base=pos.length/3
    for(let i=0;i<=side;i++){
       const angle=tau*(i%side)/side
       point.copy(center[j]).addScaledVector(N[j],rise)
         .addScaledVector(U,cos(angle)*span).addScaledVector(V,sin(angle)*span)
       add(j,c,point,i/side)
    }
    return base
 }
 function join(x,y){
    for(let i=0;i<side;i++)indices.push(x+i,x+i+1,y+i,x+i+1,y+i+1,y+i)
 }
 U.set(0,0,1)
 if(Math.abs(N[0].z)>.83)U.set(0,1,0)
 let last
 for(let j=0;j<=n;j++){
    if(j)U.applyQuaternion(q.setFromUnitVectors(N[j-1],N[j]))
    V.crossVectors(N[j],U).normalize()
    U.crossVectors(V,N[j]).normalize()
    const row=circle(j,0,radius[j],honey)
    if(j)join(last,row)
    if(!j||j===n)end.push({j,u:U.clone(),v:V.clone(),row})
    last=row
 }
 const bands=low?2:4
 for(let {j,u,v,row} of end){
    const sign=j?1:-1
    U.copy(u);V.copy(v)
    for(let i=1;i<bands;i++){
       const t=.5*PI*i/bands
       const next=circle(j,radius[j]*sign*sin(t),radius[j]*cos(t),tip)
       if(j)join(row,next);else join(next,row)
       row=next
    }
    const pole=pos.length/3
    add(j,tip,point.copy(center[j]).addScaledVector(N[j],sign*radius[j]),.5)
    for(let k=0;k<side;k++)if(j)indices.push(row+k,row+k+1,pole);else indices.push(row+k+1,row+k,pole)
 }
 const g=new T.BufferGeometry()
 for(let [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2],['line35',line,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(indices)
 // Smooth the duplicate UV seam. The vertex layout is also the
 // correspondence table used when animating the gift on the ferry.
 polishWire(g,side)
 return g
}
export function polishWire(g,side=7,a=vec(),b=vec()){
 g.computeVertexNormals()
 const normal=g.attributes.normal,step=side+1
 const rings=(normal.count-2)/step,cap=(rings-(side===7?145:97))/2
 for(let i=0;i<rings;i++){
    // The first cap's pole occurs between the two sets of cap rings.
    const k=i*step+(i>=rings-cap?1:0)
    a.fromBufferAttribute(normal,k).add(b.fromBufferAttribute(normal,k+side)).normalize()
    normal.setXYZ(k,a.x,a.y,a.z);normal.setXYZ(k+side,a.x,a.y,a.z)
 }
}
