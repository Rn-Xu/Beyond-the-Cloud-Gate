import {T,PI,tau,half,sin,cos,abs,max,min,smooth,lerp,group,vec,col,tint,glow,Batch,surface,WOOD,PAVE,STONE,WHITE} from './base'
import {turn,fine,malachite,gilt,wire,bronze,teal,cream,pair,leafRelief,jewel} from './craft'
import {glaze} from './carving'
import {hangLight} from './cloudwick'
import {ringInWind} from './chimecord'
import {giltBronze} from './chimebronze'
import {castBell} from './chimeshell'
import {strikingJade,silkTail,pivotY,tailY} from './chimependant'

const silk=0xb82b1f,black=0x391d22,ochre=0xbd7030,amber=0xff9c2d
function tassel(b,x,y,z,h,w,n=5){
  b.egg(0x6e2722,x,y,z,w*.83,w,w*.83,0,8)
  b.cyl(gilt,x,y-h*.112,z,w*.984,h*.082,w*.881,0,8)
  for(let i=0;i<n;i++){
    const a=i*tau/n,r=w*(i%2?.911:.745)
    b.rod(i%2?silk:0xe44922,[x+.54*r*sin(a),y-h*.145,z+.54*r*cos(a)],
       [x+1.16*r*sin(a),y-h*(.91+sin(i*7)*.084),z+1.16*r*cos(a)],.41*w,w*.236,0,4)
  }
}
export function lantern(site,x,y,z,s=1,hanging=true,hangY=null){
 const {b,l,p,w}=site
 const base=site.support?.(x,z,y-.21*s)??y-1.433*s
 const roof=hangY??y+.863*s
 if(site.wickCourt)return hangLight(site,x,y,z,s,hanging,roof)
 if(__DEBUG__&&b.audit)(b.audit.lamps??=[]).push({x,z,low:hanging?y-.852*s:base,high:hanging?y+.425*s:y+.72*s,r:(hanging?.271:.426)*s,hanging})
 const paper=[[0,-.31,.165],[1,-.26,.22],[2,-.12,.253],[3,.124,.253],[4,.26,.22],[5,.31,.165]]
 b.frame(x,y,z,0,()=>{
   if(hanging){
     const d=(roof-y)/s
     b.rod(black,[0,.381,0],[0,d,0],.018,.012,0,6)
     b.cyl(gilt,0,.406,0,.063,.058,.042,0,8)
   }else{
     const low=(base-y)/s
     turn(b,0,0,0,[[low-.034,.316,0x706453],[low+.084,.313,0xc6bca5],[low+.148,.229,0xe0c493],
       [low+.177,.194,bronze],[low+.251,.159,0x85664b],[-.599,.121,0xe3c79e],[-.521,.167,0xaa855d],
       [-.471,.35,0x69504a],[-.39,.359,0xcda367],[-.382,.23,0xeac286]],8)
     b.cyl(teal,0,-.601,0,.149,.108,.141,0,8)
     b.cyl(gilt,0,-.638,0,.158,.021,.158,0,8)
     turn(b,0,0,0,[[.334,.19,black],[.377,.381,malachite],[.401,.424,gilt],
      [.451,.314,malachite],[.545,.156,teal],[.614,.107,gilt],[.639,.052,bronze],[.668,.018,wire]],8)
     b.egg(wire,0,.691,0,.057,.082,.057,0,8)
   }
   for(const d of pair){
     b.cyl(black,0,d*.336,0,.209,.089,.209,0,8)
     b.cyl(gilt,0,d*.363,0,.223,.026,.222,0,8)
     b.cyl(ochre,0,d*.298,0,.216,.029,.216,0,8)
     b.cyl(teal,0,d*.284,0,.204,.021,.204,0,8)
   }
   for(let j=0;j<8;j++){
     const a=j*PI*.25
     const pts=paper.map(([i,h,r])=>[r*sin(a),h,r*cos(a)])
     // Folded ribs with a narrower waist than their lantern caps.
     for(let i=0;i<5;i++)b.rod(i===0||i===4?gilt:black,pts[i],pts[i+1],.012,.012,0,4)
   }
   fine(b,f=>{
     if(hanging){
       f.egg(wire,0,-.403,0,.061,.066,.061,0,8)
       f.egg(teal,0,-.466,0,.04,.044,.04,0,8)
       tassel(f,0,-.528,0,.339,.043,w.compact?3:7)
     }
     for(let j=0;j<8;j++){
       const a=(j+.5)*tau/8
       f.frame(0,0,0,a,f=>{
         for(const d of pair){
           f.rod(0x77301e,[0,.102*d,.235],[.074,.004*d,.235],.009,.005,0,4)
           f.rod(0x77301e,[0,.102*d,.235],[-.074,.004*d,.235],.009,.005,0,4)
         }
         f.box(gilt,0,0,.236,.046,.046,.012,0,0,0,.785)
         f.box(0x8c3021,0,0,.245,.026,.026,.01,0,0,0,.785)
       })
     }
   })
 },s)
 l.frame(x,y,z,0,l=>{
  const colors=[0xbd4219,0xff8b24,0xffc054,0xffdb81,0xffa13a,0xea5b1c]
  l.add(surface(8,5,(u,v,i,k)=>{
   const a=u*tau,[,h,r]=paper[k]
   return [(r-.002)*sin(a),h,(r-.002)*cos(a),u,v,tint(colors[k],i%2===1?.91:1.12)]
  }),WHITE)
 },s)
 if(s>.70)glow(p,w.maps.glow,0xff982d,x,y,z,1.97*s,.29)
}
export function bell(site,x,y,z,s=1,seed=0){
 const {p,w}=site,o=group(p,x,y,z)
 o.name='檐铃'
 const joint=group(o,0,pivotY,0),tail=group(joint,0,tailY,0)
 const sets=w.chimeWare??=[0,1,2,3].map(k=>[castBell(k),strikingJade(k),silkTail(k)])
 const nodes=[o,joint,tail].map((parent,i)=>{
    const a=new T.Mesh(sets[0][i],giltBronze(w))
    a.name=['听雨 · 八瓣青荷铎','听雨 · 双鱼合璧','听雨 · 朱缨'][i]
    parent.add(a)
    return a
 })
 o.scale.setScalar(s)
 const item={o,joint,tail,nodes,s,at:vec(),level:0}
 ;(w.chimes??=[]).push(item)
 ringInWind(w,item,seed)
}
