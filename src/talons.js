import {T,PI,tau,abs,sin,cos,min,max,smooth,lerp,vec,col,tint,group,surface,Batch,WHITE} from './base'
import {pa,side,ramp} from './carving'
import {silkLock,tide} from './silkmane'
import {knotFingers} from './clawflex'

const cobalt=[0x092d43,0x104460,0x11677b,0x1a8b93,0x60b8aa,0xc2d7ae]
const scale=ramp([0x0c344d,0x14516c,0x1b7b86,0x259491,0x106272])
const toe=ramp([0x123a4b,0x14435d,0x1a8686,0x20687d,0x247e84,0x124d60])
const glaze=ramp([0x623525,0xc17c34,0xffda8d,0xb8813a,0xdfad59,0xffdf86,0xecd6a1])

// Etched sections, cast on one continuous skin. Use the same vertices and
// normals on both sides where the oxidised scale gives way to the gold nail.
function cast(batch,metal,sign,guide,axis,rows,sides,shape,cut=0){
 const curve=new T.CatmullRomCurve3(guide.map(p=>vec(...p)),false,'centripetal')
 const v=vec(),Tn=vec(),U=vec(),V=vec(),a=vec(),b=vec(),L=guide.length-1
 const n=rows.length-1
 const g=surface(sides,n,(u,y,i,j)=>{
   const theta=i===sides?0:tau*u,x=cos(theta),z=sin(theta)
   const [q,w,h,dye,span]=shape(rows[j],x,z,theta)
   // Broaden the tangent through the elbow to avoid folding the inner skin.
   curve.getPoint(q/L,v)
   curve.getPoint(max(q-span,0)/L,a)
   curve.getPoint(min(q+span,L)/L,b)
   Tn.subVectors(b,a).normalize()
   U.set(...axis)
   U.addScaledVector(Tn,-Tn.dot(U)).normalize()
   V.crossVectors(Tn,U)
   if(j&&j!==n)v.addScaledVector(U,w*x).addScaledVector(V,h*z)
   return [v.x*sign,v.y,v.z,u,q/L,dye]
 },sign<0)
 const ix=g.index.array,r=sides*6
 const kept=new ix.constructor(ix.length-r)
 let p=0
 for(let i=0;i<ix.length;i+=3){
   if((i<r&&i%6===0)||(i>=ix.length-r&&i%6===3))continue
   kept[p++]=ix[i];kept[p++]=ix[i+1];kept[p++]=ix[i+2]
 }
 g.setIndex(new T.BufferAttribute(kept,1))
 g.computeVertexNormals()
 const normal=g.attributes.normal
 for(let j=0;j<=n;j++){
   const p=j*(sides+1),q=p+sides
   a.set(0,0,0)
   for(let i=p;i<=q;i++)if(!j||j===n||i===p||i===q)a.add(b.fromBufferAttribute(normal,i))
   a.normalize()
   for(let i=p;i<=q;i++)if(!j||j===n||i===p||i===q)normal.setXYZ(i,a.x,a.y,a.z)
 }
 if(!cut){batch.add(g,WHITE,-1);return}
 const first=cut*(sides+1),last=first+sides+1,split=r*cut-r/2
 for(const [target,start,end,ix] of [[batch,0,last,kept.subarray(0,split)],[metal,first,normal.count,kept.subarray(split)]]){
   const part=new T.BufferGeometry()
   for(const [key,attribute] of Object.entries(g.attributes)){
     let {array,itemSize:k}=attribute
     part.setAttribute(key,new T.BufferAttribute(array.subarray(start*k,end*k),k))
   }
   part.setIndex(new T.BufferAttribute(ix.map(i=>i-start),1))
   target.add(part,WHITE,target===batch?-2.061:3.22)
 }
}

const cuff=[
 [-1,0,0x153f53],[-.895,.114,0x744324],[-.804,.162,0xdd9d4f],[-.699,.165,0xffdf8e],[-.617,.095,0x693d24],
 [-.479,.103,0x167980],[-.28,.112,0x1d99a0],[0,.116,0x1b7e81],[.28,.112,0x186475],[.479,.103,0x0f434e],
 [.617,.095,0x724629],[.699,.165,0xe6a854],[.804,.162,0xffe4a1],[.895,.114,0x8b5025],[1,0,0x0c3a51]
]
function leg(b,m,d,pts,widths,small,rear){
 // Two lobed cuffs with repousse medallions and jade inlays. Their relief
 // is part of the arm surface. No flat discs or floating scale fragments.
 const steps=small?4:6,bands=10,rows=[]
 for(let k=0;k<bands;k++)for(let j=0;j<steps;j++)rows.push({k,t:j/steps})
 for(const c of [5.916,6.968]){
   for(const [index,[z,r,color]] of cuff.entries()){
     if(small&&[1,5,9,13].includes(index))continue
     rows.push({c,z,r,color})
   }
   if(c<6)rows.push({q:6.443})
 }
 for(let i=0;i<=14;i++)rows.push({q:7.396+(10-7.396)*i/14})
 const span=rear?.796:.786
 cast(b,m,d,pts,[1,0,0],rows,small?20:40,({k,t,c,z:s,r,color,q},x,y,theta)=>{
   let factor=1,dye
   if(k!==undefined){
      const a=theta*5+PI*k
      const panel=.5+.5*cos(a)
      const flake=(1-t)*panel+t*(1-panel)
      q=(k+t+.308*(flake-.5)*smooth(k+t,0,1)*(1-smooth(k+t,9,10)))*.5496
      const roll=sin(PI*t)**1.41
      factor+=.036*roll+.081*flake*roll+.037*panel*smooth(t,.496,.962)
      const veil=.719+.28*max(0,x)+.211*roll+.146*cos(5*theta-k*PI)
      dye=scale(.079+q*.168,veil)
      if(t===0)dye.multiplyScalar(.424)
       dye.multiplyScalar(.627+.373*smooth(q,.68,1.593))
      if(t>.67){
         const light=x>.53&&k%3===1?0xe7b56c:0x8ad5bf
         dye.lerp(col(light),(.146+.39*panel)*(.59+.41*x))
      }
   }else if(c){
      const gold=c<6
      q=c+s*.313
      const curl=cos(4*theta)
      const heart=max(0,(1-abs(s)*1.26))*max(0,curl)
      const bead=heart**1.63
      factor+=r+.146*bead
      dye=tint(color,.816+.163*cos(8*theta+s*.711))
      if(abs(s)<.52){
        if(gold)dye.lerp(col(0xeaa746),.8)
        const line=.116+.821*smooth(heart,.194,.49)
        dye.lerp(col(0xffdb84),line)
        dye.lerp(col(gold?0x15a3a1:0xb67331),smooth(bead,.524,.986))
      }
   }else{
      const fan=smooth(q,7.396,8.928)
      const ridge=(.5+.5*cos(theta*7+.21*q))**3
      factor+=.091*ridge*fan
      dye=scale(.891-.411*fan,.813+fan*(.309*ridge-.085))
      if(q>7.34){
          dye.lerp(col(0x0d455b),.226+.172*y)
          dye.lerp(col(0x6aa997),.196*ridge*fan)
          dye.multiplyScalar(.84+.161*cos(7*theta+.21*q)+.056*cos(2.81*q))
       }
   }
   const size=pa(widths,q/10)*factor
   const palm=smooth(q,7.16,8.627)
   const w=size*(1+.19*palm)
   // On the foreleg a tight turn reverses the Z component of the tangent.
   // Ease across a larger chord and take the excess off the inner fold.
   const fold=rear?0:smooth(q,1.67,2.744)*(1-smooth(q,3.264,4.394))
   const h=size*(.859-.143*palm)*(1-.258*fold*max(0,-y))
   return [q,w,h,dye,lerp(span+.513*fold,.5,smooth(q,7.064,9.94))]
 })
}

function digit(b,m,d,small,pts,k){
 const [x,y,z]=pts[8],thumb=k===0
 const angle=thumb?-2.126:[0,-1.061,-.342,.29,.954][k]
 const dx=sin(angle),dz=-cos(angle),u=thumb?.896:1.069+.186*cos(angle+.08)
 const ty=thumb?-.223:-.261-.081*cos(1.83*angle+.16)
 const size=thumb?.872:1-.079*abs(angle)
 const line=(l,h)=>[x-.057+dx*l,y+h,z-.157+dz*l]
 const guide=[
   line(.037,-.128), line(u*.271,-.158),line(u*.536,ty+.031),line(u*.746,ty+.086),line(u*.908,ty+.036),
   line(u,ty-.042),line(u+.144*size,ty-.189*size),line(u+.217*size,ty-.407*size),
   line(u+.199*size,ty-.641*size),line(u+.073*size,ty-.85*size),line(u-.101*size,ty-.969*size)
 ]
 const ext=[.109,.201,.17,.163,.152,.138,.123,.107,.071,.039,0]
 const rows=[],n=small?4:6
 for(let i=0;i<n*4;i++)rows.push(i/n)
 for(const q of [4,4.17,4.31,4.43,4.53,4.69,4.852])rows.push(q)
 const cut=rows.length
 for(let i=0;i<=n*3;i++)rows.push(5+5*i/(n*3))
 cast(b,m,d,guide,[-dz,0,dx],rows,small?12:20,(q,x,y,theta)=>{
   const radius=size*pa(ext,q/10)
   let shape=1,c
   if(q<4){
      const f=q%1,rise=sin(PI*f),fold=.5+.5*cos(3*theta+.612)
      const turn=smooth(q,.422,1.52)
      const rim=.067+.178*fold
      q+=turn*(1-smooth(q,3.014,4))*.136*(.639-fold)
      shape+=turn*(.081*rise+.122*rise*fold)
      c=toe(q/4,.797+.257*rise+.117*cos(2*theta))
      if(f>.67)c.lerp(col(0x8bd1b2),rim)
      if(f<.06)c.multiplyScalar(.713)
   }else if(q<5){
      const edge=sin(PI*(q-4))
      shape+=.087*edge+.075*edge*cos(4*theta)
      c=tint(q<4.17?0x11465a:q<4.43?0x236e78:q<4.69?0x6eb3a0:q<4.85?0x513627:0xaa6529,.808+.193*sin(theta-.39))
   }else{
      const v=(q-5)/5
      const flute=cos(4*theta-v*.116)
      c=glaze(v**.71,.916+.124*flute+.073*cos(2*theta))
      shape+=.081*flute+.138*max(y,0)**4
      c.lerp(col(0xffdfa1),.386*max(y,0)**6)
   }
   return [q,shape*radius*(1-.234*smooth(q,5,8)),shape*radius,c,.584]
 },cut)
 return {base:vec().fromArray(guide[2]),tip:vec().fromArray(guide[4]),
    axis:vec(-dz,0,dx),first:thumb?.084:.103+.031*cos(angle*2),
    second:thumb?.13:.134+.031*sin(angle*2)}
}

export function talons(scene,material,d,rear,small){
 const root=group(scene),b=new Batch(),m=new Batch(),h=new Batch()
 const pts=rear?[[.742,.081,.021],[1.328,-.322,-.633],[1.824,-.984,-.923],[2.196,-1.438,-.526],[2.484,-1.914,.426],[2.691,-2.495,1.6],[2.811,-2.729,2.041],[2.991,-3.418,2.251],[3.13,-3.924,2.031]]:
 [[1.011,.169,0],[1.713,-.103,.053],[2.319,-.59,.692],[2.654,-1.183,1.313],[2.872,-1.682,.811],[2.989,-2.268,-.007],[3.137,-2.674,-.613],[3.442,-3.026,-.968],[3.613,-3.453,-1.241]]
 const ws=rear?[.58,.749,.649,.448,.349,.332,.379,.247,.319]:[.693,.711,.568,.449,.393,.442,.303,.284,.383]

 const [x0,y0,z0]=pts[8]
 pts.push([x0-.039,y0-.118,z0-.315],[x0-.065,y0-.207,z0-.556])
 ws[8]=.418;ws.push(.392,0)
 leg(b,m,d,pts,ws,small,rear)
 const joints=Array.from({length:5},(_,i)=>digit(b,m,d,small,pts,i))
 for(let i=0;i<4;i++){
   const [x,y,z]=pts[3+i]
   const sweep=side([[x-.047,y,z],[x+.112,y+.127,z+.486],[x+.297,y+.305,z+1.185],[x+.378,y+.126,z+1.875],[x+.475,y+.206,z+2.395],[x+.712,y+.451,z+3.301]],d)
   silkLock(h,sweep,.285+i*.031,i%2?cobalt:tide,[.31*d,1,.19],d*.567,small?12:21,.448,small?8:12,.175+i*.37,i===3?0xe3b26b:0)
 }
 const arm=b.draw(root,material.scute)
 arm.name='Curling talons'
 h.draw(root,material.hair).name='Ankle plumes'
 const nails=m.draw(root,material.metal)
 nails.name='Golden claws'
 root.grip=knotFingers(arm,nails,d,pts,joints)
 return root
}
