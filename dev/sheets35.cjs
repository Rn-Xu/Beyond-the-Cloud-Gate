// Contact sheets for human inspection. Each panel is the complete source
// frame, scaled to its column. No replacements, colour filters or retouch.
'use strict'
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),crypto=require('node:crypto'),{chromium}=require('playwright')
process.chdir(path.resolve(__dirname,'..'))
const kit=path.resolve(process.env.KIT_DIR||'production')
const tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(tag||''))
const folder=path.resolve('work/review',tag)
fs.mkdirSync(folder)
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const json=key=>JSON.parse(fs.readFileSync(path.join(kit,key+'.json'),'utf8'))
const scene=json('Axis/同机位核对')
const forms=json('Records/Axis/Studio/study')
assert(forms.ok&&!forms.draft)
const parts=json('Axis/模型记录').records
const cfg={script:sha(__filename),notes:'Whole frames in every column. Scaling and legends only. The studio shows separate GLBs. Scene comparison uses two independently rendered game builds.',sheets:[]}
const sample=(file,hash)=>{
 const p=path.resolve(kit,file)
 assert(p.startsWith(kit+path.sep)&&hash===sha(p),file)
 return {file,hash}
}
const views=[
 ['Court','westDay','摘星楼西阁','日月石的转轴与环座，案头的线装书与绢轴'],
 ['Crown','cap','海月门','莲瓣环抱的月珠，承托珠身的金爪和吊坠'],
 ['Relief','HareNear','桂月坊','木格窗下的玉兔皮影，随捣杵起落的手臂'],
 ['Relief','SouthHallDay','天阙宫','莲台内壁的狭长金带，展开为四面海天图']
].map(([site,key,title,note])=>{
 const loc=site+'/Desk',item=scene.summary[loc]
 assert(!item.inside.includes(key))
 const r=item.pairs.find(a=>a.key===key)
 assert(r&&r.error===0)
 const images=item.roots.map(root=>{
    const f=root+key+'.jpg'
    return sample(f,scene.frames.find(s=>s.dest===f).sha)
 })
 return {title,note,images}
})
const studies=[['Orrery','日月石'],['Tapestry','四面海天图'],['Hare','捣桂影窗'],['Seal','海棠剑璧']].map(([model,title])=>{
 const q=parts.find(e=>e.name===model+'.glb')
 assert(q)
 const check=forms.samples.find(t=>t.w===1920&&t.key===model)
 assert(check&&check.views[0].hash===check.views[3].hash)
 const images=['original','clay','wire'].map(mode=>{
    const f='1920-'+model+'-'+mode+'.png'
    return sample('Records/Axis/Studio/'+f,forms.pictures[f])
 })
 return {title,note:q.total.toLocaleString('en-US')+' 个三角面',images}
})
const style=`
 *{box-sizing:border-box;margin:0;padding:0}
 body{background:#09191d;color:#f1e7cd;font:28px/1.4 "Microsoft YaHei UI","Microsoft YaHei",sans-serif}
 main{width:1920px;padding:58px 68px 50px}
 header{display:flex;align-items:center;justify-content:space-between;padding-bottom:33px;border-bottom:1px solid #6c7667}
 h1,header b,h2{font-family:"SimSun","Noto Serif CJK SC",serif}
 h1{font-size:69px;line-height:1;letter-spacing:.09em}
 header div{display:flex;gap:26px;align-items:center;color:#debe83}
 header b{font-size:43px;letter-spacing:.16em}
 header span{border:2px solid #cb8765;background:#883b30;padding:10px 16px;color:#fbe7c7;font-size:29px;letter-spacing:.08em}
 .group{display:grid;gap:18px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
 .labels{padding:28px 0 10px;color:#90d4c6;font-size:31px;letter-spacing:.12em}
 figure{padding-top:18px}
 figcaption{display:flex;align-items:center;padding:0 0 16px}
 h2{font-size:38px;line-height:1.24;letter-spacing:.05em}
 i{font-style:normal;color:#d5ad69;font-size:24px;letter-spacing:.13em;margin-right:17px}
 em{font-style:normal;margin-left:26px;color:#afc4bf;font-size:26px}
 img{width:100%;height:auto;display:block;align-self:center}
 figure+figure{margin-top:20px}
 footer{margin-top:39px;padding-top:23px;border-top:1px solid #4d625d;display:flex;align-items:center;justify-content:space-between;color:#aac1be;font-size:24px;letter-spacing:.02em}
 footer strong{font-weight:400;color:#e9c884;letter-spacing:.14em}
`
async function panel(p,file,title,labels,rows,note){
 const html='<!doctype html><meta charset="utf-8"><style>'+style+'</style><main style="--n:'+labels.length+'"><header><h1>'+title+'</h1><div><b>叩天门</b><span>五曜入剑</span></div></header>'+
 '<div class="group labels">'+labels.map(t=>'<div>'+t+'</div>').join('')+'</div>'+
 rows.map(({title,note,images},i)=>
 '<figure><figcaption><i>0'+(i+1)+'</i><h2>'+title+'</h2><em>'+note+'</em></figcaption><div class="group">'+
 images.map(x=>'<img src="'+pathToFileURL(path.join(kit,x.file)).href+'">').join('')+'</div></figure>').join('')+
 '<footer><span>'+note+'</span><strong>叩天门　3.0　/　H35</strong></footer></main>'
 const preview=path.join(folder,file+'.html')
 fs.writeFileSync(preview,html)
 await p.goto(pathToFileURL(preview).href,{waitUntil:'load',timeout:60000})
 const dims=await p.evaluate(async()=>{
   await Promise.all([...document.images].map(t=>t.decode()))
   await document.fonts.ready
   return [...document.images].map(t=>[t.naturalWidth,t.naturalHeight,t.width,t.height])
 })
 for(let [w,h,x,y]of dims)assert(w>490&&h>200&&Math.abs(y-h*x/w)<1.2)
 assert.equal(dims.length,labels.length*rows.length)
 const name=file+'.jpg',output=path.join(folder,name)
 await p.screenshot({path:output,quality:96,fullPage:true,timeout:45000})
 cfg.sheets.push({name,hash:sha(output),labels,rows,dims})
 console.log(file,'from',dims.length,'originals',fs.statSync(output).size)
}
async function run(){
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const b=await chromium.launch({headless:true,...fs.existsSync(exe)?{executablePath:exe}:{}})
 try{
    const q=await b.newPage({viewport:{width:1920,height:860},deviceScaleFactor:1})
    await panel(q,'Near','同机位实景',['上一版　H34','本版　H35'],views,'游戏内定点取景，同机位、同时间、同光照。完整画幅按栏缩放。')
    await panel(q,'Forms','近观器形',['原色','素胎','线框'],studies,'三维观器实录。同一个模型、相同视角与动作时刻，展灯与游戏内照明分开。')
    fs.writeFileSync(path.join(folder,'Proof.json'),JSON.stringify(cfg,null,1))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
