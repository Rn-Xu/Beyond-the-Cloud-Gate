// Sample the same immutable geometry that ships. Moving shutters, screens,
// pots and companions do not contribute static shadows to the bake.
const fs=require('node:fs')
const config={x:192,y:96,z:136,step:.085,offset:[-8.16,.394,-5.517]}
require('../tests/browser.cjs')(async page=>{
 const {encoded,inventory,point}=await page.evaluate(cfg=>{
    const {w,T}=dev
    const audit=w.layout.find(l=>l.boards?.some(p=>p.W>16&&p.D>12))
    const shell=w.masonry[audit.mesh]
    const p=shell.matrixWorld.elements.slice(12,15)
    const details=w.stageCells.filter(c=>c.o.parent?.name==='浮生院'&&c.o.name==='近景细雕').map(c=>c.o)
    // Also include stationary, shared high-detail props. Ignore the active
    // seal, swinging doors, lid and pouring pot: they never cast frozen shadows.
    const root=shell.matrixWorld.clone().invert()
    function fixed(part,geometry){
       if(!part)return
       part.updateWorldMatrix(true,false)
       const local=new T.Matrix4().multiplyMatrices(root,part.matrixWorld)
       details.push({geometry:(geometry||part.geometry).clone().applyMatrix4(local)})
    }
    fixed(w.teas?.find(a=>a.key==='tea-home')?.scene,w.springTea?.board)
    fixed(w.writing?.find(a=>a.live)?.tools,w.scribeTools?.near)
    const {x:X,y:Y,z:Z,step,offset}=cfg,grid=new Uint8Array(X*Z*Y)
    const paper=new Uint8Array(grid.length)
    let inventory={shell:audit.mesh,detail:details.length,faces:0,accepted:0,filled:0,paper:0}
    const dims=[X,Y,Z],strides=[1,X*Z,X]
    const a=[0,0,0],b=[0,0,0],c=[0,0,0],n=[0,0,0]
    const read=(out,P,idx)=>{
       for(let i=0;i<3;i++)out[i]=(P[idx*3+i]-offset[i])/step-.5
    }
    for(let mesh of [shell,...details]){
       const g=mesh.geometry,m=g.index.array,P=g.attributes.position.array,H=g.attributes.atlas.array
       inventory.faces+=m.length/3
       for(let i=0;i<m.length;i+=3){
          read(a,P,m[i]);read(b,P,m[i+1]);read(c,P,m[i+2])
          if(a[0]<-1&&b[0]<-1&&c[0]<-1||a[0]>X&&b[0]>X&&c[0]>X||
             a[1]<-1&&b[1]<-1&&c[1]<-1||a[1]>Y&&b[1]>Y&&c[1]>Y||
             a[2]<-1&&b[2]<-1&&c[2]<-1||a[2]>Z&&b[2]>Z&&c[2]>Z)continue
          const kind=H[m[i]],opacity=kind>=32&&kind<=64?76:kind===7?138:mesh===shell?254:217
          const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
          n[0]=dy*ez-dz*ey;n[1]=ex*dz-dx*ez;n[2]=dx*ey-dy*ex
          let k=Math.abs(n[0])>Math.abs(n[1])?0:1
          if(Math.abs(n[2])>Math.abs(n[k]))k=2
          if(Math.abs(n[k])<.000001)continue
          inventory.accepted++
          const u=(k+1)%3,v=(k+2)%3,ux=b[u]-a[u],uy=b[v]-a[v],vx=c[u]-a[u],vy=c[v]-a[v]
          const w0=1/n[k]
          const margin=mesh===shell?.19:.072
          const u0=Math.max(0,Math.ceil(Math.min(a[u],b[u],c[u])-margin)),u1=Math.min(dims[u]-1,Math.floor(Math.max(a[u],b[u],c[u])+margin))
          const v0=Math.max(0,Math.ceil(Math.min(a[v],b[v],c[v])-margin)),v1=Math.min(dims[v]-1,Math.floor(Math.max(a[v],b[v],c[v])+margin))
          const nearA=-margin*Math.abs(w0)*Math.hypot(vx-ux,vy-uy),nearB=-margin*Math.abs(w0)*Math.hypot(vx,vy),nearC=-margin*Math.abs(w0)*Math.hypot(ux,uy)
          for(let y=v0;y<=v1;y++)for(let x=u0;x<=u1;x++){
             const s=((x-a[u])*vy-(y-a[v])*vx)*w0,t=(ux*(y-a[v])-uy*(x-a[u]))*w0
             if(s<nearB||t<nearC||1-s-t<nearA)continue
             const r=Math.round(a[k]+s*(b[k]-a[k])+t*(c[k]-a[k]))
             if(r<0||r>=dims[k])continue
             const id=r*strides[k]+x*strides[u]+y*strides[v]
             if(opacity===76)paper[id]=1
             else grid[id]=Math.max(grid[id],opacity)
          }
       }
    }
    // A fixed window has an opaque collision membrane just behind it.
    // Its rice paper controls transmission rather than this invisible sheet.
    for(let i=0;i<grid.length;i++)if(paper[i])grid[i]=76
    let raw=''
    for(let i=0;i<grid.length;i+=16384)raw+=String.fromCharCode(...grid.subarray(i,i+16384))
    for(let q of grid){if(q)inventory.filled++;if(q===76)inventory.paper++}
    return {encoded:btoa(raw),inventory,point:p}
 },config)
 console.log(inventory,point)
 if(point.join(',')!=='0,0,40'||inventory.filled<35000)throw Error('Invalid capture')
 fs.mkdirSync('work/probe',{recursive:true})
 fs.writeFileSync('work/probe/hall-grid.bin',Buffer.from(encoded,'base64'))
 fs.writeFileSync('work/probe/hall-grid.json',JSON.stringify({...config,point,inventory},null,2))
})
