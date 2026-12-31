// The ball joints are a link and a rotating pin, not welded patches.
// Check the manufactured parts at both detail settings with no rendering.
const T=require('three'),es=require('esbuild'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
const mod={},code=es.buildSync({stdin:{contents:`
export {Batch} from './src/base'
export {lampForge,fairSwing,lampJoint} from './src/fairlamp'
export {carveGate} from './src/fairgate'`,resolveDir:process.cwd()},
    format:'cjs',external:['three'],platform:'node',bundle:true,write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text
Function('module','require',code)(mod,require)
const {Batch,lampForge,lampJoint,fairSwing,carveGate}=mod.exports
const I=new T.Matrix4()
function audit(spec){
   let parts=[],tables=[]
   const list=spec.map(([g,M,key])=>{
      const p=g.attributes.position,idx=g.index.array,starts=g.partStarts||[0]
      const part=new Uint16Array(p.count)
      for(let i=0;i<starts.length;i++){
         const id=parts.length,begin=starts[i],end=starts[i+1]||p.count
         const box=new T.Box3()
         for(let j=begin;j<end;j++)box.expandByPoint(new T.Vector3().fromBufferAttribute(p,j))
         const center=box.applyMatrix4(M).getCenter(new T.Vector3()).toArray().map(x=>+x.toFixed(3))
         part.fill(id,begin,end)
         parts.push({name:key+'-'+i,n:end-begin,center,id})
      }
      return {t:precompute(g),M,part,idx}
   })
   const parent=parts.map(p=>p.id)
   const root=i=>parent[i]===i?i:parent[i]=root(parent[i])
   for(let [i,a]of list.entries())for(let b of list.slice(i)){
      const s=pairs(a.t,a.M,b.t,b.M,(m,n)=>{
         const k=root(a.part[a.idx[m.idx]]),l=root(b.part[b.idx[n.idx]])
         if(k!==l)parent[Math.max(k,l)]=Math.min(k,l)
         return true
      })
      tables.push([s.tested,s.excluded])
   }
   const groups={}
   for(const p of parts){
      const id=root(p.id)
      ;(groups[id]??=[]).push(p)
   }
   return {count:parts.length,detached:Object.values(groups).sort((a,b)=>b.length-a.length),tables}
}
const shift=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
let errors=0
function report(title,results,n){
   const rest=results.detached.slice(n)
   console.log(title,results.count,'segments',results.detached.length,'assemblies',results.detached.slice(0,n).map(a=>a.length),JSON.stringify(rest.slice(0,16).map(a=>[a[0].name,a[0].center,a.length])))
   if(rest.length)errors++
}
for(let high of [true,false]){
   const {mount,moon,knot,sun}=lampForge(high)
   console.log('Detailed',high,'faces',mount.index.count/3,moon.index.count/3,knot.index.count/3)
   assert.equal(moon.index.count,sun.index.count)
   report('Lampshade',audit([[mount,I,'rib'],[moon,I,'silk']]),1)
   report('Fringe',audit([[knot,I,'silk']]),1)
   const shield=precompute(mount),tail=precompute(knot)
   const rig={pivot:new T.Group(),noose:new T.Group()}
   rig.noose.position.y=lampJoint
   const pos=new T.Vector3()
   let min=Infinity,frames=0,touch=0,first=null,tests=0,dip=1,spread=0
   const target=new T.Vector3(),q=new T.Quaternion(),btm=new T.Matrix4()
   const n=long?720:91
   for(let d of [-1,1])for(let q of [-1,1]){
      Object.assign(rig,{d,q,phase:2.148+1.86*d+1.035*q})
      for(let i=0;i<n;i++){
         fairSwing(rig, i*13.21/n, 1)
         rig.noose.updateMatrix()
         const r=pairs(shield,I,tail,rig.noose.matrix)
         tests+=r.tested
         if(r.hits){touch++;first??=[d,q,i,r.where[0]]}
         pos.set(0,-.021,0).applyMatrix4(rig.noose.matrix)
         const dist=pos.distanceTo(target.set(0,-.38,0))
         min=Math.min(min,.026+.019-dist-.0068-.0056)
         btm.makeRotationFromEuler(rig.pivot.rotation)
         const p=knot.attributes.position
         for(let j=0;j<p.count;j+=4){
            pos.fromBufferAttribute(p,j).applyMatrix4(rig.noose.matrix)
            pos.y-=.659;pos.applyMatrix4(btm);pos.y+=3.4
            dip=Math.min(dip,pos.y-1.797)
            spread=Math.max(spread,Math.hypot(pos.x,pos.z))
         }
         frames++
      }
   }
   console.log('link clearance',JSON.stringify({frames,tests,touch,min,first,dip,spread}))
   if(min<=0||touch||dip<.17)errors++
   const b=new Batch();b.detail=new Batch()
   b.compact=b.detail.compact=!high
   carveGate({b},9.183,4.51)
   // Contact test against the actual two ledger beams and the tapered
   // column at 2.3 m. Test exclusion of isolated ornaments before calling
   // the hollow silhouette wall rays.
   b.box(1,0,4.51-.297,9.183,7.791,.433,.535)
   b.box(1,0,4.51-.62,9.183,7.124,.185,.452)
   b.box(1,0,4.51-1.246,9.183,5.89,.241,.482)
   b.box(1,0,4.51-1.399,9.183,5.927,.06,.499)
   for(const d of [-1,1])b.cyl(1,d*2.649,2.948,9.183,.262,2.451,.245,0,20)
   const solid=b.geo(),fine=b.detail.geo()
   report('Gateway',audit([[solid,I,'wood'],[fine,I,'relief']]),1)
   const mesh=new T.Mesh(solid,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster()
   const point=new T.Vector3(),dir=new T.Vector3(0,0,-1)
   let holes=0,wall=0,low=4
   for(let d of [-1,1])for(let [x,y,hole] of [[.581,.146,true],[.502,.297,true],[.96,.283,true],[.2,.455,true],[.184,.211,false],[.197,.641,false],[1.12,.077,false]]){
      point.set(d*(2.452-x),3.091-y,9.884)
      ray.set(point,dir)
      const count=ray.intersectObject(mesh).length
      if(hole?!count:count>=2){if(hole)holes++;else wall++}
      else console.log('wrong ray',x,y,count)
   }
   const p=solid.attributes.position
   for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<2.325)low=Math.min(low,p.getY(i))
   console.log({holes,wall,low})
   if(holes!==8||wall!==6||low<2.25)errors++
}
console.log('Combined failures',errors)
if(check)assert.equal(errors,0)
