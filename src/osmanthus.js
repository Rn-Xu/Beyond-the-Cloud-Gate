// The flowering tree at the end of the moon run. The roots and the
// stones use the actual summit triangulation for this device.
import {T,PI,tau,sin,cos,abs,lerp,vec,group,rng,clamp,max,min,pow,smooth,mod,col,tint,surface,lit,Batch,LEAF,WHITE} from './base'
import {stem} from './bough'
import {rib,herbarium,fern,broadleaf,starflower} from './herbarium'
import {sweep} from './carving'
import {pair} from './craft'
import {centre} from './moonstep'

function stone(o,w){
 const g=w.lunarRock,p=g.attributes.position,I=g.index.array
 const local=new T.Matrix4().makeRotationY(o.rotation.y)
 local.setPosition(o.position);local.invert()
 const A=vec(),B=vec(),C=vec(),rings=[]
 for(let i=0;i<I.length;i+=3){
    A.fromBufferAttribute(p,I[i]).applyMatrix4(local)
    B.fromBufferAttribute(p,I[i+1]).applyMatrix4(local)
    C.fromBufferAttribute(p,I[i+2]).applyMatrix4(local)
    if(max(A.y,B.y,C.y)<-1.471)continue
    B.sub(A);C.sub(A)
    const det=B.x*C.z-B.z*C.x
    if(det<-.000023)rings.push([A.x,A.y,A.z,C.z/det,-C.x/det,-B.z/det,B.x/det,B.y,C.y])
 }
 return (x,z)=>{
    let y=-14
    for(let [X,Y,Z,m,n,q,r,u,v] of rings){
       const a=(x-X)*m+(z-Z)*n,b=(x-X)*q+(z-Z)*r
       if(a>=-1e-6&&b>=-1e-6&&a+b<=1.000001)y=max(y,Y+a*u+b*v)
    }
    return y
 }
}
const green=[0x153c34,0x457149,0x8a9d47],olive=[0x163c2f,0x678047,0xa59d51]
const autumn=[0x294533,0x758444,0xc3aa51]
const spray={name:'月桂 · 对生长叶',full:.321,distance:24.61,make(b,small){
 const rand=rng(38521)
 const shoot=[[0,0,0],[.168,.21,.14],[.346,.286,.203],[.711,.446,.123]]
 sweep(b,shoot,[.017,.013,.006,.002],[0x4b4127,0x856330,0xcaa441],1,5,8)
 for(let i=0;i<(small?4:6);i++){
    const m=i/2,t=m%1
    const p=shoot[Math.floor(m)].map((x,k)=>lerp(x,shoot[Math.floor(m)+1][k],t))
    const a=i*1.038
    for(let d of pair){
       const L=rand(.292,.534)*(1-.25*i/6)
       const tip=[p[0]+L*(d*.763*cos(a)+.357),p[1]+L*rand(-.48,.61),p[2]+d*L*sin(a)]
       rib(b,p,tip,.229*L,i%3===1?olive:green,small?3:5,.147,.277,[.28,.854,-.164],!small)
    }
 }
}}
const twigs={name:'月桂 · 叶簇',distance:57.61,full:.786,skirt:.789,make(b,small){
 const random=rng(66455)
 // Branchlets carry paired leaves at every node. This breaks up
 // the earlier radial sheets and keeps a fine serrated edge near the eye.
 const count=small?5:6
 for(let i=0;i<count;i++){
    const a=i*2.399+random(-.17,.178),s=sin(a),c=cos(a)
    const d=random(.374,.729),h=random(-.273,.342)
    const axis=t=>[d*s*t+.041*c*sin(PI*t),h*t+.107*sin(t*PI),d*c*t-.041*s*sin(PI*t)]
    const n=small?2:3
    sweep(b,[axis(0),axis(.561),axis(1)],[.0124,.0083,.0041],[0x533f21,0x795533,0x7c833e],.949,4,4)
    for(let j=0;j<n;j++)for(let e of pair){
       const p=axis((j+.801)/n)
       const L=random(.231,.376),az=a+e*random(.611,1.466)
       const q=[p[0]+L*sin(az),p[1]+L*random(-.639,.671),p[2]+L*cos(az)]
       const hue=(i+j)%6===0?autumn:(i+j)%2?olive:green
       const left=random(-.47,.37),right=random(-.48,.536)
       rib(b,p,q,L*random(.184,.258),hue,small?3:5,.086,.321,[left,.931,right])
    }
 }
}}
function florets(small){
 const b=new Batch(),rand=rng(67200)
 for(let k=0;k<(small?3:5);k++){
    const a=k*2.42+.032,dist=k?.051:0
    const x=sin(a)*dist,z=cos(a)*dist,y=k?rand(-.027,.011):.027
    b.rod(0x705832,[0,.015,0],[x,y,z],.0038,.0022,0,4)
    for(let i=0;i<4;i++){
       const phi=tau*i/4+a,s=sin(phi),c=cos(phi),L=rand(.032,.0447)
       rib(b,[x,y,z],[x+s*L,y+L*.42,z+c*L],L*.524,[0xaa5423,0xfeba34,0xffea72,0xffeda3],small?2:4,.16,.281,[.17,1,.28],false,true)
    }
    b.egg(0xfabb1f,x,y+.012,z,.009,.012,.009,0,5)
 }
 return b.geo()
}

export function moonTree(o,w){
 const surfaceAt=stone(o,w),small=w.compact
 const b=new Batch(),f=new Batch(),fall=[],buds=[]
 const s={w,p:o},herbs=herbarium(s),rand=rng(95211)
 const x=4.704,z=-1.036,y=surfaceAt(x,z)
 const bark=0x765042
 const shaft=[[.014,-.354,0],[0,.016,.011],[-.119,.432,.056],[.014,.784,.083],[.121,1.073,.184],
    [-.153,1.493,.278],[-.44,1.835,.292],[-.542,2.216,.416],[-.611,2.523,.321],
    [-.775,2.922,.207],[-1.31,3.229,.056],[-1.457,3.671,-.261],[-1.262,4.218,-.55],[-1.48,4.756,-.768]]
 const pick=([X,Y,Z])=>{
    const lift=.605*smooth(Y,.821,1.729)*(1-.54*smooth(Y,2.922,4.973))
    return [x+X,y+Y+lift,z+Z]
 }
 const base=stem(b,shaft.map(pick),.324,.0341,bark,small?52:85,small?16:24,7443,1)
 const foot=base.near([x,y+.24,z])
 for(let j=0;j<12;j++){
    const root=[foot],a=2.39981*j,r=rand(.634,1.152)
    for(let i=1;i<8;i++){
       const u=i/7,d=a+.215*sin(8.113*u+.31*j),X=x+r*u*sin(d),Z=z+.821*r*u*cos(d)
       if(Math.hypot(X-centre[0],Z-centre[1])<4.752)break
       const top=surfaceAt(X,Z)
       if(top<y-.43)break
       root.push([X,top+.198*(1-u)**2-.098*u**7,Z])
    }
    if(root.length<4)continue
    root.at(-1)[1]-=.081
    stem(b,root,rand(.061,.124),.011,bark,small?8:15,8,14313+j,.527)
 }
 const forks=[
    [5,[.203,1.914,.619],[.417,2.251,1.443],[.121,2.471,2.117]],
    [6,[-.882,2.213,.256],[-1.406,2.531,.619],[-1.891,2.642,.734]],
    [7,[-.406,2.581,-.138],[-.616,2.765,-1.056],[-1.227,2.867,-1.568]],
    [8,[-.161,2.794,.674],[.464,2.712,1.177],[1.176,3.112,1.154]],
    [9,[-.303,3.243,-.336],[.219,3.174,-.745],[1.218,3.411,-.378]],
    [9,[-1.557,3.47,.468],[-2.382,3.889,.046],[-3.056,3.96,-.614]],
    [10,[-1.895,3.382,-.611],[-2.94,3.272,-1.261],[-3.942,3.486,-1.235]],
    [10,[-1.55,3.631,.452],[-1.152,3.821,1.524],[-1.827,4.223,2.181]],
    [11,[-1.471,3.937,-.985],[-.823,4.279,-1.913],[-1.016,4.681,-2.483]],
    [11,[-1.121,4.241,.361],[-.388,4.426,.578],[.847,4.473,.673]],
    [12,[-2.11,4.586,-.547],[-2.664,4.801,.132],[-2.805,5.012,.731]],
    [13,[-1.645,4.861,-.989],[-1.83,5.206,-.938],[-1.538,5.386,-1.464]]]
 for(let [id,[at,...rest]] of forks.entries()){
    const A=base.near(pick(shaft[at]))
    const limb=stem(b,[A,...rest.map(pick)],.128-id*.0069,.0146,bark,small?19:31,small?7:11,5618+id,.42)
    const sectors=small?7:10
    for(let j=0;j<sectors;j++){
       const q=limb.along(1-.73*j/sectors)
       const a=j*2.399+rand(-.161,.161),L=rand(.496,1.314)
       const mid=[q[0]+.416*L*sin(a),q[1]+rand(.023,.376),q[2]+.59*L*cos(a)]
       const tip=[q[0]+L*sin(a),mid[1]+rand(.005,.547),q[2]+L*cos(a)]
       tip[1]=max(tip[1],2.681)
       const twig=stem(f,[q,mid,tip],.023,.0036,bark,8,5,63278+id*91+j,.431)
       const S=rand(.533,.816)*(small?1.129:1)
       const tint0=tint(id>7?0xfff9c6:j%2===0?0xfaf2cd:0xd9f3da,rand(.673,1.19))
       herbs.place(twigs,vec(...tip),[S,S*.937,S],a,tint0,rand(-.44,.31),rand(-.27,.38))
       if(j%2===0)herbs.place(twigs,vec(...mid),S*.642,a+1.3,tint0,rand(-.683,.28))
       for(let k=0;k<(small?2:4);k++){
          const p=vec(...twig.along(rand(.378,.995)))
          const phi=a+2.11*k,S1=rand(.218,.537)
          herbs.place(spray,p,S1,phi,tint0,rand(-.751,.473),rand(-.584,.63))
          const yaw=rand(0,tau),lean=rand(-1.097,1.097),r=rand(.429,1.044)
          if(j%5!==3)buds.push({p,yaw,lean,r,lag:rand(0,.394)})
          if(k===1&&id<9)fall.push(p)
       }
    }
 }
 for(let i=0;i<57;i++){
    const a=tau*rand(),D=rand(.422,1.511)
    const X=x+D*sin(a),Z=z+D*cos(a)
    if(Math.hypot(X-centre[0],Z-centre[1])<4.792)continue
    const Y=surfaceAt(X,Z)
    if(Y<y-.334)continue
    herbs.place(i%5===0?starflower:i%2?fern:broadleaf,vec(X,Y-.017,Z),rand(.166,.403),a,i%4===0?0xffe291:0xeee7b4)
 }
 const trunk=b.draw(o,w.pal.arch);trunk.name='月轮台 · 桂木'
 w.masonry.push(trunk)
 const arms=f.draw(o,w.pal.arch);arms.name='月轮台 · 细枝'
 herbs.commit()
 return blossom(o,w,buds,fall,arms)
}

function blossom(o,w,buds,fall,arms){
 const N=w.compact?39:82
 const m=lit(0xf7eccc,{vertexColors:true,side:T.DoubleSide,specular:0x331711,emissive:0x54200d,emissiveIntensity:.18})
 const flowers=new T.InstancedMesh(florets(w.compact),m,buds.length)
 const q=new Batch(),spot=vec()
 rib(q,[-.013,0,-.007],[.019,.012,.005],.012,[0xe4951d,0xffcb48,0xffe782],4,.197,.248,[0,1,0],false,true)
 const petals=new T.InstancedMesh(q.geo(),m,N)
 const s=new T.Object3D(),rnd=rng(7378),row=[]
 for(let i=0;i<N;i++)row.push({p:fall[i%fall.length],a:rnd(-.291,.341),k:rnd(),r:rnd(.532,1.172),t:rnd(.167,.324)})
 for(let [i,g] of [flowers,petals].entries()){
    g.frustumCulled=false;g.instanceMatrix.setUsage(T.DynamicDrawUsage)
    g.name=i?'桂雨 · 飞英':'桂雨 · 花苞'
    o.add(g)
 }
 const at=vec().copy(o.position)
 let old=-100
 return (t,age,energy,pos)=>{
    const d=pos.distanceToSquared(at)
    arms.visible=d<65**2
    const near=flowers.visible=petals.visible=d<(w.compact?23:31)**2
    if(!near)return
    const stage=age<0?0:min(age,2.94)
    if(old!==stage){
       old=stage
       let i=0
       for(let {p,yaw,lean,r,lag} of buds){
          const open=smooth(stage,.351+lag,1.461+lag)
          const scale=r*(.396+.942*open)
          s.rotation.set(lean,yaw,.672*lean)
          s.position.copy(p);s.scale.set(scale,scale*(1.322-.292*open),scale)
          s.updateMatrix();flowers.setMatrixAt(i++,s.matrix)
       }
       flowers.instanceMatrix.needsUpdate=true
       m.emissiveIntensity=.112+.246*energy
    }
    let i=0
    for(let {p,a,k,r,t:v} of row){
       const u=mod(t*v+k)
       const h=1-smooth(u,.658,.991)
       const f=h*smooth(u,.003,.173)
       const scale=(.59+.743*energy+1.427*sin(energy*PI))*r*f*(i<.221*N?1:smooth(energy,.003,.513))
       if(i>=.221*N&&energy<=.001)break
       spot.copy(p)
       const arc=1.81*t+7.24*k
       spot.x+=u*(-1.841+.641*sin(arc)+a)
       spot.y-=u*(p.y+.158)+.2*u*sin(arc)
       spot.z+=u*(.87*cos(arc)+a+.533)
       s.rotation.set(arc,1.31*t+4*a,3.11*t+4*k)
       s.position.copy(spot);s.scale.setScalar(scale)
       s.updateMatrix();petals.setMatrixAt(i++,s.matrix)
    }
    petals.count=i;petals.instanceMatrix.needsUpdate=true
 }
}
