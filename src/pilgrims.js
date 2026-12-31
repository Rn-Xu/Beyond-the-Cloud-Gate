import {T,sin,smooth,mod,vec,group,glow} from './base'
import {tailMesh} from './wake'
import {safeAltitude} from './flock'
import {vestments} from './disciple'
import {airYield} from './airspace'
function courier(w,style){
 const p=group(w.scene),near=group(p),far=group(p)
 p.name=style?'流霞':'寒碧'
 vestments(w,near,style,true);vestments(w,far,style,false)
 glow(p,w.maps.glow,style?0xffcdae:0x75fff8,0,0,1.376,1.574,.88)
 const tail=tailMesh(w,39,style?0xffcca1:0x68ffff,.79)
 return {p,near,far,tail,bank:airYield(3.535,1.177,style?-1:1)}
}
export function disciples(w){
 const path=[[-45,19,-25],[-12,10,-37],[12,14,-53],[39,17,-52],[62,21,-52],[76,34,-89],[51,41,-131],[9,29,-135],[-52,24,-113],[-97,22,-78],[-94,23,-23]]
 const curve=new T.CatmullRomCurve3(path.map(a=>vec(...a)),true)
 curve.arcLengthDivisions=740
 const set=[courier(w,0),courier(w,1)],L=curve.getLength(),V=vec(),to=vec(),up=vec(0,1,0),rot=new T.Matrix4()
 const altitude=safeAltitude(w,(u,V)=>curve.getPointAt(u,V),L,1.174,3.697,7.14)
 const get=(s,P,H,rise)=>{
    const k=mod(s/L)
    curve.getPointAt(k,P);P.y=altitude(k,rise)+H
    return P
 }
 function pose(t,pos){
  const rise=w.rise(t)
  for(let i=0;i<set.length;i++){
   const d=34+11.34*t-i*16.61,h=i*2.42
   const {p,near,far,tail,bank}=set[i]
   get(d,p.position,h,rise);get(d+1,to,h,rise)
   const shift=bank(p.position,pos,t)
   p.position.add(shift);to.add(shift)
   p.quaternion.setFromRotationMatrix(rot.lookAt(p.position,to,up));p.rotateZ(.149*sin(t*.58+.414*i))
   p.scale.setScalar(1.168)
   if(pos&&w.journey.mode==='play'&&p.position.distanceToSquared(pos)<144){
      for(const h of [.52,1.51])w.dragonGuard.addBird(V.copy(p.position).addScaledVector(up,h),.982)
      for(const d of [-1.91,-.836,.277,1.36])w.dragonGuard.addBird(V.set(0,0,d).applyQuaternion(p.quaternion).add(p.position),.649)
   }
   near.visible=!pos||p.position.distanceToSquared(pos)<(w.compact?19:31)**2
   far.visible=!near.visible
   for(let k=0;k<39;k++){
     get(d-1.695-k*.472,V,h,rise).addScaledVector(shift,1-smooth(k,1,36))
     tail.set(k,V,up,.169-.131*k/39)
   }
   tail.commit()
  }
 }
 w.actors.push(({t,pos})=>pose(t,pos))
 if(__DEBUG__)w.pilgrims={set,pose,L}
}

