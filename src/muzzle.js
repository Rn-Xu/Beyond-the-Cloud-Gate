import {T,PI,tau,sin,cos,pow,abs,min,max,sqrt,lerp,clamp,smooth,vec,col,WHITE,surface} from './base'
import {pa,ramp,sweep,side,ivory,bronze,gold,Y} from './carving'
import {weld} from './craft'

// A single loft from the nostrils to the back of the skull. Curvature,
// the inner walls of both nostrils and their raised alae all use this
// surface. The dense sampling is confined to the front of the muzzle.
const sections=[
 [-4.462,0,.078,.078,1],[-4.387,.432,.286,-.135,.928],[-4.209,.784,.425,-.181,.77],[-3.931,.944,.467,-.255,.854],
 [-3.59,1.006,.439,-.247,.867],[-3.19,.93,.523,-.202,.876],[-2.71,.834,.56,-.135,.93],
 [-2.306,.972,.646,-.166,.83],[-1.82,1.146,.88,-.316,.89],[-1.445,1.379,1.036,-.38,.884],
 [-.879,1.617,1.298,-.747,.874],[-.2,1.695,1.52,-1.048,.96],[.685,1.49,1.496,-1.18,.929],
 [1.44,1.07,1.208,-1.076,.95],[2.3,.484,.773,-.59,.98],[2.54,0,.211,.211,1]
]
const profile=sections[0].map((_,i)=>sections.map(s=>s[i]))
const palette=ramp([0x0b334c,0x093951,0x0c5464,0x158890,0x259890,0x1d797e])
const mucosa=ramp([0x040c14,0x071724,0x07293a,0x0a3a49,0x136777,0x229295])
const ridge=ramp([0x875024,0xc68336,0xf4c664,0xe9a947,0xb27531])
const sq=x=>x*x
const G=(x,w)=>Math.exp(-sq(x/w))
// The creased side of the nose blends into cheek muscle under the
// socket. Give the ridge a soft second roll as it turns towards the eye.
const ridgePhi=v=>.014+.132*sin((v-4.267)*1.592)-.323*smooth(v,5.189,7.346)+.146*smooth(v,7.441,8.164)
function skull(v,a,extra=0){
 const s=v/15,n=profile
 const z=pa(n[0],s),rx=max(0,pa(n[1],s)),top=pa(n[2],s),low=pa(n[3],s),e=pa(n[4],s)
 const ca=cos(a),sa=sin(a),d=ca<0?-1:1,phi=Math.asin(clamp(sa,-1,1))
 const nose=1-smooth(v,2.89,4.73)
 let x=abs(ca)**e*rx,y=lerp(low,top,.5+.5*Math.sign(sa)*abs(sa)**e),Z=z
 const cheek=1-smooth(abs(z+.73),.01,1.103)
 x*=1+cheek*max(0,-sa)*.133
 y+=.032*cos(ca*PI*2)*smooth(sa,.22,.83)*smooth(v,.31,2.21)*(1-smooth(v,11,15))
 const saddle=(1-smooth(abs(z+1.416),.35,.96))*smooth(x,.679,1.18)
 const line=.082*cos(ca*13+z*.42)*smooth(sa,.17,.83)
 const c=palette(sa*.465+.506,1+line-.57*saddle)
 if(v>3.42&&v<10.521){
    const rise=smooth(v,3.42,5.57)*(1-smooth(v,8.264,10.521))
    const phi0=ridgePhi(v),k=phi-phi0
    const swell=.079*G(k,.522)+.054*G(k-.012,.219)+.028*G(k+.322,.195)
    const crease=G(k+.199,.072)+.762*G(k-.224,.121)
    const relief=(swell-.015*crease)*rise
    x+=relief*cos(phi*.601)
    y+=relief*.571*sin(phi)
    c.lerp(col(0x247582),rise*.615*G(k,.333))
    c.lerp(col(0x083049),.626*crease*rise)
    c.lerp(col(0x399e9b),.693*rise*G(k-.024,.093))
 }
 if(nose>0){
   const t=(phi-.692)/.393,h=(v-1.972)/.91
   // A tilted pear-shaped opening. At the bottom the small fold tucks
   // under the raised rim. Its contour is never a pair of glued-on spheres.
   const u=t-.303*h-.091*h*h,f=h+.262*t
   const rho=sqrt(sq(u*(1-.131*clamp(h,-1,1)))+sq(f))
   const w=G(rho,1.657),puff=G(rho-.981,.405)
   const pit=1-smooth(rho,.18,.873)
   const valley=G(rho-1.588,.253)
   const surf=nose*smooth(v,0,.97)
   const lift=(.081*w+.071*puff-.196*pit-.019*valley+extra)*surf
   x+=lift*.341
   y+=lift*.674+.05*G(rho,2.32)*surf
   Z-=lift*.699
   const fan=(phi+.011-.157*h+.039*h*h)
   const edge=G(fan,.063)*G(v-1.167,1.69)*surf
   const bead=G(fan-.126,.081)*G(v-1.337,1.851)*surf
   const crease=G(fan-.246,.072)*G(v-1.413,1.067)*surf
   const sideRoll=G(v-2.116,.511)*G(phi-.086,.396)*surf
   const puffLip=.023*bead+.011*edge+.066*sideRoll-.01*crease
   y+=.069*sideRoll+.36*puffLip
   Z-=puffLip*.837
   x+=puffLip*.547
   const gap=G(x,.096)*G(v-1.494,1.341)*smooth(sa,-.616,.38)*smooth(v,0,.416)
   y-=.019*gap
   Z+=.026*gap
   c.lerp(col(0x0e435b),.674*w)
   c.lerp(mucosa(smooth(rho,.031,.969)),surf*(1-smooth(rho,.779,1.08)))
   c.multiplyScalar(1+.253*puff-.27*valley-.39*gap)
   const seafoam=G(rho-1.085,.146)*surf
   c.lerp(col(0x50b6ac),.65*seafoam)
   // A warm wash on the upper roll continues into the brow.
   const upper=smooth(u,-.104,.655)
   c.lerp(ridge(clamp((f+1)*.5)),.647*seafoam*upper)
   const diamonds=G(rho-1.321,.143)*smooth(f,-.69,.189)*surf
   c.lerp(col(0x80cfc0),diamonds*.579)
   const cheekInlay=smooth(phi,-.3,.025)*(1-smooth(phi,.155,.413))*smooth(v,.819,1.43)*(1-smooth(v,3.35,4.41))
   c.lerp(col(0x13667a),cheekInlay*.427)
   c.lerp(col(0x189899),.363*bead)
   c.lerp(col(0x603523),.282*edge)
   c.lerp(col(0x062b37),.484*crease)
   const narrow=G(phi-.303,.061)*G(v-2.773,.737)*surf
   c.lerp(col(0xc8903b),.622*narrow)
   const grain=cos(phi*19+.421*cos(v*4.6))*sin(v*13.436+phi*.91)
   c.multiplyScalar(1+.096*surf*grain)
   // A compressed skin fold grows round each whisker. The socket is
   // part of the loft, so there is no detached ring at grazing angles.
   const sw=(v-3.208)/.574,sh=(phi+.162-.13*sw)/.55
   const socket=sqrt(sw*sw+sh*sh)
   const collar=G(socket-.745,.276),hollow=G(socket,.449)
   const ridge0=G(socket-.78,.154)
   x+=(.077*collar-.034*hollow)*surf
   y+=.039*sh*collar*surf
   Z+=.053*sw*collar*surf
   c.lerp(col(0x51b7a2),.566*collar)
   c.lerp(col(0xf5c469),.834*ridge0*(.652+.348*smooth(sh,-1,.21)))
   c.lerp(col(0x072635),.84*hollow)
 }
 return [x*d,y,Z,c]
}
export function muzzle(s,m,small){
 const n=small?96:154,head=small?37:62,body=small?51:71
 const g=surface(n,head+body,(u,v,i,j)=>{
    const distance=j<=head?j*4.4/head:4.4+(j-head)*10.6/body
    const a=i===n?0:u*tau
    const [x,y,z,c]=skull(distance,a)
    return [x,y,z,u,distance/15,c]
 })
 // Remove collapsed triangles at both poles. Retain exact seam
 // normals even for a grazing view of the bridge of the nose.
 const raw=g.index.array,faces=new raw.constructor(raw.length-6*n)
 let at=0
 for(let j=0;j<raw.length;j+=3){
    if(j<n*6&&j%6===0||j>=raw.length-n*6&&j%6===3)continue
    faces[at++]=raw[j];faces[at++]=raw[j+1];faces[at++]=raw[j+2]
 }
 g.setIndex(new T.BufferAttribute(faces,1))
 const N=g.attributes.normal
 for(let [p,k] of [[0,-1],[(n+1)*(head+body),1]])for(let i=0;i<=n;i++)N.setXYZ(p+i,0,0,k)
 s.add(weld(g,n),WHITE,2.63)
 for(let d of [-1,1])facialScutes(s,m,d,small)
 // Fitted paired inlay on the central ridge. Both tips turn back into
 // the skin. The two halves meet on the centreline below the nostrils.
 for(const d of [-1,1]){
   const points=[]
   for(let j=0;j<=22;j++){
     const u=j/22,v=.054+3.498*u
     const a=PI*.5-.289*(.099+sin(PI*u))-.116*u
     const [x,y,z]=skull(v,a)
     points.push([x*d,y+.011*sin(u*PI),z-.013*sin(u*PI)])
   }
   sweep(m,points,[.011,.024,.036,.026,.016,.009,.002],[0x915128,0xe7a746,0xffda85,0xb17835],.653,8,34,[d,.16,0])
   // Small crescents seat on the flare of the nostril. Invert the same
   // local coordinates used for the recess so the highlights stay attached.
   const flare=[]
   for(let i=0;i<=29;i++){
     const u=i/29,a=-2.131+3.861*u
     let rawT=1.046*cos(a),rawH=1.046*sin(a)
     for(let k=0;k<5;k++){
       rawT=1.046*cos(a)/(1-.131*clamp(rawH,-1,1))+.303*rawH+.091*rawH*rawH
       rawH=1.046*sin(a)-.262*rawT
     }
     const [x,y,z]=skull(1.972+.91*rawH,.692+.393*rawT,.012*sin(PI*u)-.004)
     flare.push([x*d,y,z])
   }
   sweep(m,flare,[.001,.017,.027,.028,.019,.012,.001],[0x286670,0xbe7931,0xe3ab47,0xd5a667,0x196c75],.751,8,34,[d,.43,0])
 }
}
// Imbricated malar scales. The rolled head tapers into the
// underlying surface on every edge, including at a change of radius.
// Work in loft coordinates so the two sides of the muzzle agree.
function facialScutes(s,m,d,small){
 const sea=ramp([0x0c3e4d,0x155061,0x228c8d,0x41ac9f,0x63b8a7])
 const tiles=[
    [3.61,7,.482,.428,.187,.843],
    [4.22,8,.424,.198,.166,.814],
    [4.23,10,.397,-.412,.153,.682],
    [5.47,7,.447,-.631,.191,.741],
    [6.79,5,.532,-.813,.197,.698]]
 const wide=small?6:11,long=small?6:10
 for(let [row,[V,n,pitch,lat,r,L]] of tiles.entries()){
   for(let k=0;k<n;k++){
      const start=V+k*pitch,sz=r*(.984+.121*cos(k*3.12+row))
      const an=lat+.079*sin(k*.743+row*1.347)-.292*smooth(start,5.094,7.123)
      const dir=row<2?1:-1
      const paint=.634+.216*cos(k*7.87+row*2.11)+.143*cos(row+1.123*k)
      const section=surface(wide,long,(u,v)=>{
         const q=2*u-1,e=abs(q),side=1-q*q,arc=sin(v*PI)
         const taper=.669+.291*arc-.419*v**4
         const t=start+(v-.137*q*q)*L+.148*v*side-.046
         const lat0=an+sz*q*taper+.20*dir*sz*arc
         const phi=row===1?lat0+.072*smooth(.211+ridgePhi(t)-lat0,0,.214):lat0
         const [X,Y,Z]=skull(t,phi)
         const inset=smooth(v,.061,.287)*(1-smooth(v,.786,.989))*smooth(1-e,.012,.335)
         const nub=G(q,.264)
         const r=G(v-.736,.076)
         const height=(.026+.008*paint+.009*nub+.007*r)*(.847+.137*side+.291*v)*inset*smooth(abs(phi-ridgePhi(t)),.079,.19)-.008-.014*e**5
         const c=sea(.041+.47*paint+.221*side+.184*v,.683+.238*inset+.129*side+.069*nub)
         const tip=(k+row*7)%7===6&&row<2
         c.lerp(col(tip?0xe4b363:0x96d2b4),inset*r*(tip?.681:.297))
         c.lerp(col(0x093342),.581*e**4+.238*(1-inset))
         return [d*(X+height*cos(phi)),Y+height*sin(phi),Z-height*.184,u,v,c]
      },d>0)
      s.add(section,WHITE,2.716)
   }
 }
 // A gently curled fillet appears from the fold, narrowing as it
 // returns to the muscle. Turn its final rings inside the skin.
 const edge=surface(small?8:12,small?25:47,(u,v)=>{
    const t=3.896+4.234*v
    const phi=ridgePhi(t)
    const k=smooth(v,.011,.191)*(1-smooth(v,.874,.997))
    const r=.018+.016*G(v-.719,.166)
    const theta=tau*u,sy=sin(theta),cx=cos(theta)
    const p=phi+sy*r*(2.312+.584*sin(v*6.71))*k
    const [X,Y,Z]=skull(t,p)
    const h=(cx+.073)*r*k-.014*(1-k)
    const warm=ridge(.537+.365*sy,.776+.187*cx+.064*cos(v*14.3))
    warm.lerp(col(0x204954),1-k)
    return [d*(X+h*cos(p)),Y+h*sin(p),Z-h*.121,u,v,warm]
 },d<0)
 m.add(weld(edge,small?8:12),WHITE)
}
// The shield tiles follow the same parametric sections as the head. An
// enamel ridge is part of the tile, never a second floating polyline.
export function bridgeTiles(s,small){
 const sea=[0x06283c,0x0e545f,0x13858b,0x42b4ae,0x499c91,0x135066],jade=ramp(sea)
 const edgeGold=ramp([0x794627,0xde8e37,0xffdb7e,0xd39541,0x724025])
 const vein=ramp([0x0d444e,0x3d8989,0x5bbeb2,0x25787c,0x0f3e4a])
 const rows=[0,1,-1,2,-2]
 for(const row of rows){
   const k=abs(row),side=Math.sign(row)
   const total=k===0?8:k===1?8:7
   for(let i=0;i<total;i++){
      const head=2.685+.697*i+.243*k
      const center=(k===1?.532:.881)+.037*sin(.551*i)
      const tilt=(.093+.018*sin(3.76*i))*side
      const span=k?.221:.393+.032*cos(.743*i)
      const n=k?(small?6:10):(small?12:22)
      // Extra rows at the highlight keep the lip narrow in the mobile mesh.
      const q=small?[0,.186,.424,.631,.742,.807,.879,1]:
        [0,.078,.154,.239,.362,.535,.654,.723,.768,.81,.842,.885,.946,1]
      const auric=k===0||k===1&&i%3===2
      s.add(surface(n,q.length-1,(u,v,j,r)=>{
         const t=q[r],x=2*u-1,f=abs(x),w=sin(t*PI)
         const angle=side*center+tilt*t+x*span*(.827+.312*w-.546*t**5)
         const a=PI*.5+angle
         const crest=k?.104:.248
         const sec=head+t*(1.032+.129*(1-f*f))-(.124+crest*t)*f**1.51+.11*side*x
         const [X,y,z]=skull(sec,a)
         const counter=smooth(t,0,.185)*(1-smooth(t,.88,1))
         const middle=1-Math.pow(f,2.487)
         const shine=G(t-.804,.052)*smooth(counter,.01,.48)
         const keel=G(x,.169)
         const rise=(k?.077:.117)*(.518+.533*middle+.172*keel)*(.642*w+.58*t)*counter
         const height=-.024+.004*(1-f)+rise+.0041*shine-.036*f**5
         const slope=.28+.093*cos(a*2)
         const c=jade(.24+.492*counter+.167*t,.732+.176*middle+.217*keel-.31*f**5+.096*sin(i*3.47+row))
         const dye=auric?edgeGold:vein
         const border=G(t-.793,.059)*(1-smooth(f,.598,.947))*(k===0?.97:.81)
         const detail=k===0?.583*G(t-.56,.145)*G(x,.089):.142*G(x,.17)
         c.lerp(dye(.105+.844*(t-.691)/.205),border)
         c.lerp(col(k?0x83d3bb:0xffce70),detail)
         c.multiplyScalar((.893+.115*counter)*(1-.274*G(t-.909,.044)))
         return [X+height*cos(a)*.806,y+height*sin(a),z-slope*height,u,t,c]
      }),WHITE,2.818)
   }
 }
}
// Sweep a closed, sculpted lip all the way around the open maw. One ring
// field spans both corners and the centre. No mirrored tube caps at the nose.
function lip(s,low,small){
 const knots=low?
 [[0,-.664,-4.073,.073,.09],[.372,-.649,-4.002,.072,.086],[.686,-.669,-3.816,.081,.093],[.827,-.748,-3.388,.091,.096],
  [.879,-.788,-3.062,.101,.119],[.822,-.706,-2.439,.109,.119],[.946,-.617,-1.989,.096,.106],
  [1.253,-.521,-1.48,.198,.153],[1.543,-.444,-.819,.163,.138],[1.529,-.343,-.339,0,0]]:
 [[0,-.156,-4.393,.113,.073],[.331,-.143,-4.314,.106,.096],[.643,-.166,-4.178,.107,.11],[.836,-.202,-3.981,.123,.133],
  [.924,-.181,-3.711,.116,.131],[.957,-.118,-3.478,.133,.115],[.89,-.078,-2.995,.107,.102],
  [.955,-.123,-2.434,.129,.103],[1.132,-.206,-1.976,.127,.12],[1.31,-.286,-1.461,.161,.14],[1.507,-.342,-.922,.107,.108],[1.404,-.259,-.522,0,0]]
 const all=knots.slice(1).reverse().map(([x,...p])=>[-x,...p]).concat(knots)
 const curve=knots[0].map((_,j)=>all.map(k=>k[j]))
 const pigment=ramp(low?[0x4e2920,0xb47d40,0xf1ca82,0xffdda0,0xb38042]:[0x602c23,0xae6631,0xe7b25e,0xe8b15b,0xa86c38])
 const sides=small?18:32,n=small?72:122
 const data=new Array(7)
 s.add(weld(surface(sides,n,(u,v,i)=>{
    if(!i){
      for(let k=0;k<5;k++)data[k]=pa(curve[k],v)
      const dx=pa(curve[0],v+.001)-pa(curve[0],v-.001)
      const dz=pa(curve[2],v+.001)-pa(curve[2],v-.001)
      const h=Math.hypot(dx,dz)||1
      data[5]=dz/h;data[6]=-dx/h
    }
    const [x,y,z,H,R,X,Z]=data,a=i===sides?0:tau*u,r=cos(a),t=sin(a)
    const pupil=low?t:-t
    const roll=.869+.143*G(pupil-.271,.43)-.115*G(pupil-.81,.147)
    const c=pigment(.496+.359*r+.089*pupil,.731+.123*cos(15*v+2.12)*cos(a))
    const inner=1-smooth(r,-.21,.373)
    c.lerp(col(0x612132),inner*.961)
    c.lerp(col(0x722135),.78*smooth(pupil,.74,.98))
    c.lerp(col(0xffdc85),.461*G(pupil-.462,.17)*smooth(r,.09,.824))
    const fade=smooth(pupil,-.836,.39)
    c.lerp(col(low?0x0a5666:0x105065),(1-fade)*.92)
    c.lerp(col(0x762e26),.346*G(pupil-.015,.194)*smooth(r,0,.726))
    if(!low){
       const lipline=G(pupil-.362,.231)*smooth(r,.09,.825)
       c.lerp(col(0xe7b966),.966*lipline)
       c.multiplyScalar(.808+.107*cos(141*v)*smooth(pupil,-.244,.737))
    }
    const outside=smooth(r,.062,.614),mirror=abs(v-.5)
    const enamel=G(pupil-.242,.151)*outside,lower=G(pupil-.57,.17)*outside
    c.lerp(col(low?0x15616b:0x115064),(.519+.435*(1-smooth(mirror,.139,.321)))*(1-smooth(pupil,-.407,-.033)))
    c.lerp(col(0x702d26),.751*lower)
    c.lerp(col(0xf1c180),.797*enamel)
    const notch=G(x,.182)*G(z+4.318,.246),curl=G(abs(x)-.44,.248)*G(z+4.24,.419)
    const rhythm=.782*sin(89*mirror+.4)+.214*cos(154*mirror)
    const enamelStrength=smooth(pupil,-.028,.189)
    c.lerp(col(0x143d48),.827*(1-enamelStrength)*outside)
    c.lerp(col(0x64312e),.41*smooth(pupil,.35,.619)*outside)
    c.multiplyScalar(.891+.163*enamel+.057*rhythm)
    const radius=R*r*roll*(1+.079*rhythm*sin(a*2)+.07*enamel-.171*lower)
    const wave=low?.017*G(x,.19)-.017*G(abs(x)-.458,.23):.044*notch-.029*curl+.0062*rhythm
    return [x+X*radius,y+t*H*(low?.953:.899)+wave,z+Z*radius,u,v,c]
 }),sides),WHITE,4.875)
}
// A raised band of warm metal wraps around the jaw under the
// lip. Its back is tucked under the curved jaw all along its length.
export function mandible(s,small,m){
 const knots=[[-4.076,.018,-.671,-.72,1],[-3.939,.536,-.621,-.847,.752],[-3.62,.856,-.66,-.992,.845],[-3.06,.909,-.794,-1.106,.862],[-2.52,.827,-.736,-1.165,.84],[-1.842,.961,-.613,-1.226,.856],[-1.308,1.283,-.337,-1.206,.97],[-.88,1.453,-.208,-1.144,1],[-.24,1.312,-.082,-.918,1],[.443,.718,-.192,-.648,1],[.751,.005,-.162,-.201,1]]
 const layers=knots[0].map((_,i)=>knots.map(a=>a[i]))
 const angular=small?54:84,steps=small?54:92
 const colors=ramp([0x538f8a,0x22807b,0x0c5263,0x092e46,0x226777])
 const border=ramp([0x753220,0xcd8332,0xffcd64,0xd2802c,0x81401d])
 const contour=(v,a)=>{
   const p=cos(a),q=sin(a),rx=pa(layers[1],v),top=pa(layers[2],v),base=pa(layers[3],v)
   const e=pa(layers[4],v)
   const x=Math.sign(p)*abs(p)**e*rx,z=pa(layers[0],v)
   let y=lerp(base,top,.5+.5*Math.sign(q)*abs(q)**e)
   const under=G(q+.312,.225),line=G(q+.126,.143)
   const c=colors((q+1)*.516,1-.212*line)
   c.lerp(col(0x762236),smooth(q,.412,.844))
   c.multiplyScalar(.887+.096*sin(v*34+q*2.86))
   const wt=1-smooth(v,.422,.676)
   const units=v*31.2+.197*q
   const id=units-Math.floor(units)-.5
   const f=G(q+.427,.252)*smooth(v,.061,.138)*(1-smooth(v,.493,.791))
   const scute=G(id-.216*q*q,.337)*f
   const rim=G(id-.057,.166)*f
   const swell=(.043*under-.011*line)*wt+.019*scute
   c.lerp(col(0x308374),scute*.747)
   c.lerp(col(0x98b79c),rim*.467)
   c.multiplyScalar(1-.24*(f-scute))
   y+=swell*q*.918
   return [x+.94*swell*p,y,z,c]
 }
 s.add(weld(surface(angular,steps,(u,v,i)=>{
   const [x,y,z,c]=contour(v,i===angular?0:tau*u)
   return [x,y,z,u,v,c]
 }),angular),WHITE,2.762)
 const bezel=[[0,-.753,-4.074],[.322,-.774,-4.052],[.623,-.828,-3.937],[.802,-.896,-3.763],
       [.909,-.942,-3.487],[.944,-.983,-3.227],[.971,-.997,-3.037],
       [.93,-.978,-2.81],[.893,-.941,-2.541],[.911,-.929,-2.268],
       [.997,-.902,-2.017],[1.164,-.821,-1.641],[1.371,-.744,-1.279],[1.452,-.566,-1.003]]
 const profile=bezel.slice(1).reverse().map(([x,y,z])=>[-x,y,z]).concat(bezel)
 const path=profile[0].map((_,j)=>profile.map(k=>k[j]))
 const rev=small?14:24
 const band=surface(rev,small?96:169,(u,v,i)=>{
    let x=pa(path[0],v),y=pa(path[1],v),z=pa(path[2],v)
    const dx=pa(path[0],v+.001)-pa(path[0],v-.001)
    const dz=pa(path[2],v+.001)-pa(path[2],v-.001)
    const inv=1/(Math.hypot(dx,dz)||1),a=i===rev?0:tau*u
    const t=smooth(min(v,1-v),0,.167)
    const R=.073+.035*G(abs(x)-.639,.342)
    const side=R*(.647*cos(a)-.402)*t
    const fold=.806+.179*cos(7*a+.613*cos(v*78))
    const h=sin(a)*(.037+.006*cos(v*61-30.5))*t*fold
    const c=border(.518+.473*sin(a),.856+.127*cos(v*54-27))
    c.lerp(col(0x0d3447),1-smooth(cos(a),.11,.627))
    const breath=.073*G(x,.261)-.047*G(abs(x)-.593,.207)
    const line=G(sin(a)-.213,.193)*smooth(cos(a),.374,.957)
    c.lerp(col(0x17685f),.936*line)
    return [x+dz*inv*side,y+h+.28*breath*G(z+3.939,.43),z-dx*inv*side,u,v,c]
 })
 m.add(weld(band,rev),WHITE)
}
export function upperLip(s,small){lip(s,false,small)}
export function lowerLip(s,small){lip(s,true,small)}
