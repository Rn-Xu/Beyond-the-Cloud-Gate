// Contact of moving or independently sculpted parts, in metres. This
// deliberately does not flag embedded ornaments, neck tenons, or the pad
// pressing on the ball as penetrations. Use guardian30 for the turntable.
'use strict'
const fs=require('fs'),es=require('esbuild'),assert=require('node:assert/strict'),T=require('three')
const source=es.buildSync({stdin:{contents:"export * from './src/leoface';export {lionIndex} from './src/leodistance';export {Batch} from './src/base';export {lionSeat,shishiBell} from './src/leoseat';export {jade,sun,assemble} from './src/leogate'",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',external:['three'],define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text
const mod={}
Function('module','require',source)(mod,require)
const lib=mod.exports
const {audit}=require('./partconnect30.cjs')
const full=process.argv.includes('--long')
const report={long:full,assemblies:[],faces:[],failure:[],curls:0}
let level=0
function fit(g,seat,measure){
    const idx=g.index.array,n=lib.lionIndex(g,seat,level),out=[]
    const cuts=Object.entries(measure||{})
    const curls=new Set(g.parametric.filter(([a,h,k])=>h===32&&k===32).map(q=>q[0]))
    const face=g.parametric.find(([a,h,k])=>h===128&&k===70)?.[0]
    let old,lo,hi
    for(let k=0;k<idx.length;k+=3){
       for(let [key,i]of cuts)if(k===i)measure[key]=out.length
       const a=n[idx[k]],b=n[idx[k+1]],c=n[idx[k+2]]
       if(a===b||b===c||c===a)continue
       out.push(a,b,c)
    }
    g.setIndex(out)
    for(let [i,h,k] of g.parametric){
       if(!curls.has(i)&&i!==face)continue
       const last=i+(h+1)*(k+1)
       const a=out.findIndex(p=>p>=i&&p<last)
       let b=a
       while(b<out.length&&out[b]>=i&&out[b]<last)b++
       assert(a>=0&&b>a&&a%3===0&&b%3===0)
       const piece=portion(g,a,b),r=checkPart(piece)
       if(curls.has(i))report.curls++
       else report.faces.push({level,hit:r.hits,tested:r.tested})
       check(!r.hits,[level,h,k,i,r])
    }
}
function check(test,issue){if(!test)report.failure.push(issue)}
const {assemble,jade,sun,Batch,lionSeat}=lib
const {precompute,pairs}=require('./movingclearance30.cjs')
const I=new T.Matrix4(),at=(p,x,y,z)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z)).setPosition(p)
function portion(g,start,end){
    const part=new T.BufferGeometry()
    part.setAttribute("position",g.attributes.position)
    part.setIndex(new T.BufferAttribute(g.index.array.slice(start,end),1))
    return part
}
function joint(rich,d){
    const c=d<0?jade:sun,w={dark:{value:0},time:{value:4}},parent=new T.Group(),model=assemble(w,parent,c,d,rich)
    const {head,bell,frame}=model,b=new Batch(),measure={}
    lionSeat(b,c,d,rich,measure)
    const g=frame.children[0].geometry
    fit(g,true,measure)
    fit(head.geometry,false)
    const cord=portion(g,measure.cord,measure.ball)
    const nodes=[head.geometry,bell.geometry,g,cord].map(precompute)
    const [skull,chime,body,sash]=nodes
    return {nodes,skull,chime,body,sash,head,bell,g,measure}
}

function checkPart(g){
   const pos=g.attributes.position,idx=g.index.array,tree=precompute(g)
   const rr=pairs(tree,I,tree,I,(a,b)=>{
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
         const u=idx[a.idx+i],v=idx[b.idx+j]
         if(u===v||Math.abs(pos.getX(u)-pos.getX(v))+Math.abs(pos.getY(u)-pos.getY(v))+Math.abs(pos.getZ(u)-pos.getZ(v))<1e-6)return true
      }
      return false
   },2)
   return rr
}
function outer(g,rich,measure){
   const n=rich?108:40
   return portion(g,measure.cord+n*6*2,measure.cord+n*6*14)
}

function inspect(rich,d){
 const {nodes,skull,chime,body,sash,head,bell,g,measure}=joint(rich,d)
 const unit={level,rich,d,triangles:nodes.slice(0,3).map(t=>t.triangles),motion:0,hits:0,tests:0}
 const shell=portion(g,0,measure.carvings)
 const shellTree=precompute(shell)
 const front=outer(g,rich,measure)
 const name=(d<0?'moon':'sun')+level
 const rim=pairs(shellTree,I,precompute(front),I)
 const curve=checkPart(shell)
 check(!curve.hits&&!rim.hits,[name,'clay/sash',curve,rim])
 unit.clay={tested:curve.tested,selfHits:curve.hits,ribbonHits:rim.hits}
 const ball=precompute(portion(g,measure.ball))
 const rest=pairs(shellTree,I,ball,I)
 const claw=pairs(precompute(portion(g,measure.carvings,measure.cord)),I,ball,I)
 check(rest.hits>0&&!claw.hits,[name,'crown',rest,claw])
 unit.support={padContact:rest.hits,clawHits:claw.hits}
 if(full){
   head.updateMatrix();bell.updateMatrix()
   const graph=audit([[g,I,'body'],[head.geometry,head.matrix,'head'],[bell.geometry,bell.matrix,'bell']])
   const [staticParts,second,third]=graph.detached
   const loose=graph.detached.slice(1),pearl=loose.find(a=>a[0].name.startsWith('body-'))
   const chimes=loose.find(a=>a[0].name.startsWith('bell-'))
   const test=loose.length===2&&staticParts.some(a=>a.name==='head-0')&&
      chimes&&chimes.every(a=>a.name.startsWith('bell-'))&&pearl&&pearl.every(a=>a.name.startsWith('body-'))&&
      Math.abs(pearl[0].center[0]+d*.242)<.004&&Math.abs(pearl[0].center[2]-.416)<.004
   unit.groups=graph.detached.map(a=>[a[0].name,a.length])
   check(test,[name,'detached',unit.groups])
 }
 function pose(p,y,r,th,sw){
    const A=at(head.position,p,y,r),B=at(bell.position,th,0,sw)
    const contacts=[pairs(sash,I,skull,A),pairs(body,I,chime,B),pairs(skull,A,chime,B)]
    if(!unit.hits&&contacts.some(c=>c.hits))report.failure.push([name,'moving',p,y,r,th,sw,contacts])
    unit.hits+=contacts.reduce((sum,c)=>sum+c.hits,0)
    unit.tests+=contacts.reduce((sum,c)=>sum+c.tested,0)
    unit.motion++
 }
 // Extremes include the full commanded head angles even where inertia
 // prevents the actor from reaching the commanded pose in a real frame.
 for(let p of [-.359,-.246,-.102,0,.124,.267])for(let i=-6;i<=6;i++)for(let j=-1;j<=1;j++){
   pose(p,.751*i/6,j>0?.064:0,.132*j,.091*i/6)
 }
 const sin=Math.sin,deg=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
 const steps=full?420:84
 for(let i=0;i<steps;i++){
    const a=i*3/(steps-1),f=deg(a,.123,2.864),t=1-f*f*(3-2*f)
    pose(-.092-.267*t*sin(4.78*a),.751*sin(a*3.27),.064*t,.132*t*t*sin(11.3*a),d*.091*t*sin(9.27*a))
 }
 console.log(name,JSON.stringify(unit))
 report.assemblies.push(unit)
}
for(level=0;level<2;level++)for(const d of [-1,1])inspect(true,d)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/guardian35-'+(full?'long':'short')+'.json',JSON.stringify(report,null,2))
assert.deepEqual(report.failure,[])
console.log('Verified both additional lion stages, contacts and swept parts',report.assemblies.reduce((n,b)=>n+b.motion,0),'poses')
