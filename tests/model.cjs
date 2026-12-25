const fs=require('node:fs')
const frames={
 front:[0,1,-11.75,0,.512,-.517],side:[10.54,.86,-1.02,0,.49,.12],hero:[8.593,1.751,-9.55,0,.641,-.051],
 eyes:[5.297,.933,-4.658,1.054,.363,-1.488],snout:[3.371,.36,-7.893,0,-.367,-2.151],
 top:[6.82,8.118,-7.52,0,.659,-.087],rear:[6.265,4.33,9.961,0,.468,.716],
 flight:[17.166,1.713,-20.925,0,.434,5.303],parade:[21.736,-2.612,-.694,0,.548,5.375],
 chin:[6.941,-5.831,-7.417,0,.639,-.349],arm:[12.20,1.241,7.101,1.425,-1.051,8.25]
}
let args=process.argv.slice(2)
const width=Number(process.env.W||'1000'),height=Number(process.env.H||'563')
const folder=process.env.PRE||'model/'
fs.mkdirSync('work/'+folder,{recursive:true})
require('./browser.cjs')(async p=>{
 for(let name of args.length?args:['front','hero','side','eyes','chin','rear']){
  let [jpg,stats]=await p.evaluate(([shape,after,night])=>{
   const {j,w}=dev
   j.start('play');j.t=after;j.dragon=0;w.arm=w.flight=j.arm=j.flight=0
   w.sky.set(night,0)
   dev.draw()
   const {head}=w.dragonProps
   head.updateMatrixWorld(true)
   const transform=a=>head.localToWorld(j.pos.clone().set(...a)).toArray()
   const stats=dev.look(...transform(shape.slice(0,3)),...transform(shape.slice(3,6)),after)
   return [document.querySelector('#scene').toDataURL('image/jpeg',.956).split(',')[1],stats]
  },[frames[name]||name.split(',').map(Number),Number(process.env.AT||'10.813'),!!process.env.NIGHT])
  fs.writeFileSync('work/'+folder+name+'.jpg',Buffer.from(jpg,'base64'))
  console.log(name,stats.triangles,stats.calls)
 }
},{width,height})
