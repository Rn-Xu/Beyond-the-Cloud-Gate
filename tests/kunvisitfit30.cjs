'use strict'
// Mesh probe around the entire landing disk. Rendered whiskers, cloth,
// tide and morphs use the shader's reference implementation. Excludes motes.
// Distances here are sampled vertex distances, not swept triangle tests.
const assert=require('node:assert/strict')
const setup=require('./kunrig.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(const compact of [false,true]){
 const {w,T,root,boat,j,currentAt,pose,trackEye}=setup(compact)
 const mark=Array.from({length:49},(_,i)=>[Math.round(128+101*Math.sin(i*.267)),Math.round(124+97*Math.cos(i*.267))])
 const v=boat.visit,r=w.realm,p=new T.Vector3(),q=p.clone(),first=p.clone()
 const out={compact,n:0,vertices:0,wall:1e3,disk:1e3,wide:1e3,wideAt:null,pupil:1e3,player:1e3,near:null,fail:0,beads:0}
 const clock=performance.now()
 w.ferry=boat
 w.inkroad={reverse:false,points:[first]}
 w.verse={kind:null,begin(k){this.kind=k},cancel(){this.kind=null}}
 Object.assign(r,{fiveMark:mark,dye:2,openSky:7})
 Object.assign(j,{floor:{site:-5,petal:6},yaw:0,pitch:.062})
 const b=long?13:5
 const gap=long?13.228:8.577
 for(let branch=0;branch<(long?4:2);branch++){
    v.reset()
    delete r.kunMark
    w.inkroad.reverse=false
    w.inkroad.points=[first]
    w.verse.kind=null
    const t0=12.104+3.461*branch,wait=[5.377,9.675,11.034,13.633][branch],returnAt=wait+gap
    let firstCall=-1
    for(let i=0;i<=Math.ceil((returnAt+4.511)*b);i++){
       const t=i/b
       j.t=t0+t
       j.fly=t<1.71||t>=returnAt
       w.inkroad.reverse=t>=returnAt
       if(t>=wait&&firstCall<0){
          assert.equal(v.focus()?.key,'kun-gift')
          j.yaw=Math.PI;assert(!v.focus())
          j.yaw=0;v.focus().use();firstCall=t
       }
       v.update(j.pos,1/b)
       if(!v.active){
          if(t>=returnAt+4.08-1e-6)assert(w.inkroad.reverse)
          else assert.fail('Kun vanished before leaving')
          continue
       }
       pose(j.t)
       v.render(j.t)
       root.updateMatrixWorld(true)
       if(firstCall>=0){
          const seen=!!r.kunMark
          assert.equal(seen,t-firstCall>=3.574)
          if(seen)assert.deepEqual(mark,r.kunMark)
       }
       out.beads=Math.max(out.beads,v.beads)
       if(root.scale.x<.003)continue
       out.n++
       root.traverseVisible(o=>{
          const a=o.geometry?.attributes?.position,m=o.material?.userData?.stream
          if(!a||m===undefined)return
          const morph=o.morphTargetInfluences,eye=o.geometry.attributes.lookFore
          for(let k=0;k<a.count;k++){
             if(morph)o.getVertexPosition(k,p)
             else p.fromBufferAttribute(a,k)
             if(eye)trackEye(o.geometry,k,p)
             currentAt(p,j.t,m,q);q.applyMatrix4(o.matrixWorld)
             const d=q.x*q.x+q.z*q.z
             if(!Number.isFinite(d+q.y))throw Error(o.name+' '+k)
             const y=q.y
             if(d<out.wall*out.wall&&y>=-2.78&&y<=.633)out.wall=Math.sqrt(d)
             if(d>100)continue
             const dx=Math.sqrt(d)
             const pupil=Math.sqrt(d+y*y)
             out.pupil=Math.min(out.pupil,pupil)
             const a1=Math.max(0,dx-2.348)
             const b1=Math.max(y+1.492,-2.727-y,0)
             const disk=Math.sqrt(a1*a1+b1*b1)
             out.disk=Math.min(out.disk,disk)
             // Bound the real lower boss, the 14+14 lobes and the bronze
             // lip separately. Tests use all extents, including attachments.
             const edge=Math.max(dx-3.545,0),low=Math.max(y+2.096,-2.4-y,0)
             const pink=Math.max(dx-3.078,0),lip=Math.max(y+1.754,-2.608-y,0)
             const foot=Math.max(dx-1.698,0),heel=Math.max(y+1.62,-3.587-y,0)
             const wide=Math.min(disk,Math.sqrt(edge*edge+low*low),Math.sqrt(pink*pink+lip*lip),Math.sqrt(foot*foot+heel*heel))
             if(wide<out.wide){out.wide=wide;out.wideAt={name:o.name,t,branch,p:q.toArray()}}
             const a2=Math.max(0,dx-2.325),b2=Math.max(y-.349,-1.65-y,0)
             const h=Math.sqrt(a2*a2+b2*b2)-.18
             if(h<out.player){
                out.player=h;out.near={name:o.name,index:k,branch,t,local:p.toArray(),world:q.toArray()}
             }
             if(h<0||disk<.0001)out.fail++
          }
          out.vertices+=a.count
       })
    }
    assert(!v.active)
 }
 out.ms=Math.round(performance.now()-clock)
 console.log(JSON.stringify(out))
 if(check)assert(out.fail===0&&out.player>.14&&out.disk>.08&&out.wide>.042&&out.beads>7.66)
}
