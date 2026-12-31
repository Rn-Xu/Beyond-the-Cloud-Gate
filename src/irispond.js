// The foreground of the handscroll is intentionally sparse. Its margins
// have miniature irises, hand-thrown stones, lotus and a shoal in motion;
// the two broad banks in between are left for the player's buildings.
import {T,PI,tau,half,sin,cos,hypot,abs,min,max,clamp,smooth,lerp,pow,vec,group,mesh,col,tint,rng,surface,Batch,GLAZE,WHITE} from './base'
import {pair,gilt,wire,bronze,malachite,weld,leafRelief} from './craft'
import {jadeSpire} from './greenstone'
import {album} from './papermount'

function unfurl(b,x,y,z,R,seed){
 const rand=rng(seed)
 for(let k=0;k<2;k++){
    const a=rand(0,tau),r=R*rand(.974,1.537),X=x+.88*R*sin(a),Z=z+.88*R*cos(a)
    const rim=(u,v,h=0)=>{
       const p=a+tau*u*.944,q=r*v*(1+cos(9*p)*.023)
       return [X+sin(p)*q,y+.021+.028*k+r*v*v*(.112+.036*cos(7*p)+.097*sin(3*p))+.027*v*sin(p)+h,Z+cos(p)*q*.782]
    }
    b.add(surface(23,5,(u,v)=>[...rim(u,v),u,v,col(0x63a46e).lerp(col(0x10493f),smooth(v,.281,.967)).multiplyScalar(.886+.14*cos(63*u))],true),WHITE)
    for(let i=0;i<7;i++)b.tube(0x91c475,[0,.29,.61,.932].map(v=>rim(i/6,v,.0032)),.0036,4,4,.001)
 }
 for(let k=0;k<3;k++){
   const m=7-k
   for(let j=0;j<m;j++){
     const a=tau*(j/m+.052*k),width=R*(.354-.042*k)
     b.add(surface(4,7,(u,v)=>{
       const dx=(2*u-1),q=width*pow(sin(PI*v),.639)*dx,h=R*(.132+v*(.864-.229*k))
       const t=R*(v*(.48+.243*k)+.144*sin(PI*v)*(dx*dx-.231)+.06*v**4)
       const hue=col(0xffd7ab).lerp(col(k===0?0xe0517b:0xd45466),smooth(v,.236,.972))
       return [x+h*sin(a)+q*cos(a),y+t+.061,z+h*cos(a)-q*sin(a),u,v,hue.multiplyScalar(1-.188*dx*dx)]
     },true),WHITE)
   }
 }
 b.egg(gilt,x,y+.061+R*.38,z,.23*R,.19*R,.23*R,0,11)
 for(let i=0;i<10;i++){
   const a=tau*i/10
   b.egg(wire,x+R*.278*sin(a),y+.071+R*.431,z+R*.278*cos(a),R*.042,R*.091,R*.052,0,6)
 }
}
function iris(b,x,y,z,H,rand){
 const n=9
 for(let k=0;k<n;k++){
    const a=tau*k/n,r=rand(.153,.463)
    b.add(surface(2,8,(u,v)=>{
       const d=(u-.5)*.129*H*sin(PI*v),h=H*(.612+sin(a*5.7)*.28)*(v-.241*v*v)
       const f=r*H*v**1.689
       return [x+f*sin(a)+d*cos(a),y+h+.011*(u===.5?1:0),z+f*cos(a)-d*sin(a),u,v,col(0x1d4833).lerp(col(0xb3ce60),v)]
    }),WHITE)
 }
 let c=rand(.889,1.133)
 const tip=[x-.069,y+c*H,z]
 b.rod(0x587f37,[x,y-.024,z],tip,.008,.005,0,5)
 for(let i=0;i<6;i++){
    const a=i*tau/6
    const hue=i%2?0xb692dd:0x694eae
    b.add(surface(4,6,(u,v)=>{
      const q=.091*(2*u-1)*sin(PI*v),r=(i%2?.089:.158)*v
      return [tip[0]+q*cos(a)+r*sin(a),tip[1]+(i%2?.131*v:.028*v-.083*v*v)+.028*sin(PI*v)*(2*u-1)**2,tip[2]+r*cos(a)-q*sin(a),u,v,col(0xffd176).lerp(col(hue),smooth(v,.16,.831))]
    }),WHITE)
 }
}
function shoal(w,f){
 const b=new Batch()
 const verm=0xf45637,pearl=0xffecc4
 const profile=[[-.238,.002],[-.221,.027],[-.196,.048],[-.146,.066],[-.092,.069],[-.037,.058],[.047,.049],[.107,.032],[.165,.021],[.216,.011]]
 b.add(weld(surface(13,profile.length-1,(u,v,i,j)=>{
    const [z,r]=profile[j],a=tau*u
    const tint=col(sin(4.08*a+v*31)>.236||j<3?verm:pearl)
    return [r*sin(a),r*.996*cos(a),z,u,v,tint]
 }),13),WHITE)
 for(let s of pair){
   b.egg(0x13212e,s*.049,.018,-.176,.012,.019,.015,0,7)
   b.add(surface(5,7,(u,v)=>{
       const w=.027+.062*v
       return [s*(.013+.137*v+(2*u-1)*w*sin(PI*v)),(.067*v+.02)*sin(PI*u)*s,.167+.196*v+.067*v*u,u,v,col(verm).lerp(col(0xffd479),v)]
   }),WHITE)
   b.egg(0xec802e,.073*s,-.026,-.031,.027,.009,.071,0,8,.193,-.665*s)
 }
 const mat=w.pal.arch.clone()
 mat.customProgramCacheKey=()=> 'silk-koi'
 mat.onBeforeCompile=s=>{
   w.pal.arch.onBeforeCompile(s)
   s.uniforms.swimTime=w.time
   s.vertexShader='uniform float swimTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     transformed.x+=sin(13.*swimTime+position.z*9.)*.173*max(0.,position.z+.114);
   `)
 }
 const n=7,o=new T.InstancedMesh(b.geo(),mat,n)
 o.frustumCulled=false
 const twin=f.share(o)
 const q=new T.Object3D()
 f.animate.push((t,pos)=>{
    const near=Math.hypot(pos.x-album.x,pos.z-album.z)
    o.visible=near<21;twin.visible=false
    if(!o.visible)return
    for(let i=0;i<n;i++){
       const a=t*(.314+i*.012)+i*tau/n,r=1.282+.426*cos(i*3.126+t*.481)
       const x=sin(a)*r,z=1.172+r*.836*cos(a)
       const h=f.hill.at(x,z)
       q.position.set(x,min(.468,max(h+.118,.351+.061*cos(i*7+t*2.162))),z)
       q.rotation.y=a-half
       q.scale.setScalar(.724+.168*cos(i*5))
       q.updateMatrix();o.setMatrixAt(i,q.matrix)
    }
    o.instanceMatrix.needsUpdate=true
 })
 f.release.push(()=>{o.dispose();twin.dispose();mat.dispose()})
}
function mist(w,f){
  const R=rng(513),n=w.compact?42:119,shape=new T.OctahedronGeometry(.014)
  const mat=new T.MeshBasicMaterial({color:0xbaecfc,transparent:true,opacity:.581,depthWrite:false})
  const spray=new T.InstancedMesh(shape,mat,n),q=new T.Object3D()
  const profiles=Array.from({length:n},()=>[R(.139,.622),R(0,tau),R(.873,1.574),R(),R(.283,.919)])
  spray.frustumCulled=false
  spray.renderOrder=-1
  const twin=f.share(spray)
  twin.visible=false
  f.animate.push((t,pos)=>{
    spray.visible=Math.hypot(pos.x-album.x,pos.z-album.z)<39
    if(!spray.visible)return
    for(let i=0;i<n;i++){
       const [reach,a,rate,phase,height]=profiles[i],u=(phase+t*rate)%1
       const Y=height*u*(1-u)*1.84
       q.position.set(-.13+(.428+reach*u)*sin(a),.601+Y,-2.731+.913*reach*u+.228*cos(a))
       q.scale.set(.616,1.716,.526).multiplyScalar(sin(u*PI)*(.847+1.534*height))
       q.rotation.set(a+u*2,a,i)
       q.updateMatrix();spray.setMatrixAt(i,q.matrix)
    }
    spray.instanceMatrix.needsUpdate=true
  })
  f.release.push(()=>{mat.dispose();spray.dispose();twin.dispose()})
}
export function pondMargins(w,f,stone){
 const b=new Batch(),rocks=new Batch(),rand=rng(43632)
 const {hill}=f
 for(let i=0;i<297;i++){
    const z=rand(-2.344,8.891),x=rand(-4.194,4.19),h=hill.at(x,z)
    if(h<.474||h>.74||abs(x)<1.43)continue
    const r=rand(.065,.207)
    jadeSpire(rocks,x,z,h-.079,h+r*.582,r,r*rand(.518,1.327),i*73+141,7,true,rand()<.48)
    if(i%3===0)iris(b,x+.133,h-.053,z+.049,rand(.315,.526),rand)
 }
 for(let [x,z,r] of [[-2.372,.316,.238],[-2.671,.982,.197],[1.916,2.517,.273],[.832,4.716,.197],[-.52,6.433,.19],[1.536,-1.241,.194]]){
    if(hill.at(x,z)<.467)unfurl(b,x,.606,z,r,rand(131,9874))
 }
 for(let x of [-1.182,1.118]){
   for(let k=0;k<9;k++){
      const X=x+rand(-.261,.418),Z=-2.523+rand(-.47,.361),H=hill.at(X,Z),r=rand(.109,.377)
      jadeSpire(rocks,X,Z,max(.07,H-.214),H+rand(.36,1.438)*r,r,r*rand(.717,1.182),k*7+39,9,true)
   }
 }
 f.share(rocks.draw(null,stone));f.share(b.draw(null,w.pal.arch))
 shoal(w,f);mist(w,f)
}
