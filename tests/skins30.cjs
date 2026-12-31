// Round trip animated surfaces. This decodes the actual validated GLB
// with Three's GLTFLoader, replays the clip and checks sampled vertices.
const fs=require('node:fs'),path=require('node:path')
const load=require('./browser.cjs'),bundle=require('../dev/bundler.cjs')
const pieces=process.argv.slice(2).filter(i=>!i.startsWith('--'))
if(!pieces.length)pieces.push('Jiuqiu','MoonFox','Tuanxue','Fuchun','Yantie','SeaLord','Kun')
const root=process.env.MODEL_DIR||'production/Models'
const reports={}
load(async p=>{
 const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const loader=new GLTFLoader(),v=new T.Vector3()
 await p.evaluate(()=>{const {j,w,advance}=dev;j.start('explore');advance(.806);w.scene.updateMatrixWorld(true)})
 await p.addScriptTag({content:await bundle('dev/modelbank.js')})
 for(let key of pieces){
    const raw=fs.readFileSync(path.join(root,key+'.glb'))
    const parsed=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
    const scene=parsed.scene,clip=parsed.animations[0]
    const mixer=new T.AnimationMixer(scene),action=mixer.clipAction(clip)
    action.play()
    const refs=await p.evaluate(key=>window.sampleModel(key),key)
    if(refs.length<15)throw Error(key+' reference missing')
    let peak=0,pair='',total=0,sum=0
    const scores=[]
    for(const {t,u,parts} of refs){
       mixer.setTime(t);scene.updateMatrixWorld(true)
       let worst=0
       for(const {id,label,selected} of parts){
          const o=scene.getObjectByName(id)
          if(!o)throw Error(key+' missing '+id)
          for(let [i,x,y,z] of selected){
             o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld)
             const err=1000*Math.hypot(x-v.x,y-v.y,z-v.z)
             if(!Number.isFinite(err))throw Error(key+' invalid vertex at '+label)
             total++;sum+=err**2
             worst=Math.max(worst,err)
             if(err>peak){peak=err;pair=[label||id,i,t.toFixed(4)].join(' / ')}
          }
       }
       scores.push([+t.toFixed(4),+worst.toFixed(6)])
    }
    const bound=key==='Kun'?1.5:.244
    const r=reports[key]={frames:refs.length,vertices:total,peakMm:peak,rmsMm:Math.sqrt(sum/total),limitMm:bound,pair,scores,passed:peak<bound}
    console.log(key,r.frames,total,'peak',peak.toFixed(6),'rms',r.rmsMm.toFixed(6),'mm',pair,r.passed?'Pass':'Fail')
    mixer.stopAllAction();mixer.uncacheRoot(scene)
 }
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/skins30.json',JSON.stringify(reports,null,2))
 if(process.argv.includes('--check')&&Object.values(reports).some(a=>!a.passed))throw Error('mismatch after GLB decoding')
},{width:1024,height:576})
