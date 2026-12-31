// Curved shell inlay. Coordinates are metres on the unfolded cover.
// Every stroke is sampled on the vault at its own relief depth. A broad
// triangle spanning the curvature would cut back through the wood.
import {T,PI,tau,half,sin,cos,pow,abs,min,max,smooth,lerp,tint,col,vec,surface,WHITE} from './base'
import {pair,weld} from './craft'
import {CELADON,COPPER,FIBRE} from './springclay'
const bone=0xf8e7c4,pearl=0xffeab4,copper=0xca8b4c,honey=0xffcd78,lacquer=0x214347
const feather=0xd5d6b1,dark=0x19252b,pine=0x507468,rock=0x547461,cloud=0xb3bf95
export function returnFlight(b,map,inside=true){
 const level=b.compact?1:2
 function ribbon(A,B,c1,c2,h,N=17,M=4,k=FIBRE,flip=false){
    const g=surface(N,M,(u,v)=>{
       const a=A(u),z=B(u),y=lerp(a[1],z[1],v),x=lerp(a[0],z[0],v)
       return [...map(x,y,h+.00041*sin(v*PI)),u,v,col(c1).lerp(col(c2),v)]
    },flip)
    delete g.gridSize;b.add(g,WHITE,k)
 }
 function disk(x,y,R,H,C,h,M=8,N=26,k=FIBRE){
    let g=surface(N,M,(u,v)=>{
       const a=tau*u,r=.0001+.9999*v
       return [...map(x+R*r*sin(a),y+H*r*cos(a),h+.00047*(1.-v)),u,v,tint(C,1.-.121*v)]
    })
    delete g.gridSize;b.add(weld(g,N),WHITE,k)
 }
 function stroke(pts,h,c,r=.0018,tip=r,steps=12,k=COPPER){
    const L=new T.CatmullRomCurve3(pts.map(([x,y])=>vec(x,y,0)))
    const N=max(steps,pts.length*3)
    const g=surface(N,2,(u,v)=>{
       const P=L.getPoint(u),D=L.getTangent(u),k=(2*v-1)*lerp(r,tip,u)
       return [...map(P.x-D.y*k,P.y+D.x*k,h+sin(PI*v)*min(.00081,r*.41)),u,v,tint(c,v===.5?1.13:.76)]
    })
    delete g.gridSize;b.add(g,WHITE,k)
 }
 function wing(A,B,W,arc,h,c,d,n=18){
    const dx=B[0]-A[0],dy=B[1]-A[1],q=Math.hypot(dx,dy)
    const path=(u,t)=>{
       const s=pow(max(0,sin(PI*u)),.729)
       const e=arc*s+t*W*s*(1.18-.871*u)
       return [A[0]+u*dx-e*dy/q,A[1]+u*dy+e*dx/q]
    }
    ribbon(u=>path(u,-1),u=>path(u,1),c,d,h,n,3+level,CELADON)
 }
 // Layered green ridges, fine vertical folds and a crescent moon.
 if(inside){
    disk(-.083,.041,.134,.135,0x192e39,.0009,15,44)
    disk(-.082,.064,.093,.093,0xe1a969,.00193,12,39)
    disk(-.058,.079,.091,.091,0x27505a,.00279,12,39)
    for(let i=0;i<19;i++){
       const x=.316*sin(1.798*i),y=.1+.101*cos(2.731*i)
       if(Math.abs(x+.076)<.116&&y<.175)continue
       disk(x,y,.0021,.0023,honey,.00361,2,7,COPPER)
    }
    for(let j=0;j<3;j++){
       const w=.342-.018*j
       const peak=t=>.913*pow(abs(sin(7.12*t+4.92*j)),3.3)+.09*sin(34*t+3.61*j)+.091*sin(93*t-2*j)
       const floor=t=>-.205+.049*cos(t*6.28)
       const top=t=>floor(t)+(.029+(.153-.05*j)*peak(t))*pow(max(0,sin(PI*t)),.34)
       const C=[0x353f44,0x2e5150,0x263e39][j],D=[0x637e72,0x76a895,0x478173][j]
       const z=.0037+.00122*j
       ribbon(u=>[(2*u-1)*w,floor(u)],u=>[(2*u-1)*w,top(u)],C,D,z,57*level,13,FIBRE)
       for(let m=1;m<28;m++){
          const t=(m+.182*sin(m+j))/28,X=(2*t-1)*w,Y=top(t)
          stroke([[X,Y-.003],[X-.011,Y-.018],[X-.027,lerp(Y,floor(t),.821)]],z+.00078,m%3===0?cloud:pine,.00141,.00033,6,FIBRE)
       }
    }
 }
 // Long-legged red-crowned crane, ascending towards the lanterns. The
 // two sets of primaries sit on opposite sides of the ivory body.
 const h=inside?.00819:.00298
 for(let d of pair){
    const A=[-.071-.024*d,-.029]
    stroke([A,[-.169,-.031+d*.007],[-.243,-.045+d*.009],[-.30,-.062+d*.009]],h,0xe5a757,.003,.00169,14)
    for(let j=0;j<3;j++){
       const P=[-.299,-.062+d*.009]
       stroke([P,[-.313,-.066+d*.009+.002*j],[-.332,-.067+d*.009+.005*j]],h,0xb5693c,.00151,.0004,7)
    }
 }
 wing([-.017,.006],[.164,.173],.056,-.023,h+.00046,0x7e9989,0xdddac0)
 for(let i=0;i<7;i++){
    const t=i/6
    const a=[.046+.041*t,.029+.053*t],z=[.217-.059*t,.084+.109*t]
    wing(a,z,.0126,.0119,h+.00071+.00019*i,i<3?dark:0x7f8479,i<3?0x344342:feather)
 }
 wing([-.164,-.019],[.067,.019],.0432,-.013,h+.00196,0xa68e62,bone)
 for(let i=0;i<6;i++){
    const u=i/5
    wing([-.056,-.011+.008*u],[-.154-.026*u,-.037+.051*u],.009,.0026,h+.00238+.00022*i,dark,i>2?pine:lacquer,10)
 }
 wing([-.105,-.021],[.086,.012],.033,-.008,h+.00372,0xc7b79a,pearl)
 stroke([[.042,.007],[.105,.012],[.14,.035],[.184,.053],[.226,.051]],h+.00427,0x182930,.0162,.0069,22,FIBRE)
 stroke([[.031,.013],[.105,.022],[.151,.048],[.19,.061],[.222,.058]],h+.00497,bone,.0071,.003,22)
 disk(.224,.053,.021,.0125,bone,h+.00507,5,21,CELADON)
 disk(.224,.061,.014,.0061,0xd84628,h+.00587,4,18)
 disk(.233,.052,.006,.005,0x191b19,h+.00602,3,13)
 stroke([[.239,.052],[.26,.05],[.316,.039]],h+.00572,0xcb8035,.00431,.00034,12)
 // High wing. Dark, separated tips leave small wedges of the field visible.
 wing([-.016,.005],[-.19,.136],.064,.027,h+.00565,0xafab8c,bone)
 for(let j=0;j<11;j++){
    const u=j/10
    const a=[-.033-.079*u,.018+.073*u],z=[-.229-.087*sin(PI*u),.021+.149*u]
    const q=h+.00601+.00018*j
    wing(a,z,.0176,.0091+.0263*u,q,j<4?dark:0x6e7965,j<4?0x324347:0xc8c7a3)
    stroke([a,[lerp(a[0],z[0],.537),lerp(a[1],z[1],.561)-.003],z],q+.00046,0xddbe83,.00091,.00021,11)
 }
 wing([.021,.01],[-.174,.149],.047,-.024,h+.00843,feather,bone)
 for(let j=0;j<6;j++){
    const a=j/5
    wing([.021-.045*a,.009+.046*a],[-.087-.111*a,.049+.09*a],.0143,.008,h+.00891+.00017*j,0xceb88f,0xffffdf)
 }
 // Bronze cloud curls bracket the bird, leaving a clear field at its head.
 for(let [x,y,w] of [[.213,-.071,.926],[-.249,-.112,.714],[.041,.162,.691]]){
    const path=[[-.112,-.013],[-.036,-.011],[-.008,.001],[.016,.028],[.037,.026],[.045,.004],[.031,-.002],[.025,.012],[.042,.01],[.067,.007],[.09,.014]]
    stroke(path.map(([u,v])=>[x+u*w,y+v*w]),h+.00171,copper,.0029,.00056,25)
    stroke([[-.062,-.022],[.024,-.021],[.069,-.013]].map(([u,v])=>[x+u*w,y+v*w]),h+.00173,honey,.00137,.00048,10)
 }
}
