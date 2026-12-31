const es=require('esbuild'),T=require('three'),{precompute,pairs}=require('./movingclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
const {lotusBowl}=Function('require','return '+es.buildSync({stdin:{contents:"export {lotusBowl} from './src/lotusbowl'",resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flora',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true}).outputFiles[0].text.replace(/^var flora=/,''))(require)
const frame=new T.Matrix4()
let total=0,hidden=0,collisions=0,poses=0,worst=0,first=null,tiers={}
for(let q of [0,1,2])for(let kind=0;kind<(long?4:1);kind++){
   const g=lotusBowl(kind,q),P=g.attributes.position,D=g.morphAttributes.position[0],parts=g.userData.tepals
   const p=new T.BufferAttribute(P.array.slice(),3)
   const n=long?10:2
   tiers[q]=g.index.count/3
   for(let i=0;i<=n;i++){
      const a=i/n
      for(let k=0;k<p.array.length;k++)p.array[k]=P.array[k]*(1-a)+D.array[k]*a
      const shapes=parts.map(({row,k,start,end})=>{
         const geometry=new T.BufferGeometry().setAttribute('position',p)
         geometry.setIndex(new T.BufferAttribute(g.index.array.subarray(start,end),1))
         return {row,k,part:precompute(geometry)}
      })
      const keys={}
      let count=0
      for(let [m,A] of shapes.entries())for(let B of shapes.slice(m+1)){
         if(!A.part.node.bounds.intersectsBox(B.part.node.bounds))continue
         const r=pairs(A.part,frame,B.part,frame,(a,b)=>{
             for(const c of [a,b])for(let v of [c.a,c.b,c.c])if(Math.hypot(v.x,v.z)>.16)return false
             return true
         },2)
         total+=r.tested;hidden+=r.excluded
         if(r.hits){
            const key=A.row+'-'+B.row
            keys[key]=(keys[key]||0)+r.hits
            count+=r.hits
            first??=[q,kind,a,A.row,A.k,B.row,B.k,r.where[0]]
            for(let hit of r.where)worst=Math.max(worst,Math.hypot(hit[2],hit[4]))
         }
      }
      if(count&&poses<4)console.log(q,kind,a,keys)
      poses++
      collisions+=count
   }
}
console.log({poses,total,hidden,collisions,worst,tiers,first})
if(check&&collisions)throw Error('Visible petal intersections')
