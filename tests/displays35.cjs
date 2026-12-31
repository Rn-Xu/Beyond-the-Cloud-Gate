'use strict'
// Rebuild the real static geometry in millimetre-accurate table coordinates.
// Bound whole meshes with axis-aligned boxes. Use the swept crown radius
// and a conservative separate bound for the hanging scroll. Intentionally
// touching layers are compared by bearing height. Only the wall of each
// pot is required to be closed. Thin inlay patches may have open edges.
const {load,scan}=require('./incense34.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs')
const {Batch,displaySet,T,seasonBox,group,vec,bronzeFoot}=load({
  base:'Batch,T,group,vec',chartdesk:'displaySet',solstice:'seasonBox',westdial:'bronzeFoot'
})
const check=process.argv.includes('--check')
function audit(k,compact){
 const W=k===4?2.019:k===5?2.239:3.933*(k%2?.802:.901)*.693,D=k===4?.856:k===5?.573:.618
 const parts=[],layers=[]
 let gap=100,under=100,area=100,base=100,tri=0,flat=0
 const vtx=new T.Triangle(),sizes=[]
 const composite=new T.Box3()
 for(let p of displaySet(k)){
    const b=new Batch();b.compact=compact
    let end=0
    p.build(b,()=>end=b.faces)
    const g=b.geo(),idx=g.index.array
    const hull=p.kind==='pot'?scan(g,0,b.starts[1]?b.i.findIndex(u=>u>=b.starts[1]):end):undefined
    const rigid=b.faces/3
    const q=new T.Matrix4().makeRotationY(p.a).setPosition(p.x,p.y,p.z)
    g.applyMatrix4(q);g.computeBoundingBox()
    const a=g.boundingBox
    composite.union(a)
    const foot=Math.min(W/2-a.max.x,W/2+a.min.x,D/2-a.max.z,D/2+a.min.z)
    const lev=a.min.y
    let pmin=1
    for(let i=0;i<idx.length;i+=3){
       for(let [v,j] of [[vtx.a,0],[vtx.b,1],[vtx.c,2]])v.fromBufferAttribute(g.attributes.position,idx[i+j])
       const face=vtx.getArea()
       if(!Number.isFinite(face))throw new Error(p.tag+' has invalid geometry')
       if(face<1e-13)flat++
       pmin=Math.min(pmin,face)
    }
    area=Math.min(area,pmin);base=Math.min(foot,base)
    tri+=rigid
    const layer=p.kind==='book'&&p.y>0
    if(!layer){under=Math.min(under,lev);if(check)assert(Math.abs(lev)<.00015,k+' '+p.tag+' standing off the worktop '+lev)}
    if(check&&hull)assert.deepEqual([hull.chi,hull.components,hull.flat,hull.unpaired,hull.badWinding],[2,1,0,0,0])
    sizes.push({tag:p.tag,box:[a.min.toArray(),a.max.toArray()],hull,faces:rigid,collision:end/3})
    if(layer){
       const seat=a.min.y-layers.at(-1).box.max.y
       if(check)assert(Math.abs(seat)<.000002,k+' issue between covers '+seat)
       sizes.at(-1).seat=seat
    }
    layers.push({layer,kind:p.kind,box:a,name:p.tag})
 }
 function between(a,b){
   const d=Math.max(...['x','y','z'].map(t=>Math.max(a.box.min[t]-b.box.max[t],b.box.min[t]-a.box.max[t])))
   if(d<gap)gap=d
   parts.push([a.name,b.name,+d.toFixed(6)])
 }
 for(let i=0;i<layers.length;i++)for(let j=i+1;j<layers.length;j++){
    if(layers[i].kind==='book'&&layers[j].kind==='book')continue
    between(layers[i],layers[j])
 }
 let landmark
 if(k<4){
    const w={actors:[],compact}
    const cabinet=seasonBox(w,group(null),k,-.41,0,0)
    const bounds=new T.Box3()
    for(let i=0;i<=90;i++){
       cabinet.pose(.12*i,i/90,1.52*i/90)
       cabinet.root.updateWorldMatrix(true,true)
       bounds.expandByObject(cabinet.root,true)
    }
    landmark=[bounds.min.toArray(),bounds.max.toArray()]
    for(let l of layers)between(l,{box:bounds,name:'lantern'})
 }else if(k===4){
    const stand=bronzeFoot({compact}).geo()
    stand.computeBoundingBox()
    for(let l of layers){
       between(l,{box:stand.boundingBox,name:'stand'})
       const g=l.box.distanceToPoint(vec(0,.793,0))-.555
       parts.push([l.name,'swept dial',g])
       gap=Math.min(gap,g)
    }
 }else{
    const h=.82*2.151
    // The end buttons of the lower roller have a 70 mm radius.
    const y=1.756-.774-.493*h,face=-1.923+1.691+.008
    const rod=new T.Box3(vec(-.56,y-.07,face-.07),vec(.56,y+.07,face+.07))
    for(let l of layers)between(l,{box:rod,name:'wall scroll'})
    landmark=[rod.min.toArray(),rod.max.toArray()]
    if(check)assert(rod.min.y>.038)
 }
 const stat={k,compact,tri,area,flat,gap,base,under,sizes,parts,landmark}
 console.log(k,compact,tri,'flat',flat,'margin',base.toFixed(6),'gap',gap.toFixed(6),'under',under.toFixed(6),'neighbour',JSON.stringify(landmark))
 if(check){assert.equal(flat,0);assert(gap>.003);assert(base>.002)}
 return stat
}
if(require.main===module){
 const entries=[false,true].flatMap(compact=>[0,1,2,3,4,5].map(k=>audit(k,compact)))
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/displays35.json',JSON.stringify(entries,null,1))
}
module.exports={audit}
