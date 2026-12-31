import {T,PI,tau,half,cos,sin,hypot,abs,min,max,lerp,smooth,vec,tint,col,group,Batch,flat,mesh,rng,surface,WHITE,STONE,WOOD,PAVE} from './base'
import {pair,weld,turn,bronze,gilt,wire,teal,malachite,lotusBoss,jewel,leafRelief,flourish} from './craft'
import {sweep,side,X,Y} from './carving'
import {penumbra} from './penumbra'
import {cliff,grass,crag} from './nature'
import {lantern} from './timber'
const jade=0x348986,ink=0x142437,oxide=0x54372b,black=0x292432,verd=0x233d46,cinnabar=0x942f26,cooper=0xa5663c
function carpet(s){
 const {b,l}=s,f=b.detail
 const Y=.0835
 for(let [r,w,h,c] of [[6.51,.158,Y,0x80523c],[6.474,.097,Y+.004,ink],[6.421,.019,Y+.008,gilt],[6.581,.026,Y+.009,bronze],
    [6.206,.023,Y,cooper],[4.749,.02,Y,cooper],[4.657,.032,Y,bronze],[4.552,.067,Y,0x653f37],
    [4.488,.019,Y,wire],[4.342,.013,Y,bronze]]){
   f.add(weld(surface(112,1,(u,v)=>{
      const a=u*tau,R=r+w*(.5-v)
      return [R*sin(a),h,-.391+R*cos(a)]
   }),112),c)
 }
 for(let i=0;i<48;i++){
    const a=i*tau/48
    f.frame(0,0,-.391,a,l=>{
       const x=.211
       if(i%3===0){
          l.box(0x684532,0,.079,6.478,.277,.011,.277,0,0,PI/4)
          l.box(gilt,0,.087,6.478,.188,.009,.188,0,0,PI/4)
          l.box(teal,0,.096,6.478,.124,.011,.124,0,0,PI/4)
       }
       l.box(0x7f603e,0,.08,4.851,.019,.012,.189)
       l.box(0xb08045,0,.08,5.969,.033,.011,.284)
       if(i%4===0)for(let d of pair){
          const line=(x,y)=>[x*d,.083,5.54+y]
          const pts=[line(0,-.442),line(.188,-.139),line(.218,.043),line(.147,.237),line(0,.37)]
          l.tube(0xb88545,pts,.017,12,5,.012)
          l.tube(0x765337,[line(.21,.053),line(.29,.163),line(.453,.173),line(.517,.089),line(.462,.041)],.019,9,5,.009)
       }
    })
 }
 const radius=2.098
 for(let [r,w,k] of [[radius,.022,bronze],[1.916,.019,gilt],[1.873,.012,bronze],[1.638,.018,gilt],[1.594,.007,bronze]]){
    f.add(weld(surface(72,1,(u,v)=>[(r+w*v)*sin(u*tau),.131,1.79+(r+w*v)*cos(u*tau)]),72),k)
 }
 for(let i=0;i<32;i++){
    const q=i*PI/16,wide=i%4===0
    f.frame(1.755*sin(q),.134,1.79+1.755*cos(q),q,l=>{
       if(wide){
          for(let y of [-.057,0,.057]){
             if(y===0||(i/4+(y>0?2:1))%3)l.box(0xe4b668,0,0,y,.242,.004,.029)
             else for(let d of pair)l.box(0xe4b668,d*.076,0,y,.098,.004,.029)
          }
       }else{
          l.box(black,0,-.002,0,.128,.004,.128,0,0,PI/4)
          l.box(cooper,0,.001,0,.103,.004,.103,0,0,PI/4)
          l.box(ink,0,.004,0,.081,.003,.081,0,0,PI/4)
          l.box(gilt,0,.007,0,.046,.004,.046,0,0,PI/4)
       }
    })
 }
}
function supports(s){
 const {b,l,p,w}=s,f=b.detail
 const shade=penumbra(p)
 for(let theta of [.593,PI/2,PI-.593])for(let d of pair){
    const a=d*theta,h=6.74,r=9.363,x=r*sin(a),z=r*cos(a)*1.041
    shade.at(x,.081,z,2.283,2.283,.891)
    turn(b,x,0,z,[[.069,.758,0x3c4149],[.179,.773,0x696368],[.292,.723,0x4c4d59],
      [.333,.707,cooper],[.381,.684,bronze],[.421,.667,oxide],[.609,.577,black],[.809,.584,black],[.921,.636,gilt],[1.013,.562,cooper],[1.128,.445,verd]],12)
    turn(b,x,0,z,[[1.111,.44,oxide],[1.207,.455,bronze],[1.236,.469,wire],[1.357,.459,cooper],
       [1.393,.413,oxide],[1.997,.397,verd],[4.853,.371,malachite],[5.936,.404,verd],[6.012,.413,cooper],
       [6.076,.44,wire],[6.166,.452,cooper],[6.229,.422,oxide],[6.667,.481,black],[6.799,.61,oxide],[6.939,.73,bronze]],18)
    for(let h of [.599,.731,1.62,5.517,5.723,6.493]){
       const r=h<1?.587:h<2?.407:h<6?.413:.481
       f.ring(h<1?cooper:gilt,x,h,z,r,.047,half,0,0,21,7)
    }
    for(let k=0;k<9;k++){
       const q=k*tau/9
       f.rod(k%2?bronze:cooper,[x+.41*sin(q),1.646,z+.41*cos(q)],[x+.398*sin(q),5.527,z+.398*cos(q)],.021,.029,0,6)
       for(let y of [1.428,5.875])f.egg(gilt,x+.401*sin(q),y,z+.401*cos(q),.052,.081,.052,0,7)
    }
    const align=(batch,fun)=>batch.frame(x,0,z,a+PI,fun)
    align(f,q=>{
       q.box(0x3c2d2b,0,3.339,.42,.379,2.799,.126)
       q.box(cinnabar,0,3.336,.485,.321,2.721,.031)
       for(let d of pair)q.box(gilt,d*.139,3.32,.506,.021,2.604,.026)
       for(let i=0;i<5;i++){
          q.box(0xab6530,0,2.491+.446*i,.501,.17,.17,.031,0,0,.784)
          q.box(gilt,0,2.491+.446*i,.519,.084,.084,.021,0,0,.784)
       }
       for(let y of [2.021,4.657])lotusBoss(q,0,y,.53,.31,0,7)
    })
    // Load-bearing crossarms and two tiers of corbels taper toward
    // the inside. The upper column disappears into the irregular vault.
    align(b,q=>{
       q.box(verd,0,6.788,.138,1.311,.312,1.551,WOOD)
       q.box(oxide,0,7.117,.53,2.229,.477,2.301,WOOD)
       q.box(black,0,7.438,1.076,1.041,.591,3.87,WOOD)
       q.rod(oxide,[0,5.016,.142],[0,7.457,3.021],.136,.236,WOOD,8)
       q.box(0x733229,0,7.91,2.553,.906,.622,6.061,WOOD,.147)
    })
    align(f,q=>{
       for(let k=0;k<4;k++){
          const y=6.436+k*.217,W=1.74+.319*k
          q.box(k%2?teal:cinnabar,0,y,.462+.284*k,W,.237,.446,WOOD)
          for(let d of pair){
             q.box(oxide,d*W*.407,y+.057,.931+k*.284,.252,.284,.821)
             q.box(gilt,d*W*.407,y+.057,1.343+k*.284,.201,.218,.047)
             q.box(verd,d*W*.407,y+.057,1.369+k*.284,.121,.124,.049,0,0,.785)
          }
       }
       for(let x of pair)q.rod(0xc4975d,[x*.218,6.023,1.021],[x*.218,7.727,3.611],.048,.041,0,6)
    })
 }
 shade.finish()
}

function cap(s){
 const {b,p,l,w}=s,f=b.detail
 const base=9.622
 // Each horizontal ring has a hollow section. A visitor can fly all
 // the way up through the central opening without touching a cap disc.
 for(let [r,y,d,c] of [[7.63,7.064,.183,oxide],[7.64,6.93,.066,bronze],[7.442,7.27,.134,cooper],
    [6.436,7.774,.172,black],[6.315,7.659,.065,gilt],[6.261,7.914,.061,bronze],
    [4.081,8.516,.187,verd],[4.2,8.426,.147,cooper],[4.088,8.309,.081,gilt],
    [4.021,9.169,.164,cooper],[3.957,9.284,.104,gilt]]){
     b.ring(c,0,y,0,r,d,half,0,0,90,7)
 }
 for(let i=0;i<32;i++){
    const a=i*tau/32
    b.frame(0,0,0,a,q=>{
       q.rod(i%2?verd:oxide,[0,7.375,7.663],[0,8.761,4.03],i%2?.114:.162,i%2?.12:.228,WOOD,8)
       q.box(i%2?verd:cinnabar,0,8.866,4.11,.521,.677,.252)
    })
    f.frame(0,0,0,a,q=>{
       q.rod(bronze,[0,7.136,7.312],[0,8.401,4.023],.036,.068,0,7)
       q.box(cooper,0,8.868,3.977,.421,.571,.147)
       q.box(jade,0,8.869,3.884,.321,.32,.116,0,0,PI*.25)
       q.box(wire,0,8.867,3.821,.177,.181,.067,0,0,PI*.25)
       for(let j of [0,1,2]){
          let y=7.48+.274*j,z=6.591-.673*j
          q.box(gilt,0,y,z,.314,.124,.081,0,.316,0,.174)
       }
       if(i%4===0)for(let d of pair)flourish(q,(u,v,h)=>[u*.737*d,7.123+v*.756,7.424-h*.63],.026,cinnabar,bronze)
    })
 }
 // A catenary of alternating forged rings holds each side of the wheel.
 function links(A,B,n,drop=.213){
    const path=[]
    for(let i=0;i<=n;i++){
       const q=i/n,v=A.clone().lerp(B,q)
       v.y-=4*drop*q*(1-q);path.push(v)
    }
    const temp=new T.Object3D(),y=vec(0,1,0)
    const geom=new T.TorusGeometry(.091,.024,5,13)
    const o=new T.InstancedMesh(geom,litChain(w),n)
    for(let j=0;j<n;j++){
       const a=path[j],b=path[j+1],v=b.clone().sub(a)
       temp.position.copy(a).lerp(b,.5)
       temp.quaternion.setFromUnitVectors(y,v.clone().normalize())
       temp.rotateY(j%2===0?.121:half+.121)
       temp.scale.y=(v.length()+.047)/.182
       temp.updateMatrix();o.setMatrixAt(j,temp.matrix)
    }
    o.name='日轮悬链'
    p.add(o)
    const center=p.localToWorld(path[n>>1].clone())
    w.actors.push(({pos})=>o.visible=pos.distanceToSquared(center)<32**2)
    for(let j=0;j<n;j+=4)b.rod(0x352927,path[j].toArray(),path[min(n,j+4)].toArray(),.026,.026,0,5)
 }
 for(let d of pair){
    for(let [a,x,y,z,t,n] of [[2.268,2.08,6.412,-4.349,6.36,12],[2.463,1.015,7.309,-4.372,6.44,13],[1.519,2.749,4.873,-4.349,7.588,31]]){
       const A=vec(d*x,y,z),B=vec(d*t*sin(a),t>7?7.02:7.821,t*cos(a))
       links(A,B,n)
       for(let E of [A,B])f.ring(0x916336,...E.toArray(),.214,.061,0,.431*d,0,21,6)
    }
 }
}
function litChain(w){
 return w.chainMat??=new T.MeshPhongMaterial({color:0x96754f,specular:0xcf9a71,shininess:28})
}
function rockEdges(s){
 const {b,t,p,w}=s,rand=rng(1761),f=b.detail
 for(let d of pair)for(let n=0;n<27;n++){
    const a=.398+n*.091
    const r=10.691+rand(-.187,.741),x=d*sin(a)*r,z=cos(a)*r*1.092
    const H=rand(1.12,4.77)
    cliff(b,x,H,z,rand(.713,1.381),H+.87,rand(.765,1.674),46377+n+d*181,2,9,rand()>.5?0x655464:0x514751)
    if(n%3!==1){
       const x2=x*.94,z2=z*.926
       cliff(b,x2,H*.417,z2,.874,H*.422+.518,.931,6377+n+d*41,2,8,0x665567)
       grass(t,x2*.939,.063,z2*.973,rand(.231,.678),46381+n+d*31)
    }
    // Receding ribs catch the reflected glow in the upper chamber.
    const radius=rand(.244,.789),height=rand(3.87,6.138)
    const bend=rand(-.46,.46)
    const profile=[[8.95,.86],[8.19,1.867],[7.834,1.641],[7.269,1.324],
       [7.171,1.427],[6.98,1.13],[6.833,1.221],[6.46,.814],[6.316,.856],[5.82,.594],[5.76,.538],[5.1,.11],[4.11,.012]]
    const angle=rand(0,tau)
    const piece=surface(10,profile.length-1,(u,v,i,j)=>{
       const a=(i%10)*tau/10+angle,y=height+(profile[j][0]-4.11)/4.84*(8.95-height)
       const R=radius*profile[j][1]*(.997+.173*cos(a*3+j*.21)+.16*sin(j*.1+a*5))
       const k=1-.237*(1-v)**2
       const c=tint(0x786268,.719+.149*cos(a*3)+.214*sin(a*4+v*6.18)+.076*cos(j*.85))
       return [x*k+R*sin(a)+bend*v,y+.101*cos(3*a),z*k+R*cos(a),u,v,c]
    },true)
    b.add(weld(piece,10),WHITE,STONE)
 }
}
function standards(s){
 const {b,l,w}=s,f=b.detail
 const dyes=[0x3e1f29,0x943321,0xb84922,0x993223,0x873024,0x642828]
 for(let d of pair)for(let h of [1,-1]){
   const x=4.493*d,z=6.817*h
   // Curved panels with double-folded hems, tassels and pierced finials.
   const pt=(u,v,o=0)=>{
      const q=u*2-1,y=lerp(3.173+abs(q)*.688,6.877,v)
      return [x+q*.519+.132*(1-v)**2*d,y,z-h*(o+.087*sin(7*u+2*v)+.053*cos(17*u-4*v))+.198*q*d*h]
   }
   const A=pt(-.213,1),B=pt(1.213,1)
   b.rod(oxide,A,B,.079,.079,WOOD,10)
   for(let P of [A,B]){
      b.rod(cooper,P,[P[0],7.141,P[2]],.029,.029,0,7)
      b.rod(oxide,[P[0],7.141,P[2]],[5.13*d,7.179,7.672*h],.057,.087,WOOD,7)
   }
   for(let P of [A,B])b.egg(gilt,...P,.103,.103,.103,0,8)
   b.add(surface(16,21,(u,v)=>{
       let i=min(5,Math.floor(v*6))
       return [...pt(u,v),u,v,tint(dyes[i],.918+.198*cos(u*16+v*4))]
   }),WHITE)
   for(let k of [-1,1]){
      const line=(u,v)=>pt(u,v,.024*k)
      for(let side of pair){
         let U=.5+.43*side
         f.tube(gilt,Array.from({length:6},(_,i)=>line(U,i/5)),.017,11,5)
         const p=line(U,0)
         f.rod(gilt,p,[p[0],p[1]-.213,p[2]],.015,.015,0,5)
         f.egg(amber,p[0],p[1]-.219,p[2],.086,.118,.079,0,7)
         for(let i=0;i<3;i++){
            const q=.337*i+.154
            let path=Array.from({length:8},(_,i)=>line(.5+side*(.341*sin(i*PI/7)),q-.101*cos(i*PI/7)))
            f.tube(i%2?bronze:gilt,path,.023,13,5)
         }
      }
      f.tube(wire,[[.5,.282],[.288,.36],[.501,.486],[.562,.54],[.457,.603],[.443,.519]].map(([u,v])=>line(u,v)),.044,15,7,.006)
   }
 }
}
const amber=0xeaba66
export function guildhall(s){
 rockEdges(s);supports(s);standards(s);carpet(s);cap(s)
}
