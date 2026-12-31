import {PI,tau,half,sin,cos,abs,max,min,pow,sqrt,lerp,smooth,clamp,rng,col,tint,surface,WHITE} from './base'
import {gilt,wire,bronze,pair,teal,leafRelief,weld,lotusBoss,jewel} from './craft'
import {ramp,shell,sweep,plume,pa,X,Y,side} from './carving'
import {scaleEye,fan,spot,star,mark,setOfParts,swimmingSkin,ink,milk,gold,amber,sunset,poppy,pink,lacquer,pearl,sky,rose,blue,indigo} from './fishbone'
const peach=0xf99990,red=0xae224d,white=0xffead2,mauve=0x5c274c,flower=0xffb6d4,plum=0x85123e
const end=1.693,rev=tau*2.39
// The section of a single expanding logarithmic spiral. Growth lines and
// the rim use the same surface coordinates as the shell.
function calyx(u,v,h=0){
 const a=end-(1-u)*rev,profile=tau*v
 const R=155*Math.exp((a-end)*.216)
 const edge=smooth(u,.968,1)
 const spur=sin(PI*u*73)**8
 const line=(.036*spur+.014*cos(profile*11+3*u))*R
 const r=R*(.642+.124*edge)+line+h
 const q=R+r*cos(profile)
 const x=(R*(.721+.099*edge)+9.8+line+h)*sin(profile)
 return [x,55+q*cos(a),-55+q*sin(a)]
}
function coil(c){
 const {body:b,sheen:g,glints:l}=c
 const nacre=ramp([mauve,red,rose,peach,flower,white,milk])
 b.add(weld(surface(39,178,(v,u)=>{
    const stripe=sin(u*267+sin(tau*v*3+u*16)*1.41+4.8*u+.69*sin(u*113))
    const color=nacre(.664+.137*cos(18.849*v)+.061*sin(71*u)-.287*smooth(stripe,.189,.841)+.16*smooth(u,.956,1),.617+.458*u)
    return [...calyx(u,v),u,v,color]
 }),39),WHITE)
 const path=(fn,k=64)=>Array.from({length:k+1},(_,j)=>fn(j/k))
 for(let t of [.948,.984,1]){
    g.tube(t===1?wire:t>.97?milk:gilt,path(v=>calyx(t,v,.899)),t===1?5.439:2.121,71,7)
 }
 // Red lip and hollow interior, tucked into the mantle at the throat.
 b.add(surface(36,9,(u,v)=>{
    const [x,y,z]=calyx(1-v*.027,u,-9-52*v)
    return [x,y+.059*abs(x),z,u,v,tint(0xca5168,.484+.481*(1-v))]
 },true),WHITE)
 for(let d of pair){
    for(let k of [0,1,2]){
       const a=.25+(k-1)*.077
       const edge=path(f=>calyx(.297+.701*f,d*a,1.323),156)
       g.tube(k===1?gilt:k?milk:red,edge,k===1?1.911:.914,173,6,k===1?3.641:1.993)
       const point=edge.at(-1)
       g.egg(k?amber:wire,...point,5,6,5,0,9)
    }
    g.egg(0xffd8bd,26*d,55,-52,12,33.6,32.1,0,17)
    lotusBoss(g,40*d,54,-54,27,d*half,6)
    for(let j=0;j<26;j++){
       const u=.475+.456*j/26,h=.962
       const [x,y,z]=calyx(u,d*.303,h)
       const r=1.964+(u-.475)*11.72
       g.egg(gold,x,y,z,r*.949,r,r,0,10)
       l.egg(j%2?pearl:white,x+d*r*.682,y,z,r*.733,r*.737,r*.746,0,9)
    }
 }
 for(let k=0;k<11;k++){
    const u=.634+k*.028
    const [x,y,z]=calyx(u,.0)
    const a=end-(1-u)*rev
    const n=24+15*sin(PI*k/11)
    const flower=col(0xfff2c7).lerp(col(0xff748b),.44+.42*cos(k*1.321))
    for(let i=0;i<5;i++){
       const t=tau*i/5
       const X=cos(t)*n,Y=-sin(a)*n*sin(t),Z=cos(a)*n*sin(t)
       const p=(v,h)=>[x+X*v,y+Y*v+cos(a)*h,z+Z*v+sin(a)*h]
       plume(g,[p(0,-.31),p(.334,7.211),p(.566,9.86),p(1,14.734)],n*.396,[red,rose,flower,white],
         [sin(t),sin(a)*cos(t),-cos(a)*cos(t)],.138,8,.294,6)
    }
    g.egg(amber,x,y+cos(a)*7,z+sin(a)*7,n*.291,n*.301,n*.364,0,10)
    l.egg(milk,x,y+cos(a)*11,z+sin(a)*11,n*.137,n*.132,n*.137,0,7)
 }
}
function mantle(c){
 const {body:b,sheen:g,glints:l,fins:f}=c
 const colors=ramp([mauve,red,rose,peach,white,milk,flower])
 const skin=Array.from({length:19},(_,i)=>{
    const t=i*PI/18,s=sin(t),z=111-117*cos(t)
    const h=-32-8*s
    return [z,101*s+.07,h+89*s+.01,h-82*s-.01,1]
 })
 shell(b,skin,(q,v,p)=>colors(.833-.168*q+.052*sin(p*7+v*4.33)),39,41)
 for(let d of pair){
    // The eye sits in a shallow, flush eyelid on the front quarter.
    const eyeX=d*49,y=-36,z=209,a=d*.514
    b.egg(0xf5b6a0,eyeX,y,z,24.993,27.537,12.078,0,17,0,a)
    g.egg(0x761b34,eyeX+d*1.7,y,z+4.311,21.173,25,11.763,0,17,0,a)
    g.egg(0xa45327,eyeX+d*3.1,y-1.539,z+6.62,18.617,21.96,11.107,0,17,0,a)
    g.egg(0x230d28,eyeX+d*3.32,y+1.738,z+8.11,17.819,20.821,11.291,0,18,0,a)
    g.egg(0x150922,eyeX+d*4.36,y,z+9.892,14.388,17.46,11.847,0,18,0,a)
    l.egg(white,eyeX+d*1.301,y+8.819,z+20.097,5.803,6.116,3.294,0,13,0,a)
    l.egg(amber,eyeX+d*12.147,y-7.136,z+12.034,3.316,2.814,3.768,0,10)
    g.tube(mauve,side([[32,-21,224],[47,-11,216],[62,-14,205],[74,-18,196],[81,-12,189]],d),2.627,16,6,.365)
    b.egg(0xf69286,62*d,-65,196,15.2,6.4,8.033,0,13,.114,a)
    for(let i=0;i<3;i++)spot(l,58+i*4.132,-64-1.893*i,205-i*3.376,1.939,d,white)
    // Translucent-looking petals with a separate rolled tip.
    fan(c,f,(u,v,h)=>[d*(66+17*v+u*(112+31*v)+8*sin(PI*v)+h),-8-41*v+
      u*(69-151*v+11*cos(v*11))+10*sin(5*u)*v,38+64*v-u*(93+52*sin(PI*v))],
      [mauve,rose,peach,flower,milk],8,gilt,1)
    for(let i=0;i<4;i++){
       const a=i/3
       const path=side([[26+45*a,-75,164-22*a],[46+57*a,-116+9*a,183-21*a],
         [35+107*a,-139+14*a,222-98*a],[16+149*a,-148+13*a,258-186*a],
         [28+148*a,-121-11*a,272-202*a],[39+121*a,-112-12*a,256-192*a]],d)
       sweep(f,path,[15.693,16.613,11.924,9.41,4.675,.331],[rose,pink,flower,milk,peach],.913,10,21,X,.167*d)
       const stripe=path.map(([x,y,z],j)=>[x+3.122*d,y+11.32*(1-j/6),z+4.263*(1-j/6)])
       g.tube(i%2===0?gilt:rose,stripe,2.81,17,5,.247)
       for(let j=1;j<=3;j++){
          const [x,y,z]=path[j],r=5.47-j*.92
          g.egg(white,x-d*3.2,y-17+2.72*j,z,r,r,r,0,8)
       }
    }
    sweep(g,side([[82,1,81],[113,-23,79],[118,-36,85],[121,-61,72],[109,-72,74],[111,-93,81]],d),
      [3,2.03,1.322,1.722,1.373,.591],[bronze,gilt,wire],1,7,17,X)
    l.egg(0xffd58e,d*111,-93,81,7.961,11.16,7.962,0,11)
 }
 b.tube(0x871d3f,[[-14,-55,225],[-8,-61,224],[0,-64,223],[11,-60,224],[14,-54,225]],2.791,11,6,1.466)
 g.tube(0xef7977,[[-9,-63,223],[0,-67,222],[11,-62,223]],3.426,11,6,1.744)
}
export function peachShell(){
 const c=setOfParts()
 coil(c);mantle(c)
 c.flex=(p,a)=>{
    const hand=smooth(p.z,142,260)*smooth(-p.y,49,99)
    const arm=smooth(abs(p.x),117,221)
    const t=a+abs(p.x)*.0231
    p.y+=arm*43.2*cos(a+p.z*.006)+hand*(21*sin(t-p.z*.014))
    p.x+=hand*17*cos(t+p.z*.013)
    p.z+=15*arm*sin(a+p.x*.019)+13*hand*cos(t)
    const pulse=1+.029*(1-smooth(p.y,-31,31))*sin(a)
    p.x*=pulse
 }
 return swimmingSkin('桃花螺',c,2)
}
