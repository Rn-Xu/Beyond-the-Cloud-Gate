'use strict'
// Runtime sampling vs a newly rigged reference for every single pose.
// The optional --before captures the same gauges from a preserved build.
const fs=require('fs'),es=require('esbuild'),assert=require('node:assert/strict')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'thread35'
const before=process.argv.find(s=>s.startsWith('--before='))?.slice(9)
function load(dir){
 const source="export {T} from './src/base'; export {spiritHand} from './src/hands';export {cupJoints} from './src/begift';"
 const out=es.buildSync({stdin:{contents:source,resolveDir:require('path').resolve(dir)},bundle:true,format:'cjs',platform:'node',write:false,external:['three'],
  define:{__DEBUG__:'true'},loader:{'.skin':'binary','.mp3':'binary','.png':'binary'}})
 const document={createElement:()=>({getContext:()=>new Proxy({},{get:(s,p)=>p.toString().includes('Gradient')?()=>({addColorStop(){}}):()=>{}})})}
 const mod={};new Function('module','require','document','Path2D',out.outputFiles[0].text)(mod,require,document,class{})
 return mod.exports
}
const now=load('.'),then=before?load(before):now,{T,cupJoints}=now
const digits=['thumb','index-finger','middle-finger','ring-finger','pinky-finger']
const keys=['wrist',...digits.flatMap((digit,k)=>['metacarpal','phalanx-proximal',...(k?['phalanx-intermediate']:[]),'phalanx-distal','tip'].map(n=>digit+'-'+n))]
const rig={joints:keys.map(()=>new T.Vector3()),articulate(){}}
const hand=keys.map((jointName,i)=>({jointName,i}))
let hidden=-1,t=0,rr=.01
const frame={getJointPose:({i})=>i===hidden?null:{radius:i===8?rr:.0081+.0021*Math.cos(i+3*t),transform:{position:rig.joints[i]}}}
const head=new T.Vector3(),origin=head.clone(),turn=new T.Quaternion(),group=new T.Group()
const report={before:before||'reset rig',n:0,compared:0,maxPosition:0,maxNormal:0,version:0,dropped:0,frames:[],cold:[]}
const times=[[],[],[]]
let different=0
for(const side of [false,true]){
 const ref=then.spiritHand(group,side),current=now.spiritHand(group,side)
 let buffers=[]
 for(let i=0;i<128;i++){
   t=2*Math.PI*i/128
   const d=side?1:-1,yaw=t+.036*Math.sin(t*6)
   head.set(Math.sin(t)*4,1.57+.12*Math.sin(2*t),Math.cos(t)*4)
   turn.setFromEuler(new T.Euler(.31*Math.cos(2*t),yaw,d*.52*Math.sin(t*5),'YXZ'))
   origin.set(.213*d,-.246,-.318+.081*Math.sin(2*t)).applyQuaternion(turn).add(head)
   cupJoints(rig,origin,turn,head,yaw,.5+.5*Math.cos(3*t),i%4===0)
   if(i%8===0)rig.joints[4].copy(rig.joints[9])
   const version=()=>current.geo.attributes.position.version
   const pose=(same=false)=>{
     const initial=version()
     if(!before){hidden=7;ref.sample(hand,frame,null,head,yaw);hidden=-1}
     const a=performance.now()
     const from=ref.sample(hand,frame,null,head,yaw),b=performance.now()
     const to=current.sample(hand,frame,null,head,yaw),c=performance.now()
     assert(from&&to&&ref.root.visible&&current.root.visible)
     assert(from.a.equals(to.a)&&from.b.equals(to.b))
     assert.equal(version(),initial+(same?0:1))
     if(i>16){if(!same)times[0].push(b-a);times[same?2:1].push(c-b)}
     if(!buffers.length){
        const find=o=>o.root.children.filter(n=>n.isMesh&&n.geometry.attributes.position.version>0).map(n=>n.geometry)
        buffers=find(ref).map((g,i)=>[g,find(current)[i]])
        assert.equal(buffers.length,2)
     }
     for(const [a,b] of buffers)for(let key of ['position','normal']){
        const p=a.attributes[key].array,q=b.attributes[key].array
        const field=key==='position'?'maxPosition':'maxNormal'
        for(let j=0;j<p.length;j++)if(p[j]!==q[j]){
           report[field]=Math.max(report[field],Math.abs(p[j]-q[j]));different++
        }
        report.compared+=p.length
     }
     report.n++
     if(same)report.version++
   }
   pose();pose(true)
   if(!(i%5)){
      head.y+=.0015;pose();rr+=.000002;pose()
      rig.joints[16].x-=.000001;pose();pose(true)
      for(const lost of [0,4,7,9]){
         hidden=lost
         const pinch=current.sample(hand,frame,null,head,yaw)
         assert(!current.root.visible&&!!pinch===(lost!==4&&lost!==9))
         hidden=-1;pose();report.dropped++
      }
   }
 }
}
report.different=different
report.medMs=times.map(a=>a.sort((a,b)=>a-b)[a.length>>1])
console.log(report)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(report,null,1))
assert(report.maxPosition<=.000001&&report.maxNormal<=.0001)
