const fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(()=>{
    const {w,T}=dev
    let data={}
    function report(s,g){
       const P=g.attributes.position,U=g.attributes.uv,A=g.attributes.atlas,starts=g.partStarts||[0],idx=g.index.array
       let stat={},j=0
       for(let i=0;i<starts.length;i++){
          const a=starts[i],end=starts[i+1]??P.count
          let count=0
          while(j<idx.length&&idx[j]<end){j+=3;count++}
          const n=end-a,k=(A?.getX(a)||0)+'-'+n+'-'+count
          const item=stat[k]??={n:0,tris:0,sigma:0,w:0,dx:0,dy:0,dz:0}
          item.n++;item.tris+=count
          const box=new T.Box3()
          const v=new T.Vector3()
          for(let t=a;t<end;t++)box.expandByPoint(v.fromBufferAttribute(P,t))
          box.getSize(v)
          item.dx+=v.x;item.dy+=v.y;item.dz+=v.z
          if(U&&n>1){
             let z=1
             while(z<n&&U.getY(a+z)===U.getY(a)&&U.getX(a+z)>U.getX(a+z-1))z++
             item.w+=z
          }
       }
       data[s]=Object.entries(stat).sort((a,b)=>b[1].tris-a[1].tris).slice(0,45).map(([k,q])=>[k,q.n,q.tris,+((q.w||0)/q.n).toFixed(1),...['dx','dy','dz'].map(f=>+(q[f]/q.n).toFixed(3))])
    }
    for(const [index,e] of w.layout.entries())report('site'+e.site+'_'+index,w.masonry[e.mesh].geometry)
    const {body,head}=w.dragonProps
    for(const m of body.skinList.concat(head.children))if(m.isMesh)report(m.name,m.geometry)
    return data
 })
 fs.writeFileSync('work/remaster/stats.json',JSON.stringify(r))
},{width:800,height:560})
