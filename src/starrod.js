// An articulated bamboo outrigger. The three poses preserve the arc
// length of the culm as the tip bends. The line starts in its last guide.
import {T,Batch,group,vec,col,glow,lit,flat,mesh,surface,tint,sin,cos,PI,half,tau,lerp,smooth,clamp,max,min,WOOD} from './base'
import {gilt,wire,teal,bronze,malachite,pair,turn,leafRelief,lotusBoss} from './craft'
import {ivory,cyan,navy,green,timber,ash,red,ebony,sun,kingfisher,rope,breadth} from './boatyard'

const silk=0xf69731,lacquer=0xad2924,pale=0xceecaf,brass=0xe29b38,ink=0x123047
const length=2.942,eye=.0398
const postZ=1.312,postX=breadth(postZ)-.167,postY=1.265
const accent=0x129b97
const turnZ=(b,color,z,s,t,h=0,x=0,y=0,n=22)=>b.rod(color,[x,y,z],[x,y,z+s],t,h||t,0,n)

function bamboo(){
 const b=new Batch()
 // Raised nodes and paired varnished bindings become lighter towards the tip.
 const rings=[0,.513,.967,1.382,1.762,2.11,2.392,2.618,2.781,length]
 const width=x=>.0123+.0364*(1-x/length)**1.244
 for(let i=1;i<rings.length;i++){
    const x=rings[i-1],X=rings[i],R=width(x),r=width(X)
    const tube=(c,j,k,a,d=a)=>b.rod(c,[j,0,0],[k,0,0],a,d,0,12)
    tube(i%2?0xd77c28:0xdf8a31,x,X,R,r)
    tube(0x9e4416,X-1.2*r,X-.62*r,1.142*r,1.17*r)
    tube(brass,X-.65*r,X+.19*r,1.305*r,1.256*r)
    tube(wire,X-.32*r,X-.047*r,1.352*r)
    for(let a of [.514,1.053,2.859,3.948,5.533]){
       b.rod(a>3.55?0x9c441e:0xffc654,
          [x,R*cos(a),R*sin(a)],[X,r*cos(a),r*sin(a)],.00181,.00092,0,4)
    }
    const knot=Math.min(3.349*r,(X-x)*.36)
    tube(i%2?malachite:lacquer,x+.49*R,x+.49*R+knot,1.14*R,1.143*R)
    for(let f of [.04,.184,.894]){
       const n=x+.49*R+knot*f
       tube(f<.16?ivory:sun,n,n+.107*R,1.185*R)
    }
    const Y=-r-eye
    if(i===1||i===3||i===5||i===7||i===8||i===9){
       b.ring(gilt,X,Y,0,.0185,.00498,0,half,0,12,5)
       b.rod(bronze,[X-.031,-r,0],[X,Y+.018,0],.00733,.00513,0,6)
       b.rod(wire,[X-.004,-r,0],[X,Y+.018,0],.008,.00536,0,6)
    }
 }
 for(let i=1;i<rings.length;i++){
    const pin=x=>[x,-width(x)-eye,0]
    b.rod(cyan,pin(rings[i-1]),pin(rings[i]),.0039,.0038,0,5)
 }
 const g=b.geo()
 // Store a bend as an absolute target. A quadratic change of the tangent
 // gives a stiff heel. Integrate cos(t²) and sin(t²) at the vertex.
 function arc(x,y,a,out){
    let q=a*(x/length)**2,k=q*q
    return out.set(x*(1-k/10+k*k/216-k*k*k/9360)+y*sin(q),
      -x*q*(1/3-k/42+k*k/1320-k*k*k/75600)+y*cos(q),0)
 }
 const temp=vec(),e=length,Y=-width(length)-eye
 const tips=[vec(e,Y,0)]
 g.morphAttributes.position=[]
 g.morphAttributes.normal=[]
 for(let a of [.641,1.282]){
    tips.push(arc(e,Y,a,vec()))
    const p=g.attributes.position.clone(),n=g.attributes.normal.clone()
    for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),v=n.getX(i),w=n.getY(i)
       const q=a*(x/e)**2
       arc(x,y,a,temp)
       p.setXY(i,temp.x,temp.y)
       n.setXY(i,v*cos(q)+w*sin(q),w*cos(q)-v*sin(q))
    }
    g.morphAttributes.position.push(p)
    g.morphAttributes.normal.push(n)
 }
 g.computeBoundingSphere();g.computeBoundingBox()
 return {g,tips}
}

function fitting(parent,material){
 const base=new Batch(),pivot=group(parent)
 turn(base,0,-.373,0,[
    [0,.119,bronze],[.022,.132,gilt],[.055,.117,green],[.157,.086,navy],
    [.187,.107,gilt],[.22,.095,teal],[.254,.147,sun],[.276,.152,wire],[.298,.151,green],[.312,.141,navy]
 ],24)
 base.cyl(malachite,0,-.066,0,.141,.012,.136,0,24)
 for(let d of pair){
    base.box(teal,0,-.012,d*.092,.167,.111,.067)
    turnZ(base,gilt,d*.089,d*.049,.091,.081,0,0,22)
    turnZ(base,green,d*.127,d*.022,.065,.064,0,0,21)
    turnZ(base,kingfisher,d*.143,d*.018,.047,.027,0,0,14)
 }
 base.draw(parent,material)
 const handle=new Batch()
 const grip=(c,x,l,r,s=r)=>handle.rod(c,[x,0,0],[x+l,0,0],r,s,0,16)
 grip(timber,-.548,.551,.047,.064)
 grip(gilt,-.584,.068,.058,.055)
 grip(teal,-.564,.043,.059,.063)
 grip(sun,-.511,.294,.05,.059)
 const twine=[]
 for(let j=0;j<=135;j++){
    let r=.05+.01*j/135,a=tau*j/9
    twine.push([-.508+j*.00214,cos(a)*r,sin(a)*r])
 }
 handle.tube(ash,twine,.0074,144,5)
 for(let i=0;i<4;i++){
    let x=-.232+i*.043
    grip(i===1?teal:gilt,x,.042,.066,.0625)
    grip(i===2?wire:0x8f3e24,x,.004,.068)
 }
 handle.egg(kingfisher,-.584,0,0,.036,.047,.047,0,13)
 // The winch frame and spindle are fixed to the moving butt section.
 for(let d of pair){
    handle.rod(bronze,[-.204,0,0],[-.154,-.116,d*.035],.023,.027,0,8)
    handle.rod(gilt,[-.154,-.116,d*.031],[-.126,-.148,d*.075],.026,.021,0,8)
 }
 handle.draw(pivot,material)
 const b=new Batch()
 turnZ(b,navy,-.071,.142,.086,.086)
 for(let d of pair){
    turnZ(b,brass,d*.041,d*.034,.114,.127)
    b.ring(wire,0,0,d*.076,.122,.007,0,0,0,29)
    turnZ(b,green,d*.073,d*.014,.111,.107)
    for(let i=0;i<9;i++){
       let a=tau*i/9
       b.rod(gilt,[0,0,d*.09],[.101*cos(a),.101*sin(a),d*.09],.008,.0056,0,7)
    }
    turnZ(b,bronze,d*.088,d*.023,.035,.026)
 }
 b.rod(gilt,[0,0,-.109],[-.112,.059,-.126],.013,.015,0,8)
 turnZ(b,red,-.126,-.056,.026,.019,-.112,.059,9)
 b.egg(wire,-.112,.059,-.181,.023,.023,.011,0,10)
 for(let i=0;i<6;i++)b.ring(i%2?pale:ivory,0,0,-.037+.014*i,.089,.0091,0,0,0,24,5)
 const wheel=b.draw(pivot,material)
 wheel.position.set(-.106,-.164,0)
 return {pivot,wheel}
}

function dial(root,mat){
 const rim=new Batch(),face=group(root,-.187,-.211,-.295)
 face.rotation.set(-.314,-2.103,0,'YXZ')
 const hanger=new Batch()
 hanger.rod(gilt,[0,-.217,0],[-.162,-.292,-.263],.046,.026,0,11)
 hanger.rod(teal,[-.094,-.232,-.074],[-.175,-.138,-.267],.032,.026,0,11)
 hanger.draw(root,mat)
 turnZ(rim,teal,-.056,.059,.163,.196,0,0,35)
 turnZ(rim,navy,0,.007,.18,.18,0,0,35)
 for(let [r,w,col] of [[.191,.011,gilt],[.18,.0043,wire],[.124,.006,brass],[.037,.0037,gilt]])
    rim.ring(col,0,0,.009,r,w,0,0,0,42,5)
 const start=-2.147,arc=4.294
 for(let i=0;i<=26;i++){
    const u=i/26,a=start+u*arc
    const r=i%5?.091:.079
    rim.rod(u>.783?0xff5c30:u>.622?0xffbc41:cyan,[r*sin(a),r*cos(a),.012],[.118*sin(a),.118*cos(a),.012],.004,.0048,0,5)
    const h=.15
    rim.egg(0x14394c,sin(a)*h,cos(a)*h,.012,.0118,.0118,.0064,0,6)
 }
 rim.egg(kingfisher,0,0,.032,.026,.026,.022,0,14)
 rim.draw(face,mat)
 const b=new Batch()
 b.rod(ivory,[0,-.027,.023],[0,.107,.031],.013,.002,0,7)
 b.egg(brass,0,-.03,.023,.019,.021,.01,0,10)
 const needle=b.draw(face,flat(0xffffff,{vertexColors:true}))
 const g=new T.RingGeometry(.139,.162,72,1,half-start-arc,arc)
 const meter=mesh(face,g,flat(0xffd44c),0,0,.022)
 const warning=mesh(face,new T.TorusGeometry(.197,.0071,6,48),flat(0xff442b),0,0,.011)
 return (t,k,f,lit)=>{
    needle.rotation.z=-start-k*arc
    meter.geometry.setDrawRange(meter.geometry.index.count-Math.round(f*72)*6,Math.round(f*72)*6)
    warning.visible=lit&&k>.757
    warning.material.color.setHex(0xff3117).lerp(col(0xffad4c),.43+.38*cos(23*t))
 }
}

function thread(root){
 const n=23,m=6,g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((n+1)*m*3),3),indices=[]
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=i*m+j,b=i*m+(j+1)%m
    indices.push(a,a+m,b,b,b+m,a+m)
 }
 g.setAttribute('position',p);g.setIndex(indices)
 const line=mesh(root,g,flat(cyan,{side:T.DoubleSide}))
 line.frustumCulled=false
 const x=vec(),z=vec(),F=vec(),A=vec(),B=vec(),bright=col(0xffe4a2),tint=col(0xff3615)
 function pose(a,b,k,t,loose,held){
    let d=a.distanceTo(b)
    F.subVectors(b,a).normalize()
    if(Math.abs(F.z)<.952)x.set(F.y,-F.x,0).normalize()
    else x.set(0,F.z,-F.y).normalize()
    z.crossVectors(x,F)
    const slump=(1-k)*Math.min(.406,d*.178)*loose
    for(let i=0;i<=n;i++){
       const r=i/n,u=sin(PI*r),w=sin(r*16-t*9)
       A.lerpVectors(a,b,r)
       A.y-=slump*u
       A.z+=u*(.046*w*loose-.027)
       for(let j=0;j<m;j++){
          const l=tau*j/m,h=.0068+.00176*held+.003*sin(PI*r)+.0028*w
          B.copy(A).addScaledVector(x,cos(l)*h).addScaledVector(z,sin(l)*h)
          p.setXYZ(i*m+j,B.x,B.y,B.z)
       }
    }
    p.needsUpdate=true
    line.material.color.setHex(cyan).lerp(bright,smooth(k,.412,.714)).lerp(tint,smooth(k,.669,.817))
 }
 return {line,pose}
}
function flyPearl(w,parent){
 const root=group(parent),cage=new Batch()
 for(let i=0;i<6;i++){
    const a=i*tau/6
    cage.frame(0,0,0,a,()=>{
       cage.tube(i%2?brass:wire,[[0,.159,0],[0,.112,.072],[0,.065,.095],[0,.027,.094]],.012,6,5,.0033)
       cage.egg(silk,0,-.102,.041,.015,.021,.014,0,7)
    })
 }
 for(let y of [.118,-.106])cage.ring(wire,0,y,0,.041,.008,half,0,0,21)
 cage.ring(sun,0,.18,0,.021,.009,0,0,0,13,6)
 cage.draw(root,w.pal.arch)
 const body=mesh(root,new T.SphereGeometry(.104,21,14),lit(0xffdf86,{emissive:0xe88030,shininess:78,specular:0xffffff}))
 const halo=glow(root,w.maps.glow,0xffeb7a,0,0,0,.819,.527)
 return {root,body,halo}
}

export function starRod(w,boat){
 const root=group(boat),anchor=group(root,postX,postY,postZ)
 root.name='垂星 · 竹竿与引灵珠'
 const {pivot,wheel}=fitting(anchor,w.pal.arch)
 const gauge=dial(anchor,w.pal.arch)
 const {g,tips}=bamboo()
 const rod=mesh(pivot,g,w.pal.arch),line=thread(root),orb=flyPearl(w,root)
 const tip=vec(),knot=vec()
 const target=vec(postX-.217,postY-.193,postZ-.324)
 function aim(a,b,yaw){
    pivot.rotation.set(0,yaw,a,'YXZ')
    const u=clamp(b*2),v=clamp(b*2-1)
    rod.morphTargetInfluences[0]=u-v;rod.morphTargetInfluences[1]=v
    tip.lerpVectors(tips[0],tips[1],u).lerp(tips[2],v)
    tip.applyQuaternion(pivot.quaternion).add(anchor.position)
    return tip
 }
 function link(t,end,k,f,winding,active,held){
    const size=.769+.214*smooth(tip.distanceTo(end),.914,2.63)
    orb.root.scale.setScalar(size)
    orb.root.position.copy(end)
    orb.root.rotation.y=t*1.879
    orb.halo.material.opacity=.415+.123*sin(4.73*t)+.241*k
    orb.body.material.emissive.setHex(0xcf7435).lerp(col(0xbe260a),smooth(k,.673,.812))
    knot.copy(end);knot.y+=size*.191
    line.pose(tip,knot,k,t,active?1.019:.38,+held)
    gauge(t,k,f,active)
    wheel.rotation.z=winding
 }
 return {root,pivot,aim,link,orb,rod,line,tip,target}
}
