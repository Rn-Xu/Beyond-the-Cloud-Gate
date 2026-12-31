// 星槎鞍。The standing mat sits flush with the player's foot. The
// valance, piping and embroidery share a single cloth cut so stitches
// cannot float over the curved side of the animal.
import {PI,half,tau,sin,cos,abs,pow,sqrt,min,max,hypot,smooth,clamp,lerp,col,tint,surface,WHITE} from './base'
import {pair,weld,turn,leafRelief} from './craft'
import {surfacePoint as P,g} from './kunhull'
import {pa,ramp,sweep} from './carving'
import {flowSilk} from './kuncurrent'

const fig=0x4e1f33,madder=0x892532,red=0xc03532,orange=0xd66838,old=0x552724,umber=0x3a242a
const damask=0x721e34,gloss=0xc44d3b,night=0x18213a,stone=0x213b50,lapis=0x133050,blue=0x1e5167
const bronze=0x775030,darkGold=0x906133,gold=0xd2a258,pale=0xf7d99a,cream=0xfff2c8,sea=0x21676d
const cyan=0x5bbba6,celadon=0x9ddcc5,deep=0x153b46,jade=0x1b817a

function cut(u,v){
 const k=abs(u),a=abs(v)
 const taper=1.568+smooth(k,.832,1)*(-.136*a*a+.031*cos(v*3*PI)+.025*cos(v*5*PI))
 const angle=u*taper
 const width=1.022-.277*smooth(k,.208,.483)+.039*sin(k*8.884)*smooth(k,.861,.993)
 const z=width*v-.12*smooth(k,.191,.482)
 const flap=.038+.012*g(k-.268,.137)+.007*cos(4.73*v+11.294*k)*smooth(k,.48,1)
 const pleat=.017*smooth(k,.856,1)*cos(12.46*v+.48*sin(8.124*k))
 const e=min((1-abs(v))*.74,(1-k)*2.21)
 return [z,angle,flap+pleat-.007*g(e,.011)]
}
export const onCloth=(u,v,up=0)=>{
 const [z,a,h]=cut(u,v)
 return P(z,a,h+up)
}
function mantle(b,metal,small){
 const n=small?85:124,m=small?38:74
 const dye=ramp([0x481321,0x972135,0xad2943,0x8c2435,0x541b31,0x6f2641,0x6f2030])
 b.add(surface(n,m,(x,y)=>{
    const u=2*x-1,v=2*y-1
    const k=abs(u),a=abs(v)
    const dist=min((1-a)*.736,(1-k)*2.144)
    const flow=sin(17.716*u+1.214*cos(v*11.63))*sin(15.446*v+8.82*k)
    const shade=.788+.158*sin(10.687*v+1.78*sin(k*22.4))+.096*flow
    const c=dye(.383+.438*k+.147*flow,shade)
    if(dist<.136)c.lerp(col(0x173c4b),smooth(.136-dist,0,.037))
    c.lerp(col(0xe7bb78),.74*g(dist-.062,.013))
    c.lerp(col(0xb16557),.421*g(dist-.144,.021))
    const R=hypot((k-.659)*2.49,(v-.014)*.745)
    c.multiplyScalar(1-.52*g(R,.451)-.36*g(R-.437,.114))
    return [...onCloth(u,v),x,y,c]
 },true),WHITE)
 for(let d of pair){
    for(let j=0;j<2;j++){
       const shift=j?.171:.013
       const w=j?.009:.018
       const edge=[]
       for(let i=0;i<=72;i++){
          const a=2*i/72-1
          edge.push(onCloth(a*(1-.31*shift),d*(1-shift),j?.009:.003))
       }
       ;(j?b:metal).tube(j?0xe2ba75:bronze,edge,w,small?62:102,6,w)
       const hem=[]
       for(let i=0;i<=38;i++){
          const a=2*i/38-1
          hem.push(onCloth(d*(1-.31*shift),a*(1-shift),j?.009:.003))
       }
       ;(j?b:metal).tube(j?0xe2ba75:bronze,hem,w,small?32:48,6,w)
    }
    // Turn under the free edges of the folded cloth. The underside
    // is mostly hidden, but can be seen from the waterline.
    const fold=(p,q)=>[...onCloth(p[0],p[1],-.054*q),p[0],p[1],tint(fig,1-.47*q)]
    b.add(surface(n,2,(u,v)=>fold([u*2-1,d],v)),WHITE)
    b.add(surface(m,2,(u,v)=>fold([d,u*2-1],v)),WHITE)
    const needle=(a,v)=>onCloth(d*a,v,.012)
    // Alternating crossed stitches inside the rolled edge.
    const count=small?9:17
    for(let k=0;k<count;k++){
       const a=.365+.536*(k+.5)/count
       for(let sign of pair){
          const q=sign*.924,H=.018*13/count
          b.add(surface(2,3,(x,y)=>{
             const X=a+H*(y-.5)+(x-.5)*.0068
             const Y=q+sign*(y-.5)*.048
             return [...needle(X,Y),x,y,x===.5?0xe6b583:0xad703f]
          }),WHITE)
       }
    }
 }
}

function mat(b,m,small){
 const n=small?48:89
 // Bearing ring. The inner footwell is a few mm below eyeH, and
 // even the highest grain in the marquetry is flush with the sill.
 turn(m,0,0,0,[[1.125,.702,old],[1.28,.813,bronze],[1.375,.868,bronze],[1.428,.916,old],
   [1.462,.935,bronze],[1.48,.932,gold],[1.495,.949,bronze],[1.523,.944,night],
   [1.539,.949,bronze],[1.549,.958,gold],[1.558,.942,pale],[1.561,.924,bronze],[1.558,.91,old],
   [1.556,.867,sea],[1.565,.857,gold],[1.563,.846,darkGold],[1.555,.838,lapis],[1.555,.821,old]],n)
 turn(b,0,0,0,[[1.536,.833,fig],[1.551,.83,old],[1.557,.81,red],[1.559,.789,fig],
   [1.56,.757,damask],[1.56,.719,madder],[1.56,.611,red],[1.56,.45,damask],[1.56,.354,fig],[1.56,.183,madder],[1.56,.035,orange],[1.56,0,red]],n)
 for(let k=0;k<24;k++){
    const a=k*PI/12
    m.frame(0,1.561,0,a,()=>{
       const diamond=(x,y,h)=>[x,h,y]
       leafRelief(m,diamond,[0,.718],[0,.785],.023,[bronze,darkGold,gold],0,5,.006)
       if(k%2===0){
          leafRelief(m,diamond,[0,.223],[0,.676],.084,[darkGold,gold,pale],.048,13,.009)
          leafRelief(m,(x,y,t)=>[x,t+.004,y],[.023,.301],[.059,.558],.02,[sea,jade,cyan],.011,11,.009)
       }else{
          leafRelief(m,diamond,[0,.3],[0,.542],.033,[bronze,gold,gold],-.032,9,.006)
          m.egg(cyan,0,.002,.612,.022,.006,.032,0,8)
       }
       m.egg(k%3?bronze:celadon,0,-.003,.885,.014,.008,.024,0,7)
       m.egg(k%2?darkGold:jade,0,-.053,.944,.019,.014,.011,0,7)
       // Half-hidden triangular fretwork between the edge rivets.
       m.tube(darkGold,[[.015,-.044,.944],[.062,-.057,.94],[.114,-.042,.937],[.169,-.056,.929],[.225,-.043,.919]],.004,11,4,.004)
    })
 }
 for(let [r,t,c] of [[.693,.0051,gold],[.265,.006,bronze],[.253,.0045,pale],[.216,.011,bronze],[.118,.005,gold]]){
    m.ring(c,0,1.563,0,r,t,half,0,0,n,5)
 }
 turn(m,0,0,0,[[1.558,.213,old],[1.565,.204,bronze],[1.567,.192,gold],[1.564,.184,lapis],[1.566,.121,jade],[1.571,.044,cyan],[1.574,0,celadon]],n)
 for(let i=0;i<8;i++)m.frame(0,1.565,0,i*PI/4,()=>{
    leafRelief(m,(x,y,h)=>[x,.003+h,y],[0,.049],[0,.168],.024,[blue,sea,pale],.006,6,.005)
 })
}
function cord(m,f,d,small){
 const cutAt=(a,b,up)=>onCloth(d*(.866+b/2.491),a/.745-.635,up)
 const mount=surface(small?16:24,6,(u,v,i,j)=>{
    const [r,h,c]=[[.087,-.003,old],[.082,.023,bronze],[.066,.029,pale],[.056,.023,gold],[.041,.016,darkGold],[.032,.018,night],[.012,.008,old]][j]
    return [...cutAt(r*sin(u*tau),r*cos(u*tau),h),u,v,c]
 })
 m.add(weld(mount,small?16:24),WHITE)
 const start=cutAt(0,0,.011)
 const [x,y,z]=start
 const ring=[1.773*d,-.052,z-.047]
 const p=[start,[1.745*d,y-.112,z+.041],[1.767*d,.119,z-.012],ring]
 sweep(m,p,[.012,.028,.024,.012],[fig,red,old,gold],1,8,15)
 m.ring(gold,...ring,.067,.012,0,half,0,18,7)
 m.egg(darkGold,ring[0],ring[1]-.069,ring[2],.047,.051,.049,0,11)
 m.egg(cyan,ring[0],ring[1]-.137,ring[2],.068,.081,.067,0,13)
 turn(m,ring[0],ring[1]-.19,ring[2],[[-.134,.051,bronze],[-.114,.079,gold],[-.074,.088,bronze],[-.048,.071,sea],[-.018,.077,gold],[.013,.064,darkGold],[.023,.038,bronze]],small?12:18)
 const n=small?16:29
 for(let k=0;k<n;k++){
    const a=k*tau/n,ri=k%3===0?.026:.051
    const h=.312+.047*cos(k*2.039)+.032*sin(k*.79)
    const Y=ring[1]-.267
    const path=Array.from({length:5},(_,i)=>{
       const t=i/4,v=a+.197*t
       const r=(.008+ri)*(1+.647*t*t)
       return [ring[0]+cos(v)*r+d*.026*t*t,Y-t*h,ring[2]+sin(v)*r-.081*t**2]
    })
    const c=k%6===0?[darkGold,gold,pale]:k%2?[old,gloss,orange]:[fig,madder,red]
    sweep(f,path,[.011,.016,.016,.016,.004],c,.954,5,small?6:10)
 }
}
export function starSaddle(part,small){
 const cloth=part('cloth',0,'流霞织锦'),metal=part('metal',0,'驮鞍与铜花')
 const wire=part('metal',flowSilk,'两仪佩'),silk=part('cloth',flowSilk,'双垂穗')
 mantle(cloth,metal,small)
 mat(cloth,metal,small)
 for(let d of pair){
    patch(metal,d,small)
    cord(wire,silk,d,small)
 }
}
function patch(object,d,small){
 const med=object
 // Layout in a flat embroidery hoop before wrapping onto the actual pad.
 const map=(x,y,h)=>onCloth(d*(.657-y/2.493),x/.745+.012,h)
 const rim=(radius,h,profile,n=56)=>{
    const q=surface(n,profile.length-1,(u,v,i,j)=>{
       const [delta,level,color]=profile[j],R=radius+delta
       const a=(i%n)*tau/n
       const c=tint(color,.865+.167*cos(14*a+.11)+.103*sin(5*a))
       return [...map(sin(a)*R,cos(a)*R,h+level),u,v,c]
    },d<0)
    med.add(weld(q,n),WHITE)
 }
 const n=small?36:66
 rim(.414,.01,[[.041,-.011,old],[.035,.014,darkGold],[.028,.031,gold],[.017,.038,pale],[.014,.034,bronze],[-.004,.022,stone],[-.023,.026,sea],[-.033,.033,darkGold],[-.039,.041,gold],[-.048,.038,bronze],[-.051,.028,night],[-.093,.029,stone],[-.194,.024,lapis],[-.284,.038,deep],[-.412,.063,blue]],n)
 rim(.124,.056,[[.048,-.022,bronze],[.031,.003,gold],[.021,.024,pale],[.007,.029,darkGold],[-.008,.024,deep],[-.014,.038,jade],[-.053,.071,cyan],[-.106,.084,celadon],[-.123,.085,cream]],n)
 for(let i=0;i<12;i++){
    const t=i*PI/6
    const at=(a,r)=>[r*sin(a),r*cos(a)]
    const lay=(x,y,h)=>map(x,y,.044+h)
    leafRelief(med,lay,at(t,.151),at(t+.236,.351),i%2?.034:.049,
      i%2?[0x18647a,0x409180,celadon]:[bronze,gold,pale],.024,small?6:11,.019)
    const [x,y,z]=map(...at(t,.404),.037)
    med.egg(i%3?gold:cyan,x,y,z,.019,.019,.019,0,small?6:9)
    if(i%3===0)continue
    const u=at(t-.076,.47),v=at(t-.217,i%2?.509:.536)
    leafRelief(med,(x,y,h)=>map(x,y,.006+h),u,v,.019,[bronze,gold,pale],-.012,7,.009)
 }
}
