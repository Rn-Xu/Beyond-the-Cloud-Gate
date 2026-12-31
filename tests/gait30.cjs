// Move the player via Journey with actual steering. One initial relocation per route.
const launch=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict')
launch(async p=>{
 const data=await p.evaluate(()=>{
  const {w,j,platform,blocked}=dev
  const round=x=>Math.round(x*1000)/1000
  j.start('play')
  let list=[],site=[-86,6,-54],R
  const go=(id,x,z,ceiling=1.8)=>{
    j.warp(id)
    site=[[0,0,6],[32,33,-91],[-86,6,-54],[89,22,-30],[27,8,-176]][id]
    const a=site[0]+x,b=site[2]+z
    j.pos.set(a,platform(w,a,b,site[1]+ceiling).y+1.65,b)
    R={id,route:[[x,z]],trace:[],steps:0,deep:0,solid:0};list.push(R)
  }
  const step=(x,z)=>{
    R.route.push([x,z])
    const P=j.pos
    let i=0,prev=1000,stuck=0
    for(;i<420;i++){
      const X=x-(P.x-site[0]),Z=z-(P.z-site[2]),d=Math.hypot(X,Z)
      if(d<.078)break
      if(d>prev-.001)stuck++
      else stuck=0
      if(stuck>24)break
      prev=d
      j.yaw=j.goalYaw=Math.atan2(X,-Z)
      j.advance(1/60,{f:Math.min(1,d*2.51)})
      R.steps++;R.deep=Math.max(R.deep,round(j.depth||0))
      if(blocked(w,P.x,P.y,P.z,true))R.solid++
      if(R.steps%6===1)R.trace.push([round(P.x-site[0]),round(P.y-1.65-site[1]),round(P.z-site[2])])
    }
    for(let i=0;i<19;i++)j.advance(1/60,{})
    if(Math.hypot(P.x-site[0]-x,P.z-site[2]-z)>.226){
       const a=Math.atan2(x+site[0]-P.x,z+site[2]-P.z),u=P.x+.048*Math.sin(a),v=P.z+.048*Math.cos(a)
       const surf=platform(w,u,v,P.y-1.181),loc=surf&&blocked(w,u,surf.y+1.65,v,true)
       R.info={surf,loc,proximity:Array.from({length:12},(_,i)=>{
         const c=P.x+i*.104*Math.sin(a),d=P.z+i*.104*Math.cos(a),k=platform(w,c,d,P.y-1.181)
         return [round(c-site[0]),round(d-site[2]),k&&round(k.y-site[1]),k&&JSON.parse(JSON.stringify(blocked(w,c,k.y+1.65,d,true)))]
       })}
       R.miss=[x,z,'at',round(P.x-site[0]),round(P.y-1.65-site[1]),round(P.z-site[2]),loc?.kind||'-']
       return false
    }
    return true
  }
  const walk=(...pts)=>{for(const [x,z] of pts)if(!step(x,z))break}
  go(2,0,10.2);walk([0,4.15],[3.974,4.15],[0,4.15],[0,10.2])
  go(2,0,10.2);walk([0,1.1],[2.315,.94],[2.311,-3.599],[0,-3.72],[0,-6.784],[0,-3.68],[2.281,-3.599],[2.293,-1.316],[11.813,-1.316])
  go(2,0,-3.81);walk([0,-6.881],[0,-3.787])
  for(let d of [-1,1]){
    go(2,d*5.335,-1.316);walk([d*5.335,-5.089],[d*5.335,-1.316],[d*11.81,-1.316])
    go(3,0,10);walk([0,8.241],[d*4.117,8.241],[0,8.241])
  }
  go(0,-.892,-8.032)
  walk([0,-5.79],[0,-3.44],[0,1.16],[0,5.1],[0,17.123],[0,25.084],[0,30.04],[1.674,30.018],[5.304,29.914],[5.304,37.826],[3.541,38.024],[2.912,34.893],[0,34.89],[0,28.846])
  go(0,5.304,37.936,5.5)
  walk([5.304,29.932],[1.987,29.934],[0,30.096],[0,25.383],[0,14.222],[0,5.05],[0,-2.037])
  go(0,0,20.48)
  walk([0,27.522],[0,34.111],[-5.975,34.269],[-10.111,34.269],[-10.026,36.282])
  j.yaw=j.goalYaw=-1.84;j.pitch=j.goalPitch=-.175
  R.wheel=w.realm.focus()?.key
  walk([-10.093,34.264],[-5.713,34.272],[0,34.262],[0,41.682],[0,43.077])
  go(3,0,10)
  w.realm.cast('wind',new dev.T.Vector3(0,0,-1))
  for(let i=0;i<297;i++)j.advance(1/60,{})
  walk([0,4.18],[2.317,3.68],[3.93,2.481],[4.926,.708],[5.982,-.465],[10.762,-.465],[13.136,-.456],[22.926,-.449],[34.131,-.454],[38.79,-.446])
  R.lights=[...w.realm.marks.keys()].filter(k=>k.startsWith('sky')||k==='dipper')
  R.focus=w.realm.focus()?.key
  go(3,38.706,-.461,6.149)
  walk([34.661,-.454],[13.078,-.453],[9.894,-.454],[5.674,-.449],[4.861,1.088],[3.819,2.44],[1.695,3.928],[0,5.374],[0,10])
  return list
 })
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/routes.json',JSON.stringify(data,null,2))
 console.table(data.map(({id,steps,solid,deep,miss})=>({id,steps,solid,deep,miss:miss?.join(' ')||'pass'})))
 console.log('bridge',data.find(a=>a.lights)?.lights,data.find(a=>a.lights)?.focus)
 if(process.argv.includes('--strict')){
    assert.equal(data.filter(x=>x.miss).length,0)
    assert.equal(data.find(a=>a.lights)?.lights.length,8)
    assert.equal(data.find(a=>a.wheel)?.wheel,'clay-throw')
    assert.equal(data.reduce((n,x)=>n+x.solid,0),0)
 }
},{width:982,height:552})
