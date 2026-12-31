const es=require('esbuild'),{cross,span,update}=require('./meshclearance30.cjs')
const small=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const code=`import {T} from './src/base';import {spiritFox} from './src/bai';globalThis.bai=spiritFox(new T.Scene(),${small})`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,platform:'node',loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {root,rig,pose}=globalThis.bai
const obj=key=>{
 let found
 root.traverse(o=>{if(o.isMesh&&o.name.endsWith(key))found=o})
 if(!found)throw Error('Missing '+key)
 return found
}
const bell=obj('八瓣云铃'),band=obj('如意结'),metal=obj('掐丝'),coat=obj('颈绒'),skull=obj('颊与吻'),body=rig.skin,tufts=obj('额发'),lip=obj('鼻与须')
const count=long?72:12,stats={}
const {index}=band.geometry,edge=(small?54:96)*14*6
const lower=(small?40:72)*30*6
const mouth=(small?18:28)*7*6
const guard=(range,from)=>range?[from,from+range]:undefined
const picks=[['bell-coat',bell,coat,[mouth,mouth+lower]],['bell-body',bell,body],['bell-face',bell,skull],['bell-locks',bell,tufts],
 ['face-band',band,skull],['face-metal',metal,skull],['muzzle-metal',metal,lip],['band-ruff',band,coat,[2*6*(small?54:96),12*6*(small?54:96)]]]
for(let k=0;k<count;k++){
 const a=Math.PI*2*k/(count/3)
 const t=1.33+k*.347
 const q={tilt:k>=2*count/3?-.464:k<count/3?.421:.073,look:Math.sin(a)*.856,run:a,bound:k>=count/3&&k<2*count/3?Math.sin(a):0,flight:k>=count/3&&k<2*count/3?1:0}
 for(let i=0;i<7;i++)pose(t-(6-i)*.164,q)
 root.updateMatrixWorld(true);rig.skeleton.update()
 const bank=new Map()
 const current=o=>bank.get(o)||bank.set(o,update(o)).get(o)
 for(const [name,a,b,range] of picks){
    const {pairs,hits,where}=cross(current(a),current(b),2,range)
    const data=(stats[name]??={hits:0,pairs:0,frames:0,worst:0})
    data.hits+=hits;data.pairs+=pairs
    if(hits)data.frames++
    if(hits>data.worst)Object.assign(data,{worst:hits,index:k,where})
 }
}
console.log(JSON.stringify({small,count,stats}))
if(process.argv.includes('--check')&&Object.values(stats).some(s=>s.hits))process.exitCode=1
