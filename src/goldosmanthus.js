// A low, wind-trained osmanthus on the south lip. Flowers are axillary:
// the four-petalled corollas grow in short bunches beside opposing leaves.
import {T,vec,PI,tau,sin,cos,sqrt,abs,lerp,min,max,clamp,pow,smooth,col,tint,rng,Batch,surface,canvasMap,WHITE} from './base'
import {stem} from './bough'
import {spray,occlude,sprayMaterial} from './mapleleaf'
import {herbarium,rib} from './herbarium'
import {barkFinish} from './heartwood'

function twigAtlas(compact){
 const r=rng(267118),size=compact?768:1152
 const map=canvasMap(size,size,(ctx,n)=>{
    ctx.scale(n/1024,n/1024)
    ctx.lineJoin='round';ctx.lineCap='round'
    function twig(x,y,a,b,h,c){
       ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y)
       ctx.lineTo(a,b);ctx.lineWidth=h;ctx.stroke()
    }
    function leaf(x,y,ex,ey,shade){
       ctx.save()
       ctx.translate(x,y)
       const len=Math.hypot(ex-x,ey-y),width=r(.147,.279)
       ctx.rotate(Math.atan2(ey-y,ex-x))
       ctx.scale(len,len*width)
       const mid=r(-.28,.23),m=r(.853,1.194)
       const color=(a,b,c,k=1)=>'rgb('+[a*shade*m*k,b*shade*k,c*shade/m*k].map(t=>clamp(Math.round(t),2,255))+')'
       const paint=ctx.createLinearGradient(0,-1,.286,1)
       paint.addColorStop(0,color(216,204,113))
       paint.addColorStop(.39,color(187,173,77))
       paint.addColorStop(.65,color(129,147,69))
       paint.addColorStop(1,color(98,129,67))
       ctx.beginPath();ctx.moveTo(0,0)
       ctx.bezierCurveTo(.27,-1.31+mid,.69,-1.35,1,mid)
       ctx.bezierCurveTo(.73,1.22,.28,1.33+mid,0,0)
       ctx.fillStyle=paint;ctx.fill()
       twig(0,0,.947,mid,.035,color(204,213,139))
       for(let i=0;i<4;i++){
          const t=i*.159+.193
          for(let sign of [-1,1])twig(t,t*mid,t+.173,sign*.741*sin(PI*(t+.173))+.74*mid,.01,color(195,208,153))
       }
       ctx.restore()
    }
    function blooms(x,y,k){
       for(let i=0;i<7;i++){
          const a=i*2.4,d=k*r(.43,1.73),u=x+d*sin(a),v=y+d*cos(a)
          const l=k*r(.377,.811)
          ctx.fillStyle=i%3===1?'#ffe6a6':i%3===2?'#ffd672':'#ffb734'
          for(let j=0;j<4;j++){
             const theta=j*PI*.5+a
             ctx.beginPath()
             ctx.ellipse(u+.44*l*cos(theta),v+.44*l*sin(theta),l*.598,l*.398,theta,0,tau)
             ctx.fill()
          }
          ctx.fillStyle='#df7721';ctx.beginPath();ctx.arc(u,v,l*.336,0,tau);ctx.fill()
       }
    }
    for(let i=0;i<4;i++){
       ctx.save();ctx.translate(i%2*512,(i>>1)*512)
       ctx.beginPath();ctx.rect(4,4,504,504);ctx.clip()
       const tips=[],flowers=[]
       const add=(x,y,u,v,b)=>{
          let X=clamp(u,16,497),Y=clamp(v,13,493)
          tips.push([x,y,X,Y,b*r(.86,1.318)])
       }
       let px=256,py=511
       for(let j=0;j<6;j++){
          const f=j/6,x=256+r(-34,35),y=446-72*j
          twig(px,py,x,y,8-5*f,'#85715a')
          for(let D of [-1,1]){
             const l=(1-.779*f)*r(126,204),u=x+D*l*.622,v=y-r(25,79)
             twig(x,y,u,v,5-3*f,'#8e7f52')
             for(let a of [-1,0,1]){
                add(u,v,u+D*(.577*l+.447*39*a),v-46+a*62,.914+.16*f)
             }
             if(j===0||i!==2)add(x,y,x+D*l,y+r(-19,15),.676+.393*f)
             add(x,y,x+D*l*.21,y-r(92,133),.956+.221*f)
             if((i===0||r()<.675)&&i!==2)flowers.push([u,v,r(13,18)])
          }
          if(i%2===0)flowers.push([x,y,r(11,21)])
          px=x;py=y
       }
       add(px,py,px+r(-54,54),15,1.32)
       for(let q of tips.sort((a,b)=>a[4]-b[4]))leaf(...q)
       for(let q of flowers)blooms(...q)
       ctx.restore()
    }
 })
 map.anisotropy=4
 return map
}
const gold={name:'桂蕊 · 四出金粟',distance:7.92,full:.511,make(b,compact){
 const r=rng(668951)
 const branch=t=>[.136*sin(1.846*t),.587*t-.234*t*t,.792*t]
 let last=branch(0)
 for(let j=0;j<4;j++){
    const t=.229+j*.256,head=branch(t)
    b.rod(0x855d3c,last,head,.014-.002*j,.012-.002*j,0,5)
    last=head
    for(let D of [-1,1]){
       const P=vec(...head),l=r(.183,.276)
       const Q=P.clone().add(vec(D*l*r(.783,1.11),r(-.129,.191),l*r(.416,.937)))
       rib(b,head,Q.toArray(),l*r(.196,.262),[0x224332,0x467639,0x91a848],compact?3:5,.106,.231,[r(-.4,.46),.863,D*.374],!compact,true)
       const neck=P.clone().add(vec(.075*D,r(-.026,.093),.099))
       b.rod(0x6c8633,P,neck,.006,.004,0,4)
       for(let f=0;f<(compact?3:6);f++){
          const a=2.4*f+r(-.197,.167)
          const center=neck.clone().add(vec(D*.041,.044*cos(a),.046*sin(a)))
          b.rod(0xcfa548,neck,center,.0031,.0028,0,3)
          const n=center.clone().sub(neck).normalize()
          const u=vec().crossVectors(n,vec(0,1,0)).normalize(),v=vec().crossVectors(n,u)
          const scale=r(.023,.039)
          for(let k=0;k<4;k++){
             const phi=k*PI*.5+a
             const sub=surface(1,3,(i,t)=>{
                const w=(i*2-1)*scale*(t===0?.057:t===1?.367:.624)
                const d=t*scale*1.137
                const q=center.clone().addScaledVector(u,cos(phi)*d-sin(phi)*w).addScaledVector(v,sin(phi)*d+cos(phi)*w)
                 .addScaledVector(n,scale*(.771*t-.511*t*t))
                return [q.x,q.y,q.z,i,t,tint(t<.172?0xe27221:t<.637?0xffba24:0xffe379,.772+.437*t)]
             })
             b.add(sub,WHITE)
          }
          if(!compact)b.egg(0xffaa14,center.x,center.y,center.z,.009,.011,.009,0,4)
       }
    }
 }
}}
function framework(s){
 const trunk=new Batch(),stems=new Batch(),roll=rng(7385),pads=[]
 const x0=-7.816,z0=10.961
 const y=s.elevation(x0,z0)
 const tree=stem(trunk,[[x0,y-.399,z0],[-7.72,y+.58,10.84],[-8.183,1.319,10.986],[-8.067,1.749,11.299],[-7.587,2.26,11.403],
    [-6.18,2.866,11.265],[-5.198,3.484,11.569],[-5.183,4.224,11.757],[-4.718,4.822,11.64],[-4.273,5.946,11.514]],
    .481,.045,0x735736,53,20,161,1)
 s.soil.ink(x0,z0,1.977,1.743,.933)
 for(let j=0;j<9;j++){
    const a=tau*j/9,k=roll(.859,1.624),c=sin(a),d=cos(a)
    const P=tree.near([x0,y+.462,z0])
    const path=[P]
    for(let t of [.281,.472,.826,1]){
       const x=x0+c*k*t+.119*sin(5*t+a),z=z0+d*k*t-.114*cos(6*t-a)
       path.push([x,s.elevation(x,z)-.157+.377*pow(1-t,.937)+.049*sin(11*t),z])
       s.soil.ink(x,z,.48,.422,.679)
    }
    stem(trunk,path,roll(.164,.261),.047,0x695233,14,9,561+j,.42)
 }
 const off=[
    [.224,.141,[[-7.932,1.789,11.146],[-8.816,2.522,11.267],[-9.418,3.108,11.436],[-10.766,2.978,10.562],[-11.347,3.422,10.488]]],
    [.176,.061,[[-7.574,2.248,11.364],[-8.11,3.158,11.64],[-7.893,3.758,11.721],[-8.327,4.287,11.924],[-8.394,4.87,11.734]]],
    [.134,.072,[[-6.044,2.934,11.323],[-5.783,3.277,10.118],[-5.221,3.395,9.488],[-4.659,3.616,9.647]]],
    [.164,.102,[[-5.15,3.582,11.621],[-4.387,3.754,12.192],[-3.098,3.618,12.586],[-2.642,4.091,12.741],[-1.89,4.043,12.371]]],
    [.111,.06,[[-5.117,4.094,11.783],[-6.446,4.349,12.299],[-6.823,4.983,12.55],[-6.6,5.751,12.229]]],
    [.116,.066,[[-4.987,4.583,11.822],[-3.643,4.731,11.241],[-2.84,5.466,10.896],[-1.943,5.527,10.848]]],
    [.103,.039,[[-4.271,5.811,11.616],[-4.647,6.497,11.443],[-4.168,6.925,11.669]]]
 ]
 const arms=[tree]
 for(let [r,h,path] of off){
    path[0]=tree.near(path[0])
    arms.push(stem(trunk,path,r,h*.391,0x69503b,21,12,roll(0,61),.42))
 }
 const detail=[]
 for(let [a,axis] of arms.entries()){
    const nr=a===0?3:a===7?5:6
    for(let i=0;i<nr;i++){
       const d=i===0?1:roll(a===0?.82:.393,1)
       const at=vec(...axis.along(d))
       const angle=2.4*i+.83*a,R=i===0?.069:roll(.58,1.221)
       const to=at.clone().add(vec(R*sin(angle),roll(.078,.749),R*cos(angle)))
       to.y=max(to.y,3.136)
       const mid=at.clone().lerp(to,.438).add(vec(.127*sin(angle),.086,.132*cos(angle)))
       const r=roll(.723,1.246)*(a===7?.881:1)
       const side=stem(stems,[at.toArray(),mid.toArray(),to.toArray()],roll(.027,.048),.011,0x73553f,8,6,roll(0,146),0)
       pads.push({at:to,r})
       for(let n=0;n<3;n++){
          const u=angle+n*2.198
          const P=vec(...side.along(.664+n*.141))
          const Q=P.clone().add(vec(sin(u)*r*.478,roll(-.134,.228),cos(u)*r*.516))
          Q.y=max(Q.y,3.086)
          stems.rod(0x826239,P,Q,.011,.004,0,5)
          detail.push({at:Q,u})
       }
    }
 }
 const body=barkFinish(s,trunk,'金桂 · 南枝')
 const tips=barkFinish(s,stems,'金桂 · 双生枝',false)
 return {pads,body,tips,detail}
}
export function osmanthus(s){
 const {w,p}=s
 const branches=s.cassia=framework(s),{detail,pads}=branches
 const {place}=herbarium(s)
 const roll=rng(735142),b=new Batch()
 for(let {at,r} of pads){
    const f=roll(.84,1.29),N=w.compact?17:25
    for(let i=0;i<N;i++){
       const a=2.4*i+r*4,k=r*roll(.632,1.469)
       const hue=col(0xb59d55).lerp(col(0xd5c974),roll(.253,.924)).multiplyScalar(f*roll(.59,1.113))
       const h=max(2.635-at.y,k*roll(-.367,.569))
       spray(b,at,a,k,h,k*roll(.42,.559),roll(0,tau),roll(-1.094,1.314),roll(.073,.346)*r,hue,i%4,w.compact)
    }
    if(at.y>3.31)s.soil.ink(at.x+.39*at.y,at.z+.193*at.y,r*2.3,r*1.671,.693,2)
 }
 for(let [i,{at,u}] of detail.entries()){
    if(w.compact&&i%3===2)continue
    const scale=roll(.322,.596)
    place(gold,at,scale,u,tint(0xffda97,roll(.641,1.013)),roll(.027,1.094),roll(-.37,.31))
 }
 const foliage=branches.crown=b.draw(p,sprayMaterial(w,twigAtlas(w.compact)),true)
 b.release()
 // The crown has grown above a browsing stag. Prune only the low
 // skirt along the trail and above climbable rocks. Preserve height
 // variation across each shoot, including the wind flex at its tip.
 const pos=foliage.geometry.attributes.position
 const {track}=s.soil
 for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>5.2)continue
    const stag=1-smooth(track.gap(x,z),1.19,1.921)
    const foot=1-smooth(Math.hypot(x+9.07,z-10.31),1.47,2.92)
    const floor=max(3.576-.761*smooth(Math.hypot(x+3.02,z-12.472),1.257,2.713),2.829+.487*foot,s.elevation(x,z)+2.293+stag*1.768)
    const lift=floor-y
    pos.setY(i,y+.5*(lift+sqrt(lift*lift+.097)))
 }
 foliage.geometry.computeVertexNormals()
 foliage.geometry.computeBoundingSphere()
 occlude(foliage.geometry,pads)
 foliage.geometry.computeBoundingBox()
 foliage.userData.windRange=.221;foliage.name='金桂 · 翠云'
 const bounds=foliage.geometry.boundingBox.clone().applyMatrix4(p.matrixWorld).expandByScalar(.217)
 w.stageCells.push({o:foliage,bounds,reflect:false})
 s.soil.texture.needsUpdate=true
}
