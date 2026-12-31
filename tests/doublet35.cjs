'use strict'
const {inspect}=require('./meshquality.cjs'),assert=require('node:assert/strict')
const {T,w,boat,quays,j}=require('./kunrig.cjs')()
w.realm.kunMark=require('./stargifts35.cjs')[0].mark
const q=quays[0]
j.pos.set(89,q.y+j.eyeH,q.z-1.161)
assert(boat.answer())
const {stone,bronze}=boat.reply.flares
const r=bronze.geometry,c=stone.geometry,p=new T.Vector3(),a=p.clone(),b=p.clone(),s=p.clone()
for(let [o,chi]of [[r,0],[c,2]]){
 const n=o===r?'crown':'glass'
 const stats=inspect(n,o)
 let volume=0
 const E=new Map(),P=o.attributes.position,I=o.index.array
 for(let i=0;i<I.length;i+=3){
    a.fromBufferAttribute(P,I[i]);b.fromBufferAttribute(P,I[i+1]);p.fromBufferAttribute(P,I[i+2])
    volume+=p.dot(s.crossVectors(a,b))/6
    for(let k=0;k<3;k++){
       const x=I[i+k],y=I[i+((k+1)%3)],id=Math.min(x,y)*P.count+Math.max(x,y)
       E.set(id,(E.get(id)||0)+(x<y?1:65536))
    }
 }
 const genus=P.count-E.size+I.length/3
 console.log({n,chi:genus,volume})
 assert(volume>0&&genus===chi&&[...E.values()].every(v=>v===65537))
 assert.equal(stats.hits+stats.flips+stats.collapsed+stats.invalid,0)
}
let fit=0
for(let h of [0,1])for(let j=0;j<40;j++){
   a.fromBufferAttribute(r.attributes.position,r.userData.seat[h]+j)
   b.fromBufferAttribute(c.attributes.position,c.userData.seat[h]+j)
   fit=Math.max(fit,a.distanceTo(b))
}
console.log('Two 40-point rings, maximum mismatch',fit)
assert.equal(fit,0)
