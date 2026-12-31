// 桂月坊 · hand-drawn loom repeat and the lower ceremonial border.
// All coordinates are expressed in millimetres of the unfolded cloth.
import {T,PI,tau,half,sin,cos,min,max,abs,smooth,rng,tint,Batch,surface,WHITE,lit,canvasMap} from './base'
import {B,H} from './kilnware'
const deep='#264548',blue='#456c6e',pale='#b1c1a3',ochre='#dda158',wheat='#f0c982',milk='#ffefc2',red='#9e432d'
const sq=x=>x*x
const left=-1.875,width=.808,z0=.813,edge=B+.672
const first=edge-.003-z0,bend=.023*half,drop=.24,L=first+bend+drop
export const nap=.0064
function motif(c,w,h){
   c.scale(w/808,h/(L*1000))
   const end=L*1000
   const R=rng(11957)
   c.lineCap='round';c.lineJoin='round'
   const line=(color,width,p)=>{
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...p[0])
      for(let v of p.slice(1))v.length===2?c.lineTo(...v):c.bezierCurveTo(...v)
      c.stroke()
   }
   const oval=(x,y,a,b,theta,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,theta,0,tau);c.fill()
   }
   const cut=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const flower=(x,y,s,a,e,f=wheat)=>{
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
      for(let i=0;i<4;i++){
          c.rotate(half)
          oval(.92,-5.9,4.26,6.8,.265,e)
          line(f,.98,[[.75,-3],[2,-9]])
      }
      oval(0,0,2.167,2.167,0,f);c.restore()
   }
   const branch=(x,y,r,s)=>{
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(r)
      line('#9ab29a',2.81,[[-46,5],[13,-28,8,47,59,1]])
      for(let i=-2;i<3;i++){
         const a=i*.232+(i%2?-.74:.943)
         oval(i*17,6+5*sin(i),(i%2?13:11),4.82,a,i%2?'#829e85':'#aabb94')
      }
      flower(-31,-10,.954,.451,milk,red)
      flower(21,-6,.854,.821,ochre,milk)
      flower(4,23,.652,.096,wheat,deep)
      c.restore()
   }
   // A cut-paper hare silhouette woven into the hem.
   const hare=(x,y,d)=>{
      c.save();c.translate(x,y);c.scale(d,1)
      oval(-32,2,10,10,.04,milk)
      oval(-7,5,28,20,.14,milk)
      oval(-24,19,19,6,-.146,wheat)
      oval(24,18,22,5,.149,milk)
      oval(18,-11,19,16,-.053,milk)
      oval(2,-29,30,6,.335,milk)
      oval(14,-33,25,6,.728,milk)
      oval(16,-32,17,2,.731,ochre)
      oval(25,-13,3.2,3.1,0,deep)
      oval(36,-9,2.1,2.1,0,red)
      line(red,4,[[6,-4],[12,3,17,5,27,3]])
      line(ochre,2.3,[[-19,5],[-14,0,-1,4,-1,16]])
      c.restore()
   }
   cut(0,0,808,end,blue)
   for(let j=0;j<20;j++)for(let i=0;i<10;i++){
      const x=33+i*89+(j%2)*44.5,y=47+j*78
      for(let k=0;k<3;k++){
         const a=k*5
         line('#517978',2.3,[[x-41+a,y+12],[x-23,y+9-a,x-15,y-24+a,x,y-24+a],[x+15,y-24+a,x+23,y+9-a,x+41-a,y+12]])
      }
      flower(x,y+1,.619,.81,'#5a817b','#7d9b8c')
   }
   for(let d of [1,-1]){
      c.save();if(d<0){c.translate(808,0);c.scale(-1,1)}
      for(let [x,l,k]of [[0,57,deep],[4,3,pale],[11,8,red],[22,1.6,wheat],[29,1.6,pale],[45,3,wheat],[53,1,pale],[62,1.3,wheat]])cut(x,0,l,end,k)
      for(let y=41;y<end-25;y+=81){
         line(ochre,1.37,[[16,y],[32,y-28],[47,y],[32,y+28],[16,y]])
         flower(32,y,.668,.21,pale,milk)
      }
      c.restore()
   }
   for(let i=0;i<4;i++)branch(136+181*i,70+(i%2)*9,-.032,.832)
   const z=end-drop*1000-92
   for(let i=0;i<5;i++)branch(117+143*i,z+23*sin(i*3.95),i%2?.278:-.16,1.083)
   for(let [y,b,k]of [[z-57,2.2,pale],[z+63,3,wheat],[z+55,2,deep],[end-71,46,deep],[end-79,3,ochre],[end-28,6,red],[end-12,3,pale]])cut(0,y,808,b,k)
   for(let j=0;j<18;j++)flower(26+j*44.52,end-49,.887,.752,j%2?ochre:pale,milk)
   for(let d of [-1,1]){
      hare(404+129*d,end-149,-d)
      branch(404+253*d,end-149,-.591*d,.904)
      flower(404+67*d,end-166,.634,.759,wheat)
   }
   oval(404,end-159,48,48,0,ochre)
   oval(404,end-159,41,41,0,deep)
   oval(404,end-159,31,31,0,wheat)
   oval(412,end-165,26,26,0,deep)
   flower(411,end-165,1.093,.412,milk,red)
   for(let i=0;i<3800;i++){
       c.globalAlpha=R(.039,.171)
       cut(R(0,808),R(0,end),R(.7,5.9),R(.35,1.3),i%2?milk:deep)
   }
   c.globalAlpha=1
}

function cloth(w){
   const map=canvasMap(w.compact?480:960,w.compact?928:1856,motif)
   map.anisotropy=w.compact?2:4
   const m=lit(WHITE,{map,vertexColors:true,shininess:8,specular:0x120e0c,side:T.DoubleSide})
   m.name='桂月 · 蓝地桂枝纹'
   m.customProgramCacheKey=()=>'rabbit-loom'
   m.onBeforeCompile=q=>{
      q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 loom=vMapUv*vec2(372.,716.);
         vec2 fw=fwidth(loom);
         float detail=1.-smoothstep(.14,.676,max(fw.x,fw.y));
         vec2 fibre=cos(6.28318*loom+.322*sin(loom.yx*.17));
         float crossThread=sin(loom.x*3.142)*cos(loom.y*3.142);
         diffuseColor.rgb*=.962+detail*(.092*fibre.x+.106*fibre.y+.127*crossThread*(fibre.x-fibre.y));
      `)
   }
   return m
}
function weave(u,t,level=1){
   const b=max(0,min(half,(t-first)/.023)),s=max(0,t-first-bend)/drop
   const c=cos(b),p=sin(b),k=2*u-1
   const w=smooth(t,first-.153,first+bend+.167)
   const a=tau*u
   const top=min(t,first)
   const x=left+width*u+w*.006*sin(a*2.473+2*s)+.0006*sin(21*t+u)
   // Bending radius clears the stepped bead on the table edge.
   const pleats=.0092*sin(a*3.16+1.836*s)+.0042*sin(a*8.211-.873*s)
   const r=.023+.0063*(level-1)+w*(.013+pleats)
   const lead=1-smooth(t,0,.031)
   const selvedge=smooth(abs(k),.952,.993)
   const hem=.00124*selvedge+lead*.0012
   const y=H+nap-.023+c*(r+hem)-s*(drop-.007*cos(a*5.26)-.004*sin(a))
   const z=z0+top+p*(r+hem)
   return [x,y,z]
}
export function clothMesh(b,small){
   const nx=small?35:64,nz=small?28:44
   const steps=[...Array.from({length:nz+1},(_,j)=>first*j/nz),
      ...Array.from({length:10},(_,j)=>first+bend*(j+1)/10),
      ...Array.from({length:14},(_,j)=>first+bend+drop*(j+1)/14)]
   const ny=steps.length-1
   // The surface is level under all three bowl feet. A stitched hem,
   // reverse, woven edge and tassels continue around the counter.
   for(let side of [0,1]){
      const g=surface(nx,ny,(u,v,i,j)=>{
         const t=steps[j]
         const [x,y,z]=weave(u,t,side)
         const gleam=.921+.072*sin(72*u+.426*cos(t*16))+.025*cos(29*t)
         const shade=.85+.15*smooth(t,0,.042)
         return [x,y,z,u,1-t/L,tint(WHITE,(side?1:.57)*gleam*shade)]
      },!!side)
      delete g.gridSize
      b.add(g,WHITE)
   }
   for(let a of [0,1]){
      b.add(surface(1,ny,(u,v,i,j)=>[...weave(a,steps[j],u),a,1-steps[j]/L,tint(WHITE,.269+.681*u)],!a),WHITE)
      b.add(surface(nx,1,(u,v)=>[...weave(u,L*a,v),u,1-a,tint(WHITE,.326+.519*v)],!!a),WHITE)
   }
   const warp=small?26:36
   for(let k=0;k<warp;k++){
      const d=k+1,u=(k+.5)/warp
      const p=weave(u,L,.569),delta=.029+.003*sin(k*2.39)+.008*sin(d*half)
      const a=sin(k*11.49)
      const [x,y,z]=p
      const bind=(u,v)=>{
         const rad=sin(PI*(.058+.897*v))**.638
         const X=x+.0027*a*v+.0034*sin(k*.731)*v*v
         const Z=z+.0021*sin(v*PI)+.0035*a*v
         return [X+rad*.0038*sin(u*tau),y+.002-v*delta,Z+rad*.0034*cos(u*tau),.046+a*.0008,.453+.029*v,tint(WHITE,.639+.247*v+.081*sin(19*u))]
      }
      b.add(surface(5,6,bind,true),WHITE)
   }
}
export function placeCloth(w,p){
   const b=new Batch()
   clothMesh(b,w.compact)
   const textile=b.draw(p,cloth(w))
   textile.name='桂月 · 双兔衔桂'
   return textile
}
