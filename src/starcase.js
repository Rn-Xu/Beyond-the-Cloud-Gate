// 五曜 · 海棠剑璧. All purple-gold fittings below are in the guard's
// local coordinates. Caps share a pole, the meridian wraps through
// indices, and the two lips of each bezel meet the respective girdle
// without a coincident wall behind the glass.
import {T,PI,tau,cos,sin,max,abs,sqrt,pow,smooth,col,WHITE,vec,Batch} from './base'
const brass=0xae6129,shadow=0x5d2616,gilt=0xe29841,gold=0xffcf80,white=0xffe4b7
const powder=0x3fa696,peacock=0x0d4653,black=0x101d28,verdigris=0x1d7568
export const sealAngle=i=>tau*i*.4
export const seatY=.804,seatZ=.107
export const sealProfile=r=>.036+.115*sqrt(max(.0001,1-r*r/.401))
function spin(n,rows,shape,open=false){
 const pos=[],rgb=[],uv=[],idx=[],start=[]
 const P=vec(),tone=col()
 for(let j=0;j<rows.length;j++){
   const [r,h,c]=rows[j];start.push(pos.length/3)
   for(let i=0;i<(r?n:1);i++){
      const a=tau*i/n
      tone.set(c)
      P.set(r*sin(a),r*cos(a),h)
      shape(P,tone,a,r,h,j)
      pos.push(P.x,P.y,P.z);rgb.push(tone.r,tone.g,tone.b)
      uv.push(i/n,j/(rows.length-1))
   }
 }
 const at=(j,i)=>start[j]+(rows[j][0]?i%n:0)
 for(let j=0;j<(open?rows.length:rows.length-1);j++){
    const l=(j+1)%rows.length
    for(let i=0;i<n;i++){
       const a=at(j,i),b=at(j,i+1),c=at(l,i),d=at(l,i+1)
       if(a!==b)idx.push(a,b,c)
       if(c!==d)idx.push(b,d,c)
    }
 }
 const g=new T.BufferGeometry()
 for(let [name,arr,count] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,count))
 g.setIndex(idx);g.computeVertexNormals()
 if(__DEBUG__)g.userData.courses=start
 return g
}
function centre(n,fine){
 const top=[],bands=fine?19:5
 for(let j=0;j<=bands;j++){
    const r=.564*j/bands
    top.push([r,sealProfile(r),r<.136?0x178476:r<.31?0x14596a:r<.45?0x103c4b:0x106764])
 }
 return spin(n,top.concat([[.579,.0824,powder],[.59,.074,verdigris],[.596,.066,peacock],[.6,.053,0x28655f],[.6,.025,black],[.59,.009,peacock],[.56,-.006,peacock],[.442,-.029,verdigris],[.212,-.049,peacock],[0,-.052,0x143247]]),
   (p,c,a,r,h,j)=>{
      if(r)c.multiplyScalar(.811+r*(.229*cos(5*a+r*6)+.222*cos(10*a+r*8)+.153*cos(30*a)))
   })
}
function mount(n,fine){
 const face=fine?[
   [.6,.053,brass],[.603,.083,gold],[.61,.095,white],[.618,.096,gilt],[.622,.086,brass],
   [.624,.069,shadow],[.632,.056,black],[.636,.058,brass],[.639,.062,gold],[.645,.061,gold],[.652,.038,shadow],[.657,.018,peacock],
   [.67,.018,peacock],[.713,.018,verdigris],[.785,.018,0x06404a],[.891,.018,0x106164],[.944,.018,peacock],[.953,.018,shadow],
   [.957,.038,brass],[.961,.049,gold],[.965,.051,white],[.968,.047,gilt],[.97,.032,shadow],
   [.973,.028,black],[.976,.026,verdigris],[.981,.024,verdigris],[.983,.022,peacock],
   [.985,.021,shadow],[.986,.031,gold],[.989,.033,white],[.992,.028,gilt],[.994,-.003,brass],[.989,-.024,brass],[.977,-.038,black],[.964,-.042,peacock],
   [.953,-.044,shadow],[.946,-.051,gold],[.938,-.066,brass],[.902,-.077,0x462b21],[.886,-.088,gilt],
   [.85,-.093,brass],[.822,-.085,black],[.712,-.074,verdigris],[.661,-.069,black],[.635,-.053,gilt],
   [.598,-.039,shadow],[.591,-.026,brass],[.593,-.018,gold],[.6,.015,brass],[.6,.025,shadow],[.603,.039,shadow]
 ]:[[.6,.053,brass],[.613,.093,gold],[.657,.018,peacock],[.944,.018,peacock],[.967,.051,gilt],[.995,.009,white],[.954,-.069,shadow],[.849,-.09,gilt],[.601,-.031,black],[.6,.025,shadow],[.603,.039,brass]]
 return spin(n,face,(p,c,a,r,h)=>{
    if(r>.944){
       const d=smooth(r,.944,.989)
       const drop=pow(.5+.5*cos(a*5),2)
       const lip=.034+.053*drop+.027*cos(a*10)+.006*cos(25*a)*drop
       p.x+=sin(a)*lip*d;p.y+=cos(a)*lip*d
       if(h>.012)p.z+=.012*d*drop
       if(r>=.975&&r<=.982){
          const thread=.5+.5*cos(a*50)
          p.z+=.004*thread
          c.multiplyScalar(.422+1.56*thread)
       }
    }
    if(h<-.068)p.z-=smooth(r,.68,.79)*(1-smooth(r,.86,.9))*.011*(1+cos(20*a+32*r))
    if(r>.65&&h===.018&&r<.95)c.multiplyScalar(.81+.177*sin(a*20+13*r)+.14*cos(30*a+r*31))
    else c.multiplyScalar(.91+.18*sin(a*5+.3)+.11*cos(20*a))
 },true)
}
// Local plane of the five slightly pear-shaped inserts. The aperture of
// the cup and the crystal's waist use the same elliptical sampling.
function pear(p,c,a,r,h){
 const stalk=cos(a)
 p.x*=.077*(1-.188*stalk);p.y*=.106
}
export function cabochon(low=false){
 return spin(low?12:36,[[0,.078,0xfff3d3],[.216,.075,0xfff8ed],[.481,.067,WHITE],[.706,.054,0xf9e4d2],
    [.821,.043,0xcfafad],[.92,.028,0xc28668],[.991,.015,0xf4e9c6],[1,.009,0xebcdac],[1,-.009,0x735451],
    [.945,-.02,0x462f30],[.69,-.032,0x957362],[.31,-.039,0xb49069],[0,-.04,0x7f7258]],pear)
}
function collar(low){
 const shape=low?[[1,.009,gold],[1.125,.023,gilt],[1.286,-.032,gold],[1.17,-.081,shadow],[1.01,-.089,shadow],[.883,-.063,black],[1,-.009,shadow],[1.022,0,brass]]:
 [[1,.009,shadow],[1.031,.022,gold],[1.09,.026,white],[1.132,.021,gilt],[1.159,.006,brass],[1.163,-.004,shadow],
  [1.219,-.019,brass],[1.247,-.023,white],[1.267,-.029,gold],[1.26,-.039,brass],[1.209,-.046,shadow],
  [1.189,-.053,gilt],[1.158,-.059,white],[1.181,-.069,brass],[1.23,-.081,shadow],[1.224,-.089,brass],
  [1.036,-.088,shadow],[.847,-.061,black],[.903,-.033,brass],[1,-.009,brass],[1.028,0,shadow]]
 return spin(low?12:36,shape,(p,c,a,r,h,j)=>{
    pear(p,c,a,r,h)
    if(!low&&j>1&&j<13){
       const flute=cos(12*a)
       const width=1+flute*.031
       p.x*=width;p.y*=width
       c.multiplyScalar(.817+.181*flute)
       if(j<=4)p.z+=.015*pow(.5+.5*cos(4*a),4)
    }
 },true)
}
// Small repoussé strokes sit on the enamel band. Build them from a
// series of perpendicular elliptical sections with a single tip at
// either end. A single connected underside meets the enamel at z=.018.
function leaf(theta,sign,kind,low){
 const mid=kind===0,inner=kind===1,short=kind===3
 const count=low?5:mid?16:11,bands=low?5:8
 const depth=mid?.045:short?.015:.021
 const rows=[]
 for(let i=0;i<=count;i++){
    const s=i/count
    rows.push([i===0||i===count?0:pow(sin(PI*s),.71),s,white])
 }
 return spin(bands,rows,(p,c,a,r,s)=>{
    let dx,dr,wid
    if(mid){
       dx=.0;dr=.684+.237*s;wid=.066*(1-.213*s)
    }else if(inner){
       dx=.085+.351*s;dr=.756-.064*sin(PI*s)+.01*s;wid=.024
    }else if(short){
       dx=.152+.201*s;dr=.807-.039*sin(s*PI)+.025*s;wid=.022
    }else{
       dx=.101+.315*s;dr=.802+.0785*sin(PI*s*.945)+.023*s;wid=.0263
    }
    const X=wid*p.x
    // dx denotes an angular distance in radians.
    const angle=theta+(mid?-X/dr:dx*sign),radius=dr+(mid?0:X*sign)
    const height=.018+depth*(r-p.y)
    p.set(radius*sin(angle),radius*cos(angle),height)
    const field=abs(sin(a))>.86||(s<=.083||s>=.94)
    c.set(field||!inner&&!mid?(cos(a)<0?gold:brass):inner?0x33a48d:0x3bb4ae)
    c.multiplyScalar(.951-.17*cos(a)+.149*cos(3*a)+.098*s)
 })
}
// Granulation. Solder only the foot of a gold pearl to the apron.
function granule(r,a,k,pale){
 const sizes=[[0,1.76,white],[.669,1.504,pale?white:gold],[1,.87,pale?gold:gilt],[.852,.23,brass],[0,0,shadow]]
 return spin(8,sizes,p=>{
    p.x=p.x*k+r*sin(a);p.y=p.y*k+r*cos(a);p.z=.018+k*p.z
 })
}
export function starParts(low=false){
 const n=low?40:150
 const disc=centre(n,!low),metal=mount(n,!low),cup=collar(low)
 const cases=[],leaves=[],drops=[]
 for(let i=0;i<5;i++){
    const a=sealAngle(i)
    cases.push(cup.clone().translate(0,seatY,seatZ).rotateZ(-a))
    const angle=a+PI/5
    leaves.push(leaf(angle,0,0,low))
    if(!low)for(let s of [-1,1]){
       for(let k=1;k<=3;k++)leaves.push(leaf(angle,s,k,false))
       for(let k=0;k<9;k++){
          const t=k/8
          drops.push(granule(.9327,angle+s*(.103+.376*t),.00684+.0042*sin(t*PI),k===4))
       }
       for(let k=0;k<4;k++){
          drops.push(granule(.6686,angle+s*(.133+.112*k),.0086-k*.00083,k===0))
       }
    }
 }
 cup.dispose()
 return {disc,metal,cases,leaves,drops}
}
export function starMetal(low){
 const {disc,metal,cases,leaves,drops}=starParts(low)
 const b=new Batch()
 for(let p of [metal,...cases,...leaves,...drops])b.add(p,WHITE)
 if(low)b.add(disc,WHITE)
 const cast=b.geo()
 delete cast.parametric;delete cast.partStarts
 return {disc,cast}
}
