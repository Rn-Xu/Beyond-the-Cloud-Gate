// Floating House crossing. Set out the walking plane and each tread from
// the same two datums, rather than walking one continuous invisible ramp.
import {PI,tau,cos,sin,atan2,hypot,abs,min,max,smooth,lerp,rng,tint,surface,WOOD,STONE,WHITE} from './base'
import {pair,fine,turn,leafRelief} from './craft'
import {plank} from './firdeck'
import {handwork,carvedPost} from './bridgepanel'
import {hangLight,lampPost} from './cloudwick'

const copper=0xab7341,pine=0x255354,iron=0x472932,rose=0x9e4932,foot=0x653126
export const from=-27.48,to=-9.881,total=to-from,count=60,step=total/count
const halfW=1.692,edge=1.572,length=step*6
const y=t=>.031+.79*sin(PI*t)
const layers=[[.00226,-.097,-1,.593],[.0029,-.022,-.956,.733],[.004,-.0052,-.616,.979],
   [.007,-.0014,-.174,1.161],[.0137,-.0007,0,1],[.032,-.0007,0,.977]]
const draft=[layers[0],layers[2],layers[3],layers[5]]
function planking(s){
 const {pad,b}=s,random=rng(120851),p=b.compact?draft:layers
 const audit=[]
 for(let k=0;k<count;k++){
    const first=y(k/count),last=y((k+1)/count)
    const z=from+(k+.5)*step,Y=(first+last)/2,slope=(last-first)/step
    const dye=tint([0xf8a972,0xf09d6b,0xe99c6f,0xf3a479,0xe8a374][(k*3+(k%3))%5],random(.902,1.034))
    const g=plank(b,-halfW,halfW,step,0,p,random(-2,5),random(.32,1.783))
    const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color
    for(let i=0;i<P.count;i++){
       const dz=P.getZ(i),x=P.getX(i)
       const shade=1-.364*smooth(abs(x),1.327,1.579)
       const X=N.getX(i),v=N.getY(i),Z=N.getZ(i)-v*slope,H=hypot(X,v,Z)
       N.setXYZ(i,X/H,v/H,Z/H)
       C.setXYZ(i,C.getX(i)*shade,C.getY(i)*shade,C.getZ(i)*shade)
       P.setXYZ(i,x,P.getY(i)+Y+dz*slope,dz+z)
    }
    b.add(g,dye,71)
    const alpha=-atan2(last-first,step)
    b.box(0x622c21,0,Y-.106,z,3.379,.072,hypot(step,last-first)-.0027,65,alpha,0,0,1.872,.239)
    pad(0,Y,z,halfW,.5*step+.001,false,{x:0,z:slope})
    if(__DEBUG__)audit.push({first,last,z,Y,slope})
    fine(b,f=>{
      for(let d of pair){
        // Countersunk pins and short copper repairs, never one continuous
        // gold line over the expansion joints of all sixty boards.
        const x=1.279*d
        f.cyl(0x41231b,x,Y-.0021,z,.029,.012,.027,65,10)
        f.cyl(k%3===0?0x906145:0x7c4b2d,x,Y+.0024,z,.0179,.0074,.017,66,9)
        if(k%6===0||k%6===5){
           const sign=k%6===0?-1:1
           const Z=z+sign*.073
           f.box(0x813722,1.517*d,Y+sign*.073*slope+.004,Z,.283,.01,.143,66,alpha)
           for(let a of pair)f.cyl(copper,d*(1.517+.109*a),Y+sign*.073*slope+.012,Z,.011,.011,.011,66,8)
        }
      }
    })
 }
 if(__DEBUG__)s.w.bridgeTreads=audit
}
const square=[[-1,-.74],[-.83,-1],[.83,-1],[1,-.74],[1,.74],[.83,1],[-.83,1],[-1,.74],[-1,-.74]]
function beam(b,at,width,depth,sections,c,mat=65){
 const g=surface(8,sections,(u,v,i,k)=>{
   const [x,h,z]=at(v),[a,m]=square[i]
   return [x+a*width,h+m*depth,z,u*width*4.1,v*sections*.534,tint(c,.909+.08*m+.054*cos(PI*i))]
 })
 b.add(g,WHITE,mat)
}
function girder(s){
 const {b}=s,L=total
 // The outside arches are housed into stone bearing blocks at each
 // end. The inside stringers carry the planks and the transverse beams.
 const rise=t=>-.014-3.919*(2*t-1)**2
 const kern=t=>from+t*total
 const chord=t=>y(t)-.249
 for(let dx of [-1.421,-.488,.488,1.421]){
    beam(b,t=>[dx,chord(t),kern(t)],.12,.122,30,dx>0?0x852c1b:0x733525)
 }
 for(let end of [1,-1]){
    const z=end===1?to-.693:from+.693
    for(let d of pair){
       const x=d*1.331
       turn(b,x,-3.798,z,[[0,.53,0x575257],[.176,.712,0x736859],[.381,.691,0xb1a284],
        [.427,.566,0x927d67],[1.096,.569,0xa39170],[3.021,.393,0x968474],
        [3.073,.53,0x65564d],[3.196,.541,0xbdab91],[3.257,.666,0xc5b391],
        [3.512,.563,0x777066],[3.577,.249,0x554733]],12)
       for(let h of [-3.05,-1.19,-.851]){
          const r=h< -2?.586:.445
          b.cyl(0x6d4231,x,h,z,r,.106,r,66,12)
       }
    }
 }
 for(let d of pair){
    const x=d*1.389
    beam(b,v=>[x,rise(.0394+v*.9212),kern(.0394+v*.9212)],.184,.208,55,0x923c24)
    beam(b,v=>[x+d*.041,rise(.0394+v*.9212)-.273,kern(.0394+v*.9212)],.164,.071,49,0x244846)
    beam(b,t=>[d*1.686,y(t)-.221,kern(t)],.07,.145,30,0x813626)
    beam(b,t=>[d*1.733,y(t)-.157,kern(t)],.031,.018,30,0xae6c3e,66)
    for(let i=1;i<10;i++){
       const t=i*.1,z=kern(t),h=chord(t)-.088,H=rise(t)+.056,diam=.123
       if(h-H>.079)b.box(foot,x,(h+H)*.5,z,diam*2,h-H,diam*2,65)
       b.box(0x245152,x,H+.098,z,.393,.152,.339,65)
       b.box(0x79412d,x,H+.19,z,.377,.044,.318,66)
       if(i===5)continue
       const z1=kern(t+.087*Math.sign(5-i))
       const top=chord(t+.087*Math.sign(5-i))-.103
       const low=H+.029
       b.rod(0xa54d31,[x,low,z],[x,top,z1],.104,.107,65,8)
       b.rod(0x572b22,[x,low,z],[x,h,z-.776*Math.sign(5-i)],.076,.084,65,8)
    }
    fine(b,f=>{
       for(let k=0;k<21;k++){
          const t=.061+.878*k/20,v=rise(t),z=kern(t)
          const a=-atan2(-15.676*(2*t-1),total)
          f.box(k%2?0x753c2c:0x9f734c,x+.188*d,v,z,.024,.401,.057,66,a)
          for(let e of pair)f.egg(copper,x+.199*d,v+.127*e*cos(a),z+.127*e*sin(a),.009,.014,.014,66,6)
       }
    })
 }
 for(let j=0;j<=10;j++){
    const Y=y(j*.1),z=kern(j*.1)
    b.box(0x633020,0,Y-.389,z,3.706,.168,.211,65)
    if(j>0&&j<10){
       const v=rise(j*.1)
       b.box(0x6e3322,0,v-.083,z,3.223,.213,.18,65)
       for(let d of pair){
          b.rod(0x4a2b21,[d*1.26,v+.04,z],[d*.814,Y-.393,z],.083,.091,65,6)
       }
    }
    for(let d of pair){
       b.box(0x8d6243,d*1.83,Y-.389,z,.037,.149,.184,66)
       b.box(pine,d*1.86,Y-.387,z,.042,.116,.147)
       b.rod(0xae814f,[d*1.883,Y-.388,z],[d*1.894,Y-.388,z],.049,.038,66,8)
    }
 }
}
export function crossing(s){
 const {b}=s
 planking(s)
 girder(s)
 for(let j=0;j<=10;j++){
    const Y=y(j*.1),z=from+j*length
    const lit=j===0||j===10||j===4||j===6
    for(let d of pair){
       const x=d*edge
       b.frame(x,Y,z,0,()=>{
          carvedPost(b,lit)
          if(lit)lampPost(b,1.59,.638)
       })
       if(lit)hangLight(s,x,Y+1.59,z,.638,false,null,true)
       if(j===10)continue
       const end=y((j+1)*.1)
       handwork(b,x,Y,z,end,length,j,d)
    }
 }
}
