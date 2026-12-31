import {T,PI,tau,cos,sin,sqrt,abs,min,max,smooth,clamp,lerp,vec,col,rng,surface,WHITE} from './base'
import {partHair} from './auricle'
import {ramp,side,sweep,Y,X} from './carving'

// Pairs of broad locks share a wind direction. A twist is propagated by
// parallel transport rather than by projecting a fixed up vector at every
// cross section. The two poles meet exactly, even after the animated bend.
export const tide=[0x08293e,0x0b4a63,0x096a7a,0x199999,0x51c3bb,0x87cec0]
const lapis=[0x071b2f,0x0a3d57,0x0d526b,0x116e85,0x2896a0,0x78bcbf]
const willow=[0x092b43,0x0b5871,0x148a98,0x42b8b8,0x73c4be,0x9acfc3]
const moon=[0x12344a,0x197483,0x469ba9,0x74c6c3,0x91cbc4,0xb3d9be]
const pearl=[0x0a435a,0x1a6b81,0x348e9e,0x91cabe,0xb0ccb3,0xc8cfaa]
const topaz=[0x57341d,0xac6226,0xce8731,0xf0b957,0xf5da85,0xe3bb70]
const ecru=[0x3e2721,0xae6d2d,0xe0aa54,0xe8c274,0xf4dcab,0xe0dec2]
const bronze=[0x351d19,0x8a4b21,0xc0802b,0xe6ad4d,0xffdc87]
const xy=([a,b,c],d)=>[a*d,b,c]
export function silkLock(batch,guide,r,colors,axis=Y,twist=0,rows=34,depth=.44,sides=12,k=0,blade=0){
 if(batch.earPlane){
    guide=partHair(guide,r,batch.earPlane,batch.isBrow)
    // Sculpt only the broad, foreground surfaces. The underside and
    // the filaments on the far side of the beard keep their old budget.
    if(sides>=12&&r>.21)sides=batch.isBrow?20:sides===12?16:18
 }
 const spine=new T.CatmullRomCurve3(guide.map(p=>vec(...p)),false,'centripetal')
 const dye=ramp(colors),rotation=new T.Quaternion(),F=vec(),E=vec(),D=vec(),V=vec(),A=vec(),B=vec(),prev=vec()
 const sample=[]
 let radius,thickness
 const g=surface(sides,rows,(u,v,i,j)=>{
   if(!i){
     spine.getPoint(v,V)
     spine.getPoint(max(0,v-.0011),A)
     spine.getPoint(min(1,v+.0011),B)
     F.subVectors(B,A).normalize()
     if(j===0){
        E.set(...axis)
        E.addScaledVector(F,-E.dot(F))
        if(E.lengthSq()<.001)E.crossVectors(F,abs(F.y)<.81?vec(0,1,0):vec(1,0,0))
        E.normalize()
     }else{
        E.applyQuaternion(rotation.setFromUnitVectors(prev,F))
        E.addScaledVector(F,-E.dot(F)).normalize()
     }
     prev.copy(F);A.copy(E).applyAxisAngle(F,twist*(smooth(v,0,.91)-.231))
     D.crossVectors(F,A).normalize()
     // Bulk at the root and a long concave, tapering point.
     const form=(1-smooth(v,.238,1))**.584
     radius=(j===0||j===rows)?0:r*(.44+.56*smooth(v,0,.278))*form*(1+.066*cos(10.37*v+k))
     thickness=radius*depth*(.94+.13*cos(PI*v))
     sample.push([V.clone(),F.clone()])
   }
   const a=i===sides?0:u*tau,x=cos(a),y=sin(a)
   const groove=x*8.91+v*1.33+k+.289*sin(1.99*v+k)
   const reed=batch.earPlane?.035*sin(2.79*groove+.183*cos(v*5.83))+.098*cos(groove+.42*sin(6.143*v)):0
   const ridge=.091*cos(groove)+.059*cos(x*15.763-v*1.81)+reed
   const h=thickness*y*(1+ridge)
   const w=radius*x
   const base=(j===0||j===rows)?.903:.649+.279*abs(y)+.491*ridge+.103*cos(x*6.03+v+k)+.038*sin(x*16.4-2.94*v)
   const pigment=dye(v,base*(.718+.282*smooth(v,.056,.354)))
   if(blade&&abs(x)>.8&&j&&j!==rows){
      pigment.lerp(col(blade),.59*smooth(abs(x),.84,1)*smooth(v,.03,.274)*(1-smooth(v,.692,.998)))
   }
   return [V.x+w*A.x+h*D.x,V.y+w*A.y+h*D.y,V.z+w*A.z+h*D.z,u,v,pigment]
 })
 // Both end rings collapse to points. Keep the useful triangle of
 // each end cell and discard its zero-area mate before export and drawing.
 const ix=g.index.array,n=6*sides,filled=new ix.constructor(ix.length-n)
 let offset=0
 for(let i=0;i<ix.length;i+=3){
   if((i<n&&i%6===0)||(i>=ix.length-n&&i%6===3))continue
   filled[offset++]=ix[i];filled[offset++]=ix[i+1];filled[offset++]=ix[i+2]
 }
 g.setIndex(new T.BufferAttribute(filled,1))
 const normals=g.attributes.normal
 for(let j=0;j<=rows;j++){
    const a=j*(sides+1),b=a+sides
    if(!j||j===rows){
       const n=sample[j][1].multiplyScalar(j?1:-1)
       for(let i=a;i<=b;i++)normals.setXYZ(i,n.x,n.y,n.z)
    }else{
       A.fromBufferAttribute(normals,a).add(B.fromBufferAttribute(normals,b)).normalize()
       normals.setXYZ(a,A.x,A.y,A.z);normals.setXYZ(b,A.x,A.y,A.z)
    }
 }
 batch.add(g,WHITE,k)
}

export function cloudLocks(b,d,small){
 b.earPlane=d;b.isBrow=false
 const random=rng(d*613+8419)
 // The dark undercoat joins the back of the skull to the articulated neck.
 // The second fan sweeps out past it in tapered layers. Alternate the lengths
 // instead of scattering loose white wires between neighbouring shapes.
 for(let layer=0;layer<2;layer++){
   const n=layer?11:9
   for(let i=0;i<n;i++){
      const u=(i+.43+random(-.07,.07))/n
      const a=PI*u,w=sin(a),h=cos(a)
      const start=-1.14+.72*layer+.56*h*h
      const lift=.235+.197*sin(u*5.7)+random(-.115,.105)
      const length=layer?5.36+random(-.714,1.339)+.654*h:3.776+random(-.781,.84)+.408*h
      const height=layer?2.626:1.964,wide=layer?2.835:2.146
      const wave=sin(4.18*u-.436)+.284*cos(14.63*u+.483*d)
      const bias=layer?.254:.116
      const kick=sin(i*3.84+.113*d)*.224+cos(i*.993)*.203
      const guide=[
       [1.081*w,h*1.023+.065+.123*smooth(-h,.432,.964),start],
       [1.526*w,h*1.286+.157,start+.587],
       [(1.946+.096*layer)*w,h*1.516+.259,start+1.182],
       [(.862*wide+.191)*w,h*.86*height+lift+.089*wave,start+2.087],
       [(wide+.24*wave)*w,h*height+lift+.29*wave,start+length*.654+.472],
       [(wide+.239*wave-bias+.401*kick)*w,h*height+.389*wave-.24+bias+.471*kick,start+length*.878+.46],
       [(wide+.423*wave-.393+.718*kick)*w,h*(height+.159)+.328*wave-.083+kick,start+length+.561],
       [(wide+.556*wave-.392+kick)*w,h*(height+.192)+.261*wave+.296+random(-.13,.22)+1.41*kick,start+length+1.497]
      ]
      // Keep the longitudinal parameters monotone at the short lower locks.
      for(let q=1;q<guide.length;q++)guide[q][2]=max(guide[q][2],guide[q-1][2]+.4)
      let color=layer?(i===8?pearl:i%4===1?willow:i%3===0?lapis:tide):lapis
      const axis=[d*h,-w,.112*w]
      const wideAtRoot=layer?.442:.531
      silkLock(b,side(guide,d),wideAtRoot*random(.926,1.091),color,axis,d*(.333+.197*cos(u*6.95)),small?21:36,.652,small?8:12,1.79*i+.41,layer&&i%3===1?0xaddbb3:0)
   }
 }
 // A single outer calligraphic crest over the cheek, with subordinate
 // leaf-shaped accents rooted inside the main locks.
 for(let i=0;i<7;i++){
    const u=i/6,h=1.048-1.95*u,a=sin(u*PI)
    const wave=cos(u*4.412+.391)
    const length=4.737+.623*wave+.531*sin(i*1.336)
    const pts=[[1.029-.131*u*u,h*.794+.197*u*u,-1.299+.338*u],
        [1.528+.071*a,h*.913+.076,-.941+.393*u],
        [1.941+.131*a,h*1.106+.026,-.39+.441*u],
        [2.258+.21*a,h*1.139+.157,.471+.294*u],
        [2.483+.391*a,h*1.278+.346,1.464+.248*u],
        [2.623+.463*a,h*1.344+.495+.205*wave,length*.584],
        [2.629+.383*a,h*1.573+.359+.286*wave,length*.769],
        [2.465+.387*a,h*1.733+.194+.364*wave,length],
        [2.474+.461*a,h*1.654+.303+.215*wave,length+.746],
        [2.748+.472*a,h*1.815+.664+.263*wave+.209*sin(2.7*i),length+1.33+.3*sin(3.216*i)]]
    const color=[lapis,willow,tide,lapis,willow,pearl,tide][i]
    silkLock(b,side(pts,d),.358+random(-.02,.054),color,Y,d*(.353+.286*u),small?22:39,.482,small?8:12,i*.89+.23,i===2||i===5?0xb6d6a0:0)
    if(!small&&(i===1||i===4||i===6)){
       const trace=pts.map(([x,y,z],k)=>[x+(k<2?-.068:.124)*sin(PI*k/9),y+.183*sin(k*.287)+.088,z-.025*k])
       silkLock(b,side(trace,d),.12,i===4?lapis:willow,[.631*d,1,.123],d*.57,35,.565,7,i*.86)
    }
 }
 // The topknot grows out of the cranial crest.
 for(let i=0;i<5;i++){
    const x=.114+i*.265,h=1.062-.102*i,l=6.418+1.419*cos(1.43*i)
    const pts=[[.41*x,h*.86,-1.212],[.61*x,h+.326,-.612],[x*.866,h+.857,.048],
       [x,h+1.014+.161*cos(i),.83],[x+.18,h+1.18+.164*cos(i),1.922],[x+.39,h+1.31,3.368],
       [x+.25,h+1.422+.056*i,l*.786],[x+.011,h+1.843+.294*cos(2*i),l],[x-.093,h+2.21+.379*cos(2.867*i),l+1.14]]
    silkLock(b,side(pts,d),.324+.018*i,[tide,willow,lapis,tide,moon][i],[d,.318,0],d*.578,small?21:32,.644,small?8:12,i*1.771)
 }
}
// The throat locks are attached to the moving mandible. Locking them
// to the skull left the root exposed in the mouth as the jaw dropped.
function ruff(b,d,small){
 for(let i=0;i<4;i++){
    const z=-2.19+i*.417,x=.648+i*.184,H=-1.409-i*.233
    const pts=[[x,-.94+.013*i,z],[x+.173,-1.214,z+.327],[x+.419,H+.036,z+1.03],[x+.55,H-.237,z+1.821],
        [x+.491,H-.421,z+2.888],[x+.432,H-.508,z+3.871],[x+.715,H-.448,z+4.751],[x+.909,H-.163,z+5.423]]
    silkLock(b,side(pts,d),.253+i*.032,[moon,willow,tide,lapis][i],Y,d*.429,small?16:30,.665,small?7:10,i*2.273)
 }
}
export function cloudBeard(b,d,small){
 ruff(b,d,small)
 for(let k=0;k<6;k++){
    const u=k/5,x=.073+u*.561,z=-3.813+.547*u,w=.178+.073*u
    const phase=sin(k*1.55+.4)*.224
    const pts=[[x,-.807-.126*u,z],[x*.931,-1.143-.047*u,z+.104],[x+.081,-1.555,z+.369],
      [x+.179,-1.991-.133*u,z+.829],[x+.258,-2.416-.187*u,z+1.664],
      [x+.314,-2.641-.264*u+phase,z+2.615],[x+.224,-2.899-.252*u+phase,z+3.427],
      [x+.135,-3.064-.233*u+phase,z+4.403+phase],
      [x+.192,-2.971-.147*u+phase,z+5.012+phase*2.796]]
    silkLock(b,side(pts,d),w,[willow,moon,tide,willow,moon,tide][k],[d,-.19,.104],d*(.443+.22*u),small?20:36,.667,small?7:11,k*1.191)
 }
}
export function cloudBrow(b,d,small){
 b.earPlane=d;b.isBrow=true
 const pts=[[.756,.489,-2.211],[1.021,.766,-1.918],[1.32,1.018,-1.419],[1.739,1.24,-.954],[2.046,1.474,-.645],[2.278,1.769,-.486],[2.403,2.075,-.16],[2.648,2.265,.324]]
 silkLock(b,side(pts,d),.261,ecru,Y,d*.47,small?17:30,.609,small?9:14,.671,0xe6b259)
 for(let k=0;k<3;k++){
    const line=pts.map(([x,y,z],j)=>[x-.016*k+.133*sin(j*.448),y+.102*k+.057*sin(j*.441),z+.095*k-.11*sin(j*.411)])
    line[0][1]-=.079*k
    line[0][0]-=.047*k
    line[6]=[2.391+.175*k,1.979+.109*k,-.214+.086*k]
    line[7]=[2.742+.227*k,2.092+.237*k,.368+.181*k]
    silkLock(b,side(line,d),k===0?.114:.142,[topaz,ecru,willow][k],Y,d*.341,small?16:29,.522,small?6:8,k*1.623)
 }
}
