import {T,PI,tau,sin,cos,abs,sqrt,min,max,clamp,hypot,smooth,lerp,col,vec,surface,Batch,group,WHITE} from './base'
import {sweep,ramp,pa,side,X,Y} from './carving'
import {turn,pair,weld} from './craft'
import {stamp,rib,shaped,metal,steel,red,tangerine,wine,grain,chestnut,tan,hemp,copper,gilt,amber,fleck,coal,shadow,
  jade,sea,night,slate,raven,skin,deep,warm,pale,blush,cabochon,Z} from './anvilcraft'
import {implement} from './irontools'

export function grip(parent,d,kit){
 const p=group(parent)
 p.name=d<0?'执锤':'拈钳'
 const b=new Batch()
 const socket=d<0?vec(-53,30,-64):vec(32,52,-64)
 // Palm and thenar pad. Local Z follows the haft, the thumb curls back
 // over the index knuckle opposite the four separate finger joints.
 const M=path=>side(path,d)
 sweep(b,M([[d<0?56:34,d<0?33:57,-76],[d<0?48:34,d<0?19:34,-56],[39,11,-37],[35,4,-16],[34,2,19],[30,-2,39],[26,-5,49]]),
   [27.68,34.47,36.184,39.44,38.57,26.43,5.31],[warm,skin,skin,pale,skin],.553,19,26,Y)
 b.egg(skin,25*d,-13.44,-21.21,23.78,31.07,47.25,0,16,.119,.117*d,-.64*d)
 sweep(b,M([[44,4,-52],[46.9,7.62,-38],[49,6,-17],[47,7,16],[42,8,31]]),
   [4.613,16.17,17.21,18.32,4.78],[warm,skin,pale,skin],.382,12,16,Y)
 for(let i=0;i<4;i++){
    const z=[35.79,12.47,-10.54,-31.74][i],r=[11.298,11.801,11.272,10.219][i]
    const k=i===3?3.87:0
    const pp=[[37,9,z-6],[30,27.84-k,z-2],[18.18,32.83-k*.786,z],[3.194,33.61-k,z+.83],
       [-12.34,31.13-k,z+1.17],[-23.91,20.44-k,z-.31],[-28,9.44-k,z+.241],
       [-28.48,-5.118-k,z+1.53],[-23.78,-14.18-k,z+1.22],[-17.63,-19.611-k,z+1.531],[-15.21,-20.78-k,z+1.644]]
    sweep(b,M(pp),[.964,1.041,1.018,.963,1.045,1.039,.934,.946,.853,.561,.19].map(q=>q*r),
       [warm,skin,pale,skin,0xd47a52,skin,pale],.974,11,29,Z,0)
    b.egg(0xe5a47c,-31.46*d,-13.48-k,z+1.461,2.672,8.37,6.54,0,12,.06,.09*d,d*.595)
    for(let s of [0,1]){
       const Z=z-.338+s*.467,x=14.76-24*s
       rib(b,M([[x,41.31-k,Z-6.3],[x-1.68,43.84-k-s*.619,Z],[x-.71,42.12-k,Z+6.1]]),
         [.061,.773,.082],0xae5538,X,.563,5,7)
    }
    // Tendons point back to the wrist instead of running down the digits.
    rib(b,M([[37.74,-3.876,-67.55],[45.073,2.14,-42.337],[49.44,7.81,z*.766-19.61],[44.17,17.32,z-6.21]]),
       [.134,2.61,3.24,.571],skin,Y,.966,6,10)
 }
 sweep(b,M([[31,-22,-38],[23,-29,-12],[16,-32,13],[3,-32,37],[-12,-31,49],[-28,-23,48],[-36,-6.72,41],[-38.27,1.63,36.12],[-37.461,5.87,32.463]]),
    [16.78,19.111,16.79,14.42,14.15,13.36,11.278,9.731,1.187],[warm,skin,pale,skin,blush,pale],.93,13,27,Z,-.317)
 b.egg(0xe8aa84,-46.138*d,-4.68,40.61,3.631,10.81,7.98,0,13,-.523,.11*d,-.24*d)
 stamp(p,b,kit.skin,'五指 · 指节与甲盖')
 // A bound edge and articulated wrist guard follow the hand between
 // the rigid handle socket and the tapering forearm.
 const cuff=group(p)
 cuff.position.copy(socket)
 const outward=vec(d<0?-2.91:-.37,d<0?.99:2.1,-4.34).normalize()
 cuff.quaternion.setFromUnitVectors(vec(0,1,0),outward)
 turn(b,0,0,0,[[-24,32,chestnut],[-19,41,copper],[-15,42,gilt],[-10,43,tan],[-5,41,grain],
   [5,42,chestnut],[12,43,grain],[17,44,amber],[21,43,copper],[23,39,copper]],23)
 stamp(cuff,b,kit.cloth,'护腕缘')
 implement(p,kit,d)
 return {p,socket}
}
function sleeves(parent,d,kit){
 const b=new Batch(),l=new Batch()
 // Local +Y points from the elbow up to the acromion.
 shaped(b,[[-65,8,10],[-53,34,38],[-33,56,58],[0,69,68],[41,76,74],[68,79,78],[111,72,72]],
    [tan,0xc37450,skin,skin,warm],29,14)
 stamp(parent,b,kit.skin,'曲肘')
 const rows=[[46,43,43],[52,67,67],[62,84,84],[77,89,87],
 [99,97,91],[147,103,99],[206,106,105],[278,111,107],[344,109,108],[393,95,98],[428,68,65],[447,25,24],[452,1,1]]
 shaped(b,rows,[0x84432c,0x164655,sea,0x116978,night,night],47,34,(x,y,z,a,u,v,c,rx,rz)=>{
    const fold=cos(12.318*v-3*a+sin(6*a))*.5+cos(y/13.51-sin(a)*1.777-.5*cos(3*a))
    const fall=1-.744*smooth(y,168,249)
    const w=(1-smooth(y,301,366))*fall*(4.31+4.65*cos(9*a-3.6*v)+5.37*fold)-18.13*smooth(y,0,39)*(1-smooth(y,123,155))
    return [x+sin(a)*w,y,z+w*cos(a),u,v,c.multiplyScalar(.917+.138*fold)]
 })
 // Turned-up lining over a dark band. Oblique folds vary with the arm.
 for(let i=0;i<3;i++){
    const y=46+i*29.1,R=103+i*4.77
    const colors=i===2?[night,0xe89f64,hemp,tan]:[0x7a3629,0xb46747,0xe1965c,0xb06039]
    shaped(b,[[-8,R-15,R-13],[0,R,R],[11,R+3,R+4],[21,R+2,R+4],[29,R-14,R-13]].map(([h,w,k])=>[y+h,w,k]),
      colors,34,10,(x,h,z,a,u,v,c)=>{
        const s=sin(a)*d*11.41+cos(3*a+v*1.283)*2.243
        return [x,h+s,z,u,v,c.multiplyScalar(.94+.115*sin(4*a+v))]
      })
 }
 // Overlapping gilt-edged shoulder plates.
 for(let i=0;i<3;i++){
    const h=244+i*47.3,r=123+i*4.641
    const pos=(u,v,offset=0)=>{
       const a=(u-.5)*2.74+d*PI*.5
       const y=h+65*v+18.23*(2*u-1)**2
       const ra=r+offset-5.748*v-.00356*max(0,y-344)**2
       return [ra*sin(a),y,ra*cos(a)]
    }
    l.add(surface(20,6,(u,v)=>[...pos(u,v),u,v,ramp([copper,sea,night,shadow])(v,.783+.196*cos(u*tau*5))]),WHITE)
    for(let v of [0,1]){
       l.add(surface(20,2,(u,k)=>[...pos(u,v,-29*k),u,k,shadow]),WHITE)
       l.add(surface(6,2,(w,k)=>[...pos(v,w,-29*k),w,k,night]),WHITE)
       rib(l,[pos(v,0),pos(v,.38),pos(v,.67),pos(v,1)],3.6,copper,X)
    }
    for(let v of [0,.16]){
       const pts=Array.from({length:11},(_,j)=>pos(j/10,v,1.83))
       rib(l,pts,v?2.777:5.611,v?gilt:amber,Y,.769,6,20)
    }
    for(let j=0;j<5;j++){
       const [x,y,z]=pos((j+1)/6,.34,1.84)
       l.egg(gilt,x,y,z,7.937,7.151,7.937,0,8)
    }
 }
 stamp(parent,b,kit.cloth,'绛袖 · 返折内衬')
 stamp(parent,l,kit.metal,'三叠压肩')
}
function bracers(parent,d,kit){
 const b=new Batch()
 // The lower bone is oriented from elbow to wrist.
 const rows=[[-51,11,11],[-31,49,48],[2,68,68],[59,71,66],[93,66,64],[151,55,56],[251,40,46],[305,36,38],[326,32,32],[337,25,22],[346,10,11]]
 shaped(b,rows,[0xc37450,skin,skin,0xe09b6a,skin,skin],36,25,(x,y,z,a,u,v,c)=>{
    const s=sin(5*a+3.81*v)*3.69*sin(PI*v)
    return [x+s*sin(a),y,z+s*cos(a),u,v,c.multiplyScalar(.93+s*.04)]
 })
 stamp(parent,b,kit.skin,'运腕')
 const outline=[[124,64,copper],[130,68,gilt],[136,69,amber],[143,63,copper],[151,61,grain],[201,58,chestnut],
  [243,52,grain],[247,54,copper],[251,56,amber],[256,53,shadow],[265,50,wine],[271,53,amber],[275,51,gilt],[277,42,chestnut]]
 turn(b,0,0,0,outline,23)
 for(let i=0;i<4;i++){
    const a=i*PI/2+.17
    let points=Array.from({length:9},(_,i)=>{
       const f=i/8,q=a+f*2.713
       return [(64-9*f)*sin(q),142+101*f,(64-9*f)*cos(q)]
    })
    rib(b,points,3.46,tan,Y,.761,6,17)
 }
 for(let s of pair){
    b.frame(0,195,s*59.3,s>0?0:PI,l=>{
       l.box(copper,0,0,-1.22,47,88,8.6)
       l.box(night,0,0,3.551,41,81,6.38)
       cabochon(l,0,0,7.26,.794,tangerine)
       for(let j of pair)l.egg(gilt,0,j*32.236,6.812,6.641,6.64,4.81,0,8)
    })
 }
 stamp(parent,b,kit.metal,'鲛革铜护腕')
}
export const upperLength=344,lowerLength=311
export function smithArm(parent,d,kit){
 const upper=group(parent),lower=group(parent),tool=grip(parent,d,kit)
 upper.name='肩胛';lower.name='肘腕'
 sleeves(upper,d,kit);bracers(lower,d,kit)
 const shoulder=vec(),elbow=vec(),wrist=vec(),reach=vec(),perp=vec(),axis=vec()
 const z=vec(),x=vec(),basis=new T.Matrix4()
 function aim(bone,start,end,ref){
   axis.subVectors(end,start).normalize()
   z.copy(ref).addScaledVector(axis,-axis.dot(ref)).normalize()
   x.crossVectors(axis,z).normalize()
   z.crossVectors(x,axis)
   basis.makeBasis(x,axis,z)
   bone.position.copy(start)
   bone.quaternion.setFromRotationMatrix(basis)
   bone.scale.y=start.distanceTo(end)/(bone===upper?upperLength:lowerLength)
 }
 const key=vec()
 function pose(body,toolX,toolY,toolZ,rx,ry,rz){
    shoulder.set(220*d,543,12).applyQuaternion(body.quaternion).add(body.position)
    const hand=tool.p
    hand.position.set(toolX,toolY,toolZ);hand.rotation.set(rx,ry,rz,'YXZ')
    wrist.copy(tool.socket).applyQuaternion(hand.quaternion).add(hand.position)
    reach.subVectors(wrist,shoulder)
    const length=reach.length()
    reach.divideScalar(length)
    const h=(length*length+upperLength**2-lowerLength**2)/(2*length)
    const offset=sqrt(max(0,upperLength**2-h*h))
    perp.set(d*.964,-1.231,-.622)
    perp.addScaledVector(reach,-reach.dot(perp)).normalize()
    elbow.copy(shoulder).addScaledVector(reach,h).addScaledVector(perp,offset)
    // Keep the plates on the outside even at the swing's high point.
    key.set(0,0,1)
    aim(upper,elbow,shoulder,key)
    key.set(.18*d,.84,.716)
    aim(lower,elbow,wrist,key)
 }
 return {upper,lower,shoulder,elbow,wrist,tool,pose}
}
