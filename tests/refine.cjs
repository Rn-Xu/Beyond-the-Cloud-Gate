// Targeted 2.1 geometry, animation, stereo and input regression. No
// external services. Run after npm test, or use the standalone build below.
const cp=require('node:child_process'),path=require('node:path'),fs=require('node:fs')
process.chdir(path.resolve(__dirname,'..'))
const root='work/remaster'
fs.mkdirSync(root,{recursive:true})
const log=[]
const run=(args,env={})=>{
   console.log('\n>>>',args.join(' '),new Date().toISOString())
   const t=Date.now()
   cp.execFileSync(process.execPath,args,{stdio:'inherit',env:{...process.env,...env}})
   log.push({args,seconds:(Date.now()-t)/1000})
   fs.writeFileSync(root+'/refine.json',JSON.stringify(log,null,2))
}
run(['dev/build.cjs','--lab'])
for(const key of ['lockfit','jawfit','talons','peachfit','arbours','bellfit','fallfit','links','soar']){
 for(const compact of [false,true]){
    const env={JAW_LOG:root+'/jaw'+(compact?'-compact':'')+'.json',FALL_PHASES:'53',STEP:'.084'}
    run(['tests/'+key+'.cjs','--check',...(compact?['--compact']:[])],env)
 }
}
run(['tests/gripfit.cjs','--check'],{GRIP_STEPS:'72'})
run(['tests/handloss.cjs'])
run(['tests/bankfit.cjs','--check'])
run(['tests/horizon.cjs','--check'])
const shots=('hero front profile rear turn arrival full scale point gate dawn tree petals arch lotus chime bell range far night moon bridge valley carving twinSide peakSun chimeN peal clawBand starFlow cliffShadow waterfall peachFoam courtMist array bellReach salute nearEmerald catchGold open pinch seal rangeRoll-35 gateRoll22 cliffWindRoll90').split(' ')
for(const compact of [false,true]){
   const names=compact?['hero','profile','gate','tree','arch','bell','lotus','range','night','open','pinch','spout','peachFoam','nearEmerald']:shots
   run(['tests/stereo-gallery.cjs',...names,'--check','--pixels','--verify-pixels',...(compact?['--compact']:[])],
      {W:compact?'1568':'1920',H:compact?'882':'1080',STEPS:'0',REVIEW:root+(compact?'/checkLight':'/checkEyes')})
}
for(const compact of [false,true])for(const test of ['boundary','sweeps'])run(['tests/'+test+'.cjs',...(compact?['--compact']:[])])
run(['dev/jade.cjs','--lab'])
for(const compact of [false,true])run(['tests/circuit.cjs','--check',...(compact?['--compact']:[])])
console.log('Additional checks passed.',log.length)
