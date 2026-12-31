const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='work/review/journal'
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const press=s=>p.locator(s).click({timeout:5000})
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.42)})
 const fails=[]
 for(let l=0;l<2;l++){
  await press('#goal')
  await press('[data-chapter="9"]')
  for(let w of [320,360,375,393,420,600,720,834,891,950,1280,1920]){
    await p.setViewportSize({width:w,height:w>820?842:769})
    const dim=await p.evaluate(()=>{let buttons=[...document.querySelectorAll('[data-chapter]')]
      const q=buttons.map(x=>({y:x.offsetTop,h:x.clientHeight,w:x.clientWidth,dw:x.scrollWidth-x.clientWidth,n:x.innerText.trim().replaceAll('\n',' ')}))
      return {rows:[...new Set(q.map(x=>x.y))].map(y=>q.filter(k=>k.y===y).length),overflow:q.filter(x=>x.dw>1)}
    })
    console.log(l,w,dim)
    if(dim.overflow.length||!dim.rows.every(k=>k===5||k===10))fails.push([l,w,dim])
    if((w===320||w===393||w===950)&&process.argv.includes('--capture'))await p.screenshot({path:dir+'/grid'+w+'-'+l+'.jpg',quality:96})
  }
  if(l===0){await p.keyboard.press('Escape');await press('#lang')}
 }
 assert.deepEqual(fails,[])
},{mobile:true,width:393,height:852})
