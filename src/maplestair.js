// Thirty-six pegged timber steps wind up the outside of the tree. The
// same boards are indexed for walking and for a sword landing.
import {T,PI,tau,half,sin,cos,abs,sqrt,min,max,floor,ceil,hypot,lerp,smooth,rng,col,tint,vec,Batch,surface,WHITE,WOOD,STONE,PAVE} from './base'
import {gilt,pair,turn,flourish,lotusBoss,bronze} from './craft'
import {sweep,pa,Y,X} from './carving'
import {walkmesh,linden} from './valleystone'
import {ladder,landing,ringPt,addRadial,maroon,sap,iron,wood,heart,red,river,edge} from './heartwood'
import {lantern} from './lantern'
const X0=linden.x,Z0=linden.z
const trim=0xcb9459,face=0xb77d4e,knot=0x4f382e
export function fan(b,r0,r1,a0,a1,y,h,c,rim=heart,n=3,uv=1){
 const lip=(side=0)=>b.add(surface(n,1,(u,v)=>{
    const a=lerp(a0,a1,u),r=lerp(r0,r1,v)
    const m=side?tint(rim,.713):tint(c,.917+.083*sin(PI*u))
    return [...ringPt(a,side?y-h:y,r),u*.74*uv,v*1.714,m]
 },!side),WHITE,WOOD)
 lip();lip(1)
 for(let d of pair){
    b.add(surface(n,1,(u,v)=>{
       const a=lerp(a0,a1,u)
       return [...ringPt(a,y-h+v*h,d<0?r0:r1),u*uv,v*.231,tint(rim,.61+.39*v)]
    },d<0),WHITE,WOOD)
    b.add(surface(1,1,(u,v)=>{
       const a=d<0?a0:a1,r=lerp(r0,r1,u)
       return [...ringPt(a,y-h+v*h,r),u*1.68,v*.253,tint(rim,.681+.319*v)]
    },d>0),WHITE,WOOD)
 }
}
function post(s,a,y,r,heavy=false){
 const {b}=s,f=b.detail
 const [x,_,z]=ringPt(a,y,r)
 const w=heavy?.081:.056
 b.cyl(heart,x,y+.413,z,w,.964,w*.861,WOOD,8)
 b.cyl(iron,x,y+.011,z,w*1.45,.186,w*1.34,0,8)
 b.cyl(maroon,x,y+.911,z,w*1.087,.142,w*1.16,WOOD,8)
 for(let [h,u,v] of [[.1,1.43,.018],[.151,1.12,.016],[.82,1.225,.012],[.977,1.23,.032]]){
    f.cyl(edge,x,y+h,z,w*u,v,w*u*.94,0,9)
 }
 turn(f,x,y,z,[[.993,w*.389,river],[1.016,w*.971,river],[1.048,w*.881,0x5e7d63],
     [1.117,w*.21,edge],[1.124,.001,edge]],9)
 if(heavy){
    f.cyl(red,x,y+.646,z,w*1.021,.278,w,0,9)
    for(let i=0;i<4;i++){
       const u=.544+i*.069
       f.ring(trim,x,y+u,z,w*1.01,.0077,half,0,0,11,4)
    }
 }
}
function stringer(b,k,d,H0,H1,r0,r1,n,col,w=.058,h=.069){
 const c=[]
 for(let i=0;i<=n;i++){
    const t=i/n
    c.push(ringPt(lerp(k,d,t),lerp(H0,H1,t),lerp(r0,r1,t)))
 }
 sweep(b,c,[w,w],col,h/w,8,n,Y,.016)
}
function brackets(s){
 const {b}=s,f=b.detail
 const {a0,a1,n,r}=ladder
 for(let j=3;j<n;j+=3){
    const angle=lerp(a0,a1,(j+.5)/n),h=lerp(.152,landing,(j+.5)/n)-.213
    // Span the rear opening with a laminated lintel. A radial brace
    // here used to hang only 1.79 m above the middle of the threshold.
    if(j===18){
       const a=angle-.325,d=angle+.325,dh=(landing-.152)*.325/(a1-a0)
       for(let k of [0,1]){
          const R=k?4.568:3.772
          stringer(b,a,d,h-dh-.183,h+dh-.183,R,R,16,heart,.108,.118)
          stringer(f,a,d,h-dh-.297,h+dh-.297,R,R,16,trim,.048,.018)
          for(let side of pair){
             const A=angle+side*.309,H=h+side*dh
             addRadial(b,A,H,R,b=>{
                b.box(iron,0,-.165,0,.233,.274,.238)
                b.box(red,0,-.323,0,.159,.062,.173)
             })
          }
       }
       continue
    }
    addRadial(b,angle,h,3.114,b=>{
       b.box(maroon,0,-.08,.881,.202,.243,1.923,WOOD)
       b.rod(heart,[0,-.961,0],[0,-.169,1.653],.117,.109,WOOD,8)
       b.box(iron,0,-.097,1.822,.213,.237,.233,WOOD)
    })
    addRadial(f,angle,h,3.114,b=>{
       b.box(edge,0,-.082,1.949,.137,.129,.017)
       for(let d of pair){
          b.rod(wood,[.081*d,-.799,.042],[.081*d,-.178,1.135],.053,.034,WOOD,8)
          for(let k=0;k<3;k++){
             b.box(k===1?iron:red,0,-.22-k*.124,.461-k*.181,.198,.154,1.083-.372*k,WOOD)
             b.egg(trim,d*.102,-.223-k*.128,.843-k*.325,.019,.037,.04,0,7)
          }
       }
    })
 }
}
function ladderRun(s){
 const {b}=s,f=b.detail,boards=new Batch(),roll=rng(41521)
 const {a0,a1,n,r}=ladder
 const H=t=>lerp(.165,landing,t/n)
 const A=t=>lerp(a0,a1,t/n)
 for(let j=0;j<n;j++){
    const k=A(j),d=A(j+1),a=(k+d)*.5,y=H(j+1)
    const c=[0xb47b4f,0xd2946b,0xb67e52,0xbe875f][j%4]
    fan(boards,r-.709,r+.711,k-.00027,d+.00027,y,.19,c,0x875232,3,.957)
    addRadial(f,a,y,r,b=>{
       for(let side of pair){
          b.box(0x623d28,0,.003,.487*side,.041,.007,.327,WOOD)
          for(let u of pair)b.cyl(iron,u*.111,.007,.507*side,.021,.018,.015,0,7)
       }
    })
    addRadial(f,k,y-.004,r,b=>{
       b.box(0x562713,.021,0,0,.047,.014,1.382,WOOD)
       b.box(trim,.032,.008,0,.012,.009,1.351)
    })
    if(j%2===0||j===n-1)post(s,a,y,r+.621,j%6===0)
    if(j%6===1||j%6===4){
       const u=A(j-.24),v=A(j+1.87)
       const prev=ringPt(u,y-.056,r+.714),end=ringPt(v,y+.325,r+.717)
       f.rod(red,prev,end,.026,.026,WOOD,8)
    }
    if(j%6===0&&j>0){
       const [x,h,z]=ringPt(a,y+.137,r+.886)
       b.rod(heart,ringPt(a,y+.343,r+.595),[x,y+.344,z],.043,.047,WOOD,8)
       lantern(s,x,h,z,.552,true,y+.34)
    }
 }
 for(let k of [-1,1])stringer(b,a0,a1,-.037,landing-.206,r+k*.514,r+k*.514,n*2,0x7b3f27,.112,.131)
 stringer(b,A(.5),a1,H(1)+.904,landing+.971,r+.625,r+.625,72,maroon,.064,.047)
 stringer(f,A(.5),a1,H(1)+.951,landing+1.018,r+.625,r+.625,72,trim,.009,.011)
 stringer(b,A(.5),a1,H(1)+.294,landing+.367,r+.625,r+.625,72,heart,.038,.028)
 // Fretwork diamonds are individually inclined with each panel.
 for(let j=0;j<n-2;j+=2){
    const pt=(step,h)=>ringPt(A(j+.5+step*2),H(j+step*2+1)+h,r+.624)
    for(let d of pair)for(let k of [0,1]){
       const a=.497+d*.232
       f.rod(red,pt(.5,.639+d*.179),pt(k?.87:.13,.639),.022,.023,WOOD,6)
       if(k)f.rod(0xa66435,pt(a,.639),pt(.5,.639+d*.113),.013,.014,0,5)
    }
    f.egg(trim,...pt(.5,.641),.032,.041,.031,0,7)
 }
 walkmesh(s,boards,'三十六级 · 绕树旋梯')
 s.ladder=ladder
}
function balcony(s){
 const {b}=s,f=b.detail,t=landing,deck=new Batch()
 const N=56
 deck.cyl(heart,X0,t-.152,Z0,3.629,.218,3.629,WOOD,56)
 const k=-1.028,h=.976
 for(let i=0;i<N;i++){
    const a=tau*i/N
    fan(deck,.717,3.656,a+.00041,a+tau/N-.00041,t,.061,i%3?0xbc835a:0xa96543,heart,1)
 }
 deck.cyl(0xaa6d41,X0,t-.051,Z0,.736,.101,.736,WOOD,40)
 for(let j=0;j<20;j++){
    const a=lerp(k,h,j/20),d=lerp(k,h,(j+1)/20)
    fan(deck,3.641,5.354,a,d,t-.003,.211,j%2===0?0xb46e40:0xd5935c,heart)
    const A=(a+d)*.5
    if(j%2===0)post(s,A,t,5.266,j%4===0)
    if(j%4===0){
       addRadial(b,A,t,2.684,b=>{
          b.box(0x754228,0,-.227,1.278,.226,.21,2.572,WOOD)
          b.rod(heart,[0,-1.083,.182],[0,-.307,2.431],.102,.128,WOOD,8)
       })
       addRadial(f,A,t,2.684,f=>{
          f.box(iron,0,-.212,2.481,.257,.217,.159)
          f.box(edge,0,-.212,2.583,.137,.124,.049)
       })
    }
 }
 stringer(b,k,h,t+.94,t+.94,5.272,5.272,41,heart)
 stringer(f,k,h,t+.995,t+.995,5.272,5.272,41,edge,.012,.013)
 stringer(b,k,h,t+.29,t+.29,5.272,5.272,41,maroon,.042,.037)
 post(s,h,t,5.276,true)
 for(let j=0;j<4;j++){
    const a=h+.002
    const r=lerp(3.64,5.265,j/3)
    if(j<3)post(s,a,t,r)
    if(j){
       for(let u of [.93,.38])b.rod(maroon,ringPt(a,t+u,r-.54),ringPt(a,t+u,r),.053,.051,WOOD,8)
    }
 }
 for(let r of [1.46,1.492,2.524,3.06,3.121])f.ring(0x8e522e,X0,t+.005,Z0,r,.009,half,0,0,80,5)
 // Show structural ribs, joints and radial ceiling from the ground floor.
 for(let j=0;j<12;j++){
    const a=tau*j/12
    addRadial(b,a,t-.326,1.691,b=>b.box(0x61301d,0,0,0,.167,.148,2.663,WOOD))
    addRadial(f,a,t-.314,1.693,b=>{
       b.box(0x9d5935,0,-.071,0,.096,.029,2.598,WOOD)
       b.box(iron,0,-.028,.744,.184,.149,.144)
       b.egg(edge,0,-.106,.74,.047,.026,.041,0,7)
    })
 }
 for(let r of [.631,2.376,2.71]){
    b.ring(maroon,X0,t-.418,Z0,r,.083,half,0,0,56,6)
    f.ring(0xb06d3c,X0,t-.486,Z0,r,.02,half,0,0,56,5)
 }
 walkmesh(s,deck,'树舍 · 月台与二层')
}
export function mapleStair(s){
 ladderRun(s);brackets(s);balcony(s)
}
