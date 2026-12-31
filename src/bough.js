import {T,PI,tau,sin,cos,abs,clamp,pow,smooth,min,max,col,tint,surface,vec,BARK,WHITE} from './base'
import {weld} from './craft'
import {woodLine} from './peachtwig'

// Sample the parent of each fork on the actual polygonal centre line.
// Cutting the corners of a support curve can move the join by a hand's
// width on an old tree. Connecting to the old control point leaves a stub.
function axis(points){
 const a=vec(),v=vec(),nearest=vec()
 return {
   near(at){
      const p=vec(...at)
      let best=Infinity
      for(let i=1;i<points.length;i++){
         const x=points[i-1]
         v.subVectors(points[i],x)
         const u=clamp(a.subVectors(p,x).dot(v)/max(.00000001,v.lengthSq()))
         const distance=a.copy(x).addScaledVector(v,u).distanceToSquared(p)
         if(best>distance){best=distance;nearest.copy(a)}
      }
      return nearest.toArray()
   },
   along(t){
      const at=clamp(t)*(points.length-1),i=min(points.length-2,Math.floor(at))
      return a.copy(points[i]).lerp(points[i+1],at-i).toArray()
   }
 }
}
const curveOf=path=>{
 let p=path.map(a=>vec(...a))
 // Non-uniform corner cutting keeps the basal flare and the last droop.
 for(let j=0;j<2;j++){
    const row=[p[0]]
    for(let k=1;k<p.length;k++){
      const a=p[k-1],b=p[k]
      row.push(a.clone().lerp(b,.268),a.clone().lerp(b,.732))
    }
    row.push(p.at(-1));p=row
 }
 return new T.CatmullRomCurve3(p,false,'centripetal')
}
export function stem(b,path,r0,r1,hue,n,sides,key,grain=0){
 const trunk=grain===1,fork=grain===.42
 const curve=curveOf(path)
 curve.arcLengthDivisions=min(175,6*n+17)
 const px=curve.getSpacedPoints(n),frames=curve.computeFrenetFrames(n,false)
 const len=curve.getLength()
 const old=trunk||fork
 const amplitude=trunk?.271:fork?.422:.337
 if(grain!==.616)for(let i=1;i<n;i++){
   const v=i/n
   const k=r0*amplitude*pow(sin(PI*v),.87)
   px[i].addScaledVector(frames.normals[i],k*(.71*sin(v*16.25+key)+.29*sin(v*25.73-.431*key)))
   px[i].addScaledVector(frames.binormals[i],k*sin(v*12.53+key*.67))
 }
 const f=vec(),last=vec(),u0=vec(),v0=vec(),spinQ=new T.Quaternion(),spot=vec()
 let arc=0
 const g=surface(sides,n+2,(u,_,i,index)=>{
    const j=clamp(index-1,0,n),v=j/n,cap=index===0||index===n+2
    if(i===0){
       f.subVectors(px[min(j+1,n)],px[max(0,j-1)]).normalize()
       if(index===0)u0.copy(frames.normals[0])
       else u0.applyQuaternion(spinQ.setFromUnitVectors(last,f))
       u0.addScaledVector(f,-u0.dot(f)).normalize()
       last.copy(f)
       v0.crossVectors(f,u0).normalize()
       if(index>1&&!cap)arc+=px[j].distanceTo(px[j-1])
    }
    const a=i===sides?0:tau*u
    const phi=a+.674*v+.181*sin(v*8.38+key)
    const line=.064*sin(phi*3+2.5*v+key)+.061*cos(phi*5+v)+.032*sin(phi*7-v)
    const fluting=pow(max(0,cos(phi*4+key*.716+1.689*v)),4)
    const knot=old?pow(max(0,cos(17.14*v+.071*key)),7)*pow(max(0,cos(phi+v*4.7+key)),4):0
    const flange=fork?.249*pow(1-v,8)+.044*pow(max(0,cos(v*11+key)),4):0
    const swell=1+flange+grain*(line+.272*pow(1-v,8)+.107*fluting)+.215*knot
    const worn=b.handGarden&&(trunk||grain===.616)
    const cork=worn?(.031*sin(11*phi-2.371*v)+.027*cos(8*phi+8.742*v+key)+.026*pow(max(0,cos(6*phi+2.172*v-key)),4)):0
    const radius=cap?0:(r1+(r0-r1)*pow(1-v,1.087))*(swell+cork)
    spot.copy(px[j]).addScaledVector(u0,radius*cos(a)).addScaledVector(v0,radius*sin(a))
    if(cap)spot.addScaledVector(f,index===0?-.219*r0:.617*r1)
    const lit=1.011+.245*v+line*1.454+.213*fluting-.292*knot
    const tint0=tint(hue,lit*(fork?.791+.229*smooth(v,0,.19):1))
    if(old){
       const moss=trunk?.499*(1-smooth(v,.016,.339)):.203*(1-smooth(v,.055,.196))
       tint0.lerp(col(0x709040),moss*smooth(cos(3*phi+key),-.178,.61))
       if(knot>.461)tint0.lerp(col(0x743925),.487*smooth(knot,.461,.971))
    }
    if(worn){
       const patch=sin(phi*3+key+.883)*.36+.23*cos(13*phi+key*.023-v*3.145)+.47*sin(v*14.7+key*.91)
       const stain=(trunk?1-smooth(v,.076,.295):smooth(v,.041,.633))*smooth(patch,-.439,.581)
       tint0.lerp(col(0x89ac50),.741*stain)
       tint0.multiplyScalar(.95+3.33*cork+.184*stain)
    }
    return [spot.x,spot.y,spot.z,arc*max((worn?.837:.44),.361/max(.2,len)),u*(worn?(trunk?3:1):grain>.66?2:1),tint0]
 })
 // A cap fan and welded bark cut avoid both an open tube and collapsed
 // faces. Keep all UV vertices to allow the same coarse index in flight.
 const raw=g.index.array,m=sides*6,out=new raw.constructor(raw.length-m)
 let count=0
 for(let i=0;i<raw.length;i+=3){
    if((i<m&&i%6===0)||(i>=raw.length-m&&i%6===3))continue
    out[count++]=raw[i];out[count++]=raw[i+1];out[count++]=raw[i+2]
 }
 g.setIndex(new T.BufferAttribute(out,1))
 const normal=g.attributes.normal
 for(let i=0;i<=sides;i++){
    f.subVectors(px[0],px[1]).normalize()
    normal.setXYZ(i,f.x,f.y,f.z)
    normal.setXYZ(i+(n+2)*(sides+1),last.x,last.y,last.z)
 }
 if(b.handGarden&&(trunk||grain===.616)){
    const list=(b.rootward??=[]),point=vec()
    const attr=g.attributes.position
    for(let j=0;j<=n;j++){
       const q=px[j].clone()
       if(b.matrix)q.applyMatrix4(b.matrix)
       let r=0
       for(let i=0;i<sides;i++){
          point.fromBufferAttribute(attr,(j+1)*(sides+1)+i)
          if(b.matrix)point.applyMatrix4(b.matrix)
          r=max(r,point.distanceToSquared(q))
       }
       r=Math.sqrt(r)
       if(q.y+r<-.031||q.y-r>.421)continue
       list.push([q.x,q.z,r,q.y])
    }
 }
 // The first and last rows are cap fans. Mark them so a distant
 // representation can follow the branch without touching its sockets.
 if(b.lod)b.lod.push([b.n,sides,n+2,'sheet','branch'])
 b.add(weld(g,sides),WHITE,BARK)
 woodLine(b,px,r0,r1)
 return axis(px)
}
