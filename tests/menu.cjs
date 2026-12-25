const args=process.argv.slice(2)
async function go(width,height,mobile,name,locale='zh-CN'){
 await require('./browser.cjs')(async(p,errors)=>{
  const shot=async k=>{await p.evaluate(()=>dev.draw());await p.waitForTimeout(473);await p.screenshot({path:'work/'+name+'-'+k+'.jpg',quality:94})}
  await p.waitForTimeout(351);await shot('title')
  await p.click('#walk');await shot('walk')
  await p.click('#atlas');await shot('atlas')
  await p.click('button[data-visit="1"]')
  await p.evaluate(()=>{dev.draw();dev.advance(1.09,{f:1})})
  await shot('walk2')
  await p.click('#help');await shot('help');await p.click('#close')
  await p.evaluate(()=>{dev.j.warp(0);dev.j.takeoff();dev.advance(1.4,{f:1})})
  await shot('fly')
  console.log('controls',await p.evaluate(()=>[dev.w.sound.running,document.body.dataset.mode,dev.j.pos.toArray()]))
 },{width,height,mobile,locale})
}
;(async()=>{
 for(let k of args.length?args:['web','portrait','mobile']){
  const opt=({web:[1440,810,false,'web'],portrait:[393,852,true,'portrait'],mobile:[844,390,true,'mobile'],en:[1024,768,false,'en','en-US'],mini:[360,672,true,'mini','en-US']})[k]
  await go(...opt)
 }
})()
