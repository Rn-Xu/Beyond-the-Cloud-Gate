import {T,vec,tau,sin,cos,smooth} from './base'
import {END} from './longbody'

// A six-second, constant-length swim cycle for turntable and GLB. Y up, -Z forward.
// The live encounter instead follows the great circle around Cloud Palace.
export function swim({head,body:{bones,legs}}){
 const back=vec(),up=vec(0,1,0),right=vec(),vertical=vec()
 const basis=new T.Matrix4(),last=bones.length-1,step=END/last,zero=vec()
 const tau6=tau/6
 function direction(s,k){
   const a=-1.026*sin(.136*s)+(.098+.194*smooth(s,0,53))*sin(.232*s-k)
   const b=-.648*sin(.187*s+.276)+.044+.213*sin(.253*s-k-.11)
   return back.set(sin(a)*cos(b),sin(b),cos(a)*cos(b))
 }
 return secs=>{
   let k=secs*tau6
   zero.set(0,.305*sin(k+.817),0)
   for(let i=0;i<=last;i++){
     const bone=bones[i],s=i*step
     if(i>0)zero.addScaledVector(direction(s-step*.5,k),step)
     bone.position.copy(zero)
     direction(s,k)
     right.crossVectors(up,back).normalize();vertical.crossVectors(back,right)
     bone.quaternion.setFromRotationMatrix(basis.makeBasis(right,vertical,back))
     bone.rotateZ(.118*sin(.15*s-k)+.082*sin(.24*s-2*k))
     bone.scale.setScalar(1)
     bone.updateMatrixWorld(true)
   }
   head.position.copy(bones[0].position)
   head.quaternion.copy(bones[0].quaternion)
   head.rotateY(.132*sin(k-.763))
   head.rotateX(-.084+.069*cos(k*2+.619))
   head.scale.setScalar(1.361)
   head.children[0].rotation.x=-.033-.029*(1+sin(k*2))-.073*(.5+.5*cos(k-.218))
   for(const {at,d,anchor,paw,rear} of legs){
     const b=bones[Math.round(at/step)]
     anchor.position.copy(b.position);anchor.quaternion.copy(b.quaternion)
     anchor.scale.setScalar(rear?.887:1.108)
     const a=k+d*1.42+(rear?2.871:0)
     paw.rotation.set(.386*sin(a)-.021,d*.157*cos(a),d*.143*sin(a+.61),'ZXY')
   }
 }
}

