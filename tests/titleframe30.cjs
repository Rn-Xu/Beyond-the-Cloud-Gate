// Optics study for the menu. The game tests use the installed framing.
const fs=require('fs'),dir='work/review/'+(process.argv[2]||'titlecams')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 await p.waitForTimeout(493)
 for(const [width,height] of [[393,852],[320,568],[480,720],[810,900],[1280,720]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(113)
    const options=[[0,0,0,0],[0,0,0,-.134],[0,0,-1.89,-.056],[.8,0,-1.2,-.096],[1.6,.3,-.01,-.111],[0,0,-.91,0]]
    for(let i=0;i<options.length;i++){
       await p.evaluate(([x,y,z,t])=>{
          let {j}=dev
          j.t=0;j.advance(.271)
          j.pos.x+=x;j.pos.y+=y;j.pos.z+=z;j.pitch+=t
          dev.draw()
       },options[i])
       await p.screenshot({path:dir+'/'+width+'-'+i+'.jpg',quality:94})
    }
 }
},{width:393,height:852,mobile:true})
