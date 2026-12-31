import {T,PI,tau,sin,cos,min,clamp,tint,surface,WHITE,STONE,GLAZE} from './base'
import {bronze,teal,malachite,wire,gilt,pair,fine,weld} from './craft'

// A carved spillway with a deep rear key and a rolled bronze drip edge.
// The floor of the trough is always below the surface of the moving water.
// Its cross-section is an open U, capped at both ends and included in the
// regular masonry batches, collision index and shadow pass.
export function spillway(site,x,y,z,turn,width,run,style){
 const court=style===1,depth=style===2?.77:clamp(.221*width,.266,.512)
 const w=.5*width,r=clamp(w*.19,.105,.224)
 const porcelain=court?0x2b7c79:style===2?0x226065:0x3e6a68
 const arch=court?0xc5ae85:0x889691
 const schist=style===2?0x82958b:0x938a77
 const L=run+.386
 const halfSection=[
    [0,-.163,0x164b50],[w*.864,-.147,0x135560],[w*.945,-.119,0x397775],
    [w+.028,-.042,0x799999],[w+.042,r*.561,porcelain],[w+.31*r+.052,.805*r,0x87b0a0],
    [w+.654*r+.062,.816*r,0x759486],[w+r+.049,r*.371,arch],[w+r+.075,-.136,schist],
    [w+r+.036,-depth*.772,schist],[w+.008,-depth,arch],[w*.571,-depth-.071,schist],
    [0,-depth*1.18-.147,0x574d46]
 ]
 const section=halfSection.concat(halfSection.slice(1,-1).reverse().map(([x,y,c])=>[-x,y,c]))
 const bands=[[-L,-.523,1.16],[-run,-.294,1.09],[-run*.743,-.106,1.027],[-run*.417,0,1.006],[-.311,.018,1.026],[-.209,.009,1.041],[-.122,0,1.015]]
 site.b.frame(x,y,z,turn,b=>{
   const n=section.length
   const point=(k,j)=>{
      const [px,py,c]=section[k%n],[pz,drop,f]=bands[j]
      return [px*f,py+drop*(py<-.166?1:.246),pz,c]
   }
   b.add(weld(surface(n,bands.length-1,(u,v,i,j)=>{
     const [X,Y,Z,c]=point(i,j)
     return [X,Y,Z,u*2+.11,v*1.42,tint(c,.72+.314*v)]
   }),n),WHITE,STONE)
   for(const j of [0,bands.length-1]){
     const geo=new T.BufferGeometry(),xy=section.map((v,i)=>point(i,j))
     const outline=xy.map(p=>new T.Vector2(...p))
     const ids=T.ShapeUtils.triangulateShape(outline,[]).flat()
     geo.setAttribute('position',new T.Float32BufferAttribute(xy.flatMap(([x,y,z])=>[x,y,z]),3))
     geo.setAttribute('uv',new T.Float32BufferAttribute(xy.flatMap(([x,y])=>[x*.52+.14,y*.62]),2))
     geo.setAttribute('color',new T.Float32BufferAttribute(xy.flatMap(([x,y,z,c])=>tint(c,j?.806:.571).toArray()),3))
     geo.setIndex(j?ids:ids.reverse());geo.computeVertexNormals();b.add(geo,WHITE,STONE)
   }
   // Flared lip; an inlaid strip wraps each side and continues over
   // the underside. The centre remains open to the viewer from below.
   b.add(weld(surface(n,8,(u,v,i,j)=>{
      const [x0,y0,c]=section[i%n],h=[.017,.041,.042,.022,.019,.022,.039,.036,.013][j]
      const rim=[bronze,gilt,wire,bronze,porcelain,bronze,gilt,wire,bronze][j]
      return [x0*(1.023+h*.558),y0*(1+h*1.61)-.008,-.242+.145*v,u,v,rim]
   }),n),WHITE,GLAZE)
   // Round the side elevations so that a low oblique view sees a
   // carved curl with a dark recess and a convex turquoise centre.
   for(const sign of pair){
     const X=sign*(w+.561*r+.061)*1.045
     const Y=-.112+.187*r
     const Q=min(.159,r*.869)
     const profile=[[.962,-.133,bronze],[1.088,-.091,gilt],[1.052,-.054,wire],[.863,-.042,gilt],[.813,-.023,bronze],[.699,-.032,malachite],[.632,-.015,porcelain],[.462,-.003,teal],[.238,.002,0x68c3ae],[.01,.003,0x9cc2a2]]
     b.add(weld(surface(b.compact?20:36,profile.length-1,(u,v,i,j)=>{
        const a=u*tau,[ratio,at,c]=profile[j],radius=Q*ratio*(1+.134*cos(6*a))
        return [X+sin(a)*radius,Y+cos(a)*radius,at,u,v,c]
     },true),b.compact?20:36),WHITE,GLAZE)
     fine(b,g=>{
       const ridge=bands.slice(1).map(([a,drop,f])=>[sign*(w+.459*r+.056)*f,r*.815+.246*drop,a])
       g.tube(court?wire:gilt,ridge,.014,18,6,.019)
       const spiral=[]
       for(let i=0;i<=18;i++){
          const t=i/18,angle=.128+t*PI*1.73,u=(1-.843*t)*.221
          // Barycentric sampling of the sloping wall keeps the wire
          // embedded at a fixed depth, even on a wide or short chute.
          const s=.527+.443*(u/.221)*sin(angle),v=.514+.437*(u/.221)*cos(angle)
          const k=sign>0?7:n-7,l=k+sign
          const q0=point(k,3),q1=point(l,3),q2=point(k,4),q3=point(l,4)
          const xyz=[0,1,2].map(i=>s+v<1?
             (1-s-v)*q0[i]+s*q1[i]+v*q2[i]:(s+v-1)*q3[i]+(1-s)*q2[i]+(1-v)*q1[i])
          xyz[0]+=sign*.004
          spiral.push(xyz)
       }
       g.tube(wire,spiral,.014,19,6,.009)
     })
   }
 })
}
