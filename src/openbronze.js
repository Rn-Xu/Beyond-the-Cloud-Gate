// 洞天香事 · The open lid is built in polar panels. Outer and inner
// edges share all vertices with the turned rims. Each vent is a tunnel
// through the casting with a rounded lip, a throat and a dark reveal.
import {T,tau,PI,half,sin,cos,abs,max,min,lerp,smooth,clamp,sqrt,vec,tint,col,WHITE,surface} from './base'
import {pair,weld} from './craft'
import {spun,COPPER,CELADON,FIBRE} from './springclay'

const bronze=0x875034,honey=0xe6b66c,ash=0x382928,brass=0xb78042,
 worn=0xc68e52,cool=0x376864,verdi=0x225052,pit=0x32251d,rust=0x653e28
const xy=(r,y,a,c,u=0)=>[r*sin(a),y,r*cos(a),u,y,c]
function skin(b,g,k=COPPER){
 delete g.gridSize
 return b.add(g,WHITE,k)
}
function ring(b,R,h,d,c,k=COPPER,segments=32){
 const g=surface(segments,b.compact?5:7,(u,v)=>xy(R+d*cos(v*tau),h+d*sin(v*tau),u*tau,tint(c,.79+.21*sin(v*tau)),u))
 skin(b,weld(g,segments),k)
}
function pierced(b){
 const N=10,M=b.compact?3:5,steps=N*M,span=tau/N
 const wheel=P=>spun(b,P,steps,a=>cos(8*a),COPPER)
 wheel([[.636,.369,pit],[.629,.363,pit],[.621,.343,rust],[.604,.336,pit],[.601,.368,pit],[.603,.387,verdi],[.611,.401,bronze],
   [.615,.404,honey],[.624,.401,worn],[.632,.388,bronze],[.636,.386,brass]])
 const profile=(s,t,k)=>{
    const a=(k+s)*span
    return [a,.386-.208*t+.017*t*(1-t),.636+.217*t-.048*t*t]
 }
 // Each strip sweeps from the unlit reverse around the hole to patina
 // on the outside. A clover tip leans towards the wick.
 const layers=[
    [1,-.017,pit],[.27,-.017,0x523326],[.077,-.017,ash],[0,-.013,0x493425],
    [0,-.004,rust],[.061,.0018,honey],[.127,.0032,worn],[.171,.0001,bronze],
    [.313,0,cool],[.633,0,verdi],[1,0,brass]
 ]
 for(let k=0;k<N;k++){
   let g=surface(layers.length-1,4*M,(u,v,j,i)=>{
     const [t,d,c]=layers[j]
     const q=4*v,U=clamp(q)-clamp(q-2),V=clamp(q-1)-clamp(q-3)
     const a=Math.atan2(V-.5,U-.5),x=cos(a),y=sin(a)
     const l=.84+.112*cos(3*a+.069)+.071*sin(5*a)
     const u0=.5+.309*x*l*(1-.138*y),v0=.492+.373*y*l
     const [angle,r,h]=profile(lerp(u0,U,t),lerp(v0,V,t),k)
     return xy(r+d,h,angle,tint(c,.938+.062*cos(angle*12.1+5.2*h)),angle/tau)
   })
   // close the join of the panel strip
   const n=g.attributes.normal
   for(let j=0;j<layers.length;j++){
      const z=j+4*M*layers.length
      const p=vec().fromBufferAttribute(n,j).add(vec().fromBufferAttribute(n,z)).normalize()
      n.setXYZ(j,...p.toArray());n.setXYZ(z,...p.toArray())
   }
   skin(b,g)
 }
 wheel([[.805,.178,brass],[.817,.177,bronze],[.826,.156,brass],[.829,.142,honey],
        [.836,.138,brass],[.844,.134,cool],[.848,.12,honey],[.852,.104,bronze],
        [.856,.085,pit],[.863,.078,bronze],[.875,.087,worn,.003],[.908,.099,bronze,.008],
        [.94,.089,worn,.009],[.963,.063,honey,.005],[.985,.044,brass],
        [.99,.038,honey],[.988,.029,worn],[.954,.031,ash],[.907,.034,pit],[.857,.04,pit],
        [.835,.042,pit],[.819,.112,rust],[.805,.161,pit]])
}

// Each support is a single flared casting. The centre of each foot bears
// on the table while the inward sweep disappears into the socket above.
function supports(b){
 const P=[[0,.332,.091,.063,rust],[.008,.332,.104,.07,bronze],[.019,.331,.102,.073,honey],
    [.028,.325,.087,.066,brass],[.042,.319,.072,.057,cool],[.074,.303,.055,.047,verdi],
    [.116,.294,.045,.042,cool],[.152,.301,.054,.05,bronze],[.179,.309,.077,.059,brass],
    [.196,.313,.089,.064,worn],[.227,.32,.085,.059,bronze],[.255,.334,.057,.056,cool],[.271,.334,.042,.035,pit]]
 for(let k=0;k<3;k++)b.frame(0,0,0,k*tau/3,()=>{
   const n=b.compact?10:16
   skin(b,weld(surface(n,P.length-1,(u,v,i,j)=>{
      const [h,s,w,d,c]=P[j],a=u*tau,l=1+.048*cos(4*a)
      return [sin(a)*w*l,h,s+d*cos(a)*l,u*.16,h,tint(c,.71+.29*cos(a))]
   }),n))
   for(let j of [0,P.length-1]){
      const [h,s,w,d,c]=P[j]
      const g=surface(n,1,(u,v)=>{
          const a=u*tau,l=(1+.048*cos(4*a))*v
          return [sin(a)*w*l,h,s+d*cos(a)*l,u,h,c]
      },j>0)
      const index=[]
      for(let t=0;t<n;t++)index.push(...g.index.array.slice(6*t+3,6*t+6))
      g.setIndex(index);for(let t=0;t<=n;t++)g.attributes.normal.setXYZ(t,0,j>0?1:-1,0)
      skin(b,g)
   }
   b.egg(0xb98c56,0,.19,.383,.035,.031,.016,COPPER,9,-.256)
   b.egg(0x477b68,0,.19,.397,.022,.018,.009,CELADON,9,-.256)
   b.contact?.(0,.001,.329,.417,.261,.79)
 })
}
// Slender opposing scroll handles, with a chased channel on each face.
function handles(b){
 for(let d of pair)b.frame(0,0,0,d>0?0:PI,()=>{
    const P=[[.355,.55,0],[.48,.547,0],[.566,.557,0],[.649,.645,0],[.629,.725,0],[.556,.754,0],[.502,.727,0],[.505,.689,0],[.53,.683,0]]
    const path=new T.CatmullRomCurve3(P.map(p=>vec(...p)))
    const m=b.compact?23:44,n=b.compact?9:16
    const g=surface(n,m,(u,t)=>{
       const a=u*tau,p=path.getPointAt(t),v=path.getTangentAt(t)
       const width=(.042-.011*t)+.021*(1-smooth(t,.0,.142))-.011*smooth(t,.754,.912)+.011*smooth(t,.909,1)
       const c=col(cool).lerp(col(brass),clamp(.827*cos(a*4)+.637))
       return [p.x-v.y*width*cos(a),p.y+v.x*width*cos(a),.717*width*sin(a),u,t,c]
    })
    skin(b,weld(g,n))
    b.egg(worn,.53,.683,0,.032,.031,.024,COPPER,b.compact?9:14)
    for(let side of pair){
       const points=Array.from({length:21},(_,i)=>{
          const t=.12+i*.039,p=path.getPointAt(t)
          return [p.x,p.y,side*.717*(.042-.011*t+.021*(1-smooth(t,.0,.142))-.011*smooth(t,.754,.912))]
       })
       b.tube(honey,points,.0028,21,4,.0024,COPPER)
    }
    b.rod(rust,[.363,.539,0],[.428,.542,0],.078,.068,COPPER,15)
    b.rod(honey,[.422,.542,0],[.436,.542,0],.071,.065,COPPER,16)
    b.rod(0x7f5943,[.435,.542,0],[.45,.542,0],.064,.058,COPPER,16)
 })
}
// A continuous raised ridge, two engraved valleys and a narrow rolled edge
// are cut into each leaf. Land the perimeter *inside* the chord of the
// turned bowl at every angle, including the coarser die on touch devices.
export function chaseLotus(b,n,inspect){
 const gilded=[0x153538,0x725235,0xe7b471,0x855735,0x382e24,0x967047,0x72472a,0x553f29,0xe8b871]
 const jade=[0x172f32,0x4e5343,0xac9561,0x504331,0x132c30,0x2b635b,0x478676,0x204848,0xb4a364]
 const full=[0,.049,.104,.164,.224,.289,.374,.458,.5]
 const cut=b.compact?[0,2,4,6,7,8]:[0,1,2,3,4,5,6,7,8]
 const levels=b.compact?[0,.071,.16,.31,.481,.657,.81,.942,1]:[0,.038,.088,.165,.26,.379,.503,.61,.702,.79,.874,.94,.977,1]
 const crown=[-.009,.013,.018,.014,.009,.018,.024,.019,.033]
 const mid=cut.length-1
 for(let k=0;k<20;k++){
    const odd=k%2,amp=odd?.112:.154
    const edge=.977+.029*sin(3*k+.41),palette=odd?jade:gilded
    const g=surface(2*mid,levels.length-1,(X,Y,i,j)=>{
       const v=levels[j],I=cut[mid-abs(i-mid)]
       const h=.303+v*(odd?.128:.162)
       const f=h<.331?lerp(.44,.453,(h-.297)/.034):h<.391?lerp(.453,.469,(h-.331)/.06):h<.445?lerp(.469,.453,(h-.391)/.054):lerp(.453,.434,(h-.445)/.032)
       const relief=sin(v*PI)**.64
       const taper=.018+.944*sin(PI*(v**.809))**.762+.039*sin(PI*v*3+.11)*relief
       const t=(i<mid?-1:1)*(1-2*full[I])
       const a=k*tau/20+t*amp*taper+.019*sin(PI*v)+.006*sin(2*v*PI+.39*k)*relief
       const start=f*cos(PI/n)-.0027
       const d=I?crown[I]*(odd?.782:1):-.002
       const base=I?lerp(.005,d,relief):d
       const ridge=I===8?.0046*sin(v*6.2831+.08)*relief:0
       const r=I?lerp(start,f+base+ridge,min(1,relief*3.846)):start
       const glint=I===8||I===2?.124*cos(PI*v*3.4+.83*k):.056*sin(v*7.1-.36*k)
       const c=tint(palette[I],(.724+.246*relief+glint)*edge)
       return xy(r,h,a,c,a/tau)
    })
    if(inspect)inspect(k,g,mid,levels)
    skin(b,g)
 }
}
export function cloudCenser(b,H=.411,note=null){
 const step=name=>{if(note)note(name,b.faces)}
 b.contact?.(0,.0007,0,H*1.261,H*1.263,.621)
 b.frame(0,0,0,0,()=>{
   step('body')
   const n=b.compact?36:60
   spun(b,[[.149,0,pit],[.149,.184,ash],[.161,.259,bronze],[.192,.339,verdi],[.226,.386,brass],
     [.275,.425,cool],[.297,.44,verdi],[.331,.453,0x34635a],[.391,.469,0x3b705f],
     [.445,.453,0x214746],[.477,.434,verdi],[.492,.423,bronze],[.504,.397,worn],
     [.509,.386,cool],[.514,.373,ash],[.537,.367,verdi],[.556,.371,bronze],[.563,.393,worn],[.567,.406,honey],
     [.584,.417,bronze],[.597,.411,worn],[.601,.398,honey],[.601,.335,bronze],[.58,.318,pit],
     [.487,.317,pit],[.431,.376,ash],[.4,.353,0x2b2221],[.354,.274,pit],[.341,0,0x221d20]],n,null,COPPER)
   step('moulding')
   for(const [h,r,d,c]of [[.277,.424,.009,brass],[.296,.44,.005,honey],[.477,.434,.007,worn],[.537,.368,.004,brass]])ring(b,r,h,d,c,COPPER,n)
   chaseLotus(b,n)
   step('feet');supports(b)
   step('ears');handles(b)
   step('cap');pierced(b);step('end')
 },H)
}
