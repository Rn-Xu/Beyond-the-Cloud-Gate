'use strict'
// Component inspection of the source loading page. World startup itself
// is measured by loadtime35. Pause the CSS lesson at chosen instants here.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const es=require('esbuild'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
const tag=arg('label')||'intro35',folder='work/review/'+tag
const source=path.resolve(arg('src')||'src')
const raw=f=>fs.readFileSync(path.join(source,f),'utf8')
const opt={entryPoints:[path.join(source,'threshold.js')],bundle:true,platform:'browser',format:'iife',globalName:'Intro',write:false}
const tpl=raw('page.html').replace('/*STYLE*/',()=>raw('style.css')).replace('/*APP*/',()=>es.buildSync(opt).outputFiles[0].text+';globalThis.advance=Intro.mountainPass(true);advance(0)')
fs.mkdirSync(folder,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
async function run(){
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const b=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{})})
 const data=[]
 try{
 for(let [w,h,en,reduced]of [[1920,1080],[1280,720],[393,852],[360,760,1],[375,667],[812,375],[740,360,1],[320,568,1],[320,568,0,1],[1024,768,1,1]]){
    const name='v'+w+(en?'en':'')+(reduced?'rest':'')
    const p=await b.newPage({viewport:{width:w,height:h},locale:en?'en-US':'zh-CN',reducedMotion:reduced?'reduce':'no-preference'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.setContent(tpl)
    const positions=await p.evaluate(async ()=>{
       const records=[]
       for(let i=0;i<=8;i++){
          await advance(i)
          const el=document.querySelector('#load')
          const rect=k=>{
             const q=el.querySelector(k),z=q.getBoundingClientRect()
             return [z.left,z.top,z.right,z.bottom,q.scrollWidth-q.offsetWidth,q.textContent.slice(0,104)]
          }
          const anim=el.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('line35'))
          records.push({i,status:rect('span'),title:rect('h2'),art:rect('.medallion svg, .passing>svg'),copy:rect('p'),step:rect('ol'),anim:anim.length,
           count:+el.querySelector('ol').getAttribute('aria-valuenow'),active:el.querySelectorAll('li.now').length})
       }
       return records
    })
    for(let [i,t]of (w===1920?[[2,850],[4,2250],[6,3950]]:[[6,3830]])){
       await p.evaluate(async ([i,t])=>{
          await advance(i)
          for(let anim of document.getElementById('load').getAnimations({subtree:true})){
              anim.pause();anim.currentTime=t
          }
       },[i,t])
       await p.screenshot({path:folder+'/'+name+'-'+i+'.jpg',quality:95})
    }
    let failures=[]
    for(let row of positions){
       for(let k of ['title','art','copy','step','status']){
          const [x,y,u,v,d]=row[k]
          if(x<-.1||y<-.1||u>w+.1||v>h+.1||d>1)failures.push([row.i,k,row[k]])
       }
       if(row.i!==row.count||row.active!==1||row.art[3]>row.title[1]+1||row.copy[1]<row.step[3])failures.push([row.i,'collision'])
       if(!arg('src')&&row.anim!==(reduced?0:5))failures.push([row.i,'animations',row.anim])
    }
    const joins=await p.evaluate(()=>{
        const div=document.querySelector('.medallion')
        if(!div)return []
        const W=div.getBoundingClientRect().width,cy=div.getBoundingClientRect().height/2
        const line=[...div.querySelectorAll('i')].map(o=>{
            const T=new DOMMatrix(getComputedStyle(o).transform)
            const b=o.querySelector('b'),C=getComputedStyle(b),S=new DOMMatrix(C.transform)
            const sx=parseFloat(C.left)-W/2,sy=parseFloat(C.top)+parseFloat(C.height)/2-cy
            const first=T.transformPoint({x:sx,y:sy})
            const last=T.translate(sx,sy).multiply(S).transformPoint({x:parseFloat(C.width),y:0})
            return [first,last]
        })
        return line.map(([,a],i)=>{
           const b=line[(i+1)%line.length][0]
           return Math.hypot(b.x-a.x,b.y-a.y)
        })
    })
    if(joins.some(d=>d>.08))failures.push([6,'open path',joins])
    data.push({name,w,h,errors,failures,positions,joins})
    console.log(name,errors,failures.length,JSON.stringify(failures[0]))
    await p.close()
 }
 }finally{await b.close()}
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(data,null,1))
 if(process.argv.includes('--check'))for(let row of data)assert(!row.errors.length&&!row.failures.length,row.name)
}
run().catch(e=>{console.error(e);process.exitCode=1})
