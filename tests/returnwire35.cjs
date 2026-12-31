'use strict'
// Stationary pier, actual animated star and moving forehead. Use the
// very same two 49 point gifts as the desktop and touch runs. Count
// contacts both across distant sections of the wire and with the head.
const {triangles,test,split}=require('./meshquality.cjs')
const {cross}=require('./meshclearance30.cjs')
const create=require('./kunrig.cjs'),samples=require('./stargifts35.cjs')
const assert=require('node:assert/strict')
const long=process.argv.includes('--long'),fast=process.argv.includes('--fast'),check=process.argv.includes('--check')
const wireFirst=process.argv.includes('--wire')
function knot(g){
 const parts=triangles(g,[0,144*7*6]),root=split(parts)
 let pairs=0,hits=0
 const where=[]
 function descend(a,node){
    if(!a.box.intersectsBox(node.bounds))return
    if(!node.tris){descend(a,node.left);descend(a,node.right);return}
    for(let b of node.tris){
       const u=Math.floor(a.idx/42),v=Math.floor(b.idx/42)
       if(v-u<=7||!b.box.intersectsBox(a.box))continue
       pairs++
       if(test(a,b)||test(b,a)){
          hits++
          if(where.length<2)where.push([u,v])
       }
    }
 }
 for(let a of parts)descend(a,root)
 return {pairs,hits,where}
}
const lunar=process.argv.includes('--lunar')
for(let [compact,pitch] of lunar?[[false,0],[false,-.158],[false,-.211]]:[[false,0],[true,0]]){
 const rig=create(compact)
 const {T,w,boat,j,root,part,quays,currentAt,positions,pose}=rig
 const {clasp,glyph}=boat.visit.letter
 w.ferry=boat
 w.eye={aspect:compact?393/852:1920/1080}
 if(lunar)w.dark.value=1
 const items=['司辰金盘','子午星','潮卷','云脊','眉漪','眉峰嵌金','月鳞','云睑','琥珀瞳'].map(k=>[k,part(k)])
 items.unshift(['镜面',clasp])
 const matrices=new T.Matrix4(),v=new T.Vector3(),r=v.clone(),p=v.clone(),s=v.clone()
 let last=null,obstructions={},self=0,first=[],moved=0,pairs=0,seen=0,minDistance=1e8,positionJump=0
 for(let id of [0,1])for(let [num,{mark,label}] of samples.entries())for(let [shift,back] of long?[[0,1.161],[1.547,2.719],[-1.547,-.392]]:[[0,1.161]]){
    w.realm.kunMark=mark;w.realm.kunDye=num
    const quay=quays[id]
    boat.update(j.pos,0,true);j.t=0
    j.pos.set(89+shift,quay.y+j.eyeH,quay.z-quay.dir*back)
    j.pitch=j.goalPitch=pitch
    assert(boat.answer())
    if(lunar)assert((id===1)===(boat.trip().lunar===1))
    const offset=3.978+id*.311+num*1.761+shift*.162
    const steps=fast?14:long?157:50
    const wire=boat.reply.hand.geometry.clone(),dest=wire.attributes.position
    let t=0
    for(let frame=0;frame<=steps;frame++){
       const next=1.684+1e-5+(4.29-1.684-2e-5)*frame/steps
       j.t=next+offset
       boat.update(j.pos,next-t,false);t=next
       pose(j.t);root.visible=true
       boat.visit.render(j.t)
       boat.reply.render(j.t,boat.trip())
       root.updateMatrixWorld(true)
       assert(boat.reply.hand.visible&&!glyph.visible&&boat.reply.bends.length===5)
       matrices.copy(root.matrixWorld).invert()
       const a=boat.reply.hand.geometry.attributes.position
       let h=0,gap=Infinity
       for(let k=0;k<dest.count;k++){
          v.fromBufferAttribute(a,k);minDistance=Math.min(minDistance,v.distanceTo(j.pos))
          if(last&&frame)h=Math.max(h,v.distanceTo(s.fromArray(last,k*3)))
          v.applyMatrix4(matrices)
          dest.setXYZ(k,v.x,v.y,v.z)
          if(!frame||frame===steps){
             p.fromBufferAttribute(glyph.geometry.attributes.position,k)
             currentAt(p,j.t,0,r)
             positionJump=Math.max(positionJump,r.distanceTo(v))
          }
          gap=Math.min(gap,v.y)
       }
       last=a.array.slice();seen++
       moved=Math.max(moved,h/(2.606/steps))
       const tangles=knot(wire)
       pairs+=tangles.pairs
       if(tangles.hits){
          self+=tangles.hits
          if(first.length<4)first.push([label,id,shift,+t.toFixed(3),tangles.hits,tangles.where])
       }
       if(!wireFirst&&gap<1.76){
          for(let [name,o] of items){
             const target=positions(o,j.t)
             const test=cross(wire,target)
             pairs+=test.pairs
             if(test.hits){
                const k=obstructions[name]??={hits:0,frames:0,first:[label,id,shift,+t.toFixed(3),test.where]}
                k.frames++;k.hits+=test.hits
             }
          }
       }
    }
 }
 const out={compact,pitch,lunar,long,seen,minDistance,positionJump,maxSpeed:moved,pairs,obstructions,self,first}
 console.log(JSON.stringify(out))
 if(check)assert(!self&&!Object.keys(obstructions).length&&positionJump<2e-5&&minDistance>1)
}
