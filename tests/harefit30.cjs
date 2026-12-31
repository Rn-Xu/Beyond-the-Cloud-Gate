'use strict'
const {update,span,cross}=require('./meshclearance30.cjs')
const longer=process.argv.includes('--long'),very=process.argv.includes('--full')
const compact=process.argv.includes('--mobile')
const model=require('./harerig.cjs')(compact)
const {T,root,head,arms,ears,skull,part,pestle,tool,set,lip,auricles,lid,silk}=model
const at=new T.Vector3()
const targets=[[.054,1.343,2.276],[2.233,.401,.734],[-1.834,.236,.447],[-.117,2.418,.99],[1.743,3.331,.221],[-2.112,2.718,.16]]
const shapes={head:skull,lip,lock:part('软鬓'),needle:part('发间桂'),brow:silk.band,
 left:auricles[0].shell,right:auricles[1].shell,drop:part('青玉滴'),knot:silk.knot.children.at(-1),
 sash:silk.tails[0].children[0],bow:silk.tails[1].children[0],wood:pestle.core,bind:pestle.wrap,gold:pestle.ferrule}
for(let i=0;i<=1;i++){
 shapes['arm'+i]=arms[i].tube
 shapes['paw'+i]=arms[i].cloth
}
let probes=0,tests=0,max=0,min=99,bad=0
const out={},peaks={},first={},seat={},dist={}
function pair(g,a,b,joins=false){
 const v=cross(g[a],g[b],1),name=a+'/'+b
 tests++
 if(joins){
   seat[name]=Math.min(v.hits,seat[name]??1e6)
   if(v.hits)return
 }else if(!v.hits)return
 out[name]=(out[name]||0)+1
 peaks[name]=Math.max(peaks[name]||0,v.hits)
 first[name]??=[probes,v.hits,v.where[0]]
}
function run(t,p,done,chat,eye){
 const point=set(t,p,done,chat,...eye,12)
 const g={}
 for(const k in shapes)g[k]=update(shapes[k])
 for(let i=0;i<=1;i++){
    const arm='arm'+i,paw='paw'+i,other='paw'+(1-i)
    for(let list of [arm,paw])for(let k of ['head','lip','lock'])pair(g,list,k)
    for(let k of ['wood','bind','gold',other])pair(g,arm,k)
    pair(g,arm,paw,true)
    const l=arms[i].A.distanceTo(arms[i].C)
    min=Math.min(min,l);max=Math.max(max,l)
    if(!probes){
       pair(g,paw,'wood');pair(g,paw,'gold')
       pair(g,paw,'bind',true)
    }
 }
 if(!probes)pair(g,'paw0','paw1')
 pair(g,'arm0','arm1')
 for(let kind of ['wood','bind','gold'])for(let k of ['head','lip','lock'])pair(g,kind,k)
 pair(g,'left','right')
 pair(g,'left','needle');pair(g,'right','drop')
 for(let k of ['left','right']){
    pair(g,k,'brow');pair(g,k,'head',true)
 }
 for(let k of ['sash','bow']){
    pair(g,k,'head')
    pair(g,k,'knot',true)
    for(const ear of ['left','right'])pair(g,k,ear)
 }
 if(p>=.405&&p<=.452&&Math.hypot(point.x-model.post[0],point.y-.871,point.z-model.post[1])>1e-4)bad++
 probes++
}
let presets=[0,.018,.071,.141,.177,.215,.239,.279,.332,.361,.396,.41,.424,.449,.471,.502,.542,.567,.591,.61,.631,.664,.69,.744,.791,.807,.821,1.171,2.153,4.561]
if(very)presets=Array.from({length:114},(_,i)=>i<99?i/120:.887+(i-99)*.113)
for(let j=0;j<(longer||very?targets.length:2);j++)
 for(const [k,p]of presets.entries())run(p+j*2.395+.136,p,j%2,p>1||p===0?1:0,targets[j])
console.log({compact,probes,tests,min,max,bad,seat,out,peaks})
console.log(JSON.stringify(first))
if(process.argv.includes('--check')&&(bad||Object.keys(out).length))process.exitCode=1
