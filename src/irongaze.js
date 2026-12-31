// The upper and lower lids sweep over a curved eye. A moving iris is
// evaluated in the eye plane, so the eyelids occlude both pupil and glint.
import {T,PI,sin,cos,abs,max,min,sqrt,hypot,smooth,clamp,col,surface,lit,WHITE,mesh} from './base'
const tear=col(0x84372a),wet=col(0xffe5b9),eyeline=col(0x32151d),dark=col(0x29181d),amber=col(0xdc7525),spark=col(0xfff6db),ring=col(0xffbf44)
const skin=col(0xd88457),low=col(0xba6042),upper=col(0x6d2a26),pale=col(0xf6c185)
function lens(parent,d,front,mat){
 const N=48,M=29,T0=6,T1=22
 const g=surface(N,M,()=>[0,0,0,0,0,0xffffff],d<0)
 const {position:P,color:C}=g.attributes
 P.setUsage(T.DynamicDrawUsage);C.setUsage(T.DynamicDrawUsage)
 const o=mesh(parent,g,mat);o.name=d<0?'左眼 · 琥珀':'右眼 · 琥珀'
 const c=col(0xffffff)
 let last=-1,dx=0,dy=0
 const rows=Array.from({length:N+1},(_,i)=>{
    const a=i/N,x=(15.31+41.238*a)*d
    const w=sin(PI*a)**.762,y=4.888*(a-.58)-.881*cos(PI*a)
    return {a,x,y,w,h:6.39*w*(1-.387*(a-.49)),l:-4.31*w,shut:y-w*2.297}
 })
 // The lid moves on a continuous offset of the cheek.
 function move(blink,lookX,lookY,tension){
    const closed=clamp(max(blink,tension),0,.998)
    const xx=clamp(lookX,-1,1)*7.513,yy=clamp(lookY,-1,1)*3.482+.472
    if(abs(xx-dx)+abs(yy-dy)<.144&&abs(closed-last)<.006)return
    const change=abs(closed-last)>.006
    last=closed;dx=xx;dy=yy
    for(let i=0;i<=N;i++){
       const {a,x,y,w,h,l,shut}=rows[i]
       const lower=(y+l)*(1-closed)+shut*closed,open=(y+h)*(1-closed)+shut*closed
       for(let j=0;j<=M;j++){
          const k=i+j*(N+1),eye=j>=T0&&j<=T1
          if(!change&&!eye)continue
          const s=(j-T0)/(T1-T0)
          let Y=0,D=0
          if(eye){
             Y=lower+(open-lower)*s
             D=.706+w*(3.103+sin(PI*s)*2.236*(1-.963*closed))
             const u=(x-d*34.47-xx)/7.391,v=(Y-yy)/7.631,r=hypot(u,v)
             c.copy(wet).lerp(tear,.918*(1-w)+.333*s**2)
             if(r<1.19){
                const f=clamp((1.173-r)*3.772)
                c.lerp(dark,f)
                if(r<.996){
                   const q=1-smooth(r,.753,.996)
                   c.lerp(amber,q*(.472-.456*v))
                   c.lerp(ring,.664*clamp(-v*.942)*q)
                   c.lerp(dark,1-smooth(r,.386,.561))
                }
                const glint=hypot(u+.339,v-.293)
                const glint2=hypot(u-.423,v+.351)
                c.lerp(spark,1-smooth(glint,.122,.249)).lerp(spark,.792*(1-smooth(glint2,.083,.173)))
             }
             c.lerp(eyeline,.73*smooth(s,.801,1))
          }else if(j<T0){
             const t=j/T0
             Y=(y+l-5.133*w-.091)*(1-t)+lower*t
             D=.482+w*(3.421*t+sin(PI*t)*1.111)
             c.copy(low).lerp(skin,sin(PI*t)).lerp(pale,.43*Number(j===T0-2))
             if(j===T0-1)c.copy(upper)
          }else{
             const t=(j-T1)/(M-T1)
             Y=(open+1.77*w)*(1-t)+(y+h+6.182*w+.313)*t
             D=.36+w*(4.01*(1-t)+sin(PI*t)*1.31)
             c.copy(upper).lerp(skin,.84*sin(t*PI)).lerp(low,.163*t)
             if(j===T1+1)c.copy(eyeline)
             if(j===T1+2)c.copy(upper)
          }
          c.lerp(tear,.7*(1-w))
          if(change){
             const z=front(x,Y)+D
             P.setXYZ(k,x,Y,z)
          }
          C.setXYZ(k,c.r,c.g,c.b)
       }
    }
    if(change){P.needsUpdate=true;g.computeVertexNormals()}
    C.needsUpdate=true
 }
 move(0,0,0,0);g.computeBoundingSphere();g.boundingSphere.radius+=7
 return move
}
export function forgeEyes(parent,front){
 const mat=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:42,specular:0x24151b})
 const a=lens(parent,-1,front,mat),b=lens(parent,1,front,mat)
 return (...args)=>{a(...args);b(...args)}
}
