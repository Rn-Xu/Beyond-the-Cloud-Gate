// Fitted collar, hinged chime and the hollow brocade under the forepaw.
import {lionClay} from './leocast'
import {hull} from './leocontour'
import {PI,tau,half,sin,cos,abs,sqrt,max,lerp,tint,surface,Batch,WHITE} from './base'
import {weld,gilt,wire,bronze,pair,turn,leafRelief} from './craft'
import {ramp,sweep,X as east} from './carving'
import {cloudCurl} from './leomane'

const oxblood=0x7a231b,carmine=0xaf3a24,ember=0xcf5633,umber=0x59221b
const bronzeDark=0x6c4025,cedar=0x814529,gold=0xd5a150,jade=0x31776d
function brassRing(b,...args){const start=b.n;b.ring(...args);b.code.fill(1,start,b.n)}
function sash(b,c,d,rich){
   // The raised forepaw changes sides. Let the lower hem rise to match.
   const bandY=a=>.579-.022*cos(a)-d*.009*sin(2*a)
   const n=rich?108:40
   const rim=[[-.049,-.019,umber],[-.064,.004,bronzeDark],[-.062,.024,bronze],[-.055,.039,gold],
      [-.049,.043,wire],[-.046,.042,cedar],[-.037,.039,oxblood],[-.023,.044,carmine],
      [-.009,.047,ember],[.009,.049,carmine],[.031,.046,carmine],[.041,.041,oxblood],
      [.044,.044,bronze],[.047,.046,gold],[.055,.039,gilt],[.061,.023,cedar],[.059,-.021,umber]]
   b.add(weld(surface(n,rim.length-1,(u,v,i,j)=>{
      const a=u*tau,[off,r,z]=rim[j],y=bandY(a)+off
      return [...hull(a,y,r),u*1.612,v,tint(z,1.026+.133*cos(14*a+18*y-.31))]
   }),n),WHITE,2)
   if(!rich)return
   // A raised lozenge made of four stitches follows the rounded neck.
   for(let k=0;k<15;k++){
      const t=tau*(k+.5)/15
      const at=(u,v,h=0)=>{
         const a=t+.124*u,y=bandY(a)+v*.041
         return hull(a,y,.044+.004*cos(v*.5*PI)+h)
      }
      for(let q of pair){
         const pts=[[-1,0],[-.634,.463*q],[0,.882*q],[.57,.43*q],[1,0]]
         b.tube(k%3===1?0xb77439:gold,pts.map(([u,v])=>at(u,v)),.0034,9,5,.002,1)
      }
      const [x,y,z]=at(0,0)
      b.egg(k%3===1?c.light:gold,x,y,z,.012,.016,.009,k%3===1?0:1,8,0,t,.041*cos(t))
   }
}
export const hingeZ=.434,hingeY=.459
function buckle(b,c,rich){
   const r=rich?23:13
   b.rod(umber,[0,.555,.328],[0,.552,.397],.087,.077,2,r)
   b.rod(gold,[0,.552,.394],[0,.552,.416],.079,.075,1,r)
   b.rod(oxblood,[0,.552,.413],[0,.552,.429],.07,.067,2,r)
   brassRing(b,amberMetal,0,.552,.426,.067,.006,0,0,0,r,6)
   const at=(x,y,h)=>[x,y+.552,.427+h]
   for(let i=0;i<8;i++){
      const a=tau*i/8
      leafRelief(b,at,[.017*sin(a),.017*cos(a)],[.061*sin(a+.127),.061*cos(a+.127)],.014,[gilt,bronze,wire],-.004,5,.011)
   }
   b.rod(gold,[0,.552,.423],[0,.552,.441],.024,.021,1,r)
   b.egg(c.bead,0,.552,.437,.017,.017,.012,4,r)
   brassRing(b,gold,0,.481,hingeZ,.021,.005,0,0,0,r,6)
}
const amberMetal=0xce8641
export function shishiBell(rich){
   const b=new Batch()
   const n=rich?39:14
   brassRing(b,bronze,0,-.004,0,.018,.0051,0,half,0,rich?26:11,6)
   b.cyl(gold,0,-.031,0,.025,.025,.013,1,14)
   const start=b.n
   const brass=[[0,.063,bronze],[.005,.075,wire],[.013,.077,gold],[.019,.069,bronze],
      [.028,.064,bronzeDark],[.035,.062,bronze],[.061,.054,amberMetal],
      [.066,.056,wire],[.071,.052,gilt],[.089,.046,amberMetal],[.099,.034,bronze],[.103,.023,bronzeDark],
      [.109,.021,gold],[.116,.018,bronze],[.116,.004,bronze]]
   turn(b,0,-.146,0,brass,n,(a,v)=>.049*cos(6*a)*(1-v))
   turn(b,0,-.146,0,[[.102,.003,bronzeDark],[.082,.029,bronzeDark],[.031,.048,bronzeDark],[.004,.053,bronze],[0,.063,gold]],n,(a,v)=>.049*cos(6*a)*v)
   b.code.fill(1,start,b.n)
   b.cyl(umber,0,-.095,0,.005,.111,.005,1,7)
   b.egg(jade,0,-.152,0,.022,.027,.022,0,rich?14:9)
   if(rich)for(let i=0;i<6;i++){
      const t=tau*i/6
      b.egg(gilt,.063*sin(t),-.098,.063*cos(t),.007,.011,.005,1,9,0,t,.336)
   }
   return b.geo()
}
export const pearlY=.166,pearlZ=.416,pearlX=.242,pearlR=.169
// A pierced brocade globe in six joined patches, mapped from the faces of
// a cube. Border meridians agree on both sides of every patch.
function pavilionBall(b,c,d,rich){
   const n=rich?48:24
   const patch=(i,x,y,z)=>i===0?[x,y,z]:i===1?[z,y,-x]:i===2?[-x,y,-z]:i===3?[-z,y,x]:i===4?[x,z,-y]:[x,-z,y]
   const band=[.0,.184,.195,.226,.255,.531,.83,.876,.897,.974,1]
   const colors=[bronzeDark,bronze,wire,gilt,cedar,c.mid,c.hair,bronze,gilt,bronzeDark,bronzeDark]
   b.frame(-d*pearlX,pearlY,pearlZ,0,()=>{
      for(let i=0;i<6;i++){
         const side=i<4
         const profile=side?band:[0,.307,.332,.396,.429,.753,.802,.839,.946,.98,1]
         const at=(a,v,rad=0)=>{
            const x=sin(a),y=cos(a)
            const inR=side?.473+.09*cos(4*a):0
            const r=lerp(inR,1/max(abs(x),abs(y)),v)
            const f=(pearlR+rad)/sqrt(r*r+1)
            return patch(i,r*x*f,r*y*f,f)
         }
         b.add(weld(surface(n,profile.length-1,(u,v,j,k)=>{
            const a=u*tau,rad=side&&k===0?-.003:-.0021*sin(a*4)**2*sin(PI*v)
            return [...at(a,profile[k],rad),u,v,colors[k]]
         }),n),WHITE)
         if(side){
            b.add(weld(surface(n,3,(u,v,j,k)=>{
               return [...at(tau*u,0,[-.021,-.019,-.009,-.003][k]),u,v,[bronzeDark,bronze,gilt,bronze][k]]
            }),n),WHITE,1)
         }
         if(rich&&side)for(let j=0;j<4;j++){
            const a=(j+.5)*half
            const pts=[]
            for(let k=0;k<=14;k++){
               const v=k/14,q=a+.229*sin(tau*v)
               pts.push(at(q,.166+.673*v,.0009))
            }
            b.tube(gold,pts,.0034,17,5,.0026,1)
            b.egg(c.bead,...at(a,.511,.003),.0065,.0077,.0065,4,9)
         }
      }
      // The captive core shows through the quatrefoils. The glow
      // belongs to the colour of this lion and follows its gesture.
      heart(b,c,d,rich)
   })
}
function heart(b,c,d,rich){
   const m=rich?43:20,n=rich?26:12
   const tone=ramp([c.core,c.hair,c.mid,c.light,c.bead])
   const sphere=surface(m,n,(u,v)=>{
      const a=tau*u,s=sin(PI*v),y=-cos(PI*v),x=sin(a)*s,z=cos(a)*s
      const wash=.366+.118*z+.187*y+.101*sin(5*a+8*y)*s+.073*cos(a*3-14*y)*s
      const clr=tone(wash)
      const r=.119+.0012*cos(4*a+y*7)*s*s
      return [x*r,y*r,z*r,u,v,clr]
   })
   b.add(weld(sphere,m),WHITE,4)
   brassRing(b,cedar,0,0,0,.119,.005,.841,0,0,rich?36:14,6)
   const h=(x,y,o)=>[x,y,sqrt(.119**2-x*x-y*y)+o]
   // A lunar sliver and a cabochon sun echo the tiles on the brow.
   const begin=b.n
   if(d<0){
      const points=[]
      for(let i=0;i<=15;i++){
         const a=1.16+i*.2615,r=.045
         points.push(h(r*cos(a)+.009,r*sin(a),.003))
      }
      sweep(b,points,[.001,.009,.016,.018,.015,.008,.001],[gilt,wire,0xffecbd,gilt],.542,rich?11:6,rich?30:15,[0,0,1])
      b.egg(gilt,...h(.021,.002,0),.013,.013,.008,1,rich?16:8)
      b.egg(wire,...h(.041,-.016,0),.004,.004,.004,1,8)
   }else{
      b.egg(gilt,0,0,.117,.024,.024,.008,1,rich?18:9)
      for(let i=0;i<10;i++){
         const a=i*PI/5,r=i%2?.044:.051
         b.egg(i%2?amberMetal:wire,...h(.039*sin(a),.039*cos(a),0),.005,r-.03,.006,1,rich?9:6,0,0,-a)
      }
   }
   b.code.fill(1,begin,b.n)
}

// Incised claws are rooted in the corresponding knuckles of the mould.
function toeSet(b,x,z,raised,rich,back){
   const w=back?.063:.084
   for(let i=-1;i<=1;i++){
      const X=x+w*i,Z=z+(i?.0:.018)
      if(!rich&&back)continue
      const y=raised?.309:(back?-.003:.011)
      const H=back?.696:1
      const start=b.n
      const p=[[.0,.091,.039],[.007,.081,.075],[.012,.064,.099],[.011,.029,.112],[.007,.014,.108]]
      sweep(b,p.map(([k,h,l])=>[X+i*k,y+H*h,Z+H*l]),[.023,.028,.021,.014,.001],[cedar,amberMetal,gold,gilt,wire],.832,rich?10:6,rich?16:7,east)
      b.code.fill(1,start,b.n)
   }
}
function paws(b,c,d,rich){
   for(const e of pair){
      toeSet(b,e*.329,.061,false,rich,true)
      cloudCurl(b,.455*e,.255,-.209,.134,e*half,c,rich,.137*e,.592,-e)
      toeSet(b,e*pearlX,.488,e===-d,rich,false)
   }
   cloudCurl(b,-d*.114,.352,-.535,.135,PI,c,rich,d*.372,.799,d)
}

export function lionSeat(b,c,d,rich,measure){
   b.add(lionClay(c,d,rich),WHITE)
   if(measure)measure.carvings=b.faces
   paws(b,c,d,rich)
   if(measure)measure.cord=b.faces
   sash(b,c,d,rich)
   if(measure)measure.buckle=b.faces
   buckle(b,c,rich)
   if(measure)measure.ball=b.faces
   pavilionBall(b,c,d,rich)
}
