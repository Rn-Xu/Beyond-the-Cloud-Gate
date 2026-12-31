'use strict'
const {cross,span}=require('./meshclearance30.cjs')
const {cut}=require('./aosections.cjs')
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
for(let small of [false,true]){
 const {geo,ranges,part,positions,root,w,T}=require('./aorig.cjs')(small)
 const base=geo.skull
 const body=ranges.caudal
 const tail=[body[0],ranges.skull[0]]
 const stores={},bad={},where={}
 let hits=0,n=0
 const checkJoin=(x,a,A,b,B,other=false)=>{
    const q=cross(a,b,1,A,B)
    const k=other?!!q.hits:!q.hits
    n++;hits+=q.hits
    if(k){
       bad[x]=(bad[x]||0)+1
       where[x]??=other?q.where[0]:span(a,A).getCenter(new T.Vector3()).toArray().map(k=>+k.toFixed(3))
    }
 }
 for(let [name,section] of [['尾棘',tail],['覆甲',ranges.shell],['十二腹甲',ranges.shell]]){
    const g=part(name).geometry
    for(let [i,r] of cut(g).entries()){
       checkJoin(name+i,g,r,base,section)
    }
 }
 for(let name of ['尾翎','翎穗']){
    const o=part(name),G=cut(o.geometry)
    for(let i=0;i<(long?46:3);i++){
       const g=positions(o,.254+i*.495)
       for(let [j,r] of G.entries()){
          checkJoin(name+j,g,r,base,tail)
          checkJoin(name+j+'碰壳',g,r,base,ranges.shell,true)
          checkJoin(name+j+'碰棘',g,r,part('尾棘').geometry,null,true)
       }
    }
 }
 const l=base.attributes.position,p=new T.Vector3(),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
 const shellG=new T.BufferGeometry().setAttribute('position',l)
 shellG.setIndex(new T.BufferAttribute(base.index.array.slice(...ranges.shell),1))
 const shell=new T.Mesh(shellG,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const start=base.index.getX(body[0]),width=small?24:36
 let cap=1e4,seam=0
 for(let i=start;i<=start+width;i++){
    p.fromBufferAttribute(l,i)
    const y=p.y;p.y=8;ray.set(p,down)
    const h=ray.intersectObject(shell)
    if(h.length<2){seam++;continue}
    cap=Math.min(cap,h[0].point.y-y,y-h.at(-1).point.y)
 }
 console.log(JSON.stringify({small,n,hits,cap,seam,bad,where}))
 if(check&&(Object.keys(bad).length||seam||cap<.031))process.exitCode=1
}
