import {T,PI,tau,half,abs,min,max,smooth,sin,cos,lerp,vec,col,group,mesh,flat,lit,glow,tint,rng,surface,Batch,STONE,GLAZE,WOOD,WHITE} from './base'
import {turn,teal,gilt,wire,bronze,pair,fine,lotusBoss} from './craft'
import {hanging} from './scrollwork'
import {table,book,scroll,vessel} from './studio'
import {scribes} from './atelier'
import {point} from './interest'

const jade=0x316c45,fibre=0xecd99c
function cane(b,H,R,angle,upper,k){
 // Separate rings on either side of the oblique cut. Split caps are hollow.
 const shape=(a,s,h=0)=>[R*s*sin(a),R*s*cos(a)*.283+R*s*sin(a)*angle+h,R*s*cos(a)]
 const sign=upper?1:-1
 b.add(surface(16,4,(u,v)=>{
    const a=tau*u
    let [x,y,z]=shape(a,1)
    return [x,lerp(y,H*sign,v),z,u,v,tint(k%3===1?0x76a153:0x4f8854,.825+.136*cos(2*a)+.093*sin(11*a))]
 },!upper),WHITE)
 b.add(surface(16,1,(u,v)=>[...shape(u*tau,1-.374*v),u,v,fibre],upper),WHITE)
 b.add(surface(16,1,(u,v)=>[...shape(u*tau,.63,sign*v*.116),u,v,tint(0x50633c,1-v*.674)],upper),WHITE)
 b.cyl(jade,0,sign*.137,0,R*.746,.024,R*.746,0,14)
 if(upper){
   b.cyl(fibre,0,H,0,R,.019,R,0,17)
   b.cyl(0x304a2f,0,H+.008,0,R*.718,.014,R*.718,0,13)
 }
 for(let i=1;i<=3;i++){
   if(H<i*.276)break
   const h=i*.255*sign
   b.cyl(0x3d692f,0,h,0,R*1.124,.043,R*1.038,0,13)
   b.cyl(0xa6bd68,0,h+.018,0,R*1.136,.018,R*1.064,0,14)
 }
}
function practice(s){
 const {p,w,b}=s,x=3.477,z=3.591
 const target=group(p,x,0,z)
 target.rotation.y=-half
 const holder=new Batch(),heads=[]
 b.frame(x,0,z,-half,()=>{
    b.box(0x754432,0,.076,0,1.565,.137,.786,WOOD)
    b.box(0xd29149,0,.151,0,1.601,.034,.813)
    b.box(0x4f4a3a,0,.201,0,1.492,.078,.712,STONE)
    for(let i=-2;i<=2;i++)b.cyl(0x957c42,i*.213,.309,0,.127,.153,.116,0,10)
 })
 const base=group(target)
 const angles=[-.515,.661,.751,-.517,.537]
 for(let i=0;i<5;i++){
    const h=1.218+.146*(i-2),L=1.941-h+.178*cos(i*5.2)
    const x=(i-2)*.213,r=.094
    holder.frame(x,h,0,0,()=>cane(holder,h-.304,r,.69,false,i))
    const parts=new Batch()
    cane(parts,L,r,.69,true,i)
    const obj=parts.draw(target,w.pal.arch)
    heads.push({obj,x,h,L,angle:angles[i]})
 }
 for(let k=0;k<4;k++){
   const h=.627+k*.048
   holder.tube(k%2?0x994c22:0xd19957,[[0,h,-.121],[-.471,h,-.11],[-.537,h,0],[-.467,h,.117],[0,h,.125],[.467,h,.117],[.537,h,0],[.464,h,-.107],[0,h,-.127]],.023,35,5)
 }
 holder.draw(base,w.pal.arch)
 const wound=new Batch()
 wound.rod(0xb82f18,[-.625,.802,.127],[.641,1.664,.127],.016,.011,0,6)
 wound.rod(0xffc856,[-.625,.842,.127],[.641,1.704,.127],.007,.007,0,6)
 const path=wound.draw(target,w.pal.light)
 const anchor=p.localToWorld(vec(x-.125,1.202,z))
 s.solid(x,.091,z,.103,1.801,.559)
 const wall=w.blocks.at(-1);wall.mobile=true
 const sync=()=>{
    const age=w.realm?.elapsed('bamboo')??200
    wall.y=s.data.y+(age<1.902||age>8?1.994:1.451)
 }
 ;(w.movingParts??=[]).push({update:sync})
 const standing=r=>r.elapsed('bamboo')>8.33
 ;(w.wards??=[]).push({wall,pos:anchor,range:5.427,tolerance:.28,closed:standing,strike:r=>{
    r.obtain('bamboo');w.sound.event('piece')
    r.message('一剑五断','Five canes, one cut','藏剑峰有一道朱符，也能用这一剑破开。','Try the same stroke on the red seals at Sword Sanctuary.')
 }})
 point(s,'bamboo',[x-.156,1.12,z],'试剑 · 斩青竹','Cut the bamboo',r=>r.trace('cut'),{when:standing,range:3.871})
 w.actors.push(({pos,t})=>{
    target.visible=anchor.distanceToSquared(pos)<37**2
    const r=w.realm,age=r.elapsed('bamboo')
    const regrow=smooth(age,6.21,8.19)
    sync()
    if(!target.visible)return
    path.visible=age>=8.19
    for(let i=0;i<5;i++){
      const h=heads[i],time=max(0,age-i*.041),u=smooth(time,.0,.871)*(1-regrow)
      const rise=sin(PI*u)*.238
      h.obj.position.set(h.x+.056*h.angle*u,h.h+rise-u*(h.h-.299),.014+.187*u)
      h.obj.rotation.set(.729*u+.197*h.angle*u,0,-h.angle*u)
      const scale=age<6.21?1-smooth(time,1.039,1.887):regrow
      h.obj.scale.set(1,scale,1)
      h.obj.visible=scale>.01
    }
 })
}
export function windSchool(s){
 const {b}=s
 practice(s)
 b.frame(-3.436,0,3.83,half,()=>{
   table(b,2.71,.918,.819)
   fine(b,f=>f.frame(0,.819,0,0,()=>scribes(f)))
   for(let k=0;k<2;k++)fine(b,f=>f.frame(1.039,.822+k*.062,.031,-.173,()=>book(f,.399,.31,.061,4-k)))
 })
 for(let i=0;i<3;i++){
    const name=['破封','聚灵','借风'][i]
    hanging(s,-4.482,1.996,4.953-i*1.121,.869,half,name,['cut','circle','wind'][i])
 }
 point(s,'stencils',[-3.21,1.038,3.817],'研习三符','Study the signs',r=>{
   r.obtain('stencils')
   r.message('符箓入门','An introduction','正对青竹划直线。圆可聚灵，画山峰能借风。','Slash toward the bamboo. Draw ○ to gather, ∧ for wind.',6.21)
 },{range:2.81})
}
