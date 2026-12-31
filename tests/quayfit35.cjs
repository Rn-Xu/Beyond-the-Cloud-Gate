// Conservative pier spans include the lanterns, frame and two rails.
// Intersect the actual deformed vertices with the volumes during ferry
// update, and measure rider clearance over the lower back on boarding.
const assert=require('node:assert/strict')
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
const name=process.argv.includes('--mobile')?'compact':'desktop'
const {w,T,root,j,boat,part,deckHeight,quays,currentAt}=require('./kunrig.cjs')(name==='compact')
const v=()=>new T.Vector3(),p=v(),a=v(),q=v(),m=new T.Matrix4(),foot=v()
const rear=[],back=[],block={},hist={},stats={}
let mountHits=0,minMargin=100,worst=null,maxHeight=-100,checks=0,any=0
const kinds=new Map()
// Include the engraved forehead mount and its actual nested ink thread.
w.realm.kunMark=Array.from({length:49},(_,i)=>[128+Math.round(121*Math.sin(i*.27)),128+Math.round(117*Math.cos(i*.27))])
w.realm.kunDye=1
w.eye={aspect:name==='compact'?393/852:16/9}
boat.visit.render(j.t)
root.updateMatrixWorld(true)
const meshes=[]
root.traverse(o=>{if(o.isMesh&&o.geometry&&o.material?.userData?.stream!==undefined)meshes.push(o)})
assert(meshes.includes(boat.visit.letter.glyph)&&meshes.includes(boat.visit.letter.clasp))
console.log('Ferry with nested crest and ink',meshes.length)
for(let o of meshes){
 const x=o.geometry.attributes.position,mode=o.material.userData.stream
 const samples=[]
 for(let i=0;i<x.count;i++){
    p.fromBufferAttribute(x,i).applyMatrix4(o.matrixWorld)
    if(i%3===1&&!long)continue
    if(p.z<-4.88||Math.abs(p.x)>4.63||p.z>3.678)
       rear.push([p.clone(),mode,o.name])
    if(p.z<.37&&p.y>-.141&&Math.abs(p.x)<1.93)
       back.push([p.clone(),mode,o.name])
    samples.push(p.clone())
 }
 kinds.set(o.name,samples.length)
}
// Cull entire clumps before evaluating the trigonometric motion field.
// Half-widths exceed the analytic displacement in each direction.
const groups=new Map(),scope=new T.Box3(),span=new T.Box3()
for(let line of rear){
 const [r,mode]=line
 const key=[mode,Math.floor(r.x*2),Math.floor(r.z*2)].join('/')
 let node=groups.get(key)
 if(!node){node={bounds:new T.Box3(),rows:[],mode};groups.set(key,node)}
 node.bounds.expandByPoint(r)
 node.rows.push(line)
}
for(let {bounds,mode} of groups.values())bounds.expandByVector(mode===1?new T.Vector3(.974,2.968,.171):new T.Vector3(.471,1.657,.366))
let selected=0
function dock(stage,k){
 const b=quays[k]
 if(Math.abs(root.position.z-b.z)>11.2||Math.abs(root.position.y-b.y)>6.621)return
 scope.min.set(86.68,b.y-1.35,b.z+(k?-.218:-7.206))
 scope.max.set(91.32,b.y+2.496,b.z+(k?7.206:.218))
 for(let {bounds,rows} of groups.values()){
 if(!span.copy(bounds).applyMatrix4(root.matrix).intersectsBox(scope))continue
 selected+=rows.length
 for(let [r,mode,key] of rows){
    currentAt(r,j.t,mode,q)
    q.applyMatrix4(root.matrix)
    const x=Math.abs(q.x-89),z=(q.z-b.z)*b.dir,y=q.y-b.y
    if(z>.214||z< -7.2||x>2.313||y< -1.346||y>2.49)continue
    if((x<2.188&&y<.131)||(x>1.55&&z<=.071&&y<2.49)){
       const label=stage+' '+k+' '+key
       block[label]=(block[label]||0)+1
       if(!hist[label])hist[label]=[j.t,...q.toArray(),...r.toArray()].map(y=>+y.toFixed(3))
    }
 }
 }
 checks+=rear.length
}
function aboard(phase){
 foot.copy(j.pos);foot.y-=j.eyeH
 m.copy(root.matrix).invert()
 foot.applyMatrix4(m)
 if(foot.z< -6.296||foot.z>.41)return
 let highest=-100,info=null
 for(let [r,mode,key] of back){
    if(Math.abs(r.z-foot.z)>.533||Math.abs(r.x-foot.x)>.586)continue
    currentAt(r,j.t,mode,q)
    const dh=q.y-foot.y
    if((q.x-foot.x)**2+(q.z-foot.z)**2<.158**2&&dh>highest){
       highest=dh;info=[key,...q.toArray()]
    }
 }
 if(highest===-100)return
 if(highest>.018)mountHits++
 const area=foot.z< -3.4?'stock':foot.z< -.818?'back':'saddle'
 if(!stats[area]||stats[area].high<highest)stats[area]={high:+highest.toFixed(5),at:+foot.z.toFixed(3)}
 if(highest>maxHeight){
    maxHeight=highest
    worst={phase,at:j.t,info,foot:foot.toArray()}
 }
}
function step(dt,k,measure){
 let stage=boat.trip()?.type||'rest'
 j.t+=dt
 boat.update(j.pos,dt,false)
 root.updateMatrix()
 if(measure&&root.scale.x>.089){
    if(stage==='ride')aboard((k?'-':'+')+(j.vr?'vr':'desk'))
    for(let i=0;i<2;i++)dock(stage,i)
 }
 any++
}
const starts=long?[0,-1.497,1.497,-.927,.927,0,1.151,-1.151]:[0,1.438]
for(let k of [0,1])for(let vr of [false,true])for(let l=0;l<starts.length;l++){
 const quay=quays[k]
 boat.update(j.pos,0,true)
 j.t=l*2.7243+k*3.19+.45+(vr?2.017:0)
 j.vr=vr
 j.pos.set(89+starts[l],quay.y+j.eyeH,quay.z-quay.dir*(1.161+(l%2?.919:0)))
 assert.equal(boat.atPier(),k)
 assert.ok(boat.answer());assert.equal(boat.trip().answer,true)
 const dt=1/(long?48:24)
 while(boat.trip())step(dt,k,true)
 assert.equal(boat.moored(),k)
 const wait=long?17:7
 for(let i=0;i<wait;i++)step(.19,k,true)
 w.interests.find(q=>q.key==='board-'+k).use()
 assert.ok(boat.aboard)
 while(boat.trip()){
    const b=boat.trip()
    if(b.type==='ride'&&b.t>b.lead+1.416&&b.t<b.lead+b.span-1.84)step(.266,k,false)
    else step(dt,k,true)
 }
 assert.ok(!boat.aboard)
}
console.log({name,long,any,checks,selected,block,hist,mountHits,maxHeight,worst,stats})
if(check&&(Object.keys(block).length||mountHits))process.exitCode=1
