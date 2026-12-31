// Ten hinged leaves, the metal drum, then the five simultaneous rides.
const T=require('three'),es=require('esbuild'),fs=require('node:fs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const {inspect}=require('./meshquality.cjs')
const contents=`export * from './src/aster'
export {at} from './src/aoskull'
export {flightPoint,lampTip,lampRadius,constellationPose,spreadAt} from './src/lampflight'`
const out=es.buildSync({stdin:{contents,resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'sky',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
const {starLamp,at,flightPoint,lampTip,lampRadius,constellationPose,spreadAt}=Function('require','return '+out.outputFiles[0].text.replace(/^var sky=/,''))(require)
const assert=require('node:assert/strict'),I=new T.Matrix4()
function piece(g,first,end){
 const idx=g.index.array,p=g.attributes.position.array
 const verts=new Map(),q=new T.BufferGeometry(),tri=[],edges=new Map()
 for(const [k,b] of Object.entries(g.attributes))q.setAttribute(k,b)
 for(let i=0;i<idx.length;i++){
   let j=idx[i]
   if(j>=end||j<first)continue
   const key=[p[3*j],p[3*j+1],p[3*j+2]].map(x=>Math.round(x*1e7)).join(' ')
   if(!verts.has(key))verts.set(key,j)
   tri.push(verts.get(key))
 }
 for(let i=0;i<tri.length;i++){
    const a=tri[i],b=tri[i%3===2?i-2:i+1]
    const key=a<b?a+' '+b:b+' '+a
    const v=edges.get(key)||[0,0]
    v[0]++;v[1]+=Math.sign(b-a);edges.set(key,v)
 }
 const boundary=Array.from(edges.values()).filter(v=>v[0]!==2||v[1]!==0).length
 q.setIndex(tri)
 return {q,boundary}
}
const reports=[],log=console.log,check=process.argv.includes('--check')
const count=process.argv.includes('--long')?64:4
for(let lite of [false,true]){
 const source=starLamp(lite)
 const g=source.clone()
 const steps=[]
 const r={lite,triangles:g.index.count/3,steps,pairs:0,bad:0,maxR:0}
 for(let step=0;step<=count;step++){
    const t=step/count,pos=g.attributes.position
    for(const k of ['normal','position']){
       const a=g.attributes[k],p=source.attributes[k],q=source.morphAttributes[k][0]
       const tmp=new T.Vector3(),tmp2=tmp.clone()
       for(let j=0;j<a.count;j++){
          tmp.fromBufferAttribute(p,j).lerp(tmp2.fromBufferAttribute(q,j),t)
          if(k==='normal')tmp.normalize()
          else r.maxR=Math.max(r.maxR,tmp.length())
          a.setXYZ(j,tmp.x,tmp.y,tmp.z)
       }
    }
    const shapes=[],faults=[],hinge=new T.Vector3()
    const mp={step,pairs:0,hits:0,flips:0,invalid:0,boundary:0,collapsed:0,links:0,other:0,worst:1}
    for(let i=0;i<11;i++){
       const {q,boundary}=piece(g,source.partStarts[i],source.partStarts[i+1]||Infinity)
       const a=(i-1)*2*Math.PI/10
       hinge.set(.072*Math.cos(a),.072*Math.sin(a),0)
       let res
       try{console.log=()=>{};res=inspect('s'+i,q)}finally{console.log=log}
       const def={boundary,...res}
       for(let key of ['pairs','hits','flips','invalid','boundary','collapsed'])mp[key]+=def[key]
       mp.worst=Math.min(mp.worst,res.worst)
       if(boundary||res.hits||res.flips||res.invalid||res.collapsed)faults.push([i,def])
       const pieceTree=precompute(q)
       for(let j=0;j<i;j++){
          const pinned=o=>o.a.distanceToSquared(hinge)<1e-12||o.b.distanceToSquared(hinge)<1e-12||o.c.distanceToSquared(hinge)<1e-12
          const out=pairs(pieceTree,I,shapes[j],I,j===0?(a,b)=>pinned(a)&&pinned(b):null,3)
          mp.pairs+=out.tested
          if(j===0){
             let nearest=100,v=new T.Vector3()
             for(const k of q.index.array)nearest=Math.min(nearest,v.fromBufferAttribute(pos,k).distanceTo(hinge))
             if(nearest<1e-6)mp.links++
             // Only the hinge can touch the same casting on the hub.
             if(out.hits){
                mp.other++;faults.push([i,j,out.hits,out.where])
             }
          }else if(out.hits){
             mp.other++;faults.push([i,j,out.hits,out.where])
          }
       }
       shapes.push(pieceTree)
    }
    r.pairs+=mp.pairs
    if(faults.length||mp.links!==10){
       if(!r.bad)log('first',lite,mp,faults.slice(0,2))
       r.bad++
    }
    steps.push(mp)
 }
 reports.push(r);log(lite,r.triangles,r.pairs,r.bad,r.maxR,steps.length)
}
const lamps=[[0,1.886],[.951,.886],[-1.334,.219],[1.334,.219],[-.951,.886]].map(([x,y],i)=>{
 const seed=2*Math.PI*i*2/5,goal=new T.Vector3(...at(.29+.0552*y,.239*x,.492*.527+.104))
 goal.z+=8.218
 return {seed,goal,x:2.184*Math.sin(seed),p:new T.Vector3()}
})
const smooth=(y,a,b)=>{const t=Math.max(0,Math.min(1,(y-a)/(b-a)));return t*t*(3-2*t)}
const gaps={dish:100,other:100,active:0,checks:0,offaxis:100,near:100,planar:100,planarNear:100,planarChecks:0,affineError:0}
const alt=new T.Vector3(),top=new T.Vector3()
const R=Math.max(...reports.map(r=>r.maxR))
for(let f=0;f<=5*600;f++){
 const age=f/600,extent=.512*spreadAt(age,.34/.512)
 const common=extent>.34000000001
 const frame=constellationPose(age,{})
 lamps.forEach((a,i)=>{
    const t=(age-.41-.12*i)/3.69
    a.on=t>0&&t<1
    if(!a.on)return
    const p=flightPoint(a,t,a.p)
    // x and y deviations enter the flight transform linearly. Apply
    // the full outer limit in any direction, including foreshortening.
    const home=lampTip(a.seed)
    a.tip=[home[0]+1,home[1]];flightPoint(a,t,alt);alt.sub(p)
    a.tip=[home[0],home[1]+1];flightPoint(a,t,top);top.sub(p)
    a.tip=undefined
    const xx=alt.lengthSq(),xy=alt.dot(top),yy=top.lengthSq()
    a.extent=extent*Math.sqrt((xx+yy+Math.hypot(xx-yy,2*xy))*.5)
    // In the short freehand expansion the five transforms must coincide.
    // Verify columns and common origin against the real flight functions.
    if(common){
       const base=p.clone().addScaledVector(alt,-home[0]).addScaledVector(top,-home[1])
       if(!i){frame.X=alt.clone();frame.Y=top.clone()}
       gaps.affineError=Math.max(gaps.affineError,base.distanceTo(new T.Vector3(0,frame.height,frame.z)),
          alt.distanceTo(frame.X),top.distanceTo(frame.Y),Math.abs(xx-frame.size**2),Math.abs(yy-xx),Math.abs(xy))
    }
    a.r=R*lampRadius(t)
    gaps.active++
    const r=Math.hypot(p.x,p.z)
    gaps.dish=Math.min(gaps.dish,Math.hypot(Math.max(0,r-.789),Math.max(0,p.y-1.605))-a.r)
    gaps.near=Math.min(gaps.near,Math.hypot(Math.max(0,r-.789),Math.max(0,p.y-1.605))-a.r-a.extent)
    if(common)gaps.planarNear=Math.min(gaps.planarNear,Math.hypot(Math.max(0,r-.789),Math.max(0,p.y-1.605))-a.r-a.extent)
    for(let j=0;j<i;j++)if(lamps[j].on){
       gaps.checks++
       // tracePlan accepts only outlines whose five chord projections
       // remain at least .617; convex interpolation preserves this bound.
       const guaranteed=common?.617*frame.size:p.distanceTo(lamps[j].p)-a.extent-lamps[j].extent
       const clearance=guaranteed-a.r-lamps[j].r
       if(common){gaps.planarChecks++;gaps.planar=Math.min(gaps.planar,clearance)}
       gaps.offaxis=Math.min(gaps.offaxis,clearance)
       gaps.other=Math.min(gaps.other,p.distanceTo(lamps[j].p)-a.r-lamps[j].r)
    }
 })
}
log(gaps)
fs.writeFileSync('work/reports/star-lamps.json',JSON.stringify({reports,gaps},null,1))
if(check)assert(reports.every(q=>!q.bad&&q.maxR<.236)&&gaps.other>.015&&gaps.dish>.015&&gaps.near>.015&&gaps.offaxis>.015&&gaps.planarChecks>2950&&gaps.affineError<1e-8)
