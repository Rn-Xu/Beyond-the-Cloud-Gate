const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const row=await p.evaluate(()=>{
    const {w,j,T}=dev
    j.start('explore');w.memory.market()
    const {lane,speed,root,groups,lead}=w.parade
    let hit=0,gap=1e4,lost=0,cross=1e5,count=0,detail=null,where=null
    const a=new T.Object3D(),v=new T.Vector3(),poses=[]
    const base=root.parent.position
    for(let cycle=0;cycle<393;cycle++){
       const d=cycle/393*lane.length
       const t=d/speed
       poses.length=0
       for(let i=0;i<=20;i++){
          const u=i===0?d:d-1.001-i*3.341
          const scale=i===0?1.423:.628+.414*(.5+.5*Math.sin(i*172.2+1.211))
          lane.at(a,u,t,i,scale)
          if(!Number.isFinite(a.position.length()))lost++
          const spheres=[]
          let flex=i===0?.47*Math.sin(t*3.44):.479*Math.sin(t*4.643+i*1.11)
          for(const [x,y,z,h] of [[0,0,.24,.506],[0,.029,-.188,.531],[-.409*Math.sin(flex),.064,-.543-.409*Math.cos(flex),.553],...(i===0?[[0,-.534,.114,.224]]:[])]){
             v.set(x,y,z).applyMatrix4(a.matrix).add(base)
             const r=h*scale,g=w.collision.body(v.x,v.y,v.z,false,true,r+.238)-r
             if(g<gap){gap=g;detail={i,cycle,part:z,scale,pos:v.clone().sub(base).toArray()}}
             if(g<0)hit++
             count++
             for(let [c,r2,k] of poses){
                let q=c.distanceTo(v)-r-r2
                if(q<cross){cross=q;where={i,k,cycle,pos:v.clone().sub(base).toArray()}}
             }
             spheres.push([v.clone(),r,i])
          }
          poses.push(...spheres)
       }
    }
    const r=w.realm
    r.obtain('buns');r.obtain('offering');r.obtain('fishlamp');r.dye=1
    r.obtain('awaken');r.obtain('parade')
    const N=[]
    for(let i=0;i<65;i++){
       j.t+=.513;dev.draw()
       N.push(root.visible?(lead.root.visible?1:0)+groups.reduce((n,k)=>n+k.fish.count,0):0)
    }
    const pos=lead.root.position.clone()
    r.obtain('awaken');dev.advance(.034)
    const jump=lead.root.position.distanceTo(pos)
    return {hit,gap,lost,cross,count,where,detail,N,jump,length:lane.length}
 })
 console.log(JSON.stringify(row))
 assert.equal(row.lost,0);assert.equal(row.hit,0)
 assert(row.cross>0)
 assert(row.N[0]===0&&row.N.at(-1)===21)
 assert(row.jump<.31)
})
