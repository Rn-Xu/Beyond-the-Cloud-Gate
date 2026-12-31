const folder=process.argv[2]||'hold'
require('./game30.cjs')(folder,async({p,at,walk,snap,tick,look,interact})=>{
  await p.evaluate(()=>{dev.j.start('play');dev.advance(.4)})
  at(23.812,.164,39.562)
  const shot=async(name,x,y,z,a,b,c,id=-1,night=0,t=12.31)=>{
    await p.evaluate(([x,y,z,a,b,c,id,night,t])=>{
       const {w,j,pose}=dev
       w.sky.set(!!night,0)
       if(id>=0)for(let i=0;i<=id;i++)w.realm.obtain('skyfish-'+i)
       w.realm.keeper=id
       const yaw=Math.atan2(a-x,z-c),pitch=Math.atan2(b-y,Math.hypot(x-a,z-c))
       pose(x+23.812,y+.164,z+39.562,yaw,pitch,t-.53,0,0)
       pose(x+23.812,y+.164,z+39.562,yaw,pitch,t,0,0)
    },[x,y,z,a,b,c,id,night,t])
    await snap(name)
  }
  await shot('inside',0,1.737,1.04,0,1.237,4.131)
  await shot('starboard',-.253,1.737,3.891,1.56,1.359,3.891)
  await shot('port',.361,1.737,3.891,-1.64,1.306,3.891)
  await shot('west',.016,1.737,5.646,-1.449,1.103,3.691)
  await shot('east',-.144,1.737,1.849,1.449,1.164,3.191)
  for(let i=0;i<4;i++)await shot('mirror'+i,.739,1.719,3.872,1.573,1.462,3.892,i,i%2,17+i*2.627)
  await shot('dusk',-.166,1.734,3.766,1.55,1.347,3.81,3,1,6.729)
  await shot('port2',.211,1.723,3.831,-1.601,1.211,3.891,3,1)
  await shot('port3',-.653,1.74,3.941,-1.668,1.091,3.896)
},{width:process.argv.includes('--mobile')?393:1696,height:process.argv.includes('--mobile')?852:954})
