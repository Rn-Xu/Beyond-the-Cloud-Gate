import {T,gridNormals,PI,tau,sin,cos,abs,min,max,sqrt,clamp,lerp,smooth,vec,col,group,mesh,flat,lit,Batch,WHITE} from './base'
import {leafRelief} from './craft'
import {bracer} from './armlet'
import {wovenSleeve} from './brocade'

// A raised lotus in couched gold thread. Transfer each stitch to the same
// triangle of the palm on every update, even as individual fingers flex.
function embroidery(root,main,palm,points){
 const pieces=new Batch(),shade=main?0x194458:0x742937,inlay=main?0x69fcfa:0xffab4a
 const pt=(x,y,h=0)=>[x,y,h]
 for(const d of [-1,1]){
   pieces.tube(gold,[[d*.874,.276,0],[d*.753,.32,0],[d*.621,.39,0],[d*.357,.419,0],[0,.313,0]],.009,14,5,.003)
   pieces.tube(cream,[[0,.298,0],[.285*d,.346,0],[.576*d,.326,0],[.855*d,.209,0]],.0054,14,4)
   leafRelief(pieces,pt,[.056*d,.426],[.726*d,.689],.045,[shade,gold,cream],.051*d,11,.003)
   leafRelief(pieces,pt,[.058*d,.434],[.391*d,.767],.039,[gold,shade,cream],.061*d,9,.004)
   pieces.tube(cream,[[.183*d,.662,0],[d*.304,.723,0],[d*.439,.736,0],[d*.527,.711,0]],.0059,10,4,.004)
   pieces.tube(gold,[[d*.843,.38,0],[d*.729,.412,0],[d*.561,.434,0],[d*.547,.47,0],[d*.692,.48,0],[d*.731,.446,0],[d*.638,.451,0]],.0074,16,4)
 }
 leafRelief(pieces,pt,[0,.397],[0,.814],.081,[shade,shade,gold],0,15,.003)
 pieces.egg(gold,0,.41,.006,.154,.078,.016,0,17)
 pieces.egg(shade,0,.41,.016,.133,.068,.016,0,15)
 pieces.egg(inlay,0,.41,.024,.103,.052,.025,0,14)
 pieces.egg(WHITE,-.036,.427,.046,.024,.013,.006,0,8)
 const data=pieces.geo(),pos=data.attributes.position.setUsage(T.DynamicDrawUsage)
 data.attributes.normal.setUsage(T.DynamicDrawUsage)
 const weights=new Float64Array(pos.count*7),N=palm.n
 for(let k=0;k<pos.count;k++){
   const u=Math.acos(clamp(pos.getX(k),-.987,.987))/tau
   const angle=(main?1-u:u)*N,along=pos.getY(k)*palm.rows
   const i=Math.floor(angle),j=Math.floor(along),x=angle-i,y=along-j
   const a=palm.base+j*N+i,b=palm.base+j*N+((i+1)%N)
   const h=.00048+pos.getZ(k)*.039
   weights.set(x+y<=1?[a,b,a+N,1-x-y,x,y,h]:[b+N,a+N,b,x+y-1,1-x,1-y,h],7*k)
 }
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,specular:0x9e8054,shininess:36,transparent:true,opacity:.986})
 const gem=mesh(root,data,m)
 gem.frustumCulled=false;gem.renderOrder=3
 const src=points.array,dst=pos.array,sgn=main?-1:1
 return function update(normal){
    for(let i=0,j=0;i<weights.length;i+=7,j+=3){
       const a=3*weights[i],b=3*weights[i+1],c=3*weights[i+2]
       const r=weights[i+3],s=weights[i+4],t=weights[i+5],h=sgn*weights[i+6]
       dst[j]=src[a]*r+src[b]*s+src[c]*t+normal.x*h
       dst[j+1]=src[a+1]*r+src[b+1]*s+src[c+1]*t+normal.y*h
       dst[j+2]=src[a+2]*r+src[b+2]*s+src[c+2]*t+normal.z*h
    }
    pos.needsUpdate=true;gridNormals(data,true)
 }
}

// WebXR hands are tracked in local-floor metres. Name the joints explicitly:
// dropping a pose must never connect the preceding fingertip to a new finger.
const digits=['thumb','index-finger','middle-finger','ring-finger','pinky-finger']
const names=['wrist',...digits.flatMap((digit,k)=>['metacarpal','phalanx-proximal',...(k?['phalanx-intermediate']:[]),'phalanx-distal','tip'].map(n=>digit+'-'+n))]
const keys=new Map(names.map((s,i)=>[s,i]))
const gold=0xe9b966,cream=0xffedac,bronze=0x835632
const sections=[-.661,-.469,-.288,-.146,0,.14,.252,.293,.345,.41,.464,.503,.679,.857,1,1.158,1.34,1.607,1.816,1.976,2.112,2.36,2.58,2.773,2.912,3,3.116,3.221,3.286,3.31]

export function spiritHand(tracked,main){
 const root=group(tracked),cuff=bracer(root,main)
 root.name=main?'青霄 · 右手':'流金 · 左手'
 root.visible=false
 const joints=names.map(()=>vec()),radius=new Float32Array(names.length),seen=new Uint8Array(names.length)
 const pos=[],rgb=[],tri=[]
 const jade=main?0x1b7e86:0xb4552d,pale=main?0x92ede5:0xffdfa2,velvet=main?0x153854:0x682537
 // Build the indexed topology once. Only the wrist and the roots of
 // the sleeve have an open boundary, both underneath the brass cuff.
 function tube(n,rows,color,closed=false){
    const base=pos.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
       pos.push(0,0,0)
       const c=color(j/rows,i/n,j)
       rgb.push(c.r,c.g,c.b)
       if(j===rows)continue
       const a=base+j*n+i,b=base+j*n+(i+1)%n
       if(closed===1&&j===0)tri.push(base,a+n,b+n)
       else if(closed&&j===rows-1)tri.push(a,base+rows*n,b)
       else tri.push(a,a+n,b,b,a+n,b+n)
    }
    return {n,rows,base}
 }
 const palm=tube(38,16,(t,u,j)=>{
    const side=abs(cos(u*tau))
    const hue=col(velvet).lerp(col(jade),smooth(t,.07,.79)).lerp(col(pale),.254*smooth(t,.42,1))
    const trim=1-smooth(abs(t-.239-.224*side),.009,.053)
    return hue.lerp(col(gold),trim*.91).multiplyScalar(.884+.139*sin(8*PI*u)**2)
 })
 const tips=digits.map((s,k)=>{
   const start=k===0?0:4
   const item=tube(20,sections.length-start-1,(t,u,j)=>{
      const i=j+start,f=sections[i]
      const base=col(jade).lerp(col(pale),.123+.596*clamp(f/3)**1.64)
      if(k===1||k===3){
         if(i===6||i===11)return col(velvet)
         if(i===7||i===10)return col(gold)
         if(i===8||i===9)return col(cream)
      }
      return base.multiplyScalar(.94+.069*cos(u*tau*3)-.246*(1-smooth(abs(f-1),0,.21))-.161*(1-smooth(abs(f-1.93),0,.15)))
   },k===0?1:2)
   item.start=start
   return item
 })
 // Stitch the metacarpal row into four open loops. The dorsal and palmar
 // patches share their border across each finger web. A flexing finger
 // cannot unveil the old cap or a second layer beneath the knuckle.
 const webStart=tri.length
 for(const d of [-1,1]){
    const hand=n=>palm.base+palm.rows*palm.n+(d*n+palm.n)%palm.n
    const base=(k,i)=>tips[k+1].base+(d*i+20)%20
    const face=(a,b,c)=>d>0?tri.push(a,b,c):tri.push(a,c,b)
    for(let k=0;k<4;k++){
       let i=0,j=0
       while(i<4||j<10){
          const a=hand(k*5+i),b=base(k,j)
          if(j===10||i<4&&10*(i+.5)<4*(j+.5))face(a,b,hand(k*5+(++i)))
          else face(a,b,base(k,++j))
       }
       if(k!==3){
          const m=5*k+4
          face(hand(m),base(k,10),hand(m+1))
          face(hand(m+1),base(k,10),base(k+1,0))
       }
    }
 }
 const webEnd=tri.length
 const sleeve=tube(48,36,(t,u)=>{
    const base=col(velvet).lerp(col(jade),.11+.271*(1-t))
    return base.multiplyScalar(.837+.131*cos(8*tau*u-.74*t))
 })
 const geo=new T.BufferGeometry()
 const points=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',points)
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(tri)
 const silk=lit(WHITE,{vertexColors:true,transparent:true,opacity:.941,shininess:28,specular:main?0x518c83:0xaa7741,emissive:main?0x0b242e:0x33160b,side:T.FrontSide})
 const touch=wovenSleeve(geo,sleeve,silk,tips,sections,main)
 const skin=mesh(root,geo,silk)
 skin.frustumCulled=false;skin.renderOrder=2
 const thread=embroidery(root,main,palm,points)
 const xAxis=vec(),up=vec(),normal=vec(),datum=vec(),A=vec(),B=vec(),C=vec(),P=vec(),side=vec(),lift=vec(),tmp=vec(),dir=vec()
 const basis=new T.Matrix4(),roll=vec()
 // Cache the loom pattern, never an approximation to a tracked joint.
 // Double precision here keeps the same final Float32 coordinates when
 // the hand is rigged for either eye, including the metallic edging.
 const ring=Array.from({length:20},(_,i)=>[cos(tau*i/20),sin(tau*i/20)])
 const folds=new Float64Array(2*(sleeve.rows+1)*sleeve.n)
 for(let j=0,k=0;j<=sleeve.rows;j++)for(let i=0;i<sleeve.n;i++){
    const t=j/sleeve.rows,a=i*tau/sleeve.n
    const shape=(1+.069*sin(8*a-t*1.183)+.046*sin(5*a+t*4.3))*(1-.999*smooth(t,.931,1))
    // Separate polar angles are used below to preserve the order of
    // the winding and the flattened cross section of the lower arm.
    folds[k++]=shape*cos(a)
    folds[k++]=shape*sin(a)*.911
 }
 const palms=Array.from({length:palm.n},(_,i)=>{
    const a=tau*i/palm.n,halfSpan=palm.n/2
    const f=i<=halfSpan?i:palm.n-i,m=Math.floor(f/5),z=(f-m*5)/2-1
    return {rx:cos(a),rz:sin(a),m,z,fold:sqrt(smooth(min(f,halfSpan-f),0,2.62)),sign:i<=halfSpan?1:-1}
 })
 const shoulder=vec(),wristEnd=vec(),elbow=vec(),p0=vec(),p1=vec(),p2=vec(),p3=vec(),perp=vec(),centre=vec()
 const axis=vec(0,1,0)
 function dress(wrist,s,head,yaw){
    // Head and wrist are tracked. Estimate the elbow with a two-link
    // arm, bent down and out. Never feed the estimate back to WebXR.
    const d=main?1:-1
    shoulder.set(.189*d,-.238,.054).applyAxisAngle(axis,-yaw).add(head)
    wristEnd.copy(wrist).addScaledVector(up,-.049*s)
    dir.subVectors(wristEnd,shoulder)
    const reach=max(.051,dir.length())
    dir.normalize()
    perp.set(d*.485,-1,.257).applyAxisAngle(axis,-yaw)
    perp.addScaledVector(dir,-dir.dot(perp)).normalize()
    const upper=.311,lower=.246
    const centreDist=clamp((reach*reach+upper*upper-lower*lower)/(2*reach),.034,reach*.792)
    const bend=sqrt(max(0,upper*upper-centreDist*centreDist))
    elbow.copy(shoulder).addScaledVector(dir,centreDist).addScaledVector(perp,bend)
    p0.copy(wristEnd)
    p1.copy(wristEnd).addScaledVector(up,-.072*s)
    p2.copy(elbow).lerp(wristEnd,.16).addScaledVector(perp,.017)
    p3.copy(elbow).lerp(shoulder,.128)
    roll.copy(xAxis)
    const path=t=>{
       if(t<=.728){
          const u=t/.728,v=1-u
          centre.copy(p0).multiplyScalar(v*v*v).addScaledVector(p1,3*v*v*u).addScaledVector(p2,3*v*u*u).addScaledVector(p3,u*u*u)
          dir.subVectors(p1,p0).multiplyScalar(v*v)
            .addScaledVector(A.subVectors(p2,p1),2*u*v).addScaledVector(B.subVectors(p3,p2),u*u)
       }else{
          const u=(t-.728)/.272,v=1-u
          C.copy(p3).addScaledVector(B.subVectors(p3,p2),.473)
          centre.copy(p3).multiplyScalar(v*v).addScaledVector(C,2*u*v).addScaledVector(shoulder,u*u)
          dir.subVectors(C,p3).multiplyScalar(v).addScaledVector(B.subVectors(shoulder,C),u)
       }
       if(dir.lengthSq()<1e-7)dir.copy(up).negate()
       dir.normalize()
    }
    for(let j=0;j<=sleeve.rows;j++){
       const t=j/sleeve.rows
       path(t)
       lift.crossVectors(roll,dir)
       if(lift.lengthSq()<.002)lift.crossVectors(normal,dir)
       if(lift.lengthSq()<.002)lift.crossVectors(up,dir)
       lift.normalize();side.crossVectors(dir,lift).normalize();roll.copy(side)
       const r=(.037+.019*smooth(t,.016,.172)+.014*t+.008*sin(PI*t)+.0053*sin(15.73*t)*sin(PI*t))*s
       P.copy(centre);P.y-=smooth(t,0,.417)*.024*(1-.57*t)
       for(let i=0,k=2*j*sleeve.n;i<sleeve.n;i++){
           const x=r*folds[k++],z=r*folds[k++]
           points.setXYZ(sleeve.base+j*sleeve.n+i,P.x+side.x*x+lift.x*z,
              P.y+side.y*x+lift.y*z,P.z+side.z*x+lift.z*z)
       }
    }
 }
 const centreLine=vec(),separator=vec(),end=vec(),start=vec(),knuckle=new Float32Array(4)
 function deform(head,yaw){
    const wrist=joints[0],index=joints[6],pinky=joints[21]
    datum.lerpVectors(joints[11],joints[16],.5)
    const s=clamp((index.distanceTo(pinky)+.636*wrist.distanceTo(datum))/.116,.711,1.311)
    up.subVectors(datum,wrist)
    if(up.lengthSq()<.000076)return false
    up.normalize();xAxis.subVectors(index,pinky)
    normal.crossVectors(xAxis,up)
    if(normal.lengthSq()<.000066)return false
    normal.normalize();xAxis.crossVectors(up,normal).normalize()
    const span=max(.024*s,.5*index.distanceTo(pinky))
    cuff.position.copy(wrist)
    cuff.quaternion.setFromRotationMatrix(basis.makeBasis(xAxis,up,normal))
    cuff.scale.set(s,s,.823*s)
    const row=[index,joints[11],joints[16],pinky]
    start.copy(wrist).addScaledVector(up,-.013)
    for(let k=0;k<4;k++){
       const dist=i=>Math.abs(A.subVectors(row[k],row[i]).dot(xAxis))
       const space=min(k>0?dist(k-1):1,k<3?dist(k+1):1)
       knuckle[k]=clamp(.429*space,.0043*s,.0119*s)
    }
    for(let j=0;j<=palm.rows;j++){
       const t=j/palm.rows
       const thick=(.019+.003*sin(PI*t)-.006*smooth(t,.574,1))*s
       const width=lerp(.0318*s,span+.012*s,smooth(t,.025,.75))
       const transition=smooth(t,.418,1)
       for(let i=0;i<palm.n;i++){
          const {rx,rz,m,z,fold,sign}=palms[i]
          const lip=.0131*s*fold*(1-.117*z*z)
          // Interpolate the length of each column only once. In particular
          // the shortened little-finger column can never double back onto
          // itself as the outer and inner sides meet the final row.
          B.subVectors(row[m],start)
          const along=t*(B.dot(up)-.0167*s)
          const across=lerp(width*rx,B.dot(xAxis)-knuckle[m]*z,transition)
          const height=lerp(thick*rz,B.dot(normal)+sign*lip,transition)
          P.copy(start).addScaledVector(xAxis,across).addScaledVector(up,along).addScaledVector(normal,height)
          points.setXYZ(palm.base+j*palm.n+i,P.x,P.y,P.z)
       }
    }
    // The runtime may report coincident tracked tips. Separate only the
    // rendered finger pads about their shared tangent plane. Interaction,
    // aiming and gesture thresholds still read the unmodified joints.
    const distance=joints[9].distanceTo(joints[4])
    touch.value=1-smooth(distance,.012,.041)
    centreLine.lerpVectors(joints[9],joints[4],.5)
    separator.subVectors(joints[9],joints[4])
    const hold=1-smooth(distance,.009,.0315)
    separator.addScaledVector(A.subVectors(joints[8],joints[3]),.93*hold)
    if(separator.lengthSq()<1e-9)separator.copy(up)
    separator.normalize()
    for(let k=0;k<5;k++){
       const segment=tips[k],id=1+5*k
       const r0=[.01358,.0114,.01125,.01068,.00941][k]*s
       const sign=k===0?-1:1
       const contact=k<2?1-smooth(distance,.0178,.037):0
       const last=joints[id+3]
       const d0=sign*tmp.subVectors(last,centreLine).dot(separator)
       const move=contact*max(0,.604*r0-d0)
       const anchor=id===1?wrist:joints[id-1]
       end.copy(last).addScaledVector(separator,sign*move)
       // The first support is buried in the palm. An oblique bend is
       // rounded over a short piece of the adjoining phalanges instead of
       // shearing the whole knuckle at the reported joint.
       const sample=n=>n<0?anchor:n===3?end:joints[id+n]
       roll.copy(xAxis)
       for(let j=0;j<=segment.rows;j++){
          const f=sections[j+segment.start],m=clamp(Math.floor(f),0,2),u=f-m
          const joint=clamp(Math.round(f),0,2),delta=f-joint
          const a=sample(m),b=sample(m+1)
          const round=joint===0?.295:.246
          if(abs(delta)<round){
             const t=.5+.5*delta/round
             const pivot=sample(joint)
             A.subVectors(pivot,sample(joint-1))
             B.subVectors(sample(joint+1),pivot)
             P.copy(pivot).addScaledVector(A,-round*(1-t)**2).addScaledVector(B,round*t*t)
             dir.lerpVectors(A,B,t)
          }else if(f<0){
             dir.subVectors(sample(0),anchor)
             P.copy(sample(0)).addScaledVector(dir,f)
          }else{
             dir.subVectors(b,a)
             P.lerpVectors(a,b,clamp(u))
          }
          if(dir.lengthSq()<1e-9)dir.copy(up)
          dir.normalize()
          // Rational quadratic fillet through the flexed knuckle. Its
          // curvature stays below the inverse thickness of the glove.
          if(k>0&&f<.67){
             const d=B.subVectors(sample(1),sample(0))
             const length=max(.001,d.length()),cut=min(.0167*s,.557*length)
             d.multiplyScalar(1/length)
             if(f*length<cut){
                const t=.296+.704*f*length/cut,v=1-t
                const c=sqrt(max(.0001,.5+.5*up.dot(d)))
                const scale=cut/(v*v+2*t*v*c+t*t)
                P.copy(sample(0)).addScaledVector(up,-v*v*scale).addScaledVector(d,t*t*scale)
                dir.copy(up).multiplyScalar(v*(t+c*v)).addScaledVector(d,t*(v+c*t)).normalize()
             }
          }
          lift.crossVectors(roll,dir)
          if(lift.lengthSq()<.002)lift.crossVectors(normal,dir)
          if(lift.lengthSq()<.002)lift.crossVectors(up,dir)
          if(lift.lengthSq()<.002)lift.crossVectors(xAxis,dir)
          lift.normalize();side.crossVectors(dir,lift).normalize();roll.copy(side)
          const R=lerp(radius[id+m],radius[id+m+1],clamp(u))
          const size=lerp(r0*(1-.291*clamp(f/3)),clamp(R,r0*.605,r0*1.03),.318)
          const endCap=clamp((f-3)/.31)
          const swell=.079*(1-smooth(abs(f-1),0,.297))+.063*(1-smooth(abs(f-2),0,.241))
          const annulus=k===1||k===3
          const band=annulus?.097*(1-smooth(abs(f-.377),.077,.118)):0
          const length=size*(1+swell+band)*sqrt(1-endCap*endCap)*smooth(f,-.661,-.226)
          if(f>3)P.addScaledVector(dir,endCap*size*(.889-.223*contact))
          const flatten=contact*smooth(f,1.86,2.31)
          const W=k>0?lerp(knuckle[k-1]*(1+band),length,smooth(f,.179,.883)):length
          for(let i=0;i<segment.n;i++){
             const angle=ring[i]
             const index=segment.base+j*segment.n+i
             tmp.copy(P).addScaledVector(side,W*angle[0]).addScaledVector(lift,length*angle[1]*.942)
             if(flatten){
                const d=sign*(tmp.dot(separator)-centreLine.dot(separator))
                if(d<.0041){
                   const h=.00021+.00389*Math.exp((d-.0041)/.00389)
                   tmp.addScaledVector(separator,(h-d)*sign*flatten)
                }
             }
             points.setXYZ(index,tmp.x,tmp.y,tmp.z)
          }
       }
    }
    dress(wrist,s,head,yaw)
    points.needsUpdate=true;gridNormals(geo,true);thread(normal)
    return true
 }
 const pinch={a:joints[9],b:joints[4]}
 // Only reuse the mesh for **identical** observations. Keep sampling every
 // joint on every frame. Tracking loss, a changed radius, a moving elbow
 // or even sub-millimetre finger motion invalidates the cached shape.
 const at=vec()
 let unchanged=false,heading=0
 function sample(hand,frame,space,head,yaw){
    seen.fill(0)
    let count=0,repeat=unchanged&&heading===yaw&&at.equals(head)
    for(const joint of hand.values()){
       const k=keys.get(joint.jointName)
       if(k===undefined)continue
       const pose=frame.getJointPose(joint,space)
       if(!pose)continue
       const p=pose.transform.position,size=Math.fround(pose.radius||.0097)
       if(repeat&&(radius[k]!==size||!joints[k].equals(p)))repeat=false
       joints[k].copy(p)
       radius[k]=size
       if(!seen[k]){seen[k]=1;count++}
    }
    root.visible=count===names.length&&(repeat||deform(head,yaw))
    unchanged=root.visible
    if(unchanged&&!repeat){at.copy(head);heading=yaw}
    return seen[4]&&seen[9]?pinch:null
 }
 function articulate(head,yaw){unchanged=false;radius.fill(.0097);root.visible=deform(head,yaw)}
 return {root,sample,geo,joints,articulate,...(__DEBUG__?{palm,tips,sleeve,sections,cuff,webStart,webEnd}:null)}
}

// The sight sits beyond the tracked fingertips, not on the pinch joint.
// A broken ring leaves the point of contact and the scenery readable.
export function sealPointer(parent,main){
 const b=new Batch(),c=main?0x74f6e5:0xffcd77,dark=main?0x06414d:0x78301f
 const star=(a,r,z)=>[r*sin(a),r*cos(a),z]
 for(let k=0;k<4;k++){
    const a=k*PI/2
    const arc=(r,z)=>Array.from({length:12},(_,i)=>star(a+.128+i*1.315/11,r,z))
    b.tube(dark,arc(.0262,-.1073),.00111,13,5)
    b.tube(c,arc(.0263,-.1065),.00068,13,5)
    b.tube(cream,arc(.0236,-.1067),.00039,13,4)
    b.box(gold,...star(a,.0264,-.106),.00499,.00499,.001,0,0,0,PI/4-a)
    b.egg(c,...star(a,.0264,-.1056),.0016,.0016,.0012,0,6)
    const tip=[star(a-.107,.029,-.106),star(a,.0353,-.106),star(a+.107,.029,-.106)]
    b.tube(cream,tip,.00072,6,4,.00041)
    for(let m=1;m<4;m++){
       const q=a+m*PI/8
       b.rod(m===2?gold:c,star(q,.025,-.106),star(q,m===2?.03:.028,-.106),.00066,.00038,0,4)
    }
 }
 b.rod(c,[0,0,-.066],[0,0,-.307],.00067,.00038,0,6)
 b.egg(cream,0,0,-.311,.0033,.0033,.0054,0,10)
 b.ring(c,0,0,-.311,.0071,.0006,0,0,0,18,4)
 const arrow=b.draw(parent,flat(WHITE,{vertexColors:true,transparent:true,opacity:.878,depthWrite:false}))
 arrow.renderOrder=4
 const cut=new Batch()
 cut.egg(c,0,0,0,.0037,.0037,.0049,0,10)
 cut.ring(cream,0,0,0,.008,.00072,0,0,0,24,4)
 const core=cut.draw(parent,flat(WHITE,{vertexColors:true,transparent:true,opacity:.812,depthWrite:false}))
 core.renderOrder=4
 return core
}
