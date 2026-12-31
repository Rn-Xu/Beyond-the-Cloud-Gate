// A playable leather puppet. Inspect transformed vertices, not a billboard.
// Wide, vertical, self-intersecting and reverse strokes use the same path as
// hands and mouse. Feed through the live save/restore code as a last check.
const browser=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs')
const out='work/review/puppetRig',capture=process.argv.includes('--capture')
browser(async p=>{
 if(capture)fs.mkdirSync(out,{recursive:true})
 const res=await p.evaluate(()=>{
    const {w,j,T}=dev
    j.start('explore')
    const {show}=w.tiny,{root,fan,fire,head,tiles}=show.doll
    const paths=[null]
    for(const fn of [
      (t,a)=>[t*2-1,.764*Math.sin(a*1.425)],
      (t,a)=>[.121*Math.sin(a*2),1-2*t],
      (t,a)=>[Math.cos(a),Math.sin(a)],
      (t,a)=>[Math.sin(a),Math.sin(2*a)],
      (t,a)=>[1-2*t,0],
      (t,a)=>[1-2*t,1.731*Math.abs(2*t-1)-1],
      (t,a)=>[1.92*Math.abs(2*t-1)-1,.122*Math.sin(a*4)],
      (t,a)=>[Math.sin(a*4),Math.cos(a*2)],
      (t,a)=>[.99*Math.cos(a*2.218),.982*Math.sin(a*4.43)],
    ])paths.push(Array.from({length:49},(_,i)=>fn(i/48,i*Math.PI/24).map(x=>Math.round(127.5+126*x))))
    const chains=[head,...tiles,fan],solids=[]
    let tris=0
    root.traverse(o=>{
       if(!o.isMesh||o.name.startsWith('提杆'))return
       const g=o.geometry
       tris+=(g.index?.count||g.attributes.position.count)/3
       // Extreme points only. Convex hulls are computed individually for
       // articulated components. The joints and leather remain rigid.
       let xy=g.attributes.position
       const pts=Array.from({length:xy.count},(_,k)=>[xy.getX(k),xy.getY(k)])
       pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
       const side=A=>{
          const list=[]
          for(let p of A){
             while(list.length>1){
                const a=list.at(-2),b=list.at(-1)
                if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break
                list.pop()
             }
             list.push(p)
          }
          return list
       }
       solids.push([o,[...side(pts),...side(pts.reverse())]])
    })
    let measured=0,off=0,flat=0,top=-1e3,bottom=1e3,side=0,dist=0,error=0
    let worst=null,count=0
    const rootIn=new T.Matrix4(),m=new T.Matrix4(),q=new T.Vector3()
    let t=0
    for(let i=0;i<paths.length;i++){
       const mark=paths[i]
       const start=t
       show.perform(t,mark)
       let duration=Math.min(20,show.length/85+1)
       const n=192
       for(let k=0;k<n;k++){
          t=start+duration*k/(n-1);count++
          show.perform(t,mark)
          root.updateWorldMatrix(true,true)
          rootIn.copy(root.matrixWorld).invert()
          for(const [o,points] of solids){
             m.multiplyMatrices(rootIn,o.matrixWorld)
             const e=m.elements
             for(const [u,v] of points){
                const x=e[0]*u+e[4]*v+e[12],y=e[1]*u+e[5]*v+e[13]
                measured++
                if(!(Math.abs(x)<640&&y<205&&y>-216)){off++;if(!worst)worst=[o.name,x,y,i,k]}
                if(y>top)top=y
                if(y<bottom)bottom=y
                if(Math.abs(x)>side)side=Math.abs(x)
             }
          }
          if(head.scale.x===0||!Number.isFinite(head.rotation.z))flat++
          for(let l=1;l<chains.length;l++){
             const p=chains[l].position,a=chains[l-1].position
             dist=Math.max(dist,Math.hypot(p.x-a.x,p.y-a.y))
          }
       }
       t+=.26
       if(i===1||i===3||i===4){
          for(let v=0;v<=48;v++){
             const [u,z]=mark[v]
             q.set((u-127.5)*3.24,(127.5-z)*.77,0)
             let best=1e4
             for(let a of show.path.ink)best=Math.min(best,a.distanceTo(q))
             error=Math.max(error,best)
          }
       }
    }
    w.realm.puppet=paths[1];w.realm.obtain('puppet')
    const raw=JSON.stringify(w.realm.puppet)
    w.realm.puppet=null;w.realm.restore()
    const restored=JSON.stringify(w.realm.puppet)===raw
    window.__shadow=paths
    return {tris,links:tiles.length,pieces:solids.length,count,off,flat,top,bottom,side,dist,error,measured,worst,restored}
 })
 console.log(res)
 if(capture)for(let i of [0,1,2,3,4,6,8]){
    for(let k=0;k<4;k++){
       const photo=await p.evaluate(([i,k])=>{
          const {w,j,pose}=dev
          w.realm.puppet=window.__shadow[i]
          const t=7+i*9
          w.tiny.show.perform(t,w.realm.puppet)
          pose(5.304,.895,39.114,0,.015,t+1.64+k*.897,0,0)
          return w.renderer.domElement.toDataURL('image/jpeg',.977).split(',')[1]
       },[i,k])
       fs.writeFileSync(out+'/'+i+'-'+k+'.jpg',Buffer.from(photo,'base64'))
    }
 }
 assert(res.tris>10000&&res.links===19&&res.restored)
 assert(!res.off&&!res.flat&&res.dist<37&&res.error<17)
},{width:1336,height:752})
