// Count confirmed contacts with high portions of the pistil and stamens.
// Ignore all flower-core triangles with any vertex below the collar.
// Attachment of the basal petals within the receptacle is deliberate.
const es=require('esbuild'),T=require('three'),fs=require('node:fs'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const {lotusBowl}=Function('require','return '+es.buildSync({stdin:{contents:"export {lotusBowl} from './src/lotusbowl'",resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flora',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true}).outputFiles[0].text.replace(/^var flora=/,''))(require)
const frame=new T.Matrix4(),base=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'heart'
const out=[],all=process.argv.includes('--long')
const stemLimit=.295
fs.mkdirSync('work/reports',{recursive:true})
for(let q of [0,1,2])for(let kind=0;kind<(all?4:1);kind++){
   const g=lotusBowl(kind,q),P=g.attributes.position,D=g.morphAttributes.position[0],idx=g.index.array,part=g.attributes.atlas
   const p=new T.BufferAttribute(P.array.slice(),3)
   const times=all?[0,.04,.1,.15,.2,.25,.3,.36,.425,.5,.55,.6,.65,.72,.80,.86,.91,.934,.956,1]:[.014,.72,.93]
   for(let a of times){
      for(let k=0;k<p.array.length;k++)p.array[k]=P.array[k]*(1-a)+D.array[k]*a
      const petals=[],core=[]
      for(let k=0;k<idx.length;k+=3){
         const i=idx[k],j=idx[k+1],m=idx[k+2]
         if(part.getX(i)===6)petals.push(i,j,m)
         else if(Math.min(p.getY(i),p.getY(j),p.getY(m))>=stemLimit)core.push(i,j,m)
      }
      const make=indices=>precompute(new T.BufferGeometry().setAttribute('position',p).setIndex(indices))
      const r=pairs(make(petals),frame,make(core),frame,null,5)
      out.push({q,kind,a,petals:petals.length/3,core:core.length/3,...r})
   }
   const l=out.filter(r=>r.q===q&&r.kind===kind)
   console.log('core',q,kind,l.map(r=>r.hits).join(' '),'candidates',l.reduce((s,r)=>s+r.tested,0))
}
fs.writeFileSync('work/reports/'+base+'.json',JSON.stringify({stemLimit,out},null,1))
if(process.argv.includes('--check'))assert(out.every(v=>v.hits===0&&v.core>170))
