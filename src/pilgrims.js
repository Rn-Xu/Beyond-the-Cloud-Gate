import {T,PI,tau,sin,cos,hypot,pow,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,glow,Batch,WHITE} from './base'
import {tailMesh} from './wake'
// A pair of sword couriers trace their own circular route between the outer courts.
function courier(w,style){
 const p=group(w.scene),b=new Batch(),lit=new Batch()
 const hem=style?0x9e3d29:0x214c59,robe=style?0xffde9d:0xe4f3f4,lining=style?0xfb7749:0xa2dacd
 const hair=0x211824,gold=0xffcc77,skin=0xe6b394
 for(let d of [-1,1]){
   b.rod(hair,[.086*d,.422,d*.266],[.111*d,.091,d*.366],.057,.042,0,6)
   b.egg(hair,.111*d,.087,d*.366-.036,.094,.084,.213,0,7)
 }
 b.add(surface(14,8,(u,v)=>{
   const a=u*tau
   let r=lerp(.172,.396,v**1.47)+.033*sin(a*6.0)
   return [r*sin(a),1.081-.838*v+.085*v*sin(a*3)+(.123+.119*cos(a))*v*v,r*cos(a)*(1.+v*.366)+.361*v*v-.106*(1-v),u,v,tint(robe,.736+.161*sin(a*6.7)+.112*cos(a*2))]
 }),WHITE)
 b.rod(hem,[0,.919,0],[0,1.376,-.13],.148,.221,0,8)
 for(let d of [-1,1]){
   b.rod(robe,[d*.176,1.371,-.106],[d*.281,1.039,d*.137],.123,.156,0,7)
   b.rod(hem,[d*.281,1.039,d*.137],[d*.312,.967,d*.282],.161,.213,0,7)
   b.egg(skin,d*.316,.953,d*.298,.062,.073,.071)
   b.rod(gold,[d*.178,1.416,-.187],[-d*.086,1.102,-.204],.018)
 }
 b.egg(hem,0,.984,-.047,.187,.11,.211)
 b.egg(skin,0,1.611,-.173,.136,.184,.147)
 b.egg(hair,0,1.691,-.132,.156,.167,.142)
 b.egg(hair,0,1.849,-.104,.082,.098,.087)
 b.cyl(gold,0,1.792,-.108,.095,.047,.095,0,8)
 b.tube(hair,[[0,1.667,-.034],[0,1.469,.136],[0,1.19,.491],[.117,1.104,.851]],.087,7,6,.003)
 for(let d of [-1,1]){
    b.tube(lining,[[d*.136,1.08,-.014],[d*.214,1.048,.539],[d*.244,.851,1.082],[.37*d,1.084,1.561]],.08,7,5,.008)
    b.tube(hem,[[d*.059,1.702,-.076],[d*.125,1.584,.478],[d*.116,1.469,.891],[d*.179,1.54,1.324]],.041,7,5,.003)
 }
 b.rod(hem,[-.103,.838,.32],[.294,1.989,.174],.049,.042)
 b.rod(gold,[.172,1.776,.168],[.324,1.692,.205],.021)
 lit.box(0xfff4cd,0,.0,0,.311,.041,2.812)
 lit.rod(0xfff8dc,[0,.0,-1.383],[0,.01,-2.064],.134,.007)
 b.box(gold,0,0,1.426,.512,.11,.117)
 b.rod(hem,[0,0,1.491],[0,0,1.948],.046)
 b.draw(p,w.pal.arch);lit.draw(p,w.pal.light)
 const flare=glow(p,w.maps.glow,style?0xffcdae:0x75fff8,0,0,1.376,1.774,.94)
 const tail=tailMesh(w,39,style?0xffcca1:0x68ffff,.79)
 return {p,tail}
}
export function disciples(w){
 const path=[[-45,19,-25],[-12,10,-37],[12,14,-53],[39,17,-52],[62,21,-52],[76,34,-89],[51,41,-131],[9,29,-135],[-52,24,-113],[-97,22,-78],[-94,23,-23]]
 const curve=new T.CatmullRomCurve3(path.map(a=>vec(...a)),true)
 curve.arcLengthDivisions=420
 const set=[courier(w,0),courier(w,1)],L=curve.getLength(),V=vec(),to=vec(),up=vec(0,1,0),rot=new T.Matrix4()
 const get=(s,a)=>curve.getPointAt(mod(s/L),a)
 w.actors.push(({t,pos})=>{
  for(let i=0;i<set.length;i++){
   let d=34+11.34*t-i*16.61,h=i*2.42
   let {p,tail}=set[i]
   get(d,p.position);p.position.y+=h
   get(d+1,to);to.y+=h
   p.quaternion.setFromRotationMatrix(rot.lookAt(p.position,to,up));p.rotateZ(.193*sin(t*.58))
   p.scale.setScalar(1.168*smooth(p.position.distanceTo(pos),1,6))
   for(let k=0;k<39;k++){
     get(d-1.592-k*.472,V);V.y+=h
     tail.set(k,V,up,.185-.137*k/39)
   }
   tail.commit()
  }
 })
}

