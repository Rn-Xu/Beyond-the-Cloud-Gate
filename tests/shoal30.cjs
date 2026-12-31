// Reproduce real-time vertex movement, lane choice, turning, disturbance and
// drifting roots. Report every incursion, grouped by obstacle and path.
// Each stem segment is tested as the enclosing tapered sweep. Test long
// mode uses all high tier vertices at intervals along the normal paths.
const T=require('three')
const {padData,sideOfPool,lane,scaledCarp,brocadeAt,smooth,damp,vec,bed}=require('./poolsource30.cjs')
const args=process.argv.slice(2),has=s=>args.includes('--'+s)
const long=has('long'),check=has('check'),stress=has('stress'),fast=has('fast')
const compact=has('mobile'),fps=60,q=fast?2:0,hz=fast?9:long?6:12
const {sin,cos,hypot,abs,min,max,sqrt}=Math
const matrix=new T.Matrix4(),rotation=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ'),scale=vec(),v=vec()
const parts=new Map()
function profile(id){
 if(parts.has(id))return parts.get(id)
 const g=scaledCarp(id,q),P=g.attributes.position,A=g.attributes.atlas
 const surface=[]
 const cells=new Set()
 for(let i=0;i<P.count;i++){
    const p=vec().fromBufferAttribute(P,i),k=A.getX(i)
    if(!long&&!fast){
       const tag=Math.round(p.x*37)+Math.round(p.y*37)*100+Math.round(p.z*37)*10000
       if(cells.has(tag))continue
       cells.add(tag)
    }
    p.kind=k;surface.push(p)
 }
 parts.set(id,surface)
 return surface
}
const rows=compact?14:24
function stems(){
 return padData().filter(a=>a.z>.303).map(a=>{
   const curve=new T.CatmullRomCurve3(a.trace.map(x=>vec(...x)))
   curve.arcLengthDivisions=rows*6+a.trace.length*3
   const pts=curve.getSpacedPoints(rows),k=a.r**.636
   a.rod=pts.map((p,i)=>({x:p.x,y:p.y,z:p.z,X:p.x,Z:p.z,m:smooth(p.y,a.low,a.endY-.003),r:k*(a.foot+(a.tip-a.foot)*i/rows)}))
   a.lowest=a.rod[0].y;a.inv=rows/(a.endY-a.lowest)
   return a
 })
}
function update(a,px,pz){
 const x=a.x-px,z=a.z-pz,dist=hypot(x,z)
 const push=a.limit*(1-smooth(dist,.174,.679+a.r))/max(.061,dist)
 a.dx=damp(a.dx,x*push,6.1,1/fps);a.dz=damp(a.dz,z*push,6.1,1/fps)
 for(const p of a.rod){p.X=p.x+p.m*a.dx;p.Z=p.z+p.m*a.dz}
}
let samples=0,fishFrames=0,total=0,bad=0
const tally={}
function trial(name,d,visitor,time,start){
 const side=sideOfPool(d,compact),plants=stems()
 const pos=vec(-86,6,-54),event={},near={},hits={}
 let minDist=9,between=9,margin=9,maxRate=0,peakTurn=0
 let px=0,pz=0,now=0,who=0,n=0
 let last=null
 function stat(label,gap,item=-1,at=0){
   if(gap<0){
      hits[label]=(hits[label]||0)+1
      if(item>=0)event[item]=(event[item]||0)+1
   }
   if(near[label]==null||near[label]>gap){
      near[label]=gap
      if(label==='stem'&&gap<0)last=[+now.toFixed(3),who,item,...v.toArray().map(e=>+e.toFixed(3)),at]
   }
 }
 for(let step=0;step<=time*fps;step++){
    const t=step/fps
    now=start+t
    const [X,Z,wanted,velocity]=visitor?visitor(t):[0,0,0,0]
    px=X*d;pz=Z
    pos.x=px-86;pos.z=pz-54
    side.awake=!!visitor
    lane(side,pos,now,1/fps,wanted,velocity)
    if(visitor)for(let a of plants)update(a,px,pz)
    for(let f of side.swimmers){
       if(f.previous){
          maxRate=max(maxRate,f.previous.distanceTo(f.output)*fps)
          const angle=f.heading-f.lastYaw
          peakTurn=max(peakTurn,abs(Math.atan2(sin(angle),cos(angle)))*fps)
       }
       ;(f.previous??=vec()).copy(f.output);f.lastYaw=f.heading
       for(const b of side.swimmers)if(b!==f){
          between=min(between,b.output.distanceTo(f.output))
          margin=min(margin,hypot(f.px-b.px,f.pz-b.pz)-.392*(f.scale+b.scale))
       }
    }
    if(step%Math.floor(fps/hz))continue
    for(const f of side.swimmers){
       who=f.id;n++
       const {output:o}=f
       matrix.compose(o,rotation.setFromEuler(angles.set(f.pitch,f.heading,f.roll)),scale.setScalar(f.scale))
       const subjects=plants.filter(a=>(o.x-a.x)**2+(o.z-a.z)**2<.82**2)
       const close=visitor&&hypot(o.x-px,o.z-pz)<1.46
       const nearShore=hypot(o.x,o.z+1.31)>5.77
       for(const p of profile(f.id)){
          const {x,y,z}=brocadeAt(p,f.wave,p.kind,v).applyMatrix4(matrix)
          const u=abs(x)
          stat('surface',.109-y)
          stat('bed',y-(nearShore?bed(2,x,z):-.635))
          if(u<3.16&&z<1.921)stat('pier',sqrt((u-2.429)**2+(z-1.088)**2)-.308)
          if(z>2.926&&u<4.16){
             const j=max(0,min(6,Math.floor((u-1.518)/.331)))
             stat('step',max(u-3.841,3.44-z,y-(.544-.182*j)))
          }
          if(close)stat('visitor',sqrt((x-px)**2+(z-pz)**2)-.164)
          for(const a of subjects){
             if(abs(x-a.x)>.41||abs(z-a.z)>.41)continue
             let i=max(0,min(rows-1,Math.floor((y-a.lowest)*a.inv)))
             const b=a.rod
             while(i<rows-1&&y>b[i+1].y)i++
             while(i>0&&y<b[i].y)i--
             let gap=.63
             for(let h=max(0,i-1);h<=min(rows-1,i+1);h++){
                const q=b[h],r=b[h+1],ax=x-q.X,ay=y-q.y,az=z-q.Z
                const dx=r.X-q.X,dy=r.y-q.y,dz=r.Z-q.Z
                const m=max(0,min(1,(ax*dx+ay*dy+az*dz)/(dx*dx+dy*dy+dz*dz)))
                const len=sqrt((ax-dx*m)**2+(ay-dy*m)**2+(az-dz*m)**2)-q.r
                gap=min(gap,len)
             }
             stat('stem',gap,a.i,p.kind)
          }
          samples++
       }
    }
 }
 stat("school",margin)
 total++
 if(Object.keys(hits).length)bad++
 fishFrames+=n
 for(const [key,val] of Object.entries(near))tally[key]=min(tally[key]??10,+val.toFixed(5))
 const mm=Object.entries(near).map(([k,d])=>k+' '+(d*1000).toFixed(1)).join(' ')
 if(!has('quiet')||Object.keys(hits).length)console.log(name,d,n,mm,'fish',between.toFixed(2),'speed',maxRate.toFixed(2),'turn',peakTurn.toFixed(2),JSON.stringify(hits),JSON.stringify(event),last?.join(' ')||'')
}
for(const d of [-1,1]){
 trial('orbit',d,null,long?38:20,.01)
 for(let s=0;s<(long?4:2);s++){
    trial('steps'+s,d,t=>[min(4.227,3.32+1.35*t),4.178,+(t>.775&&t<6.86),t<.675?1.35:0],9,.73+4.72*s)
 }
 if(stress){
    for(let z of [1.64,2.356,3.028]){
       trial('cross'+z,d,t=>[4+1.57*sin((t-1)*1.65),z,0,2.59*abs(cos((t-1)*1.65))],10,z*2)
    }
    for(let i=0;i<12;i++){
       const a=i*Math.PI/6
       trial('still'+i,d,t=>[3.992+1.221*sin(a),2.292+.853*cos(a),+(t>1&&t<4.9),0],7,i*.767+.271)
    }
 }
}
console.log({q,compact,total,bad,fishFrames,samples,mins:tally})
if(check&&bad)throw Error('Negative clearance. Review named paths.')
