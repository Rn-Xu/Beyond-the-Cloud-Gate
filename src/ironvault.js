// The interior, aperture reveals, upper lip and outside are one hollow
// island. Both doors and the open oculus have no cap faces and no radial
// collider. All walkable shelves are sampled from the rendered triangles.
import {T,PI,tau,half,sin,cos,abs,smooth,lerp,min,max,sqrt,hypot,clamp,vec,col,tint,rng,surface,group,mesh,Batch,
     STONE,WOOD,MOSS,PAVE,WHITE} from './base'
import {weld,pair,wire,gilt,malachite,teal,turn,bronze} from './craft'
import {cliff,tree,baseRock,crag,grass} from './nature'
import {ledge} from './timber'
import {plaque} from './insignia'
export const mouth=.314,scaleZ=1.081
const chamber=10.951
const lichen=0x778262,oxide=0x814335,silk=0x6d7a79,ore=0x676379,umber=0x403645
const stream=(x,y,z,ox,oy,oz,s)=>1/(1+((x-ox)**2+(z-oz)**2+1.131*(y-oy)**2)/(s*s))

export function stoneShell(s){
 const {b,p,w}=s
 const stone=new Batch()
 const contours=[
   // Radius, elevation, relief, colour. External flank first.
   [12.72,-1.2,.512,0x43435b],[12.976,.71,.547,0x6a6371],[12.814,1.27,.651,0x6c686d],
   [12.443,2.15,.666,0x918994],[12.392,2.839,.648,0x717382],[12.735,3.68,.522,0xa49ea9],
   [12.699,4.021,.384,0xa2a2b1],
   [12.675,4.681,.266,0xa8a3a4],
   [12.859,5.17,.46,0xab9e97],[12.112,5.875,.561,0xb9aaa1],[12.082,6.32,.604,0xb1acac],
   [12.342,7.11,.637,0xafacac],[12.128,8.36,.533,0xaca8aa],[11.856,8.881,.538,0xa19ba8],
   [11.743,9.97,.419,0xa1a1ab],[11.61,10.181,.228,0xabb1ab],[11.24,10.334,.234,0xadb6b2],
   [10.612,10.49,.147,0x858e82],[9.161,10.57,.136,0x88917d],[7.71,10.594,.132,0x7e8a77],
   [5.553,10.529,.093,0x929c8c],[4.617,10.441,.037,0xaea593],
   [4.24,10.183,.016,0x938693],[4.201,9.681,.016,0x80696b],[4.34,9.29,.058,0x453c4a],
   [5.561,9.025,.213,0x75625d],[6.903,8.461,.275,0x775853],[7.412,8.349,.28,0x604554],
   [8.716,7.961,.317,0x6b504e],[9.886,6.646,.381,0x63555e],[10.451,5.984,.374,0x71616c],
   [10.418,5.327,.244,0x574853],[10.343,4.681,.233,0x635360],
   [10.551,3.916,.414,0x695356],[10.742,3.367,.373,0x695861],[10.829,2.686,.381,0x625560],
   [10.699,1.496,.384,0x655967],[10.471,.928,.473,0x7a686f],
   [10.393,.372,.372,0x564554],[10.152,-1.2,.368,0x433748]
 ]
 const N=144,M=contours.length-1,low=7,high=32
 const spans=[[-mouth,mouth,16,low,high],[mouth,PI-mouth,56,0,M],[PI-mouth,PI+mouth,16,low,high],[PI+mouth,tau-mouth,56,0,M]]
 function at(a,j){
   const [R,H,f,C]=contours[j]
   const k=cos(a*18.71+.31*j)
   const s=sin(a),c=cos(a),jamb=smooth(abs(s),sin(mouth)-.16,sin(mouth))
   const f0=.49*cos(6*a)+.216*sin(13*a+H*.353)+.184*cos(23*a-.219*H)
   const f1=.392*cos(11*a+H*.183)+.297*cos(29*a-.176*H)+.142*sin(46*a+.812)
   const r=R+f*(f0+f1),x=r*s,z=r*c*scaleZ
   const dx=.328*sin(8*a+.69*H)+.393*sin(19*a-.83*H)+.221*cos(36*a+3.17*H)
   const arch=.758*(1-jamb)
   const y=H+f*dx*.519+arch*(j===low||j===high?1:j===low+1||j===high-1?.622:0)
   const base=col(C).multiplyScalar(.896+.145*sin(7*a+H*.147)+.113*cos(a*43)+.046*cos(3.26*j+31*a))
   if(j>=high-6){
      base.lerp(col(0xcc5c32),.694*stream(x,y,z,-6.47,1.92,-1.1,3.361))
      base.lerp(col(0x3b8a99),.69*stream(x,y,z,7.72,2.02,-.56,3.163))
   }
   return [x,y,z,a*2.823,(R+H)*.29,base]
 }
 for(let [start,end,cols,j0,j1] of spans){
    stone.add(surface(cols,j1-j0,(u,v,i,j)=>at(lerp(start,end,u),j+j0)),WHITE,STONE)
    if(j0===0)continue
    const reveal=(a,t,l)=>{
       const A=at(a,l),D=at(a,M-l),q=lerp(A[1],D[1],t)
       const y=q+(l===low?.112:-.035)*sin(t*PI)
       const base=A[5].lerp(D[5],t).multiplyScalar(.774-.109*sin(t*PI))
       return [lerp(A[0],D[0],t),y,lerp(A[2],D[2],t),a*2.83,t,base]
    }
    stone.add(surface(cols,5,(u,v)=>reveal(lerp(start,end,u),v,low),true),WHITE,STONE)
    for(let a of [start,end])stone.add(surface(5,low,(u,v,i,j)=>{
       const q=reveal(a,u,j)
       q[3]=u;q[4]=q[1]/3
       return q
    },a===end),WHITE,STONE)
 }
 const shell=stone.draw(p,w.pal.arch,true)
 shell.userData.walkSite=4;shell.name='天井 · 两道穿山拱'
 w.masonry.push(shell)
 stone.release()
 baseRock(b,0,-.179,0,13.316,14.288,31,64421,0,25)
 b.cyl(0x514c52,0,-.176,0,11.93,.484,11.96,STONE,97,5.4,5.4)
 b.add(weld(surface(128,47,(u,v)=>{
    const a=tau*u,r=11.947*v,x=r*sin(a),z=r*cos(a)
    let c=col(0x59545a)
    c.lerp(col(0x41404a),.877*smooth(v,.602,.979))
    c.lerp(col(0xa77b5c),.64*stream(x,0,z,0,0,1.627,2.67))
    c.lerp(col(0xd36f34),.964*stream(x,0,z,0,0,-3.71,2.381))
    c.lerp(col(0x4a8b8d),.891*stream(x,0,z,6.718,0,1.776,2.083))
    const d=.51*sin(6*a+1.419)+.419*cos(17*a-2.29*r)+.86*cos(x*5.13+3.41*z)
    c.multiplyScalar(.946+.062*d)
    return [x,.073,z,x/3,z/3,c]
 }),128),WHITE,PAVE)
 s.floor(0,.073,0,11.885,11.885,true,1.78)
 w.blocks.push({kind:'island',x:p.position.x,y:p.position.y-.266,z:p.position.z,rx:12.98,rz:14.03,h:30})
 for(const d of pair){
    ledge(s,0,.074,13.113*d,6.741,5.856,.659)
    for(let f of pair){
       const x=3.879*f,z=d*12.178
       cliff(b,x,-.093,z,2.254,9.771,2.315,832+35*f+d,3,9,0x99837b)
    }
 }
 ledge(s,0,.074,16.955,4.611,3.367,.773)
 for(const d of pair){
    for(let i=0;i<11;i++){
       const z=12.019+.571*i
       b.box(0x724234,d*2.052,.078,z,.281,.012,.561)
       b.box(gilt,d*1.918,.084,z,.037,.008,.558)
       b.box(0x203542,d*2.064,.089,z,.171,.012,.168,0,0,.785)
       b.detail.box(amber,d*2.064,.097,z,.103,.009,.102,0,0,.785)
    }
 }
}
const amber=0xfbca6a
function band(b,a,h,r,s,Z,tilt=0){
 turn(b,0,h,Z,[[0,r,a],[.045,r+.034,gilt],[.097,r+.034,wire],[.168,r,bronze]],13)
}
export function caveMouth(s){
 const {b,t,l}=s
 const Z=14.573
 for(let d of pair){
    const x=2.364*d
    for(let z of [Z,Z-3.841]){
       b.cyl(0x52687a,x,.218,z,.477,.301,.394,STONE,12)
       b.cyl(0x224559,x,1.976,z,.323,3.381,.307,WOOD,12,1,1.74)
       for(let y of [.319,.639,2.944,3.196]){
          turn(b,x,y,z,[[0,.329,bronze],[.031,.382,gilt],[.081,.388,wire],[.149,.363,gilt],[.17,.324,bronze]],16)
       }
       for(let k=0;k<8;k++){
          let a=k*tau/8
          b.detail.rod(gilt,[x+.311*sin(a),.847,z+.311*cos(a)],[x+.306*sin(a),2.924,z+.306*cos(a)],.021,.019,0,6)
       }
       b.box(0x49312f,x,3.591,z,.875,.312,.766)
       b.box(gilt,x,3.797,z,1.079,.097,.886)
    }
    b.box(0x3e3f46,x,3.982,Z-1.91,.652,.381,4.48,WOOD)
    b.box(amber,x,3.832,Z-1.91,.357,.08,4.457)
    b.box(0x5a2c21,x,4.35,Z-1.91,.426,.477,4.386)
    for(let i=0;i<4;i++){
       const z=Z-.869-i*.702
       b.box(0x6f3532,x,3.997,z,.711,.719,.128)
       l.box(0xffcd74,x,3.91,z,.751,.131,.129)
    }
 }
 for(let z of [Z,Z-3.839]){
    b.box(0x3b2d2c,0,4.209,z,6.132,.736,.766,WOOD)
    b.box(0x2f5452,0,4.21,z+.226,5.747,.541,.417)
    for(let y of [3.832,4.581])b.box(gilt,0,y,z+.321,6.221,.084,.311)
    b.box(0x743e25,0,4.779,z,6.671,.341,1.14,WOOD)
    for(let i=-6;i<=6;i++){
       b.box(0xa26032,i*.503,4.916,z,.248,.363,1.42)
       b.box(amber,i*.503,4.926,z+.714,.131,.166,.052)
    }
 }
 plaque(s,0,4.247,Z+.506,'熔星剑庐',2.877,.901)
 for(let z=11.187;z<14.322;z+=.625){
    b.box(0x506466,0,4.332,z,4.364,.356,.584,WOOD)
    b.box(0xc57c39,0,4.125,z,4.36,.068,.116)
 }
}
