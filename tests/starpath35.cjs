'use strict'
// Exhaustive journal masks for both towers plus the crossing, and
// continuous vertical clearance of the star-themed lift. All distances in m.
const fs=require('node:fs'),assert=require('node:assert/strict'),{load}=require('./incense34.cjs')
const {T,Batch,vec,group,casting,flow,caches,towerLanding,packProps,well}=load({
  base:'T,Batch,vec,group',skyplate:'casting',chartlights:'flow,caches',guideway:'towerLanding',
  geopack:'packProps',lotuslift:'well'
})
function plate(compact,east){
 const b=new Batch(),l=new Batch();b.compact=compact
 casting(b,l,east)
 const size=new T.Box3()
 let faces=0,flat=0
 for(let a of [b,l]){
   const g=a.geo(),p=g.attributes.position,v=g.index.array
   const tri=new T.Triangle()
   for(let i=0;i<v.length;i+=3){
      tri.a.fromBufferAttribute(p,v[i]);tri.b.fromBufferAttribute(p,v[i+1]);tri.c.fromBufferAttribute(p,v[i+2])
      faces++
      if(tri.getArea()<1e-13)flat++
   }
   g.computeBoundingBox();size.union(g.boundingBox)
 }
 const reach=Math.max(-size.min.x,-size.min.z,size.max.x,size.max.z)
 const lower=size.min.y,above=size.max.y
 // The nearest stationary bronze sill runs from .921-.113/2.
 const lip=.921-.113/2-reach
 const tile=well-reach,cage=.856-reach
 assert(flat===0&&above<.0075&&lower>-.2221&&lip>.007&&tile>.019&&cage>.002)
 return {compact,east,faces,flat,reach,lower,above,lip,tile,cage}
}
function paths(){
 const p=group(null),set=caches(p,false),all=set.plan
 const colors=set.light.geometry.attributes.color
 const before=colors.array.slice()
 packProps({scene:p})
 assert.strictEqual(colors,set.light.geometry.attributes.color)
 assert(all.length===19)
 let minEdge=10,minDial=10
 for(let {x,y,z,lane}of all){
    const r=.087
    // .156/.160 are the actual stone tops. Boxes are smaller than the
    // visible walkway so all pieces lie on their own marble surface.
    minEdge=Math.min(minEdge,lane?Math.min(10.29-Math.abs(x),1.7085-Math.abs(z+.486))-r:Math.min(2.4125-Math.abs(x),5.433-Math.abs(z-7.78))-r)
    minDial=Math.min(minDial,Math.hypot(z+.73,x)-r-4.73)
    assert.equal(y,lane?.156:.16)
 }
 assert(minEdge>.71&&minDial>.09)
 const levels=[.219,4.39342,8.20752]
 const stations=[-1,1].map(d=>({key:'stars'+(d<0?'W':'E'),p:{position:vec(89,22,-30)},X:10.857*d,levels,station:0}))
 const j={mode:'play',fly:false,pos:vec(89,23.811,-20),eyeH:1.65,dive:{on:false}}
 const marks=new Set(),w={realm:{guide:'',has:k=>marks.has(k)},journey:j,lifts:stations}
 const focus=key=>key
 let checks=0,steps=0
 const cycle=positions=>{
    for(let x of positions){
       j.pos.set(89+x,23.811,-30.327)
       const q=flow(w),g=towerLanding(w,focus)
       const missing=[0,1,2,3].filter(n=>!marks.has('season-'+n))
       const dest=!missing.length?0:missing.some(i=>i<2)&&(x<=4||!missing.some(i=>i>=2))?-1:1
       assert.equal(q.out,dest)
       const other=x< -3.934?-1:x>3.934?1:2
       assert.equal(q.entry,other===dest?2:other)
       if(dest===0)assert.equal(g,null)
       else assert.equal(g,'lift-stars'+(dest===-1?'W':'E')+'-0')
       checks++
    }
 }
 for(let mask=0;mask<16;mask++){
    marks.clear();w.realm.guide=''
    assert.equal(flow(w),null)
    for(let i=0;i<4;i++)if(mask&(1<<i))marks.add('season-'+i)
    if(mask===15)marks.add('year')
    marks.add('annals')
    j.pos.set(89,23.811,-20)
    assert.equal(flow(w).entry,mask===15?2:0)
    cycle([-11,-5.22,0,7,10.31])
    for(let [k,lift]of stations.entries()){
       for(let a of [1,2])for(let h of [0,1,2]){
          lift.station=h
          j.pos.set(89+lift.X,22+levels[a]+j.eyeH,-29.912)
          const label='season-'+(2*k+a-1)
          const g=towerLanding(w,focus)
          assert.equal(g,marks.has(label)?(h===a?'lift-':'call-')+lift.key+'-'+a:label)
          assert.equal(flow(w),null)
          checks++
       }
       lift.station=0
    }
    j.pos.set(89,23.911,-30)
    for(let guide of ['free','dipper','seal','wish','ironhall']){
       w.realm.guide=guide
       assert.equal(flow(w),null)
       checks++
    }
    w.realm.guide='year';assert(flow(w))
    w.realm.guide='voyage';assert(flow(w))
    w.realm.guide=''
    for(let [obj,name]of [[j,'fly'],[j,'riding'],[j.dive,'on']]){
       obj[name]=true;assert.equal(flow(w),null);obj[name]=false;checks++
    }
    marks.add('voyage');assert.equal(flow(w),null)
 }
 for(let out of [-1,1,0]){
    const active=all.filter(v=>v.lane===out)
    const seen=active.map(()=>-1)
    for(let n=0;n<190;n++){
       set.apply(n/60,1/60,{out,entry:2})
       steps++
       active.forEach((v,i)=>{
          if(v.bright>.718&&seen[i]<0)seen[i]=n
       })
    }
    assert(seen.every(n=>n>=0))
    for(let n=0;n<75;n++)set.apply(n/60,1/60,null)
    assert.deepEqual(colors.array,before)
 }
 return {checks,steps,minEdge,minDial,inlays:all.length}
}
const q={lifts:[false,true].flatMap(c=>[false,true].map(e=>plate(c,e))),paths:paths()}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/starpath35.json',JSON.stringify(q,null,1))
console.log(JSON.stringify(q))
