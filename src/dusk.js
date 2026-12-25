import {T,PI,tau,sin,cos,hypot,abs,clamp,mod,lerp,smooth,vec,col,rng,min,max,group,mesh,flat,lit,glow,Batch,WHITE} from './base'
export function cycle(w){
 const {j:w0,sun,rim,hemi,journey:j}=w
 let night=false,start=0,span=.01,from=0
 const colors=[0xffdeb1,0x7dbeff,0xffe0c5,0x82a7f4,0xe7eeff,0x759bea,0xb0c2e6,0x44558c,0xffffff,0x6788c2,0xe6deea,0x254474].map(col)
 function set(to,time=4.88){
   start=j.t;span=Math.max(time,.00001);from=w.dark.value;night=to
   if(!time){from=w.dark.value=to?1:0}
   document.body.dataset.night=String(to)
 }
 function apply(t){
  let u=smooth(t,start,start+span)
  let value=lerp(from,night?1:0,u)
  const k=w.dark.value=value
  sun.color.copy(colors[0]).lerp(colors[1],k);sun.intensity=lerp(3.45,1.49,k)
  rim.color.copy(colors[2]).lerp(colors[3],k);rim.intensity=lerp(1.35,.366,k)
  hemi.color.copy(colors[4]).lerp(colors[5],k);hemi.intensity=lerp(1.65,.886,k)
  hemi.groundColor.copy(colors[6]).lerp(colors[7],k)
  w.pal.leaf.color.copy(colors[8]).lerp(colors[9],k)
  w.scene.fog.color.copy(colors[10]).lerp(colors[11],k)
 }
 const L=new Batch()
 L.cyl(0xff7731,0,0,0,.178,.492,.236,0,6)
 L.cyl(0xffb742,0,-.21,0,.194,.129,.201,0,6)
 L.cyl(0xffda70,0,-.281,0,.153,.072,.172,0,6)
 L.egg(0xffefb5,0,-.311,0,.073,.112,.073,0,6)
 for(let j=0;j<6;j++){
  let a=j*tau/6
  L.rod(0xb93719,[.187*sin(a),-.25,.187*cos(a)],[.239*sin(a),.248,.239*cos(a)],.011,.009,0,4)
 }
 const rand=rng(441),N=w.compact?95:231,lists=[],pos=new Float32Array(N*3)
 const lanterns=new T.InstancedMesh(L.geo(),flat(WHITE,{vertexColors:true}),N)
 lanterns.frustumCulled=false;w.scene.add(lanterns)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 const lamps=new T.Points(g,new T.PointsMaterial({color:0xff9b32,map:w.maps.glow,size:3.327,transparent:true,opacity:.84,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 lamps.frustumCulled=false;w.scene.add(lamps)
 for(let i=0;i<N;i++){
   let a=rand(0,tau),r=rand(17,83),near=i%3===1
   lists.push({x:(near?87:19)+sin(a)*r,z:(near?-34:-83)+cos(a)*r,y:rand(-16,68),a,s:rand(.482,1.231),k:rand(.622,1.53)})
 }
 let dummy=new T.Object3D()
 w.actors.push(({t})=>{
  apply(t)
  const dark=w.dark.value
  lanterns.visible=lamps.visible=dark>.014
  if(!lanterns.visible)return
  for(let i=0;i<N;i++){
    let {x,y,z,a,s,k}=lists[i]
    let h=mod(y+t*s,84)-16
    dummy.position.set(x+sin(a+t*.2)*1.51,h,z+cos(a+t*.323)*1.287)
    const edge=smooth(h,-16,-8)*(1-smooth(h,61,68))
    dummy.scale.setScalar(k*dark*edge)
    dummy.rotation.set(.19*sin(t+a),t*.1+a,.132*cos(a+t*1.42))
    dummy.updateMatrix();lanterns.setMatrixAt(i,dummy.matrix)
    dummy.position.toArray(pos,i*3)
  }
  lamps.material.opacity=dark*.751
  g.attributes.position.needsUpdate=true;lanterns.instanceMatrix.needsUpdate=true
 })
 return {set,toggle:()=>set(!night,3.61),get night(){return night}}
}

