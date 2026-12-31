// One asymmetric ginkgo for the high island. The branch coordinates are
// reused by shoots, fan leaves, silk knots, and the suspension cords.
import {T,PI,tau,half,abs,max,min,sin,cos,sqrt,pow,lerp,smooth,vec,col,tint,rng,group,flat,lit,surface,mesh,glow,WHITE,WOOD,BARK,MOSS} from './base'
import {teal,bronze,gilt,wire,pair,fine,weld,turn,lotusBoss} from './craft'
import {lantern,bell} from './lantern'
import {grass} from './nature'

const bark=0x65362d,ivory=0xd39457,scarlet=0xc22b22
function fans(w,p,points){
 const g=surface(10,2,(u,v,i,j)=>{
   const a=(u-.5)*1.793
   const l=v*(1-.179*(1-abs(2*u-1))**9+.045*sin(11*PI*u))+.033
   const x=sin(a)*l,y=cos(a)*l
   const c=col(0xe37d11).lerp(col(0xffdf4d),v*.97).multiplyScalar(i%2?.91:1.12)
   return [x,y,.216*v*v-.054*v*cos(a*13),u,v,c]
 })
 // At a distance the silhouette is retained with a single row of panels.
 const low=surface(4,1,(u,v)=>{
    const a=(u-.5)*1.981,l=v+.033
    return [sin(a)*l,cos(a)*l,v*.227,u,v,v?0xffda3e:0xe37d16]
 })
 // At the horizon keep each leaf's original angle, placement and wind
 // phase. Collapse only the narrow stem edge of the four fan panels.
 const far=low.clone()
 far.setIndex([2,6,5,2,7,6,2,8,7,2,9,8])
 const m=lit(WHITE,{vertexColors:true,emissive:0xa2590b,emissiveIntensity:.27,shininess:8,specular:0x483218,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
    shader.uniforms.breeze=w.time
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float k=instanceMatrix[3].x*3.+instanceMatrix[3].y;
    transformed.z+=uv.y*(.182*sin(2.34*breeze+k)+.146*sin(1.122*breeze+k*3.1));
    transformed.x+=uv.y*.086*sin(1.748*breeze+k);
    `)
 }
 const o=new T.InstancedMesh(g,m,points.length)
 o.frustumCulled=true;o.name='银杏 · 秋扇'
 const q=new T.Object3D()
 for(let i=0;i<points.length;i++){
   const [pos,a,pitch,r,twist,c]=points[i]
   q.position.copy(pos)
   q.rotation.set(pitch,a,twist,'YXZ');q.scale.set(.83*r,r,r);q.updateMatrix()
   o.setMatrixAt(i,q.matrix);o.setColorAt(i,c)
 }
 o.computeBoundingSphere();o.boundingSphere.radius+=.27;p.add(o)
 w.actors.push(({pos})=>{
   const d=pos.distanceToSquared(p.position)
   o.geometry=d<(w.compact?28:46)**2?g:d<(w.compact?54:78)**2?low:far
 })
}
// Use the very same two rings as the trunk. The silk follows the bark
// between them, including its lobes, rather than following a second cylinder.
function cinch(b,n,path,xyz){
 const lo=5,hi=6
 const section=(a,v,r)=>{
    const P=xyz(a,lo/n,lo,r)[0]
    return P.lerp(xyz(a,hi/n,hi,r)[0],v)
 }
 const mid=path.getPointAt(5.5/n)
 const N=96
 b.add(weld(surface(N,9,(u,v)=>{
    const ridge=cos(PI*v*4+1.03*sin(9*tau*u))
    const p=section(u,v,.029+.007*ridge)
    return [...p.toArray(),u,v,tint(v<.1||v>.9?0x892415:0xb42518,.86+.137*ridge)]
 },true),N),WHITE)
 fine(b,f=>{
   for(let i=0;i<4;i++){
      let v=[.009,.115,.87,.995][i],h=i===1||i===2
      const arr=Array.from({length:N+1},(_,k)=>section(k/N,v,h?.039:.031))
      f.tube(h?0xf8b252:0x60151c,arr,h?.007:.012,N,6)
   }
   for(let j=0;j<3;j++){
      const pts=Array.from({length:169},(_,k)=>{
          const u=k/168,a=tau*(u*16+j/3)
          return section(u,.501+.154*sin(a),.062+.024*cos(a))
      })
      f.tube([0xef5329,0x861114,0xd53120][j],pts,.024,204,6)
   }
 })
 // Anchor brooches at four measured knots. The longer two carry a hanging
 // pair of tokens, the shorter two hold the twists against the back.
 for(let [yaw,long] of [[-2.413,true],[2.806,true],[.635,false],[-.661,false]]){
   let aim=vec(sin(yaw),0,cos(yaw)),best=-1,u=0
   for(let k=0;k<N;k++){
      const dot=section(k/N,.5,0).sub(mid).normalize().dot(aim)
      if(dot>best){u=k/N;best=dot}
   }
   const pt=section(u,.5,.069)
   fine(b,f=>f.frame(pt.x,pt.y,pt.z,yaw,()=>{
     f.rod(bronze,[0,0,-.057],[0,0,.035],.115,.116,0,10)
     f.ring(gilt,0,0,.039,.116,.011,0,0,0,26,6)
     f.egg(teal,0,0,.046,.109,.109,.039,0,14)
     lotusBoss(f,0,0,.086,.103,0,7)
     if(!long)return
     for(let d of pair){
       const x=d*.123,h=d>0?.437:.331,dx=d*.221
       f.tube(scarlet,[[d*.075,0,.063],[dx,.073,.049],[d*.235,.161,.086],[d*.118,.117,.146],[0,0,.137],
          [x,-.212,.106],[x,-h,.169]],.022,22,8,.011)
       f.tube(0xe5a343,[[d*.1,0,.085],[dx,.091,.074],[d*.215,.146,.112],[d*.109,.111,.16],[0,0,.153],
          [x-.011,-.212,.114],[x-.011,-h,.169]],.004,28,5,.003)
       f.frame(x,-h,.186,d*.246,()=>{
          f.ring(wire,0,.007,0,.034,.009,0,0,0,17,6)
          f.egg(0x91f3d2,0,.073,0,.028,.036,.028,0,12)
          f.box(0x782c19,0,-.121,0,.138,.261,.034,WOOD)
          f.box(gilt,0,-.121,.017,.122,.241,.009)
          f.box(0x9a1c16,0,-.121,.023,.108,.223,.008)
          // A small incised fan with a curved stem.
          for(let i=-3;i<=3;i++){
             let a=i*.287
             f.tube(i%2?gilt:wire,[[0,-.127,.034],[sin(a)*.036,-.111,.034],[sin(a)*.054,-.126+cos(a)*.062,.034]],.0025,5,4,.004)
          }
          f.tube(gilt,[[0,-.126,.034],[.008,-.163,.034],[-.011,-.193,.034]],.005,7,5,.002)
          f.egg(teal,0,-.261,0,.032,.027,.032,0,9)
          f.cyl(gilt,0,-.292,0,.024,.021,.023,0,10)
          for(let i=0;i<9;i++){
             const a=i*tau/9
             f.tube([scarlet,0xef4421,0x9e1d19][i%3],[[0,-.297,0],[.026*sin(a),-.385,.026*cos(a)],
                [d*.031+.042*sin(a),-.503+.017*sin(3*a),.044*cos(a)]],.01,7,4,.005)
          }
       })
     }
     f.egg(gilt,0,0,.149,.053,.042,.032,0,10)
     f.egg(0x3eb8a4,0,0,.179,.031,.024,.014,0,12)
   }))
 }
}
function underTree(s,X,Z){
 const {b,t}=s,rand=rng(71699)
 // Actual split ginkgo fans rest on moss and on the circular stone rim.
 fine(b,f=>{
    for(let i=0;i<(b.compact?326:668);i++){
       const a=i*2.3999+rand(-.08,.08),r=rand(.93,7.88)
       const x=X+sin(a)*r,z=Z+cos(a)*r*.798
       const D=Math.hypot(x,z-2)
       if(Math.hypot(x,z)>11.4||D<2.951||abs(D-4.1)<.197)continue
       const rot=rand(0,tau),h=(D<4.1?.18:-.007)+rand(0,.013),w=rand(.045,.158)
       const c=col(0xd65a14).lerp(col(0xffdd38),rand(.083,1)).multiplyScalar(rand(.619,1.116))
       f.frame(x,h,z,rot,()=>{
          f.add(surface(8,1,(u,v,j)=>{
             const theta=(u-.5)*1.83,L=(.07+v)*w*(j===4?.788:1)
             return [sin(theta)*L,v*w*(.031+.106*abs(2*u-1)+.066*sin(3*j)),cos(theta)*L,u,v,c.clone().multiplyScalar(v?.947+.121*cos(j*3):.616)]
          },true),WHITE)
          if(i%3===0)f.rod(0xab6c2a,[.016,.002,-w*.51],[0,0,w*.122],.002,.004,0,4)
       })
    }
    for(let i=0;i<123;i++){
       const a=i*2.496,r=rand(1.462,6.61)
       const x=X+sin(a)*r,z=Z+cos(a)*r*.75
       if(Math.hypot(x,z)>11.56||Math.hypot(x,z-2)<4.719)continue
       let k=rand(.058,.247)
       f.egg(i%4===0?0x9a8b69:0x65714e,x,-.036,z,k,k*.519,k*1.31,MOSS,8,.057,a,.053)
       if(i%4===0)grass(t,x+.162,-.01,z-.062,rand(.373,.646),i+617)
    }
 })
}

function limb(b,points,R,r,n=16,side=11,seed=1){
 const path=new T.CatmullRomCurve3(points),basis=path.computeFrenetFrames(n,false)
 const base=col(0x54302b),hilite=col(0xca8553)
 function xyz(u,v,k,raise=0){
   const a=tau*u+v*1.331+seed
   const grain=cos(5.0*a-v*3.181+seed)*.084+sin(9*a+v*7)*.034
   const radius=lerp(R,r,v**.73)*(1+grain+.146*max(0,1-v*4))+raise
   const mark=path.getPointAt(v).addScaledVector(basis.normals[k],sin(a)*radius).addScaledVector(basis.binormals[k],cos(a)*radius)
   return [mark,grain]
 }
 b.add(weld(surface(side,n,(u,v,j,k)=>{
    let [pt,gr]=xyz(u,v,k)
    return [...pt.toArray(),u,v*3,base.clone().lerp(hilite,.31+gr*3.285)]
 },true),side),WHITE,BARK)
 if(R>.8)cinch(b,n,path,xyz)
 // Raised narrow filaments run over the twisting bark.
 if(R>.161)fine(b,f=>{
   for(let h of [.0,.139,.412,.647,.758,.899]){
     let path=Array.from({length:n+1},(_,k)=>xyz(h,k/n,k,.004)[0])
     f.tube(h===.647||h===.139?0xd48d3c:0x4c2926,path,.049*R,n*2,5,.004)
   }
 })
 b.egg(bark,...points.at(-1).toArray(),r*1.121,r,r,0,8)
 return path
}
function knot(s,anchor,L,i){
 const {b,l}=s
 const X=anchor.x,Z=anchor.z,Y=anchor.y-L
 b.rod(0x911f23,[X,Y,Z],anchor,.017,.028,0,6)
 if(i%3===0){
    lantern(s,X,Y,Z,.896,true,anchor.y)
    return
 }
 b.egg(0xa9191c,X,Y+.568,Z,.068,.088,.069,0,9)
 b.frame(X,Y,Z,i*.654,()=>{
   b.box(0x752918,0,.304,0,.244,.562,.045,WOOD)
   b.box(gilt,0,.302,.023,.217,.546,.013)
   b.box(0xb02217,0,.3,.037,.194,.523,.021)
   b.ring(wire,0,.398,.058,.061,.012,0,0,0,13,5)
   for(let j=0;j<4;j++)b.box(wire,.023*sin(j*1.52),.296-.054*j,.057,.07+.026*cos(j),.013,.007)
   b.egg(teal,0,-.021,0,.046,.052,.046,0,8)
   for(let n=0;n<6;n++)b.tube(n%2?0xe6421b:0xe7892b,[[0,-.061,0],[.037*sin(n),-.166,.037*cos(n)],[.086*sin(n),-.355,.072*cos(n)]],.018,6,4,.004)
 })
}
export function wishTree(s){
 const {b,w,p,l}=s,rand=rng(20757),points=[]
 const X=.441,Z=7.217
 const trunk=limb(b,[[0,-.213,0],[-.356,1.343,.116],[-.113,2.714,.547],[.746,3.934,.561],[.766,5.783,.169],[-.061,7.25,-.432],[-1.093,8.979,.084]].map(([x,y,z])=>vec(x+X,y,z+Z)),.851,.101,32,48,7)
 underTree(s,X,Z)
 for(let i=0;i<12;i++){
    const k=(i+.5)/12,r=.85-.751*k**.73
    const head=trunk.getPointAt(i/12),foot=trunk.getPointAt((i+1)/12),a=trunk.getPointAt(k)
    s.solid(a.x,head.y,a.z,r,foot.y-head.y,r,true)
 }
 for(let i=0;i<10;i++){
   const a=tau*i/10
   const g=(r,h,da=0)=>vec(X+r*sin(a+da),h,Z+r*cos(a+da))
   limb(b,[g(.27,1.131),g(.733,.513,.065),g(1.116,.238,.201),g(1.841,0),g(2.246,-.031,-.13)],.31,.036,9,7,i)
 }
 function foliage(pt,angle,pitch,R){
   for(let k=0;k<8;k++){
     const a=angle+k*2.4
     const color=col([0xfffbef,0xffb384,0xffe699,0xffd5bc,0xffe881,0xffa773][Math.floor(rand(0,6))])
     points.push([pt,a,pitch+rand(-.889,.653),R*rand(.794,1.219),rand(-.73,.69),color])
   }
 }
 for(let i=0;i<14;i++){
    const a=i*2.4+.237,f=i/14,from=trunk.getPointAt(.36+.61*f)
    const R=rand(4.87,6.451)*(1-.457*f*f)
    const swing=rand(-.39,.291),rise=rand(1.288,2.648)
    const reach=(r,dy,da=0)=>{
      let h=a+da
      return vec(from.x+r*R*sin(h),from.y+dy,from.z+r*R*cos(h)*.472)
    }
    let branch=limb(b,[from,reach(.267,1.092,swing),reach(.591,1.22+rise*.183,swing*.2),reach(.822,rise*.824),reach(1,rise,swing*.41)],.343-.229*f,.057,18,10,i)
    if(i<11)knot(s,branch.getPointAt(.61+.219*(i%2)),1.373+rand(0,.721),i)
    for(let k=0;k<6;k++){
       const v=.273+k*.137,pt=branch.getPointAt(v)
       const q=a+rand(.44,1.455)*(k%2?1:-1)
       const arm=(r,y,d=0)=>vec(pt.x+sin(q+d)*r,pt.y+y,pt.z+cos(q+d)*r*.761)
       const r=rand(1.09,1.987),h=rand(.221,1.626)
       const spur=limb(b,[pt,arm(.384*r,h*.467,-.23),arm(.71*r,h*.733,.25),arm(r,h)],.108,.029,9,6,k)
       if(i<7&&k===3)knot(s,spur.getPointAt(.713),1.822,i+14)
       fine(b,f=>{
          for(let n=0;n<6;n++){
            const base=spur.getPointAt(.313+.137*n),az=q+rand(.343,1.406)*(n%2?1:-1)
            const tip=base.clone().add(vec(.829*sin(az),rand(.057,.735),.688*cos(az)))
            f.rod(bark,base,tip,.023,.009,0,5)
            foliage(tip,az,rand(.349,1.29),rand(.242,.439))
            if(!w.compact||n%2)foliage(tip.clone().lerp(base,.642),az+.183,1.463,.397)
          }
       })
    }
 }
 fans(w,p,points)
 // Wind-blown leaves fall with a flutter. They do not create solid walls.
 const count=w.compact?82:139,mat=flat(0xffbf3c,{side:T.DoubleSide})
 const fall=new T.InstancedMesh(surface(6,1,(u,v)=>[(u-.5)*v,.83*v-.2*(u-.5)**2,.12*sin(5*u)]),mat,count)
 const q=new T.Object3D()
 fall.frustumCulled=false;p.add(fall)
 w.actors.push(({t,pos})=>{
    fall.visible=p.position.distanceToSquared(pos)<38**2
    if(!fall.visible)return
    for(let i=0;i<count;i++){
       const v=(i*.61803+t*(.056+.043*(i%5)/4))%1
       q.position.set(sin(3.276*i)*6.24+1.347*cos(t*.439+i),.221+(1-v)*8.763,Z-5.391*v+2.141*sin(i*4.851+t*.732))
       q.rotation.set(4.58*i+t*1.113,v*19.631,1.418*sin(i*.623+t*3.191))
       q.scale.setScalar(.163*sin(PI*v)**.493)
       q.updateMatrix();fall.setMatrixAt(i,q.matrix)
    }
    fall.instanceMatrix.needsUpdate=true
 })
}
