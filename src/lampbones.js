// Parts use the centre of the paper lantern as origin, dimensions in metres.
// The paper is stretched to the INSIDE of the split bamboo. Eight stiles seat
// in a pair of machined collars. The foot is different for a post and a cord.
import {T,PI,half,tau,sin,cos,sqrt,min,max,abs,lerp,smooth,rng,vec,tint,col,surface,Batch,STONE,WOOD,GLAZE,WHITE} from './base'
import {weld,leafRelief,pair} from './craft'

const solid=0x4d251d,ink=0x37212a,bronze=0x895031,copper=0xb27842,honey=0xe5b477,gilt=0xe6bc79
const core=0x57342c,deep=0x133d41,teal=0x2f7772,celadon=0x85b9a1,umber=0x8c4426
const red=0xa62e20,silk=0xdb5532,orange=0xf58c47,stem=0x623421
export const pivot=.443
const rim=.288
export function lathe(b,profile,n=24,material=73,bloat){
 const g=surface(n,profile.length-1,(u,v,i,j)=>{
    const [h,size,c]=profile[j],a=tau*u,rad=bloat?size*bloat(a,h):size
    return [sin(a)*rad,h,cos(a)*rad,u,v,c]
 })
 return b.add(weld(g,n),WHITE,material)
}
function shape(y){
 const t=Math.min(1,abs(y)/rim)
 return .255-.0337*t*t-.0297*t**5
}
function press(y,a){
 // Each face is slightly convex. Keep the paper stretched without
 // flattening the silhouette into an octagonal prism.
 const m=Math.cos(a*8)
 return shape(y)*(.9722+.0243*m+.0035*(2*m*m-1))
}
export function shade(level=0){
 const n=[12,8,4,2][level],m=[20,14,10,8][level]
 const g=surface(n*8,m,(u,v)=>{
   const a=u*tau,y=(v*2-1)*rim,r=press(y,a)-.00045
   const glow=(.891+.114*sin(v*PI))*(.98-.056*cos(a*8))
   return [sin(a)*r,y,cos(a)*r,u,v,tint(0xfffbf4,glow)]
 })
 return weld(g,n*8)
}
export function splints(b,level=0){
 // A rounded bamboo strip with a dark border, a raised bamboo core, and
 // bindings at each end. The radius comes from the same curve as the silk.
 const n=[10,8,5,4][level],m=[20,14,10,8][level]
 for(let k=0;k<8;k++){
    b.frame(0,0,0,k*PI*.25,()=>{
      const g=surface(n,m,(u,v)=>{
         const a=u*tau,t=abs(v-.5)*2,y=(v*2-1)*rim
         const foot=smooth(t,.659,.996),r=shape(y)
         const x=sin(a)*(.0078+.003*foot)
         return [x,y,r+.0058+.0057*cos(a),u,v,
           tint(t>.816?copper:stem,.633+.201*cos(a)+.213*cos(a*2.0))]
      })
      b.add(weld(g,n),WHITE,75)
      if(level>=2)return
      const pin=surface(3,m,(u,v)=>{
         const y=lerp(-.249,.249,v)
         return [(u-.5)*.0036,y,shape(y)+.01233+.0004*sin(PI*u),u,v]
      })
      b.add(pin,honey,73)
      for(let d of pair){
         for(let l=0;l<(level?2:4);l++){
            const Y=d*(.2418+l*.00667),r=shape(Y)
            const g=surface(7,1,(u,v)=>{
               const a=PI*(u-.5),y=Y+(v-.5)*.00431
               return [sin(a)*.0112,y,shape(y)+.0057+.0081*cos(a),u,v]
            })
            b.add(g,l%2?bronze:0xca9351,73)
         }
      }
    })
 }
}
function rims(b,level,hanging){
 for(let d of pair){
    let list=level<2?[
      [.285,.151,ink],[.28886,.166,core],[.28886,.207,core],[.283,.207,bronze],[.283,.213,bronze],[.291,.214,bronze],[.295,.218,gilt],[.303,.216,copper],[.306,.208,bronze],
      [.309,.202,teal],[.315,.205,deep],[.321,.207,core],[.336,.207,solid],[.34,.2,ink],
      [.343,.21,bronze],[.348,.213,honey],[.354,.211,copper],[.359,.204,bronze],[.362,.186,deep],
      [.368,.187,teal],[.379,.133,deep],[.383,.086,bronze],[.381,.001,ink]
    ]:[
       [.28886,.143,core],[.28886,.211,copper],[.284,.211,bronze],[.284,.214,copper],[.303,.217,gilt],[.314,.207,deep],
       [.345,.207,core],[.352,.213,honey],[.361,.181,teal],[.383,.082,bronze],[.381,.001,ink]]
    if(d<0)list=list.slice().reverse().map(([h,r,c])=>[-h,r,c])
    lathe(b,list,[48,32,24,16][level])
    if(level===0){
      // Eight solid brass studs and carved feather cuts. Leave open air
      // between them so the changing silhouette is visible from below.
      for(let k=0;k<8;k++){
        b.frame(0,0,0,(k+.5)*PI*.25,()=>{
           b.egg(gilt,0,.329*d,.206,.0076,.0074,.0043,73,9)
           for(let u of pair){
              const map=(x,y,t)=>{
                const a=x/.207
                return [(.2072+t)*sin(a),d*(.328+y),(.2072+t)*cos(a)]
              }
              leafRelief(b,map,[u*.009,-.003],[u*.072,.007],.0048,[bronze,copper,honey],.002,6,.0021)
           }
           if(hanging||d>0)leafRelief(b,(x,y,z)=>[x,d*(.377-.117*(y-.136)+z),y],[0,.089],[0,.181],.033,[copper,bronze,honey],0,7,.004)
        })
      }
    }
 }
}
export function canopy(b,level){
 const N=[48,32,24,16][level]
 const outer=level<2?[
    [.3827,.071,bronze],[.383,.169,deep],[.398,.265,deep],[.402,.295,teal],[.412,.309,copper],
    [.423,.31,bronze],[.428,.305,honey],[.43,.273,teal],[.443,.241,teal],
    [.479,.167,deep],[.518,.114,teal],[.543,.095,deep],[.556,.092,celadon],[.561,.068,bronze]
 ]:[[.3827,.07,bronze],[.404,.28,deep],[.421,.31,honey],[.438,.25,teal],[.497,.137,deep],[.561,.061,teal]]
 lathe(b,outer,N,GLAZE,a=>1+.036*cos(8*a))
 lathe(b,[[.552,.053,deep],[.559,.078,copper],[.574,.079,honey],[.584,.057,bronze],
      [.59,.035,bronze],[.625,.048,copper],[.654,.043,honey],[.699,.019,copper],[.726,.001,honey]],N/2)
 if(level>1)return
 for(let j=0;j<8;j++){
    b.frame(0,0,0,j*PI*.25,()=>{
       const g=surface(6,8,(u,v)=>{
          const y=.433+.128*v,r=.284-.194*(1-(1-v)**1.89)
          return [(u-.5)*.023*(1-v*.52),y+.006*sin(PI*u),r+.001+.004*sin(PI*u),u,v]
       })
       b.add(g,0x9fb382,GLAZE)
       if(!level){
         b.egg(copper,0,.42,.32,.014,.011,.007,73,9)
         b.egg(0x89bfa7,0,.42,.326,.008,.008,.003,GLAZE,9)
       }
    })
 }
}
function hanger(b,level){
 const n=[32,24,16,12][level]
 lathe(b,[[.378,.058,solid],[.389,.086,deep],[.398,.087,copper],[.401,.072,honey],[.414,.044,bronze],[.424,.039,copper],[.431,.019,ink]],n)
 b.ring(0x91613a,0,.437,0,.022,.0057,0,0,0,n,level?5:8)
 lathe(b,[[-.458,.013,bronze],[-.436,.031,bronze],[-.426,.063,deep],[-.41,.073,teal],[-.398,.075,honey],[-.388,.066,copper],[-.38,.047,solid]],n)
}
function braid(b,level){
 const n=[26,16,10,6][level]
 const top=-.563
 b.cyl(ink,0,-.498,0,.0087,.128,.0081,0,8)
 if(level===3){
   b.cyl(teal,0,-.494,0,.035,.066,.031,0,8)
   b.cyl(red,0,-.643,0,.032,.218,.027,0,8)
   return
 }
 b.egg(0x4f9d88,0,-.493,0,.036,.044,.036,GLAZE,n)
 for(let d of pair){
   const Y=-.493+d*.043
   b.cyl(copper,0,Y,0,.024,.009,.024,73,12)
   if(!level)b.ring(gilt,0,Y,0,.024,.0022,half,0,0,16,5)
 }
 lathe(b,[[-.586,.031,red],[-.579,.026,orange],[-.571,.028,copper],[-.564,.028,gilt],[-.561,.03,red],[-.553,.026,red],[-.545,.003,orange]],n,77)
 let N=[42,21,9][level],m=level?4:8
 for(let i=0;i<N;i++){
    const A=tau*i/N,dy=.252+.028*sin(29.14*i)+.013*cos(34*i)
    const r=.029-.003*cos(54.41*i),h=(level===0?.0034:level===1?.0061:.0118)
    const hue=col(i%11===2?0xe69542:i%3?0x932627:0xca4025)
    const g=surface(level?3:5,m,(u,t)=>{
       const a=tau*u+.86*t,y=-.574-dy*t,R=r*(.77+.69*t)+.003*t*sin(7.*t+11.41*i)
       return [R*sin(A)+sin(a)*h,y,R*cos(A)+cos(a)*h,u,t,hue.clone().multiplyScalar(.762+.241*cos(a)+.165*t)]
    },true)
    b.add(g,WHITE,77)
 }
}
export function framework(level=0,hanging=true){
 const b=new Batch()
 splints(b,level)
 rims(b,level,hanging)
 if(hanging){
    hanger(b,level);braid(b,level)
 }else canopy(b,level)
 const g=b.geo()
 g.computeBoundingBox()
 const positions=g.attributes.position,stream=new Float32Array(positions.count)
 if(hanging)for(let i=0;i<stream.length;i++)stream[i]=smooth(-positions.getY(i),.573,.854)
 g.setAttribute('fringe',new T.BufferAttribute(stream,1))
 return g
}
// A light, solid hull for the paper, frame and lid. A thread or the end of
// a braid cannot stop the walker. Do not extend an invisible post to ground.
export function bambooHull(hanging){
 const b=new Batch()
 const body=[[-.385,.08,ink],[-.35,.225,ink],[-.273,.225,ink],[-.144,.254,ink],[0,.268,ink],[.144,.254,ink],[.273,.225,ink],[.35,.225,ink],[.385,.08,ink]]
 if(!hanging)body.push([.414,.32,ink],[.461,.247,ink],[.571,.11,ink],[.719,.018,ink])
 lathe(b,body,16,0)
 return b.geo()
}
