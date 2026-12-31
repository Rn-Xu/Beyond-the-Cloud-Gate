// Form tools for the glazed figures on the roof. Coordinates are metres.
// Stocky volumes keep the silhouette at a distance. The last two tiers
// retain the channels running down a fin and the coloured clay undercuts.
import {T,sin,cos,vec,tint,max,PI,tau,abs,smooth,lerp,clamp,surface,WHITE,GLAZE} from './base'
import {shell,sweep,plume,pa,ramp,X,Y} from './carving'
import {weld} from './craft'
export const moss=0x397064,pond=0x175659,green=0x1c7773,light=0x79b8a4,indigo=0x24384b,teal=0x274e60,
 ink=0x0d2530,coal=0x131b1e,umber=0x654128,honey=0xc38443,ochre=0x9a622e,
 straw=0xe3b975,ivory=0xead2a2,porcelain=0xe0e7c3,red=0x9d4527,rouge=0x7f3328,iron=0x324242,
 edge=0x9c8753,spring=0x538f76,bluish=0x387d8a
export const lr=[-1,1],Z=[0,0,1]
export function tools(b,k){
 const rich=k<2,full=k===0,near=k<3
 const N=(n,a=4)=>max(a,Math.round(n*[1,.605,.323,.171][k]))
 const at=(paint,P,r,side=12,y=0,n=16,axis=X,ratio=1,twist=0)=>{
    const first=b.n,sides=N(side,4),steps=N(n,max(3,P.length-1))
    sweep(b,P,r,paint,ratio,sides,steps,axis,twist,y)
    for(const j of [0,steps]){
       const r0=r[j?r.length-1:0]
       if(r0<.0026)continue
       const A=vec(...P[j?P.length-1:0]),B=vec(...P[j?P.length-2:1]),f=A.clone().sub(B).normalize()
       const radius=Math.min(.37*r0,.37*B.distanceTo(A))
       const q=vec()
       const end=first+j*(sides+1)
       const rings=rich&&r0>.018?3:1
       const cap=surface(sides,rings,(u,v,i)=>{
          const a=3*(end+i)
          q.fromArray(b.pos,a).lerp(A,1-cos(v*PI*.5)).addScaledVector(f,radius*sin(v*PI*.5))
          const c=new T.Color().fromArray(b.rgb,a)
          return [q.x,q.y,q.z,u,v,c]
       },!j)
       b.add(cap,WHITE)
    }
    const pipe=(side,shade,rad=.007,lo=.064,hi=.914)=>{
       if(!rich)return pipe
       // Read the fired profile, not the idealised centreline. This keeps
       // the raised slip in contact along every bend, even on short crests.
       const path=[]
       const pos=vec(),normal=vec(),dir=vec(...side).normalize(),du=vec(),dv=vec(),a=vec(),v=vec()
       const theta=[]
       for(let i=0;i<=steps;i++){
          const base=3*(first+i*(sides+1))
          // Follow the reference section continuously. A nearest-vertex
          // search would jump one whole facet as the fin bends away.
          pos.set(0,0,0)
          for(let j=0;j<sides;j++)pos.add(a.fromArray(b.pos,base+j*3))
          pos.multiplyScalar(1/sides)
          du.fromArray(b.pos,base).sub(pos).normalize()
          dv.fromArray(b.pos,base+3*Math.round(sides/4)).sub(pos)
          dv.addScaledVector(du,-du.dot(dv)).normalize()
          const x=du.dot(dir),y=dv.dot(dir),target=Math.atan2(y,x)
          const prev=theta[i-1]??target
          const delta=Math.atan2(sin(target-prev),cos(target-prev))
          theta.push(prev+clamp(delta,-.16,.16)*smooth(x*x+y*y,.014,.126))
       }
       for(let i=1;i<steps;i++){
          const u=i/steps
          if(u<lo-.032||u>hi+.032)continue
          const angle=(theta[i-1]+2*theta[i]+theta[i+1])*.25
          const f=(angle/tau+4)%1*sides,j=Math.floor(f),l=f-j
          const at=3*(first+i*(sides+1)+j)
          pos.fromArray(b.pos,at).lerp(a.fromArray(b.pos,at+3),l)
          normal.fromArray(b.norm,at).lerp(v.fromArray(b.norm,at+3),l).normalize()
          const u1=clamp((u-lo)/(hi-lo))
          path.push(pos.addScaledVector(normal,-rad*(.16+1.37*abs(u1*2-1)**4)).toArray())
       }
       if(path.length<3)return pipe
       sweep(b,path,[.0014,rad*.811,rad,rad*.743,.0014],shade,1,N(7),path.length-1,axis)
       return pipe
    }
    // Seat a feather, scale or cloud on the exact triangulated shell.
    // Its trailing edge is rolled back into the clay by a bevel.
    pipe.lobe=(theta,t,w,h,lift,colors,widthScale=1,bend=0)=>{
       if(!near)return
       const palette=ramp(colors),v0=vec(),v1=vec(),v2=vec(),q=vec(),normal=vec()
       const locate=(arr,k,a,c)=>{
          const j=k+3*(sides+1)
          if(a+c<=1)return v0.fromArray(arr,k).multiplyScalar(1-a-c)
            .addScaledVector(v1.fromArray(arr,k+3),a).addScaledVector(v2.fromArray(arr,j),c)
          return v0.fromArray(arr,j+3).multiplyScalar(a+c-1)
            .addScaledVector(v1.fromArray(arr,k+3),1-c).addScaledVector(v2.fromArray(arr,j),1-a)
       }
       b.add(surface(N(11),N(13),(u,v)=>{
          const e=u*2-1,end=v>.78?smooth(v,.78,1):0
          const span=.04+.96*(sin(v*PI)**.644),dz=v+.071*e*e*(1-v)
          const angle=(theta+e*span*w+(v-.5)*bend+3)%1*sides,lat=clamp(t+h*dz,0,.99999)*steps
          const a=Math.floor(angle),c=Math.floor(lat)
          const k=3*(first+a+c*(sides+1))
          q.copy(locate(b.pos,k,angle-a,lat-c))
          normal.copy(locate(b.norm,k,angle-a,lat-c)).normalize()
          const ridge=(1-pow4(e))*(.841+.29*pow4(1-e*e))
          const height=(ridge*span**.573*(.54+v*.73)-.183-.194*end)*lift
          q.addScaledVector(normal,height)
          return [q.x,q.y,q.z,u,v,palette(v,.782+.178*ridge+.21*pow4(1-e*e))]
       },h<0),WHITE)
    }
    return pipe
 }
 const leaf=(P,w,paint,axis=Y,twist=0,slim=.38,n=14)=>{
    plume(b,P,w,paint,axis,twist,N(n,4),slim,N(10),0)
 }
 const cord=(P,w,shade=straw,end=w*.56,n=12)=>{
    b.tube(shade,P,w,N(n,max(3,P.length-1)),N(7),end)
 }
 const bead=(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,n=17)=>{
    b.egg(c,x,y,z,w,h,d,0,N(n,5),rx,ry,rz)
 }
 const band=(c,x,y,z,r,h,o=0,a=0,t=0)=>b.ring(c,x,y,z,r,h,o,a,t,N(28,9),N(8))
 const solid=(P,c,n=31,m=33,shape)=>{
    const paint=typeof c==='function'?c:(q,v,p)=>tint(c,.766+.243*q+.121*abs(p))
    shell(b,P,paint,N(n,8),N(m,max(4,P.length-1)),shape)
 }
 // One overlapping tongue of clay. Tapered sides turn back into the
 // supporting surface. The rib catches light at grazing angles.
 function lay(P,U,V,W,w,h,t,colors=[pond,green,light],keel=.2,flute=0){
    const paint=ramp(colors),a=vec(...U),d=vec(...V),e=vec(...W)
    const reverse=vec().crossVectors(a,d).dot(e)<0
    const pt=vec()
    b.add(surface(N(12),N(12),(u,v)=>{
       const f=u*2-1,s=1-f*f,r=.073+.927*Math.pow(Math.max(0,sin(v*2.229)),.668),l=v+.212*v*v*(s-.65)
       const bulge=(.81*s+.18*pow4(s)+keel*pow4(s*s)+flute*.13*cos(10*f))*Math.pow(Math.max(0,sin(v*2.872)),.575)
       const b=.18*v+bulge-.101-.132*pow4(f)+.068*sin(5.2*v)
       pt.set(...P).addScaledVector(a,w*f*r).addScaledVector(d,h*l).addScaledVector(e,t*b)
       return [pt.x,pt.y,pt.z,u,v,paint(v,.754+.287*bulge+.087*cos(6*f))]
    },reverse),WHITE)
 }
 // Cerulean and amber glass eye surrounded by an inset annulus.
 function eye(d,x,y,z,r,scale=1){
    bead(ink,d*x,y,z,.561*r,.986*r,1.045*r,0,0,0,19)
    if(!near){
      bead(honey,d*(x+.295*r),y,z,.48*r,.799*r,.814*r);return
    }
    const pos=(x1,y1,z1)=>[d*(x+x1*r),y+y1*r,z+z1*r*scale]
    band(ochre,...pos(.302,0,0),r*.858,r*.115,0,PI/2)
    bead(honey,...pos(.434,0,0),.375*r,.785*r,.785*r,0,0,0,21)
    if(!rich)return
    band(straw,...pos(.641,0,0),r*.577,r*.063,0,PI/2)
    bead(coal,...pos(.724,-.045,-.064),.184*r,.468*r,.44*r,0,0,0,18)
    bead(porcelain,...pos(.855,.168,-.255),.078*r,.142*r,.127*r)
    if(full)bead(light,...pos(.87,-.233,.152),.041*r,.092*r,.116*r)
    for(const f of lr){
      const P=[[-.713,.132,-1.117],[.119,.759,-.713],[.356,.983,-.034],[.172,.794,.808],[-.743,.308,1.265]].map(([u,v,t])=>pos(u,(f>0?1:.982)*f*v,t))
      at(f>0?[ink,moss,spring,teal]:[ink,moss,light,teal],P,[.015*r,.17*r,.18*r,.131*r,.043*r],9,0,14,Y)
    }
 }
 return {b,k,rich,near,full,N,at,leaf,cord,bead,solid,band,lay,eye}
}
const pow4=t=>t*t*t*t
