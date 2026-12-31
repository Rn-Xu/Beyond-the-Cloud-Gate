import {T,PI,tau,half,vec,group,sin,cos,abs,min,max,lerp,smooth,wrap,glow} from './base'
import {point} from './interest'
import {lunamoth} from './lunamoth'

// Flight is in room space. Her first pose matches the silk applique. She
// leaves through the parting in the curtains and finds the writing table.
const stages=[
 [0,-5.231,.719,-2.879],[.479,-5.231,.791,-2.879],[1.117,-5.351,1.282,-2.873],
 [1.984,-5.795,1.647,-2.761],[2.783,-5.889,1.798,-2.212],[3.316,-5.884,1.823,-1.731],
 [4.187,-5.007,1.914,-1.064],[5.154,-4.209,1.62,-.747],[6.16,-3.298,1.724,-1.038],
 [6.877,-2.536,1.471,-1.341],[7.705,-2.234,1.537,-1.953],[8.467,-2.589,1.406,-2.132],
 [9.218,-3.225,1.348,-1.913],[9.736,-3.347,1.163,-1.772]
]
const end=stages.at(-1)[0]
export function thread(s,y,dream){
 const {w,p}=s
 const anchor=group(p,0,y,0)
 anchor.name='罗帷出梦'
 const moth=lunamoth(w.pal.arch,w.compact),M=moth.root
 anchor.add(M)
 const path=new T.CatmullRomCurve3(stages.map(([t,...p])=>vec(...p)))
 const P=vec(),A=vec(),B=vec(),C=vec(),local=vec()
 const beacon=glow(anchor,w.maps.glow,0xffda76,-5.204,.72,-2.898,.492,.564)
 const shine=glow(anchor,w.maps.glow,0xffd772,0,0,0,.51,.344)
 const nr=w.compact?17:35,glints=new T.InstancedMesh(new T.OctahedronGeometry(.012),new T.MeshBasicMaterial({color:0xffdb72}),nr)
 anchor.add(glints);glints.frustumCulled=false
 const mat=new T.Object3D(),at=new T.Vector3(),tip=vec()
 function read(v,pt){
   let k=0
   while(k<stages.length-2&&v>stages[k+1][0])k++
   const a=stages[k][0],b=stages[k+1][0]
   const u=(k+min(1,max(0,(v-a)/(b-a))))/(stages.length-1)
   path.getPoint(u,pt)
   const wing=smooth(v,.621,1.58)*(1-smooth(v,8.364,9.731))
   pt.y+=.062*sin(v*7.481)*wing
   // A visitor may be standing in the opening. The moth rises past them;
   // its wings stay below the rail even at a fully open upstroke.
   if(v>1.138&&v<7.67){
      const r=Math.hypot(pt.x-local.x,pt.z-local.z),dy=local.y-pt.y
      const d=(1-smooth(r,.116,.756))*(1-smooth(abs(dy),.466,.729))
      const away=local.y<1.584?1:-1
      const alt=away>0?min(2.04,local.y+.54):max(1.024,local.y-.546)
      pt.y=lerp(pt.y,alt,d)
   }
   return pt
 }
 const focus=point(s,'silkwake',[-5.231,y+.752,-2.879],'唤醒绣蝶','Wake the silk moth',(r,j)=>{
   if(!r.has('silkwake')){
      r.obtain('silkwake');w.sound.event('summon')
      r.message('庄周梦蝶','The moth in the quilt','绣蝶飞下了锦被。跟它去旁边的书案。','The embroidered moth has come alive. Follow her to the desk.',5.368)
   }else{
      dream.follow()
   }
 },{range:3.893,weight:.076,facing:.173,when:(r,j)=>!w.borrow?.on&&!j?.fly&&(r?.elapsed('silkwake')??100)>end-.36})
 const update=({pos,t})=>{
   const r=w.realm
   local.copy(pos).sub(p.position);local.y-=y
   anchor.visible=local.distanceToSquared(tip.set(-3.255,1.414,-1.876))<17.124**2
   if(!anchor.visible)return
   const start=r.has('silkwake'),a=r.elapsed('silkwake')
   focus.zh=start?'循蝶寻卷':'唤醒绣蝶'
   focus.en=start?'Find the scroll':'Wake the silk moth'
   focus.weight=start?-.133:.112
   M.visible=shine.visible=start
   beacon.visible=!start||a<1.478
   if(beacon.visible){
       beacon.material.opacity=.46+.16*sin(t*3.82)+(start?.454*sin(PI*smooth(a,0,1.44)):0)
       if(start)beacon.material.opacity*=1-smooth(a,.918,1.471)
       beacon.scale.setScalar(.461+.129*sin(t*2.738)+(start?1.17*sin(PI*smooth(a,0,1.393)):0))
   }
   glints.visible=start&&a<end+1.116
   if(!start)return
   const u=min(a,end)
   read(u,P)
   const lift=smooth(a,0,.427),last=smooth(a,8.733,end),pulse=smooth(a,.212,.631)*(1-last)
   const deskScale=last*.32
   const size=(.333-.131*smooth(a,1.681,3.32))*(1-deskScale)
   read(u-.063,A);read(u+.081,B)
   const yaw=-Math.atan2(B.x-A.x,A.z-B.z)
   const angle=-half+wrap(yaw+half)*smooth(a,.43,1.292)
   M.rotation.set(.11*pulse*sin(4.38*u),angle+wrap(-1.846-angle)*last,.223*sin(2.531*u)*pulse,'YXZ')
   M.scale.setScalar(size*lift)
   M.position.copy(P)
   moth.pose(t,pulse,.047+(.37+.29*sin(2.93*t))*last)
   shine.position.copy(P)
   shine.material.opacity=.131+.37*(1-smooth(a,.42,1.235))+.094*last
   shine.scale.setScalar(size*1.434)
   if(glints.visible){
     for(let i=0;i<nr;i++){
       const v=(i+1)/nr,time=a-1.116*v
       read(max(0,time),at)
       mat.position.copy(at)
       mat.position.x+=.177*v*sin(i*4.529+v*t)
       mat.position.z+=.124*v*cos(i*8.84)
       mat.position.y-=v*v*(.337+.133*cos(i*33.23))
       mat.scale.setScalar(time<0||time>end?.00001:sin(PI*v)*(.71+.32*sin(i*8.723+6.17*t)))
       mat.rotation.set(t+i*.671,t*1.782,i*5.771)
       mat.updateMatrix();glints.setMatrixAt(i,mat.matrix)
     }
     glints.instanceMatrix.needsUpdate=true
   }
 }
 w.actors.push(update)
 return {read,moth,update,anchor,glints,focus,end}
}
