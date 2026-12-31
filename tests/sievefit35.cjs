'use strict'
// The outer millimetres of every cane are bound *inside* the rim.
// Test the visible weave at the mesh level, then compare the two lifts
// at twenty-four off-centre points as well as each crossing centre.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,scan}=require('./incense34.cjs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const {T,caneSheet,sieveBand,hookPlan,wareGrid}=load({waregrid:'wareGrid',base:'T',teasieve:'caneSheet,sieveBand,hookPlan'})
const verify=process.argv.includes('--check'),I=new T.Matrix4()
function section(strip,x,y){
   const {g}=strip,idx=g.index.array,p=g.attributes.position
   const heights=[]
   for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const ax=p.getX(a),ay=p.getY(a),u=p.getX(b)-ax,v=p.getX(c)-ax,h=p.getY(b)-ay,k=p.getY(c)-ay
      const D=u*k-v*h
      if(Math.abs(D)<1e-12)continue
      const f=((x-ax)*k-(y-ay)*v)/D,t=(u*(y-ay)-h*(x-ax))/D
      if(f>=-1e-5&&t>=-1e-5&&f+t<=1.00001)heights.push((1-f-t)*p.getZ(a)+f*p.getZ(b)+t*p.getZ(c))
   }
   return heights
}
function simplify(g,n,shape,level){
   if(!level)return g
   const map=new Uint32Array(g.attributes.position.count)
   wareGrid(map,0,n,map.length/(n+1)-1,shape,level===1)
   const idx=g.index.array,list=[]
   for(let i=0;i<idx.length;i+=3){
      const a=map[idx[i]],b=map[idx[i+1]],c=map[idx[i+2]]
      if(a!==b&&b!==c&&c!==a)list.push(a,b,c)
   }
   g.setIndex(list)
   return g
}
function test(small,r,level){
   const group=caneSheet(r,small),ring=scan(simplify(sieveBand(r,small),small?40:64,'wovenRim',level))
   const {count,d,edge,strips}=group
   const s={r,small,level,ring,triangles:ring.faces,joins:0,ends:0,dock:1,strips:strips.length,peak:1,tipsZ:0,
       pairs:0,tests:0,cross:0,hits:[],minGap:1,white:0,turned:0}
   const H=hookPlan(r===.238?2.157:2.012,r,r===.238)
   s.loop=H.loop+H.ring-H.wire-H.axle-H.bolt
   s.loose=H.axle-H.bolt-(H.loop-H.ring+H.wire)
   for(let [i,c] of strips.entries()){
      simplify(c.g,6,'reed',level)
      const stats=scan(c.g),p=c.g.attributes.position
      s.triangles+=stats.faces
      assert.deepEqual([stats.components,stats.unpaired,stats.badWinding,stats.flat,stats.chi],[1,[12,8,6][level],0,0,0])
      for(let start of [0,p.count-7])for(let j=start;j<start+6;j++){
         const rho=Math.hypot(p.getX(j),p.getY(j))
         s.dock=Math.min(s.dock,rho-(r-.026))
         s.peak=Math.min(s.peak,r+.013-rho)
         s.tipsZ=Math.max(s.tipsZ,Math.abs(p.getZ(j)))
         s.ends++
      }
      c.tree=precompute(c.g)
      for(let k=0;k<i;k++){
         const o=strips[k]
         const v=pairs(c.tree,I,o.tree,I,null,1)
         s.tests+=v.tested;s.pairs++
         if(v.hits&&s.hits.length<10)s.hits.push([k,i,v.hits,v.where])
         if(o.axis===c.axis)continue
         const cx=(c.axis>0?c.row:o.row),cy=(o.axis<0?o.row:c.row)
         if(d*Math.hypot(Math.abs(cx)+edge,Math.abs(cy)+edge)>r-.022)continue
         s.joins++
         for(let a of [-.19,-.11,0,.11,.19])for(let b of [-.19,-.11,0,.11,.19]){
            const x=d*(cx+a),y=d*(cy+b)
            const p=section(c,x,y),q=section(o,x,y)
            if(!p.length||!q.length){s.white++;continue}
            const first=(cx+cy)&1?1:-1
            const gap=first>0?Math.min(...p)-Math.max(...q):Math.min(...q)-Math.max(...p)
            if(gap<0)s.turned++
            s.minGap=Math.min(s.minGap,gap)
            s.cross++
         }
      }
   }
   return s
}
const data=[]
for(let level of [0,1,2])for(let small of [false,true])for(let r of [.181,.279,.238]){
 const v=test(small,r,level);data.push(v)
 console.log(JSON.stringify([r,small,v.triangles,v.tests,v.joins,v.cross,v.hits.length,v.minGap,v.turned,v.white,v.dock,v.tipsZ,v.loop,v.loose]))
}
fs.mkdirSync('work/reports',{recursive:true})
const name=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'sievefit35'
fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(data,null,1))
if(verify)for(let q of data){
   assert.deepEqual([q.ring.chi,q.ring.flat,q.ring.unpaired,q.ring.badWinding],[0,0,0,0])
   assert(q.loop>0&&q.loop<.0002&&q.loose>.009)
   assert(!q.white&&!q.turned&&!q.hits.length)
   assert(q.dock>0&&q.peak>.008&&q.tipsZ<.011)
   assert(q.joins>30&&q.cross===q.joins*25&&q.minGap>.0031)
}
