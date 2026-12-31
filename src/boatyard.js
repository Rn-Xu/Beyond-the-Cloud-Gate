// The cloud junk is built in a single moving frame. Z decreases towards
// the prow. Structural batches double as a triangle hull in that frame.
import {T,PI,half,tau,sin,cos,sqrt,hypot,abs,max,min,clamp,smooth,lerp,floor,vec,col,tint,rng,WHITE,WOOD,GOLD,Batch,surface,mesh,lit,flat,group} from './base'
import {gilt,wire,teal,bronze,pair,malachite,turn,leafRelief,lotusBoss,flourish,jewel} from './craft'
import {X,Y,sweep,plume,pa,side,ramp} from './carving'

export const navy=0x0b2833,green=0x166268,pine=0x103648,ash=0x502025,
    timber=0x823221,red=0xb34426,sun=0xf4b750,rope=0xe5b477,
    ebony=0x271628,ivory=0xffecba,kingfisher=0x2caca4,cyan=0x8ff9ed
export const prow=-10.68,stern=9.48,loa=stern-prow
const widths=[.135,.796,1.503,2.153,2.759,3.224,3.561,3.769,3.886,3.91,3.919,3.923,3.921,3.901,3.865,3.813,3.733,3.606,3.452,3.236,3.106]
export const breadth=z=>pa(widths,(z-prow)/loa)
export const deck=z=>.885*clamp((-z-6.47)/4.21)**2+.517*clamp((z-6.17)/3.31)**2
const bottom=z=>lerp(-2.991,.132,smooth(-z,5.18,10.91))+1.624*smooth(z,5.432,9.6)
const section=[1,1,1,1.002,1,.988,.963,.926,.863,.782,.674,.544,.392,.159,.028]
export function bandAt(d,z,v,pad=0){
 const r=breadth(z)*pa(section,v)
 return [d*(r+pad),lerp(deck(z),bottom(z),v),z]
}
function ropeAlong(b,d,a,z,profile,r,k=8){
 const n=max(4,Math.ceil((z-a)*2.6)),pts=Array.from({length:n+1},(_,i)=>profile(lerp(a,z,i/n),d))
 b.tube(k===8?gilt:k,pts,r,n+1,6,r)
}
function lines(w,d){
 const {hull:b,trim:f,fittings:g,lamps:l}=w
 const steps=49
 const enamel=ramp([0x2a323a,0x175055,0x178180,0x15505b,0x0c3041])
 const deckColor=ramp([0x5c2024,0x943829,0x87351e,0x622623,0x562129])
 const ribbons=[
   [0,.027,()=>gilt,0],[.027,.096,deckColor,WOOD],[.096,.113,()=>wire,0],
   [.113,.167,()=>malachite,0],[.167,.178,()=>gilt,0],[.178,.497,enamel,0],[.497,.516,()=>gilt,0],
   [.516,.601,()=>0x362034,WOOD],[.601,.613,()=>bronze,0],[.613,1,deckColor,WOOD]]
 for(const [start,end,paint,mat] of ribbons){
    b.add(surface(steps,max(1,Math.ceil((end-start)*18)),(u,v)=>{
       const z=lerp(prow,stern,u),q=lerp(start,end,v)
       return [...bandAt(d,z,q),u*5.7,q*1.483,paint(v,.881+.069*sin(43*u)+.072*sin(17*u))]
    },d<0),WHITE,mat)
 }
 for(let v of [.12,.487,.721,.812,.904]){
    const r=v===.12?.067:v===.487?.072:.051
    ropeAlong(f,d,prow,stern,Z=>bandAt(d,Z,v,.016),r,v===.487?gilt:v<.3?sun:v<.8?ash:ebony)
 }
 // A continuous bow-to-stern gilded vine, set into the green strake.
 for(let i=0;i<12;i++){
    const z=lerp(prow+1.831,stern-.99,(i+.5)/12)
    const at=(u,v,h)=>bandAt(d,z+.713*u,.328-.146*v,.028+h)
    for(let side of pair){
       leafRelief(f,at,[0,-.467],[side*.933,.523],.239,[gilt,0xc2742a,wire],side*.241,9,.044)
       leafRelief(f,at,[0,-.331],[side*.917,-.331],.196,[kingfisher,teal,cyan],-.18,8,.029)
    }
    const p=at(0,.291,.0)
    const q=at(.012,.291,.0),turn=Math.atan2(-(q[0]-p[0]),q[2]-p[2])
    g.frame(...p,d*half+turn,()=>{
       const r=i===3||i===6||i===9?.219:.109
       if(r>.15){
          g.ring(gilt,0,0,.044,r,.0498,0,0,0,21,6)
          g.ring(bronze,0,0,.022,r+.047,.026,0,0,0,21,5)
          g.egg(pine,0,0,.028,r*.889,r*.899,.084,0,12)
       }else g.egg(sun,0,0,.019,r*.593,r*1.223,.086,0,9)
    })
    if(i===3||i===6||i===9)l.egg(0xffcf74,...at(0,.294,.075),.063,.16,.16,0,11)
 }
 for(let i=0;i<26;i++){
    const z=lerp(prow+.916,stern-.4,i/26)
    const v=.292-.071*cos(i*.474)
    const A=bandAt(d,z-.056,.524,.035),B=bandAt(d,z-.052,.578,.024)
    f.rod(gilt,A,B,.034,.027,0,6)
    f.egg(sun,...bandAt(d,z,.084,.017),.039,.043,.041,0,6)
 }
 // Each rib descends along the actual transverse section.
 for(let j=1;j<15;j++){
    const z=lerp(prow,stern,j/15)
    const path=Array.from({length:12},(_,k)=>bandAt(d,z+.145*k/11,lerp(.59,.986,k/11),.021))
    f.tube(j%3===1?bronze:0x62252a,path,.0521,12,5,.041,WOOD)
 }
}
function boards(ctx){
 const {walk:b,hull:c,fittings:f,trim:t}=ctx
 const random=rng(5317)
 // Narrow, alternating planks with real seams on the curved deck. The hidden
 // underside is closed by a separate inner skin, excluded from floor queries.
 const N=53,total=96
 for(let j=0;j<N;j++){
    const z0=lerp(prow,stern,j/N),z1=lerp(prow,stern,(j+1)/N)
    const lines=1+floor(breadth(z0)/1.78),offset=random(.14,.43)
    const ends=[-1]
    for(let i=1;i<=lines;i++)ends.push(lerp(-1,1,clamp((i+(j%2?offset:-offset))/(lines+1))))
    ends.push(1)
    for(let i=0;i<ends.length-1;i++){
       const m=ends[i],n=ends[i+1],q=random(0,1)
       const c=tint(j%3?0xa94924:0x9c3f21,random(.743,1.087))
       b.add(surface(2,2,(u,v)=>{
          const z=lerp(z0+.004,z1-.004,v),x=lerp(m,n,u)*breadth(z)+.004*(1-u*2)
          const color=c.clone().multiplyScalar(.652+.348*(1-abs(lerp(m,n,u))**4))
          return [x,deck(z),z,x/3.161+q,q+.241*v,color]
       },true),WHITE,WOOD)
       if(j<6||i===0||i===lines)continue
       if(n-m>.39&&i%2){
          for(let k of pair){
             const z=(z1+z0)*.5+k*.098
             f.cyl(bronze,m*breadth(z)+.057,deck(z)+.0001,z,.018,.004,.018,0,6)
          }
       }
    }
 }
 c.add(surface(8,total,(u,v)=>{
    const z=lerp(prow,stern,v)
    return [(u*2-1)*breadth(z),deck(z)-.0075,z,u,v]
 },true),0x331926)
 c.add(surface(1,total,(u,v)=>{
    const z=lerp(prow,stern,v)
    return [(u*2-1)*breadth(z)*.028,bottom(z),z,u,v]
 }),ebony)
 for(let e of pair){
    const z=e<0?prow:stern
    c.add(surface(18,16,(u,v)=>{
       const [x,y]=bandAt(u*2-1,z,v)
       return [x,y,z,u*3,v,lerp(1,0,v)>.493?green:timber]
    },e>0),WHITE,WOOD)
 }
 for(let d of pair){
    for(let [offset,w,k] of [[.283,.039,sun],[.317,.016,navy],[.546,.022,gilt]]){
       t.add(surface(87,1,(u,v)=>{
          const z=lerp(-9.239,stern,u)
          return [d*(breadth(z)-offset-v*w),deck(z)+.005,z,u,v]
       },d>0),k)
    }
 }
 // The laminated keel folds into a stem and a sternpost.
 const spine=Array.from({length:28},(_,i)=>{
    const z=lerp(prow,stern,i/27);return [0,bottom(z)+.071,z]
 })
 c.tube(ebony,spine,.177,46,8,.148,WOOD)
 t.tube(gilt,spine.map(([x,y,z])=>[x,y-.151,z]),.0472,46,6)
 c.tube(0x802417,[[0,-1.079,stern-.642],[0,-2.46,stern+.163],[0,-3.371,stern+.221]],.18,8,9)
 for(let d of pair){
    c.add(surface(4,6,(u,v)=>[d*(.071-.048*u),-2.142+v*(-1.39+.321*u)-.327*u,stern+.227+u*(.759+.411*v),u,v],d<0),malachite,WOOD)
    t.tube(gilt,side([[.039,-2.167,stern+.229],[.041,-2.469,stern+.973],[.042,-3.524,stern+1.371],[.042,-3.525,stern+.209]],d),.051,14,6)
 }
}
export function pin(b,x,y,z,h,width=.115,accent=gilt){
 const p=width
 b.box(ash,x,y+h*.46,z,p*1.541,h*.92,p*1.541,WOOD)
 b.box(accent,x,y+h*.04,z,p*2,h*.076,p*2)
 b.box(pine,x,y+h*.145,z,p*1.827,h*.126,p*1.827)
 b.box(red,x,y+h*.871,z,p*2,h*.142,p*2,WOOD)
 b.box(accent,x,y+h*.943,z,p*2.29,.042,p*2.29)
 const cap=y+h*.943+.02
 turn(b,x,cap,z,[[0,.744*p,bronze],[.118*p,.876*p,accent],[.21*p,.91*p,wire],[.33*p,.716*p,pine],
    [.597*p,.878*p,teal],[1.089*p,.94*p,accent],[1.487*p,.742*p,accent],[1.711*p,.42*p,wire],
    [1.805*p,.297*p,bronze],[1.946*p,.212*p,gilt],[2.177*p,.003,wire]],12,(a,t)=>sin(a*6)*.069*sin(t*PI))
 b.ring(gilt,x,cap+.639*p,z,.889*p,.043*p,half,0,0,14,4)
}
function gunwale(context){
 const {hull:b,trim:f,fittings:g}=context
 for(const d of pair){
    // A clear opening on both sides, directly opposite the gangway.
    for(const [a,z,n] of [[-9.661,-1.262,6],[1.312,9.358,6]]){
       let a0
       for(let i=0;i<=n;i++){
          const u=lerp(a,z,i/n),x=d*(breadth(u)-.167),y=deck(u)
          const h=.939+.361*smooth(Math.abs(u),7,10)
          pin(i===n||i===0?b:f,x,y,u,h,.096)
          if(i>0){
             const {X,Y,Z,H}=a0
             const node=(v,t,r=0)=>[d*(breadth(lerp(Z,u,t))-.168+r),deck(lerp(Z,u,t))+lerp(H,h,t)*v,lerp(Z,u,t)]
             for(let [v,r,c] of [[.834,.0741,red],[.207,.048,ash],[.308,.0367,teal],[.095,.069,pine]]){
                b.tube(c,[node(v,0),node(v,.5),node(v,1)],r,4,6,r,WOOD)
             }
             f.tube(wire,[node(.91,0),node(.91,.5),node(.91,1)],.0173,4,5)
             const curve=(u,v,w)=>node(.521+.373*v,.5+u*.426,w)
             for(let m of pair){
                f.rod(gilt,curve(m,.822,0),curve(m,-.573,0),.018,.017,0,5)
                f.rod(0xe07533,curve(m*.583,-.565,0),curve(m*.069,.775,0),.031,.025,0,5)
                f.rod(0xdd8a34,curve(m*.092,-.567,0),curve(m*.594,.751,0),.021,.018,0,5)
             }
             f.tube(ash,[curve(-1.19,.012,0),curve(0,.012,0),curve(1.19,.012,0)],.019,5,5)
             g.box(gilt,...curve(0,0,0),.069,.184,.184,0,PI/4)
             g.egg(teal,...curve(0,0,.044),.052,.069,.067,0,7)
          }
          a0={X:x,Y:y,Z:u,H:h}
       }
    }
 }
 const z=stern-.127,h=deck(z)
 for(let i=-2;i<=2;i++){
    const x=i*1.121
    if(i%2){
       // The shelf fits into a mortise instead of overlapping the finial.
       f.box(ash,x,h+.417,z,.124,.829,.127,WOOD)
       f.box(gilt,x,h+.104,z,.158,.03,.156)
       f.box(teal,x,h+.137,z,.143,.041,.148)
       continue
    }
    b.box(ash,x,h+.432,z,.134,.852,.134,WOOD)
    b.box(gilt,x,h+.081,z,.149,.037,.149)
    f.box(red,x,h+.791,z,.183,.108,.179)
    f.box(bronze,x,h+.856,z,.197,.038,.203)
    f.box(wire,x,h+.884,z,.213,.017,.218)
    turn(f,x,h+.892,z,[[0,.079,ash],[.023,.083,bronze],[.062,.094,gilt],[.078,.091,teal],[.122,.065,teal],[.148,.028,gilt],[.184,.004,wire]],18,(a,t)=>sin(a*9)*.059)
    for(let n=0;n<8;n++){
       let a=n*tau/8
       leafRelief(f,(u,v,k)=>[x+sin(a)*(.071+.032*sin(v*PI)+k)+u*cos(a),h+.899+v*.109,z+cos(a)*(.071+.032*sin(v*PI)+k)-u*sin(a)],[0,0],[0,1],.034,[gilt,bronze,wire],.007,6,.006)
    }
 }
 b.box(red,0,h+.782,z,5.968,.13,.144,WOOD)
 b.box(ash,0,h+.166,z,5.983,.146,.143,WOOD)
 f.box(gilt,0,h+.847,z,6.014,.021,.093)
 for(let j=-3;j<=3;j++){
    const x=j*.792
    for(let d of pair)f.rod(gilt,[x-.262*d,h+.213,z],[x+.262*d,h+.721,z],.027,.029,0,5)
 }
}
export function buildHull(c){
 for(let d of pair)lines(c,d)
 boards(c);gunwale(c)
}
