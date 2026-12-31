// Compare every normal of both articulated palms, sleeves and raised thread
// with Three.js on the actual index buffers. This is not a headset timing.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),es=require('esbuild')
const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'stitch'
async function test(){
 const source="export {T,gridNormals} from './src/base'; export {spiritHand} from './src/hands';export {cupJoints} from './src/begift';"
 const out=await es.build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',write:false,
    define:{__DEBUG__:'true'},loader:{'.skin':'binary','.mp3':'binary','.png':'binary'}})
 const mod={exports:{}}
 // Bypass only 2D cuff painting. The meshes and the joint update are unchanged.
 const document={createElement:()=>({getContext:()=>new Proxy({},{get:(s,p)=>p.toString().includes('Gradient')?()=>({addColorStop(){}}):()=>{}})})}
 new Function('module','require','document','Path2D',out.outputFiles[0].text)(mod,require,document,class{})
 const {T,gridNormals,spiritHand,cupJoints}=mod.exports
 const scene=new T.Group(),head=new T.Vector3(),rotation=new T.Quaternion(),center=new T.Vector3()
 const times=[[],[]],checks=[]
 for(const side of [false,true]){
    const hand=spiritHand(scene,side),d=side?1:-1
    let geo=[hand.geo],references=[]
    let poses=0,buffers=0,vertices=0,different=0,bad=0,joined=0
    const issue=[]
    for(let k=0;k<109;k++){
       const t=6.2831853*k/109,theta=t-.21
       head.set(Math.cos(t)*115,3+Math.sin(t)*29,Math.sin(t)*116)
       center.set(d*(.173+.16*Math.cos(2*t)),-.182+.26*Math.sin(t),-.431+.152*Math.sin(t*3)).add(head)
       rotation.setFromEuler(new T.Euler(.14+.49*Math.sin(t),theta,d*.87*Math.cos(4*t),'YXZ'))
       cupJoints(hand,center,rotation,head,theta,.5+.5*Math.sin(5*t),k%4===0)
       if(k%9===0){
          hand.joints[4].copy(hand.joints[9])
          hand.articulate(head,theta)
          joined++
       }
       assert(hand.root.visible)
       if(!k){
          hand.root.traverse(o=>{
             const g=o.geometry
             if(g&&g!==hand.geo&&g.attributes?.position?.version>0)geo.push(g)
          })
          assert.equal(geo.length,2)
          references=geo.map(g=>new T.BufferGeometry().setAttribute('position',g.attributes.position).setIndex(g.index))
       }
       poses++
       for(let [i,g] of geo.entries()){
          const ref=references[i]
          let start=performance.now()
          ref.computeVertexNormals()
          if(k>8)times[0].push(performance.now()-start)
          const a=g.attributes.normal.array,b=ref.attributes.normal.array
          const x=new Uint32Array(a.buffer,a.byteOffset,a.length),y=new Uint32Array(b.buffer,b.byteOffset,b.length)
          for(let j=0;j<a.length;j++){
              if(x[j]!==y[j]){
                 different++
                 if(issue.length<4)issue.push([k,i,j,a[j],b[j]])
              }
              if(!Number.isFinite(a[j]))bad++
          }
          const object=g.attributes.normal
          start=performance.now();gridNormals(g,true)
          if(k>8)times[1].push(performance.now()-start)
          assert.strictEqual(g.attributes.normal,object)
          buffers++;vertices+=a.length/3
       }
    }
    checks.push({hand:side?'right':'left',poses,buffers,joined,vertices,different,bad,issue})
 }
 const report={checks,normalTime:times.map(q=>q.reduce((a,b)=>a+b,0)),samples:times[0].length}
 console.log(JSON.stringify(report))
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(report,null,2))
 assert(checks.every(q=>!q.bad&&!q.different&&q.vertices>2e5))
}
test().catch(e=>{console.error(e);process.exitCode=1})
