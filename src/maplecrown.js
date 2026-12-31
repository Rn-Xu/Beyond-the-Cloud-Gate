// The eight tile planes share a raised arris. All of the rows and
// brackets use this common eave curve, including the support surface.
import {T,PI,tau,half,sin,cos,abs,max,min,lerp,sqrt,smooth,rng,col,tint,vec,surface,Batch,WHITE,TILE,WOOD} from './base'
import {turn,pair,fine,leafRelief} from './craft'
import {X,Y,sweep,plume} from './carving'
import {landing as H,maroon,red,wood,edge,iron,heart,river,sap,ringPt,addRadial} from './heartwood'
import {linden,walkmesh} from './valleystone'
const theta=PI/4, r=4.703,wide=r*Math.tan(theta/2)
const pine=0x384a44,eave=0x455656,ink=0x232e31,patina=0x617e6a,copper=0x965c35
const rise=(u,v)=>H+3.454+2.633*max(0,1-v)**2.051+.119*v**8+.723*v**3.144*abs(u)**2.621
const tile=(u,v,h=0,out=0)=>[u*wide*v,rise(u,v)+h,r*v+out]
function wing(b,d,offset=0){
 const corner=rise(1,1)
 const R=r/cos(.5*theta)
 addRadial(b,d,corner,R,b=>{
   const colors=[ink,eave,river,patina,copper,0xcf8f56]
   sweep(b,[[0,-.053,-.291],[0,.038,-.026],[0,.129,.163],[0,.349,.204],[0,.599,.356],[0,.715,.371]],
      [.136,.168,.133,.093,.046,.009],colors,.74,10,21,Y,.056)
   sweep(b,[[0,.007,-.461],[0,.088,-.168],[0,.233,.048],[0,.384,.106],[0,.638,.302]],
      [.018,.042,.044,.028,.001],0xc78e51,1,6,13,X)
   for(let side of pair){
      plume(b,[[.031*side,.114,.016],[.144*side,.242,.036],[.169*side,.41,.122],[.103*side,.543,.246]],.076,
         [ink,river,patina,0xc98644],Y,.313*side,13,.386,7)
   }
   // Suspended iron bell with cast lip, wooden clapper and ear.
   b.rod(iron,[0,-.113,.056],[0,-.551,.056],.012,.009,0,6)
   b.ring(edge,0,-.563,.056,.041,.008,0,0,0,11,5)
   turn(b,0,-.601,.056,[[.008,.016,copper],[0,.043,edge],[-.021,.082,pine],[-.089,.093,patina],
     [-.133,.102,copper],[-.157,.118,edge],[-.177,.139,ink],[-.181,.118,0x624034],[-.12,.079,iron],[-.06,.001,iron]],12)
   b.egg(heart,0,-.774,.056,.036,.046,.039,0,8)
   b.rod(red,[0,-.794,.056],[0,-.877,.056],.008,.008,0,5)
   b.box(0xba5935,0,-.985,.058,.076,.232,.012,0,.081,.281*offset,.028)
 })
}
function planes(s){
 const {b}=s,bare=new Batch(),rand=rng(549012)
 const n=28,m=14
 for(let j=0;j<8;j++){
    const a=j*theta
    addRadial(bare,a,0,0,f=>{
       // Continuous underside, flared fascia and upper walking skin.
       for(let low of [false,true]){
          f.add(surface(n,m,(u,v)=>{
             const U=2*u-1,V=.984*v+.016
             const paint=low?tint(0x925239,.592+.121*cos(12*PI*u)+.33*v):tint(0x7c9793,.82+.13*cos(28*PI*u)+.092*v)
             return [...tile(U,V,low?-.185:0),U*V*.812,v*1.791,paint]
          },!low),WHITE,low?WOOD:TILE)
       }
       f.add(surface(n,4,(u,v,i,k)=>{
          return [...tile(2*u-1,1,v*.211-.213),u,v,[0x603127,0x813926,0x2d403c,0x5b6c51,eave][k]]
       }),WHITE)
    })
    addRadial(b,a,0,0,b=>{
       for(let [height,out,w,c] of [[-.222,-.024,.046,heart],[-.162,.008,.03,red],[-.048,.004,.019,0xb58150]]){
          const p=Array.from({length:19},(_,k)=>tile(k/9-1,1,height,out))
          sweep(b,p,[w,w],c,1,6,24,Y)
       }
       // The raised hips bind the eight different facets.
       const ridge=Array.from({length:19},(_,k)=>tile(1,.022+.983*k/18,.047))
       sweep(b,ridge,[.058,.107,.108,.114,.14],eave,.916,9,22,Y)
       sweep(b,ridge.map(([x,y,z],i)=>[x,y+.052+i*.0045,z]),[.016,.029,.021,.031],0xbb7c47,.742,6,24,Y)
       for(let k=0;k<14;k++){
          let u=(k+.5)/7-1
          const q=Array.from({length:17},(_,i)=>tile(u,.091+.918*i/16,.012))
          const c=tint(eave,rand(.89,1.194))
          // Round cover tiles, flattened along Y.
          sweep(b,q,[.009,.019,.032,.047,.061,.071],c,.911,7,17,X)
          const [x,y,z]=q.at(-1)
          b.rod(pine,[x,y,z-.014],[x,y+.002,z+.022],.076,.073,0,11)
          if(k%2===0){
             const poles=Array.from({length:11},(_,i)=>tile(u+.071,.164+.817*i/10,-.218))
             sweep(b,poles,[.033,.063,.061,.063],red,.874,6,12,Y)
             const [x,y,z]=poles.at(-1)
             b.rod(heart,[x,y,z-.046],[x,y,z+.136],.071,.081,WOOD,8)
          }
          fine(b,f=>{
             f.ring(0x81907a,x,y,z+.026,.058,.007,0,0,0,12,4)
             f.egg(patina,x,y,z+.025,.028,.029,.012,0,7)
             for(let d of pair){
                f.rod(0xa7925f,[x,y+.006,z+.026],[x+.035*d,y+.03,z+.026],.007,.01,0,4)
                f.rod(0xa7925f,[x,y-.008,z+.026],[x+.038*d,y-.026,z+.026],.006,.009,0,4)
             }
          })
       }
       // A through-rafter closes the gaps seated above each bracket.
       for(let k=-3;k<=3;k++){
          const u=k/3
          const [x,y,z]=tile(u,.677,-.161)
          b.box(heart,x,(y+H+3.351)/2,z,.114,y-H-3.308,.185,WOOD)
       }
       b.add(surface(18,1,(u,v)=>{
          const [x,y,z]=tile(2*u-1,.673,-.134)
          return [x,lerp(H+3.435,y,v),z,u*2.48,v*.491,tint(0x805031,.43+.41*v)]
       }),WHITE,WOOD)
    })
    // Tapered courses of actual overlapping clay with dark returned lips.
    addRadial(b.detail,a,0,0,f=>{
       for(let k=0;k<12;k++){
          const v0=lerp(.178,.996,k/12),v1=lerp(.178,.996,(k+1)/12)
          const bright=rand(.94,1.178)
          f.add(surface(56,3,(u,v,i,t)=>{
             const U=u*2-1,V=lerp(v0,v1,[0,.913,1,.999][t])
             const cover=.5-.5*cos(28*PI*u)
             const c=col(0x384847).lerp(col(0x6b8279),cover*.527)
             const h=[.003,.017,.025,-.006][t]+cover*.027*V
             return [...tile(U,V,h),U,V,c.multiplyScalar([.617,.976,1.13,.38][t]*bright)]
          },true),WHITE)
       }
    })
    wing(b,a+theta*.5,j%2?1:-1)
 }
 walkmesh(s,bare,'棲霞樹舍 · 八角攒尖顶')
}
export function mapleCrown(s){
 planes(s)
 const {x,z}=linden,{b}=s,y=H+5.788
 turn(b,x,y,z,[[-.33,.287,heart],[.06,.242,ink],[.244,.427,patina],[.335,.389,pine],[.382,.316,river],
    [.412,.317,edge],[.463,.263,eave],[.583,.152,ink],[.607,.177,copper],[.633,.164,edge],[.814,.112,eave],
    [1.014,.077,edge],[1.327,.012,edge]],24)
 for(let k=0;k<8;k++)b.frame(x,y,z,k*PI/4,b=>{
    plume(b,[[0,.424,.101],[0,.525,.168],[0,.656,.206],[0,.777,.213]],.087,[ink,river,patina,0xd89a56],X,.041,11,.451,8)
 })
 b.egg(0xaa7643,x,y+.974,z,.136,.174,.136,0,14)
 b.ring(0xe3ac6e,x,y+.972,z,.133,.009,half,0,0,16,5)
}
