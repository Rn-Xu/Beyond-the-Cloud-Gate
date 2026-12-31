// The four flower vessels are thrown from different sections. The original
// sketches are in mm. Both the slip decoration and the swept foot use the
// same sampled wall, so no transparent shell is needed over a solid plug.
import {PI,half,tau,sin,cos,min,max,abs,pow,lerp,clamp,smooth,col,tint,surface,WHITE} from './base'
import {CELADON,COPPER,closedWheel,lotusSlip} from './springclay'
import {pair} from './craft'
const clay=0xaa7650
const profiles=[
 // Shoulder-high mei bottle with a rolled opening.
 [[16,83],[42,80],[99,97],[198,134],[249,142],[277,137],[305,118],[328,73],[346,51],[362,47],[379,53],[386,62]],
 // Long-necked lotus bottle.
 [[16,86],[39,104],[101,139],[143,145],[184,138],[227,109],[268,69],[299,48],[346,41],[389,46],[408,58],[417,69]],
 // Lobed squat jar with short straight lip.
 [[16,97],[29,119],[73,151],[119,164],[161,160],[203,136],[227,105],[241,79],[259,70],[279,73],[287,81]],
 // Winter pear.
 [[16,79],[35,104],[72,127],[112,135],[154,134],[206,114],[261,78],[312,53],[356,46],[386,49],[408,62],[420,72]],
 // Twin ears, looking out over the wind bridge.
 [[16,68],[35,77],[76,100],[119,108],[147,104],[177,90],[202,59],[224,43],[266,42],[288,47],[304,59]]
]
// Lower wash, middle glaze, pale shoulder, underglaze blue or iron,
// relief ground, light and rim. The clay ring stays unglazed.
const glaze=[
 [0x773c42,0xb95d5d,0xf7bfa8,0x653236,0xd37167,0xffd0ae,0xffedce],
 [0x193e40,0x3c8b82,0xaadbc9,0x174747,0x5da78a,0xa5d9b0,0xe7e9af],
 [0x6c331d,0xb27132,0xe5b966,0x723d21,0xb07437,0xe1b45f,0xffdd8d],
 [0x45627b,0xb6cfde,0xe9e4d4,0x1d4263,0x284c74,0x537998,0x9bbcc9],
 [0x234750,0x57968c,0xb6d6bc,0x24464c,0x35636d,0x72b2a5,0xe1d688]
]
function outer(knots,n){
 // A shape-preserving Hermite interpolation to round the shoulder without
 // over-shooting the opening. End points are exact turning measurements.
 const d=knots.slice(1).map(([y,r],i)=>(r-knots[i][1])/(y-knots[i][0]))
 const m=knots.map((q,i)=>!i?d[0]:i===d.length?d.at(-1):d[i]*d[i-1]<=0?0:2*d[i]*d[i-1]/(d[i]+d[i-1]))
 const rows=[knots[0]]
 for(let i=0;i<knots.length-1;i++){
   const [y0,r0]=knots[i],[y1,r1]=knots[i+1]
   for(let j=1;j<=n;j++){
      const t=j/n,t2=t*t
      rows.push([lerp(y0,y1,t),lerp(r0,r1,t2*(3-2*t))+(y1-y0)*t*(1-t)*((1-t)*m[i]-t*m[i+1])])
   }
 }
 return rows
}
function shape(k,compact){
 const knots=profiles[k],body=outer(knots,compact?2:3)
 const [low,base,high,slip]=glaze[k]
 const [H,R]=knots.at(-1),a=knots[0][1]
 const flutes=[5,8,12,7,6][k],amplitude=[1.7,5,4.7,1.02,1.4][k]
 const bell=(y)=>smooth(y/H,.045,.277)*(1-smooth(y/H,.635,.84))
 const wash=(y)=>{
   const t=y/H
   return col(low).lerp(col(base),smooth(t,.05,.38)).lerp(col(high),.74*smooth(t,.42,.94))
 }
 const initial=[[6,0,0x603d32],[6,a-12,0x8a5c40],[3,a-9,clay],[0,a-8,0xb78758],[0,a-2,0xbc8758],
    [2,a,clay],[5,a,slip],[9,a+1,slip],[11,a+1,high],[13,a,low]]
 const lip=[[H+2,R+1,high],[H+5,R,high],[H+7,R-3,0xe5c396],[H+6,R-6,0xc79d64],[H+3,R-9,base]]
 const exterior=body.map(([y,r])=>[y,r,wash(y),amplitude*bell(y)])
 const inside=body.slice(2,-1).filter((q,i,A)=>!(i%2)||i===A.length-1).reverse()
    .map(([y,r])=>[y,r-9.9,col(slip).lerp(col(high),.591*smooth(y/H,.665,1)).multiplyScalar(.39+.534*y/H),amplitude*bell(y)])
 const floor=[[23,a-12,0x412923],[20,a-19,0x412923],[20,0,0x382426]]
 const P=initial.concat(exterior,lip,inside,floor)
 const rAt=(angle,i)=>P[i][1]+(P[i][3]||0)*cos(flutes*angle-.31*P[i][0]/H)
 const n=compact?36:60
 const g=surface(n,P.length-1,(u,v,j,i)=>{
    const [y,r,c]=P[i],t=tau*u,h=y/H,p=rAt(t,i)*.001
    const value=col(c).multiplyScalar(1+.037*sin(5*t+23*h)+.014*cos(12*t-41*h))
    return [p*sin(t),y*.001,p*cos(t),u,y*.001,value]
 })
 // Use the two actual rendered triangles of the cell for the projection.
 const point=(angle,y,rise)=>{
    let i=initial.length
    while(i<initial.length+exterior.length-2&&P[i+1][0]<y)i++
    const t=angle*n/tau,j=Math.floor(t),x=t-j,h=(y-P[i][0])/(P[i+1][0]-P[i][0])
    const sample=(l,r,fn)=>fn(tau*l/n)*rAt(tau*l/n,r)
    function coord(fn){
       const c=sample(j+1,i,fn),d=sample(j,i+1,fn)
       const s=x+h<=1?(1-x-h)*sample(j,i,fn)+x*c+h*d:(x+h-1)*sample(j+1,i+1,fn)+(1-h)*c+(1-x)*d
       return (s+fn(angle)*rise)*.001
    }
    return [coord(sin),y*.001,coord(cos)]
 }
 return {g,P,n,point,H}
}
function decorations(b,k,point,H,n){
 const [low,base,high,ink,wash,bright,edge]=glaze[k]
 const compact=b.compact,petals=compact?4:7,tube=compact?4:6
 const N=[6,8,12,7,6][k]
 // A thin line of iron oxide lies between the borders of raised glaze.
 const rim=(y,width,c,M,amp=0,phase=0)=>{
    const g=surface(n,3,(u,v)=>{
       const a=tau*u,p=y+amp*sin(N*a+phase)
       return [...point(a,p+(v-.5)*width,.47+sin(v*PI)*1.04),u,p*.001,tint(c,.78+.276*v)]
    })
    delete g.gridSize
    b.add(g,WHITE,M)
 }
 rim(H*.151,4.6,ink,CELADON)
 rim(H*.173,2.38,edge,CELADON)
 rim(H*.855,4,ink,CELADON)
 rim(H*.875,2.31,edge,COPPER)
 if(k===2||k===4)rim(H*.787,4,ink,CELADON,4)
 if(k===0)rim(H*.787,3.1,high,CELADON,8)
 const sets=k===3?2:k===4?3:k===2?6:4
 // Leaves are curved slip, not a planar mask. Each centre vein rolls
 // into a chamfered edge that is pressed just into the thrown surface.
 for(let i=0;i<sets;i++){
    const pivot=tau*i/sets+.148*sin(k*2.18+i),y=H*[.53,.371,.462,.433,.424][k],R=[137,143,155,124,99][k]
    const map=(x,q,h=0)=>point(pivot+x/R,y+q,h)
    const leaf=(x,z,t,w,L,sweep,C,offset=0,raise=3.4)=>{
       const a=sin(t),c=cos(t)
       lotusSlip(b,(p,v,height)=>{
          const q=p*w+sweep*sin(PI*v)
          return map(x+L*a*v+q*c,z+L*c*v-q*a,-.48+height*(raise+offset))
       },petals,C,.16,CELADON)
    }
    const stem=(path,rr=1.53,cc=ink,bias=1.11)=>{
       const p=path.map(([x,t,z])=>map(x,t,z??bias))
       b.tube(cc,p,rr*.001,compact?9:15,tube,.00071,CELADON)
    }
    const rosette=(x,z,count,l,w,t,dye=wash)=>{
       for(let j=0;j<count;j++){
          const q=j*tau/count+t
          leaf(x,z,q,w,l*(1+.089*sin(3*q)),.071*l,[dye,bright,edge],.68,3.95)
       }
       const p=map(x,z,2.21)
       b.egg(edge,...p,.00623,.00578,.0046,CELADON,compact?6:11,0,pivot+x/R)
    }
    switch(k){
    case 0:
       stem([[-77,-85],[-54,-56],[-33,-38],[-13,-5],[27,22],[44,43],[65,61]],2.77)
       stem([[-35,-41],[-12,-38],[13,-26],[52,-32]])
       stem([[-7,0],[-20,18],[-28,39],[-45,55]])
       leaf(-51,-55,-.39,10,48,11,[ink,0x667757,edge])
       leaf(13,-26,2.53,8.8,43,6,[ink,0x667757,edge])
       leaf(29,24,.18,7.3,41,-8,[ink,0x667757,edge])
       rosette(-6,1,5,28,14,.163)
       rosette(51,-31,5,20,9.7,-.67)
       if(!compact)rosette(-32,42,5,18,8,-.21)
       break
    case 1:
       for(let d of pair){
          leaf(0,-35,.881*d,19,87,d*9,[ink,wash,bright])
          leaf(0,-33,1.421*d,15,91,d*7,[ink,bright,edge])
          leaf(0,-31,.451*d,19,109,d*5,[wash,bright,edge],2.2)
       }
       leaf(0,-33,0,23,133,-4,[base,wash,edge],2.8,4.5)
       leaf(0,-38,0,23,58,0,[ink,bright,edge],5,4)
       break
    case 2:
       rosette(0,.23,compact?8:12,50,10.1,.041)
       for(let d of pair)leaf(54*d,-17,d*.391,8,47,d*6,[ink,wash,high])
       break
    case 3:
       // Cobalt pine on a moon-white ground, trunk leaning into the wind.
       stem([[-72,-96],[-66,-72],[-22,-52],[-16,-37],[14,-17],[11,25],[41,54],[46,92]],3.7)
       for(let j=0;j<5;j++){
          const d=j%2?1:-1,x=[-25,4,13,20,42][j],a=[-54,-23,8,36,58][j]
          stem([[x,a],[x+31*d,a+5],[x+51*d,a+19],[x+63*d,a+17]],1.84)
          for(let m=-2;m<=2;m++)leaf(x+47*d,a+15,.521*m*d,5.6,26-abs(m)*3,m*1.3,[ink,wash,bright])
       }
       const disk=map(-61,54,2)
       b.egg(0xddad69,...disk,.018,.018,.0039,COPPER,compact?8:16,0,pivot-61/R)
       break
    case 4:
       for(let m=0;m<3;m++){
          const z=m*16-21
          stem([[-72,z-6],[-40,z+8],[-19,z+6],[3,z-4],[31,z-5],[57,z+10],[65,z+27],[53,z+31],[47,z+21]],2.78,m===1?edge:ink,1.1)
       }
       leaf(-47,21,1.31,9,73,8,[ink,bright,edge])
    }
 }
}
export function seasonalVessel(b,k,cut=()=>{}){
 const {g,P,n,H,point}=shape(k,b.compact)
 closedWheel(b,g,n,P,CELADON)
 if(k===4){
    for(let d of pair){
       const ear=[[.042,.267],[.062,.273],[.089,.259],[.095,.235],[.086,.215],[.064,.197]]
       const path=ear.map(([x,y])=>[x*d,y,0])
       b.tube(0x539085,path,.0091,b.compact?11:18,b.compact?6:10,.0094,CELADON)
       for(let j of [0,5])b.egg(0x9bbdad,...path[j],.0093,.014,.017,CELADON,b.compact?6:10)
    }
 }
 cut()
 decorations(b,k,point,H,n)
}
