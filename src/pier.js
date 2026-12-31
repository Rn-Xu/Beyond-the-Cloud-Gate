// Two open-ended quays. Buildings, foliage and ferry can all be reached
// without a map jump. The departure platform is at the same height as the pier.
import {PI,half,tau,sin,cos,smooth,group,vec,glow,mesh,flat,Batch,STONE,WOOD,GOLD,PAVE,WHITE} from './base'
import {gilt,wire,bronze,teal,malachite,turn,flourish,leafRelief,pair,fine} from './craft'
import {fence} from './timber'
import {lantern} from './lantern'
import {marker,plaque} from './insignia'

export const isle={id:-3,x:89,y:54,z:99,r:12.511,rz:12.22,zh:'长明洲'}
export const quays=[{dir:1,len:17.918,y:22.182,z:-12.082},{dir:-1,len:16.886,y:54.182,z:82.114}]
export function landing(s,index){
 const {p,w,b,l,floor}=s
 const {dir:d,len:D}=quays[index],L=index?6.879:5.616,H=.182
 const end=d*D,mid=d*(D-L*.5),start=d*(D-L)
 b.box(0x622219,0,H-.201,mid,4.217,.309,L,WOOD)
 b.box(malachite,0,H-.321,mid,4.307,.241,L,WOOD)
 floor(0,H,mid,2.119,L*.5,false,.521)
 const N=Math.ceil(L/.256)
 for(let k=0;k<N;k++){
    const z=start+d*(k+.5)*L/N
    b.box([0x9b422d,0xae5031,0xc36239,0xc76639][(k+index)%4],0,H-.049,z,4.24,.097,L/N-.009,WOOD,0,0,0,1.878,.346)
 }
 for(let side of pair){
    const X=side*1.901
    b.box(0x842c28,X,H-.042,mid,.422,.121,L,WOOD)
    b.box(gilt,X-side*.241,H,mid,.047,.025,L)
    b.box(gilt,X+side*.249,H-.212,mid,.043,.053,L)
    b.box(teal,X+side*.253,H-.342,mid,.049,.171,L)
    fence(s,X,H+.022,start+.095*d,0,d*(L-1.31),true,3)
    lantern(s,X,H+1.391,end-d*.394,1.071,false)
    b.box(0x7e301b,X*.671,H-.417,mid,.254,.323,L+.218,WOOD)
    b.box(gilt,X*.671,H-.416,end+.12*d,.354,.282,.098)
    b.box(0x7e301b,X*.671,H-.893,mid+.237*d,.247,.266,L-.942,WOOD,-.193*d)
    b.box(gilt,X*.671,H-.918,end-.262*d,.354,.274,.09)
 }
 b.box(gilt,0,H-.173,end+d*.028,4.292,.145,.074)
 b.plane(0xffe69a,0,H-.168,end+d*.067,4.2,.124,GOLD,0,d<0?PI:0,0,4,1)
 b.cyl(malachite,0,H+.008,end-1.161*d,1.063,.049,1.084,0,40)
 const at=end-1.161*d
 for(let r of [.491,.923,1.034])b.ring(gilt,0,H+.037,at,r,.013,half,0,0,46,5)
 for(let k=0;k<12;k++)b.frame(0,H+.038,at,k*PI/6,()=>{
   leafRelief(b,(u,v,t)=>[u,t,v],[0,.478],[0,.882],.084,k%2?[gilt,bronze,wire]:[teal,malachite,wire],.055,9,.011)
 })
 for(let k=0;k<3;k++){
   const a=k*PI/3
   for(let side of pair){
      b.frame(0,H+.043,at,side*PI+a,()=>{
        b.egg(wire,0,.004,.967,.021,.008,.024,0,6)
      })
   }
 }
 const ring=new Batch()
 for(let r of [.373,.649,.809])ring.ring(0x7bfdf5,0,.051,0,r,.009,half,0,0,49,5)
 for(let i=0;i<9;i++)ring.frame(0,.049,0,i*tau/9,()=>{
   ring.egg(0xffdc89,0,.008,.394,.052,.024,.048,0,7)
 })
 const plate=group(p,0,H,at)
 ring.draw(plate,w.pal.light)
 const star=glow(plate,w.maps.glow,0xffeeb5,0,.217,0,1.391,.597)
 w.actors.push(({pos,t})=>{
    plate.visible=!!w.realm?.has('year')&&pos.distanceToSquared(p.position)<58**2
    if(!plate.visible)return
    plate.rotation.y=t*.461
    star.material.opacity=.426+.191*sin(2.581*t)
 })
 const title=index?'长明洲':'云鲸渡',yaw=d>0?-2.71:.482
 const mx=d*2.892,mz=start-1.493*d
 marker(s,mx,0,mz,title,yaw)
 plaque(s,mx-sin(yaw)*.184,1.151,mz-cos(yaw)*.184,title,.512,1.431,yaw+PI,true)
}
