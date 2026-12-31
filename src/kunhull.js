
// 游衡 · 胎体。Station values in metres. A single lathed chart runs from
// the flattened brow to the peduncle. The ventral pleats, folded lips,
// eyelids and saddle are all laid out using this same deformable chart.
import {PI,tau,half,sin,cos,sqrt,exp,abs,max,min,clamp,smooth,lerp,col,surface,WHITE,vec} from './base'
import {plume} from './kunplume'
import {weld} from './craft'
import {ramp} from './carving'

export const bow=4.384,stern=-5.416,Zeye=3.104,Aeye=1.292
export const g=(d,w)=>exp(-d*d/(w*w))
const knots=[
 // z    beam   depth   rise
 [stern,.0,.0,-.039],[-5.14,.261,.102,-.026],[-4.856,.393,.157,-.01],
 [-4.44,.367,.238,-.022],[-3.962,.419,.329,-.044],[-3.351,.579,.498,-.02],
 [-2.665,.815,.733,.095],[-1.856,1.171,1.052,.128],[-.917,1.539,1.269,.111],
 [0,1.681,1.336,.074],[.735,1.728,1.327,.052],[1.465,1.745,1.278,.008],
 [2.297,1.703,1.145,-.009],[2.977,1.549,1.012,-.026],[3.528,1.318,.831,-.048],
 [3.959,.986,.641,-.113],[4.186,.697,.471,-.193],[4.321,.409,.293,-.269],
 [4.374,.166,.121,-.305],[bow,0,0,-.312]]
// Unroll the poles before interpolation. This avoids flats where the
// interval between two stations becomes small compared to the radius.
const zp=z=>z< -5?-5+2*sqrt(.416)*(sqrt(max(0,z-stern))-sqrt(.416)):z<3?z:3+2*sqrt(bow-3)*(sqrt(bow-3)-sqrt(max(0,bow-z)))
const knots0=knots.map(([z,...p])=>[zp(z),...p])
const slopes=knots0.map(([q,...row],i)=>{
 const prev=knots0[max(0,i-1)],next=knots0[min(i+1,knots0.length-1)]
 return row.map((y,j)=>{
   const left=(y-prev[j+1])/(q-prev[0]),right=(next[j+1]-y)/(next[0]-q)
   return i===0?right:i===knots0.length-1?left:left*right<=0?0:2*left*right/(left+right)
 })
})
export function rib(z){
 let q=zp(z),i=0
 while(i<knots.length-2&&q>knots0[i+1][0])i++
 const a=knots0[i],b=knots0[i+1],c=slopes[i],d=slopes[i+1]
 const h=b[0]-a[0],u=clamp((q-a[0])/h),v=u*u*(3-2*u),p=u*(1-u)*h
 const value=k=>lerp(a[k+1],b[k+1],v)+p*((1-u)*c[k]-u*d[k])
 return [value(0),value(1),value(2)]
}
export const seam=(z,r=rib(z))=>{
 const target=-.124-.188*smooth(z,1.986,3.692)
 return z<1.846?1.672:Math.acos(clamp((target-r[2])/max(.003,r[1]),-.8,.8))
}
const flush=z=>smooth(z,1.915,2.221)
const flute=(z,a)=>((PI-a)*9.42-.029*sin(2.831*z))*(1-.093*g(z-1,2.03))
function skinPoint(z,a,h=0,r=rib(z)){
 const [rx,ry,y0]=r,theta=abs(a),s=sin(a),c=cos(a)
 const cap=smooth(rx,.014,.711)
 const L=seam(z,r),lip=theta-L,t=flush(z)
 const pad=g(z-3.86,1.043),chin=g(theta-2.416,.547)*g(z-3.222,.843)
 const cheek=g(z-2.164,.808)*g(theta-1.394,.222)
 const orbit=g(z-Zeye,.438)*g(theta-Aeye,.228)
 const temple=g(z-Zeye+.154,.471)*g(theta-Aeye+.262,.174)
 const breast=g(z-1.084,2.624)*(1-smooth(z,3.528,4.265))*smooth(theta,1.989,2.295)
 const line=flute(z,theta)
 const folds=(.0191-.033*g(cos(line*PI),.31))*breast
 const mouth=t*(.035*g(lip+.121,.102)+.033*g(lip-.117,.094))
 const skin=cap*(folds+mouth+.043*cheek+.021*temple+.024*chin-.066*orbit)+h
 const jowl=.074*g(theta-2.046,.498)*pad-.038*g(theta-.414,.55)*pad
 const x=(rx+skin+cap*jowl)*s
 const y=y0+(ry+skin)*c+cap*(.053*pad*g(theta-.94,.594)-.028*chin-.021*cheek)
 return [x,y,z]
}
// The mouth is a fold in the hull, including the pole at the very front.
// Work in metres rather than meridian angles for a consistent edge width
// as the last rings converge. This chart also moves all attached details.
function lipForm(p,z,a,r,h=0){
 if(z<1.964)return p
 const [x,y]=p
 const center=skinPoint(z,seam(z,r),0,r)[1]
 const t=y-center,dist=abs(t)
 if(dist>.332||abs(a)<1.11&&z<3.88)return p
 const amount=smooth(z,1.964,2.882)
 const outside=smooth(z,3.768,4.183)
 const socket=(1-smooth(abs(z-3.706),.152,.323))*.787
 const q=amount*(1-smooth(dist,.139,.326))
 // Raised commissures, upper roll, dark sulcus and a second softer
 // lower volume. Use a forward normal at the tip instead of a tube cap.
 const lift=.056*g(z-3.073,.417)+outside*(-.015+.046*smooth(abs(x),.036,.782))
 const profile=.0147*g(t-.022,.015)+.0121*g(t+.026,.022)-.0157*g(t,.0116)
 const lobe=.0173*g(t+.107,.067)-.006*g(t-.058,.025)
 const raise=q*(profile+(1-socket)*lobe)
 const forward=max(0,(z-2.419)*.73)
 const inv=1/max(.051,sqrt(x*x+forward*forward))
 p[0]+=x*inv*raise
 p[1]+=q*(lift*(1-socket)*g(t,.139)-.129*raise)
 p[2]+=forward*inv*raise
 return p
}
export function surfacePoint(z,a,h=0,r=rib(z)){
 const p=lipForm(skinPoint(z,a,h,r),z,a,r,h)
 p[2]+=plume(p[0],p[1],z)
 return p
}
const cleft=col(0x202138),mucosa=col(0x81524a),muzzle=col(0x226778)
const coral=col(0xc38a62),wax=col(0xffdeaa),salt=col(0xeee3ce)
function mouthDye(c,z,a){
 if(z<1.964)return c
 const r=rib(z),[x,y]=skinPoint(z,a,0,r),center=skinPoint(z,seam(z,r),0,r)[1]
 const t=y-center,d=abs(t)
 if(d>.423)return c
 const w=smooth(z,1.964,2.882)
 const q=w*(1-smooth(d,.078,.182))
 const v=.974+.026*sin(27*x+15*z)+.031*cos(77*x-31*z)
 const all=col().copy(muzzle)
 all.lerp(cleft,.51*g(t-.033,.049))
 all.lerp(salt,1-smooth(t,-.103,-.004))
 all.lerp(wax,.738*g(t+.033,.031))
 all.lerp(coral,.698*g(t+.015,.01))
 all.lerp(mucosa,.884*g(t+.008,.011))
 all.lerp(cleft,.99*g(t,.012))
 all.lerp(pearl,.211*g(t-.024,.009))
 const belly=smooth(-t,.031,.078)*(1-smooth(-t,.099,.172))
 all.multiplyScalar(v*(1-.146*belly))
 return c.lerp(all,q)
}
const dorsal=ramp([0x101b42,0x172e5b,0x21537a,0x23768b,0x348990,0x89bdba,0xd3dfce,0xf8edcd])
const dark=col(0x091930),apricot=col(0xae7359),chin=col(0xf1dac0),pearl=col(0xaaddce)
export function colorPlate(z,a){
 const theta=abs(a),L=seam(z),lip=theta-L,t=flush(z)
 const eye=g(z-Zeye,.418)*g(theta-Aeye,.223)
 const mark=g(z-2.563,.738)*g(theta-1.466,.104)
 const r1=sin(5.493*a-2.914*z+sin(2.436*a+3.617*z))
 const r2=cos(21.074*a+2.864*z+.866*r1)
 const r3=cos(24.2*a-7.656*z)*cos(11.556*a+4.617*z)
 const scale=.088*r1+.061*r2+.048*r3
 const star=.199*g(theta-.767,.279)*g(z+1.926,2.096)
 const border=L+.106+.044*sin(8.17*z+theta*5.87)+.031*sin(13.123*z)+.022*r3
 const ink=.071+.375*theta/1.574+star+.14*scale
 const foamy=smooth(theta,border-.253,border+.162)
 const tone=lerp(ink,.929+.053*r2,foamy)
 const c=dorsal(tone,.912+scale)
 c.lerp(pearl,.578*mark)
 c.lerp(chin,g(z-2.939,.833)*smooth(lip,.117,.339)*.516)
 const pleat=cos(flute(z,theta)*PI)
 const chest=smooth(theta,2.047,2.316)*g(z-1.253,2.658)*(1-smooth(z,3.66,4.18))
 c.multiplyScalar(1-.454*eye-(.385*g(pleat,.257)-.063*pleat*pleat)*chest)
 c.lerp(apricot,.37*g(lip-.065,.068)*t)
 c.lerp(dark,.914*g(lip,.042)*t)
 // Bring pigmentation across the pole in physical space. Otherwise
 // meridians form a dark star at the end of the muzzle.
 if(z>3.268){
    const y=surfacePoint(z,a)[1]
    const boundary=.312+y
    const pigment=col(0x26808b).lerp(col(0x183767),smooth(boundary,.066,.879))
      .lerp(col(0xf9ecd7),1-smooth(boundary,-.101,.001))
      .lerp(dark,.885*g(boundary,.031))
    c.lerp(pigment.multiplyScalar(.973+scale*.531),smooth(z,3.276,4.311))
 }
 // Contact shade from the two real cloth panels and raised saddle.
 const strap=.744+.234*cos(theta*1.364)
 const band=g(z-.057,strap)*smooth(1.862-theta,0,.181)
 return mouthDye(c,z,a).multiplyScalar(1-.56*band)
}
// Matched rectangular openings in the existing hull grid. Keep the first
// two rings around each aperture at every detail level. The cut edge and
// its matching filament use identical float32 positions, normals and tint.
// Extra meridians run inside the gap between the two sockets. Their
// parameter space shifts with the real lip line. Outside the sockets
// the extra samples fan out towards the poles and the belly.
export function muzzleGrid(small){
 const front=small?[0,.099,.209,.353,.549,.801,1.17,1.672]:[0,.124,.251,.389,.56,.781,1.047,1.427,1.904,2.531,3.27]
 const extra=front.length-(small?2:4)
 const m0=small?132:204,n0=small?124:208,m=m0+extra
 const more=small?10:12,top=small?36:60,end=small?39:65
 const weights=small?[-1,-.814,-.62,-.434,-.286,-.138,0,.132,.261,.422,.559,.693,.855,1]
  :[-1,-.852,-.717,-.574,-.449,-.344,-.245,-.155,-.078,0,.098,.192,.288,.419,.545,.691,.849,1]
 const n=n0+2*more
 const offset=A=>A>=end?A+more:A
 const near=top*tau/n0,far=end*tau/n0
 function make(z,r){
    const L=seam(z,r)
    const expand=clamp(.0575/max(.042,r[1]),.043,.497)
    const blend=smooth(z,3.353,3.567)*(1-smooth(z,3.863,4.064))
    const A=lerp(L-expand,near,blend),B=lerp(L+expand,far,blend)
    const activity=smooth(z,1.146,2.539)
    return i=>{
       const s=Math.sign(i-n/2),k=abs(i-n/2)
       const w=weights[k-top]
       let t=k<top?A*k/top:k>more+end?B+(PI-B)*(k-more-end)/(.5*n0-end)
              :L+(w<0?L-A:B-L)*w
       t=lerp(tau*k/n,t,activity)
       // Place alternating samples exactly at the bases of the seven
       // deepest throat flutes. Otherwise the shallow troughs alias into
       // disconnected dots as the density changes around the cheeks.
       const j=n/2-k,unit=small?2:4,count=unit*7,back=small?18:30
       if(j>0){
          const stria=smooth(z,-2.236,-.918)*(1-smooth(z,3.731,4.251))
          const row=l=>PI-(l/unit/(1-.093*g(z-1,2.03))+.029*sin(2.831*z))/9.42
          // Allow the last fold to broaden over the midriff. Where the
          // facial grid relaxes to uniform spacing, distribute the deficit
          // all the way to the shoulder rather than reversing two rows.
          const edge=lerp(PI-back*tau/n,PI-(PI-B)*back/(.5*n0-end),activity)
          const offset=min(0,row(count)-(back-count)*(small?.037:.018)-edge)
          if(j>=back)t+=offset*stria*smooth(n/2-j,0,n/2-back)
          else{
             const goal=j<=count?row(j):lerp(row(count),edge+offset,(j-count)/(back-count))
             t=lerp(t,goal,stria)
          }
       }
       return s*t
    }
 }
 return {n,n0,m,m0,more,top,end,offset,make,front,extra}
}
export function cheekPorts(small){
 const {n,n0,m0,extra,offset}=muzzleGrid(small),result=[]
 for(let d of [-1,1])for(let low of [false,true]){
    const z=low?3.692:3.716,a=seam(z)+(low?.192:-.173)
    const cx=n0*(.5+a/tau),cy=extra+m0/PI*Math.acos(1-2*(bow-z)/(bow-stern))
    let x0=Math.round(cx-(low?.133:.164)*n0/tau),x1=Math.round(cx+.129*n0/tau)
    if(!low)x1=min(x1,Math.floor(n0*(.5+(seam(z)-.068)/tau)))
    const phase=v=>n/2+offset(v-n0/2)
    x0=phase(x0);x1=phase(x1)
    const k=(low?2.917:3.362)*m0/204,y0=Math.round(cy-k),y1=Math.round(cy+k),j0=Math.round(cy)
    const boundary=[],at=(i,j)=>(d===1?i:n-i)+j*(n+1)
    const list=(i,j)=>boundary.push({id:at(i,j),A:(i-n/2-(low?(n-n0)/2:0))*tau/n0})
    for(let j=j0;j>y0;j--)list(x0,j)
    for(let i=x0;i<x1;i++)list(i,y0)
    for(let j=y0;j<y1;j++)list(x1,j)
    for(let i=x1;i>x0;i--)list(i,y1)
    for(let j=y1;j>j0;j--)list(x0,j)
    result.push({d,low,z,a,boundary,x0:d===1?x0:n-x1,x1:d===1?x1:n-x0,y0,y1})
 }
 return result
}
function cutPorts(body,b,n,ports){
 const edge=new Set(),keep=new Set()
 for(const port of ports){
    const {boundary,x0,x1,y0,y1}=port
    for(const q of boundary){
       q.p=vec().fromBufferAttribute(body.attributes.position,q.id).toArray()
       q.n=vec().fromBufferAttribute(body.attributes.normal,q.id).toArray()
       q.c=col().fromBufferAttribute(body.attributes.color,q.id)
       q.Z=q.p[2]
    }
    for(let j=y0-3;j<=y1+3;j++)for(let i=x0-3;i<=x1+3;i++){
       const p=i+j*(n+1)
       if(i>=x0&&i<x1&&j>=y0&&j<y1)edge.add(p)
       keep.add(b.n+p)
    }
 }
 const a=body.index.array,tri=[]
 for(let i=0;i<a.length;i+=3){
    const row=Math.floor(min(a[i],a[i+1],a[i+2])/(n+1))
    const col=min(a[i]%(n+1),a[i+1]%(n+1),a[i+2]%(n+1))
    if(!edge.has(row*(n+1)+col))tri.push(a[i],a[i+1],a[i+2])
 }
 b.edges=Array.from(keep)
 body.setIndex(tri)
}

export function bodySkin(b,small,ports){
 const map=muzzleGrid(small),{n,m}=map
 const ribs=Array.from({length:m+1},(_,j)=>{
    const v=(map.front[j]??j-map.extra)/map.m0
    const z=j===0?bow:j===m?stern:lerp(bow,stern,.5-.5*cos(PI*v))
    const r=rib(z)
    return {z,r,angle:map.make(z,r)}
 })
 const body=surface(n,m,(u,v,i,j)=>{
    const {z,r,angle}=ribs[j],a=angle(i)
    return [...surfacePoint(z,a,0,r),a/tau+.5,v,colorPlate(z,a)]
 },true)
 const idx=body.index.array,tri=[]
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    let p=6*(j*n+i)
    if(j>0)tri.push(idx[p],idx[p+1],idx[p+2])
    if(j<m-1)tri.push(idx[p+3],idx[p+4],idx[p+5])
 }
 body.setIndex(tri)
 body.computeVertexNormals()
 const N=body.attributes.normal
 if(N.getY((m>>1)*(n+1)+n/2)<0){
    for(let i=0;i<tri.length;i+=3)[tri[i+1],tri[i+2]]=[tri[i+2],tri[i+1]]
    body.setIndex(tri);body.computeVertexNormals()
 }
 for(let i=0;i<=n;i++){N.setXYZ(i,0,0,1);N.setXYZ(m*(n+1)+i,0,0,-1)}
 if(ports)cutPorts(body,b,n,ports)
 b.add(weld(body,n),WHITE,1.25)
}

// Collapse complete rows and columns instead of restoring isolated vertices
// after decimation. A point-wise lock folds neighbouring strips over a port.
// Keep all four port rims and resolve each pole to one actual vertex.
export function hullDistance(small,ports){
 const {n,m,extra,n0,top,end,more}=muzzleGrid(small)
 const retain=(limit,step,extras)=>{
    const marks=new Set([0,limit,...extras])
    for(let k=0;k<limit;k+=step)marks.add(k)
    const key=Array.from(marks).filter(q=>q>=0&&q<=limit).sort((a,b)=>a-b)
    let i=0
    return Array.from({length:limit+1},(_,v)=>{
       if(i<key.length-1&&2*v>=key[i]+key[i+1])i++
       return key[i]
    })
 }
 return (map,level)=>{
    const J=[1,3,5,extra+1,extra+3,m-1],I=[0]
    for(const p of ports){
       for(let i=p.x0-2;i<=p.x1+2;i++)I.push(abs(i-n/2))
       for(let j=p.y0-2;j<=p.y1+2;j++)J.push(j)
    }
    for(let x=top;x<=end+more;x++)I.push(x)
    // At a distance the throat keeps the ridges between the furrows.
    const period=small?2:4
    for(let k=0;k<7;k++){
       I.push(n/2-period*k)
       if(!level)I.push(n/2-period*(k+.5))
    }
    const cols=retain(n/2,level?4:2,I),rows=retain(m,level?4:2,J)
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const y=rows[j],x=n/2+Math.sign(i-n/2)*cols[abs(i-n/2)]
       map[j*(n+1)+i]=y*(n+1)+(y===0||y===m?0:x)
    }
    return map
 }
}


