// A pair of shell ribs, each swept from the foot of the real fourth
// tread to a mortise under the moon crown. Same generator for the
// physical aperture, the rendered actor and the inspection GLB.
import {PI,half,tau,sin,cos,abs,smooth,surface,vec,col,WHITE} from './base'
import {weld,pair} from './craft'
import {tideCrown,stairGem} from './tideglass'
import {spun} from './springclay'
const patina=0x0c4e4c,dark=0x123940,jade=0x218678,brass=0xba722f,gold=0xd59d4e,wire=0xf8dc8f,
 shell=0xf7e6cd,shade=0x7b4224,peacock=0x38a49b
function join(a,b,c,d,t){
 return (1-t)*(1-t)*((1+2*t)*a+t*c)+t*t*((3-2*t)*b+(t-1)*d)
}
export function archRib(y,f,t){
 const h=.093+y,run=1.717-y,k=.89
 const X=v=>.956-.048*sin(PI*v)-.771*v**5.264
 const Z=v=>.099*sin(.89+5.3*v)
 if(t<=k)return vec(f*X(t),h+run*t,Z(t))
 // Slew gently towards the radial tangent over the last 11 percent.
 const dx=-.048*PI*cos(k*PI)-.771*5.264*k**4.264
 const u=(t-k)/(1-k),p=1-k
 return vec(f*join(X(k),.161,p*dx,-3.918*p,u),
    join(h+run*k,1.803,run*p,.633*p,u),
    join(Z(k),0,.099*5.3*cos(.89+5.3*k)*p,0,u))
}
function rib(b,y,f){
 const large=!b.compact
 const N=large?28:16,M=large?52:35
 const spine=v=>archRib(y,f,v)
 const point=(v,angle,off=0)=>{
    const p=spine(v),t=spine(Math.min(1,v+.000031)).sub(spine(Math.max(0,v-.000031))).normalize()
    const n=vec(t.y,-t.x,0).normalize(),w=vec().crossVectors(n,t)
    const r=.078-.014*v-.034*smooth(v,.927,1)+.0061*cos(4*angle)+off
    p.addScaledVector(n,r*sin(angle)).addScaledVector(w,.883*r*cos(angle))
    return p.toArray()
 }
 const section=surface(N,M,(u,v,j)=>{
    const a=(j%N)*tau/N
    const vein=cos(4*a),p=point(v,a)
    const h=.117+.74*smooth(vein,-.71,.85)+.065*sin(14*v+.27)*cos(9*a)
    const ink=col(dark).lerp(col(jade),h).multiplyScalar(.906+.129*cos(17*v+sin(a)))
    return [...p,u,v,ink]
 })
 b.add(weld(section,N),WHITE,87)
 for(let d of [0,1,2,3]){
    const a=d*half
    const P=Array.from({length:51},(_,j)=>point(.038+.933*j/50,a,-.0019))
    b.tube(d%2===0?wire:gold,P,d%2===0?.009:.005,large?43:27,large?7:5,.0041,88)
 }
 // Bindings follow the axis of the curved rib, even high on the shoulder.
 const clasp=(t,scale)=>{
    const profile=[[-.012,-.001,shade],[-.011,.009,brass],[-.008,.012,wire],[-.005,.011,brass],
      [-.003,.0079,dark],[.004,.0076,patina],[.009,.011,brass],[.011,.012,wire],[.012,.002,shade]]
    const band=surface(N,profile.length-1,(u,v,i,j)=>{
       const [h,g,c]=profile[j]
       return [...point(t+scale*h,tau*(i%N)/N,g),u,v,c]
    })
    b.add(weld(band,N),WHITE,88)
 }
 for(let h of [.069,.552,.743,.947])clasp(h,h>.881?.896:.776)
 // Reserves of alternating jade and gilt. A cusped lip rises off the
 // shaft. A ribbed background is visible through the little crescents.
 for(let side of [0,PI])for(let i=0;i<4;i++){
    const start=.767+i*.0445
    const detail=surface(large?8:4,large?9:6,(u,v)=>{
       const p=u*2-1,t=start+v*.039
       const h=sin(v*PI)
       const a=side+p*(.049+.513*h)
       const height=(.006+.0056*(1-p*p))*h+.00031
       const c=col(i%2?peacock:brass).lerp(col(i%2?shell:wire),.09+.71*v+.19*abs(p))
       return [...point(t,a,height),u,v,c]
    })
    b.add(detail,WHITE,i%2?87:88)
 }
 const boss=spine(.632)
 stairGem(b,...boss.toArray(),.104,true)
 // Flutings on the outer face of the shell. Stop short of both mortises.
 const fan=(u,v,dz=0)=>{
    const q=spine(.443+.488*v)
    const h=.041+.959*sin(PI*v),w=sin(u*5.5*tau)*.018
    return [q.x+f*(.036+h*(.184+.163*sin(3.36*v))*u),q.y+.049*h*sin(PI*u),
         q.z+h*(-.167*u+.091*sin(PI*u)+w)+dz]
 }
 const valve=surface(large?44:24,large?26:16,(u,v)=>{
    const ink=col(0x1b867b).lerp(col(0xe5daa0),.876*smooth(u,.09,.981))
    ink.multiplyScalar(.851+.226*cos(PI*11*u)+.091*cos(57*v+cos(7.12*u)))
    return [...fan(u,v),u,v,ink]
 },f<0)
 b.add(valve,WHITE,87)
 for(let h of [0,.1667,.3333,.5,.6667,.8333,1]){
    const points=Array.from({length:29},(_,j)=>fan(h,j/28,.001))
    b.tube(h===1?wire:shell,points,h<1?.006:.012,large?27:15,large?6:4,.0039,88)
 }
 // An open scroll with a rolled tip. Both ends meet an existing fitting.
 const a=spine(.731)
 for(let c of [0,1]){
    const points=Array.from({length:15},(_,j)=>{
       const t=j/14,h=c?.082:.127
       return [a.x-f*(.028+.339*t),a.y+h*sin(1.54*PI*t)+.177*t,a.z+.018+.018*sin(t*PI)]
    })
    b.tube(c?brass:wire,points,c?.012:.018,large?22:14,6,.0055,88)
    b.egg(c?wire:peacock,...points.at(-1),.012,.019,.012,87,9)
 }
}
export function pearlGateway(b,y){
 for(let f of pair){
    b.frame(f*.956,y,0,0,()=>{
       spun(b,[[-.026,0,shade],[-.026,.137,dark],[.048,.139,patina],[.081,.125,gold],[.089,.131,wire],[.111,.125,brass],
           [.194,.101,patina],[.211,.098,gold],[.239,.081,jade],[.266,.081,patina],[.269,0,shade]],b.compact?12:22,null,88)
    })
    rib(b,y,f)
 }
 tideCrown(b,0,1.829,0)
}
