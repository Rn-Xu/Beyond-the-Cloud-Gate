import {bentEye} from './bowview'
import {T,vec} from './base'

// Register the *visible* part of an instrument in the frame of its parent.
// Gameplay samples its world transform so rotating sites and moving doors work.
export function point(s,key,xyz,zh,en,use,options={}){
 const parent=options.parent||s.p
 const target={key,site:s.data.id,zh,en,use,range:2.4,parent,at:vec(...xyz),pos:vec(),...options}
 const all=s.w.interests??=[]
 if(all.some(v=>v.key===key))throw Error('Duplicate interaction '+key)
 all.push(target)
 s.w.sightsByName?.set(key,target)
 return target
}

export function inReach(w){
 const j=w.journey,eye=bentEye(j),aux=vec(),direction=vec()
 if(j.mode!=='play')return null
 if(j.vr&&w.vr?.heading)direction.copy(w.vr.heading)
 else direction.set(Math.sin(j.yaw)*Math.cos(j.pitch),Math.sin(j.pitch),-Math.cos(j.yaw)*Math.cos(j.pitch))
 let best=null,rank=-Infinity
 for(let q of w.interests||[]){
   if(q.when&&!q.when(w.realm,j))continue
   const at=q.parent.localToWorld(q.pos.copy(q.at))
   const d=at.distanceTo(eye)
   if(d>q.range)continue
   const dot=direction.dot(aux.subVectors(at,eye).normalize())
   if(dot<(q.facing??(d<1.37?-.11:.112)))continue
   // Close controls such as pigments share a counter. Rank these by
   // distance to the player's line of sight in metres, independent of FOV.
   const offset=q.aim?(1-dot*dot)*d*d/(q.aim*q.aim):0
   if(q.aim&&(dot<=0||offset>1))continue
   const score=dot*.842-d*.196+(q.weight||0)+(q.aim?.912*(1-offset):0)
   if(score<=rank)continue
   if(!q.through&&d>.4&&w.sight(eye.x,eye.y,eye.z,aux.multiplyScalar(d),1,0,q.handle)*d<d-(q.tolerance??.321))continue
   best=q;rank=score
 }
 return best
}
