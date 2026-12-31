// Reachable walking area. Use the same capsule and floor lookup as actual foot movement.
const fs=require('fs'), check=require('./browser.cjs')
const baseline=process.argv.includes('--before'), label=baseline?'old':'new'
check(async p=>{
 const result=await p.evaluate(()=>{
   const {j,w,platform,blocked}=dev
   j.start('play')
   const measurements=[]
   for(const [id,cx,cy,cz,yaw,span,centerZ] of [[0,0,0,6,0,16,0],[1,32,33,-91,-.265,24,0],[2,-86,6,-54,0,16,0],[3,89,22,-30,0,16,0],[4,27,8,-176,0,16,0]]){
    j.warp(id)
    const c=Math.cos(yaw),s=Math.sin(yaw),X=j.pos.x-cx,Z=j.pos.z-cz
    const step=.24,n=Math.ceil(span/step),len=n*2+1,offset=n*len+n
    const indices=(u,v)=>offset+Math.round(u/step)+Math.round((v-centerZ)/step)*len
    const starts=indices(X*c-Z*s,Z*c+X*s)
    const seen=new Map([[starts,j.pos.y-1.65]]),Q=[starts]
    let min=9,max=-9,water=0,rooms=0
    let ii=0
    while(ii<Q.length){
      const k=Q[ii++],fl=seen.get(k)
      for(const h of [k+1,k-1,k+len,k-len]){
        if(seen.has(h)||h<0||h>=len*len||h%len===0||h%len===len-1)continue
        const a=(h%len-n)*step,b=(Math.floor(h/len)-n)*step+centerZ,x=cx+a*c+b*s,z=cz+b*c-a*s
        const floor=platform(w,x,z,fl+.411)
        if(!floor||floor.y<fl-.924||blocked(w,x,floor.y+1.65,z,true))continue
        min=Math.min(min,floor.y-cy);max=Math.max(max,floor.y-cy)
        if(floor.y<cy-.129)water++
        if(id===2&&Math.abs(Math.abs(a)-11.812)<1.34&&Math.abs(b+1.316)<1.95)rooms++
        seen.set(h,floor.y);Q.push(h)
      }
    }
    const round=x=>Math.round(x*100)/100
    let map=''
    for(let z=0;z<len;z+=2){
      for(let x=0;x<len;x+=2){
        const y=seen.get(z*len+x)-cy
        map+=isNaN(y)?' ':y<-1.65?'@':y<-.1?'~':y>.6?'#':y>.09?'=':'.'
      }
      map+='\n'
    }
    measurements.push({id,reachable:round(Q.length*step**2),below:round(water*step**2),min:round(min),max:round(max),interior:round(rooms*step**2),map})
   }
   return {collision:w.collision.stats,measurements}
 })
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/access-'+label+'.json',JSON.stringify(result,null,2))
 console.table(result.measurements.map(({map,...m})=>m))
 console.log(result.collision)
},{file:baseline?'work/probe/v21.html':'work/lab.html',width:960,height:540})
