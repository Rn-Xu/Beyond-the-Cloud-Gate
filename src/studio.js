// Joinery, cloth and porcelain share the same unit scale as a tracked hand.
// The collision batch carries furniture silhouettes. Relief, stitched thread,
// lettering and small vessels live in the distance-culled engraving pass.
import {PI,tau,half,sin,cos,abs,min,max,pow,atan2,ceil,clamp,lerp,hypot,tint,col,rng,surface,WOOD,GOLD,GLAZE,STONE,WHITE} from './base'
import {gilt,bronze,teal,wire,cream,malachite,pair,fine,turn,weld,lotusBoss,flourish} from './craft'
import {longDesk} from './rosewood'
import {longEdge} from './boundpages'
import {brocade,ears} from './porcelain'
const walnut=0x703324,oak=0xb35631,leg=0xa5442a,amber=0xffb866,coal=0x332029,ivory=0xffedbf
const red=0x9e3128,silk=0xffe9ac,azure=0x233953
const cloths=[0x325879,0x23605c,0x713632,0x6e4538,0x373a5d,0xc18d3c]
export function carpet(b,W,D,shade=0x86332b){
 b.contact?.(0,.001,0,W+.381,D+.257,.419,true)
 const hull=(w,d,h,c)=>b.box(c,0,h,0,w,.004,d)
 hull(W,D,.002,0x552b2c);hull(W-.035,D-.035,.005,0xe2ac55)
 hull(W-.087,D-.087,.008,0x24625c);hull(W-.243,D-.243,.011,0xe3b76a)
 hull(W-.277,D-.277,.014,shade)
 fine(b,f=>{
   for(let d of pair){
     for(let a of pair){
       const x=d*(W*.5-.283),z=a*(D*.5-.283)
       f.box(gilt,x,.019,z,.23,.006,.23,0,0,.785)
       f.box(teal,x,.023,z,.154,.004,.154,0,0,.785)
       f.egg(wire,x,.026,z,.04,.008,.04,0,7)
     }
     for(let i=0;i<22;i++){
       const x=W*((i+.501)/22-.5)*.963
       f.rod(amber,[x,.006,d*D*.491],[x,.003,d*(D*.5+.069+.027*sin(i))],.014,.006,0,4)
     }
     for(let i=0;i<12;i++){
        const a=(i+.5)/12-.5
        f.box(i%2?0xed955e:0xefcb78,a*(W-.5),.01,d*(D*.5-.081),.036,.006,.036,0,0,.785)
        f.box(i%2?0xed955e:0xefcb78,d*(W*.5-.081),.01,a*(D-.5),.036,.006,.036,0,0,.785)
     }
   }
   const r=min(W,D)*.37
   f.ring(0xc27e3f,0,.016,0,r,.009,half,0,0,46,4)
   for(let i=0;i<12;i++){
      const a=tau*i/12
      f.box(0xc37749,r*sin(a),.022,r*cos(a),.064,.006,.064,0,0,a+.785)
   }
 })
}
export function cushion(b,r=.399,c=0xbf5635){
 b.contact?.(0,.005,0,r*3.469,r*3.469,.777)
 turn(b,0,0,0,[[.003,r*.811,0x441e21],[.041,r,0x762729],[.062,r*1.021,gilt],[.073,r*1.015,c],
 [.117,r*.931,c],[.145,r*.77,tint(c,1.37)],[.132,r*.41,c],[.133,0,tint(c,.884)]],20,a=>.032*sin(9*a))
 fine(b,f=>{
   f.ring(amber,0,.142,0,r*.665,.008,half,0,0,36,4)
   f.egg(gilt,0,.132,0,.045,.012,.045,0,9)
   for(let i=0;i<8;i++){
     const a=tau*i/8
     f.egg(i%2?0xf1ab64:0xffcf89,sin(a)*r*.339,.136,cos(a)*r*.339,r*.045,.008,r*.174,0,6,0,a)
   }
 })
}
export function table(b,W,D,H=.794,design=0){
 if(W>=1.87&&D>=.569&&H>=.582&&H<=1.078)return longDesk(b,W,D,H,design)
 b.contact?.(0,.006,0,W*1.464,D*1.78,.419,true)
 const top=design===1?0xe88857:0xfaab79
 b.box(walnut,0,H-.111,0,W-.063,.084,D-.066,WOOD)
 b.box(gilt,0,H-.083,0,W+.006,.019,D+.012)
 b.box(leg,0,H-.05,0,W+.021,.055,D+.021,WOOD)
 b.box(top,0,H-.019,0,W,.038,D,WOOD,0,0,0,W*.677,.639)
 const U=W*.5-.118,V=D*.5-.086
 for(let d of pair){
   b.box(0x9e3f24,0,H-.176,d*V,2*U,.14,.069,WOOD)
   b.box(teal,0,H-.172,d*(V+.034),2*U-.129,.078,.014)
   b.box(gilt,0,H-.123,d*(V+.04),2*U-.047,.011,.017)
   b.box(0x843622,d*U,H-.189,0,.097,.132,2*V,WOOD)
   for(let e of pair){
     const X=d*U,Z=e*V
     b.contact?.(X,.007,Z,.57,.566,.735)
     b.box(0xa4462b,X,(H-.133)*.5,Z,.108,H-.133,.11,WOOD,0,0,0,.37,1.31)
     b.box(0x7a3322,X,.071,Z,.159,.106,.152,WOOD)
     b.box(bronze,X,.028,Z,.162,.056,.16)
     b.box(gilt,X,.132,Z,.115,.026,.121)
     b.box(gilt,X,H-.217,Z,.123,.019,.124)
     fine(b,f=>{
       if(H>.426)f.tube(oak,[[X,H-.375,Z],[X-d*.097,H-.336,Z],[X-d*.184,H-.247,Z],[X-d*.277,H-.228,Z]],.043,6,5,.032,WOOD)
       f.box(gilt,X,H-.169,Z+e*.064,.077,.077,.018,0,0,0,.785)
       f.box(teal,X,H-.169,Z+e*.076,.051,.051,.018,0,0,0,.785)
       if(W>1.164)flourish(f,(t,v,q)=>[d*(U-.12-t*.406),H-.177+v*.088,e*(V+.047+q)],.008,gilt)
     })
   }
 }
 fine(b,f=>{
   for(let d of pair){
     f.box(gilt,0,H+.002,d*(D*.5-.039),W-.067,.004,.011)
     f.box(gilt,d*(W*.5-.039),H+.002,0,.011,.004,D-.067)
     f.box(0xb97545,0,H-.179,d*(V+.053),.134,.128,.019,0,0,0,PI/4)
     f.egg(0xffd37d,0,H-.18,d*(V+.067),.055,.056,.019,0,9)
   }
 })
}

// A book's three exposed paper edges, boards, corner guards and sewn spine.
export function book(b,W=.426,D=.287,H=.068,k=0,deluxe=true){
 const c=cloths[k%cloths.length]
 b.box(0xe5ca90,0,H*.5,0,W-.018,H*.809,D-.013)
 for(let h of [.084,.916])b.box(c,0,H*h,0,W,H*.164,D)
 b.box(c,0,H*.5,D*.475,W,H,.051)
 b.box(ivory,0,H*.55,D*.5+.008,W*.39,H*.526,.011)
 if(deluxe){
   b.box(0xffedbd,W*.249,H+.003,0,W*.141,.004,D*.64)
   for(let i=0;i<5;i++){
     b.box(0x564433,W*.247,H+.006,D*(i-2)*.101,.024,.004,.012,0,0,.6*sin(11*i))
     const x=W*(i*.211-.422)
     b.box(0xffdfa0,x,H*.5,D*.5+.014,.009,H+.007,.008)
     b.box(silk,x,H+.004,D*.447,.009,.005,.031)
   }
   b.box(silk,0,H+.005,D*.405,W*.866,.006,.007)
 }
}
export function scroll(b,L=.62,R=.061,shade=red,open=false){
 b.rod(ivory,[-L*.5,0,0],[L*.5,0,0],R,R,0,13)
 for(let d of pair){
   for(let [a,z,r,c] of [[.463,.516,1.038,0x4c6560],[.516,.561,.641,bronze],[.561,.611,.532,teal],[.611,.63,.607,gilt]]){
     b.rod(c,[d*L*a,0,0],[d*L*z,0,0],R*r,R*r,0,10)
   }
 }
 if(!open){
   b.rod(shade,[-.066*L,0,0],[.066*L,0,0],R+.005,R+.005,0,11)
   b.egg(gilt,0,.005,R+.006,R*.343,.025,.014,0,7)
   b.tube(shade,[[0,0,R],[.03,-.035,.071],[.063,-.061,.078]],.011,4,4,.006)
 }
}
export function bookcase(b,W,H,D,seed,mode=0){
 b.contact?.(0,.006,.094,W*1.326,D*2.371,.773,true)
 const slot=mode?.slot
 if(slot)mode=mode.kind
 const rand=rng(seed),n=ceil(W/.903),m=max(2,Math.round((H-.232)/.417)),v=(H-.252)/m,u=(W-.084)/n
 b.box(0x55221c,0,H*.5,-D*.5+.036,W,H-.108,.071,WOOD)
 b.box(walnut,0,.104,0,W+.041,.191,D+.027,WOOD)
 b.box(gilt,0,H-.119,0,W+.084,.029,D+.093)
 b.box(0x843520,0,H-.057,0,W+.116,.109,D+.127,WOOD)
 b.box(amber,0,H-.007,0,W+.074,.018,D+.104)
 for(let i=0;i<=n;i++){
   const x=(i-n*.5)*u
   b.box(0xa75131,x,H*.5,0,.079,H-.081,D,WOOD)
   b.box(bronze,x,H*.5,D*.5,.025,H-.126,.013)
   b.box(amber,x,H-.164,D*.5,.075,.084,.014,0,0,0,.785)
 }
 for(let j=0;j<m;j++){
   const y=.166+j*v
   b.box(0x914421,0,y,0,W-.069,.058,D+.031,WOOD)
   b.box(gilt,0,y-.007,D*.5+.021,W-.086,.011,.013)
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*u,k=i+j*n,Y=y+.03
     if(slot?.(i,j,k,x,Y,u,v))continue
     if(typeof mode==='function'){mode(i,j,k,x,Y,u,v);continue}
     if(mode===2||mode===1&&j<2){
       const c=k%3?0xa74d2a:0x86452c
       b.box(c,x,Y+(v-.065)*.5,.019,u-.093,v-.075,D-.023,WOOD)
       fine(b,f=>{
         const z=D*.5+.021
         f.box(0x6e301b,x,Y+v*.4,z,u-.137,v-.143,.025,WOOD)
         f.box(bronze,x,Y+v*.426,z+.019,.171,.101,.015)
         f.box(ivory,x,Y+v*.426,z+.029,.129,.056,.01)
         f.rod(gilt,[x,Y+.107,z+.028],[x,Y+.103,z+.073],.033,.026,0,6)
         f.ring(gilt,x,Y+.066,z+.08,.042,.009,0,0,0,10,5)
         for(let q of pair)f.box(gilt,x+q*(u*.5-.099),Y+.157,z+.018,.018,.193,.013)
       })
     }else if((k+seed)%5===1){
       fine(b,f=>{
         const L=min(u*.64,.528)
         const R=min(.069,(v-.09)*.166)
         for(let a=0;a<3;a++)f.frame(x-.026*a,Y+R*(a===2?2.68:1.01),[.137,.137-R*2.061,.137-R][a],rand(-.076,.081),()=>scroll(f,L,R,a===0?red:teal))
       })
     }else if(mode===1&&(k+seed)%5===2){
       fine(b,f=>f.frame(x,Y,.054,rand(-1,1),()=>vessel(f,1),min(v-.081,.444)))
     }else{
       const p=rand(.522,.751),C=3+Math.floor(rand(0,3))
       const hh=min(.069,(v-.093)/C),w=min(u*p,.538)
       const offset=(u-w-.146)*rand(-.392,.392)
       for(let l=0;l<C;l++){
         const dx=rand(-.023,.023)+offset,theta=rand(-.102,.102),cz=rand(.016,.094)
         fine(b,f=>f.frame(x+dx,Y+l*hh,cz,theta,()=>longEdge(f,w,.254,hh,(k*5+l+seed)%16,l===C-1)))
       }
     }
   }
 }
}

export function vessel(b,kind=0,shade=0x5fc5b3){
 b.contact?.(0,.007,0,.916,.916,.756)
 const glaze=col(shade),sun=glaze.clone().lerp(col(0xfffcdb),.492),foot=glaze.clone().multiplyScalar(.418)
 const profile=kind===1?[[.01,.19,foot],[.039,.238,gilt],[.067,.246,wire],[.135,.351,foot],[.253,.41,glaze],[.391,.425,sun],[.505,.412,sun],[.67,.332,glaze],[.773,.223,foot],[.816,.184,glaze],[.871,.184,gilt],[.911,.212,wire],[.922,.172,sun],[.787,.166,foot],[.73,0,0x22221e]]:
 [[.0,.176,foot],[.057,.191,gilt],[.084,.182,foot],[.208,.283,glaze],[.337,.316,sun],[.461,.285,sun],[.546,.213,glaze],[.622,.107,glaze],[.709,.094,foot],[.862,.102,glaze],[.949,.171,glaze],[.981,.164,gilt],[1,.136,wire],[.982,.112,glaze],[.939,.105,foot],[.889,0,0x14252b]]
 const m=b.matrix?.elements,scale=m?hypot(m[0],m[1],m[2]):1
 const full=scale>(kind?.415:.334)
 turn(b,0,0,0,[[.011,0,foot],...profile],full?36:18)
 const wall=profile.slice(0,kind?12:13)
 brocade(b,wall,kind?.422:.336,!!kind,full)
 if(full){
    for(const h of kind?[.108,.698]:[.124,.677,.852]){
       const k=wall.findIndex(p=>p[0]>=h)
       if(k<=0)continue
       const a=wall[k-1],z=wall[k]
       const r=lerp(a[1],z[1],(h-a[0])/(z[0]-a[0]))
       b.ring(gilt,0,h,0,r+.002,.009,half,0,0,37,6)
    }
    if(!kind)ears(b,wall)
 }
}
export function teaSet(b){
 b.contact?.(0,.002,0,1.039,.646,.619,true)
 b.box(0x69311c,0,.021,0,.804,.038,.442,WOOD)
 b.box(0xb58343,0,.042,0,.814,.011,.464)
 b.box(0x462926,0,.051,0,.791,.013,.44)
 for(let i=-7;i<=7;i++)b.box(0xaf7845,i*.05,.061,0,.044,.013,.396,WOOD)
 for(let d of pair){
    const x=.206*d
    b.contact?.(x,.07,.054,.371,.37,.676)
    turn(b,x,.072,.054,[[0,.069,teal],[.013,.114,0x8ccdb6],[.024,.13,wire],[.031,.129,teal],[.026,.085,0xece0be],
      [.018,0,0xe8c590]],24)
    turn(b,x,.093,.054,[[0,.044,teal],[.013,.046,gilt],[.037,.069,0x207d78],[.079,.085,0x62b5ac],[.109,.096,0xeef4cb],
      [.116,.097,gilt],[.117,.088,wire],[.109,.083,0xffedc4],[.06,.069,ivory],[.03,0,teal]],24)
    b.cyl(0xb86d24,x,.178,.054,.08,.004,.08,GLAZE,22)
    b.egg(0x46712a,x+.033,.182,.06,.009,.003,.029,0,7,0,.474)
 }
}
export function kettle(b){
 const jade=0x3f8f89
 turn(b,0,0,0,[[0,.086,walnut],[.016,.089,gilt],[.053,.146,teal],[.107,.166,jade],[.167,.158,0x66c3ab],[.219,.119,teal],
 [.233,.108,wire],[.242,.112,malachite],[.257,.128,gilt],[.282,.084,jade],[.293,.028,teal],[.321,.024,gilt],[.347,.05,wire],[.369,.038,gilt],[.377,0,teal]],32)
 b.tube(teal,[[-.129,.083,0],[-.229,.137,0],[-.261,.217,0],[-.308,.248,0]],.063,11,11,.038)
 b.rod(gilt,[-.304,.247,0],[-.332,.261,0],.038,.041,0,12)
 b.rod(0x321d11,[-.333,.262,0],[-.336,.263,0],.03,.031,0,11)
 b.tube(gilt,[[.111,.21,0],[.24,.235,0],[.259,.123,0],[.142,.081,0]],.018,17,7,.021)
 for(let i=0;i<11;i++){
    const a=tau*i/11
    b.egg(i%2?0x1d666b:0x2b776d,sin(a)*.156,.134,cos(a)*.156,.016,.058,.014,0,7,0,a,.264)
 }
 b.ring(wire,0,.176,0,.154,.006,half,0,0,28,4)
}
