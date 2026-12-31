// Cross the whole open base ring of each paddle against the actual shell.
// The two cut edges must stay enclosed, including at the low stroke.
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
for(let small of [false,true]){
 const {w,geo,ranges,T}=require('./aorig.cjs')(small)
 const ray=new T.Raycaster(),p=new T.Vector3(),down=new T.Vector3(0,-1,0)
 const g=geo.shell,at=g.attributes.position.array,ix=g.index.array
 for(let {group,walk,pose,side} of w.fins){
    const o=walk[0],n=o.userData.divisions[0],I=[]
    let low=1e4,high=1e4,open=0,samples=0
    const x=group.position.x,z=group.position.z
    // Limit only the triangle set. Keep the original vertices.
    for(let j=0;j<ranges.shell[1];j+=3){
       const a=3*ix[j],b=3*ix[j+1],c=3*ix[j+2]
       if(Math.min(at[a],at[b],at[c])>x+3.1||Math.max(at[a],at[b],at[c])<x-3.1||
          Math.min(at[a+2],at[b+2],at[c+2])>z+5.3||Math.max(at[a+2],at[b+2],at[c+2])<z-5.3)continue
       I.push(ix[j],ix[j+1],ix[j+2])
    }
    const clipped=new T.BufferGeometry()
    clipped.setAttribute('position',g.attributes.position)
    clipped.setIndex(I)
    const mesh=new T.Mesh(clipped,new T.MeshBasicMaterial({side:T.DoubleSide}))
    const N=long?96:13
    for(let k=0;k<N;k++){
       const t=k*.61935
       pose(k<4?[-.284,.18,.18,-.284][k]:.178*Math.sin(t)+.054*Math.cos(t*2.016)-.052,t)
       group.updateWorldMatrix(true,true)
       for(let i=0;i<n;i++){
          o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld)
          const y=p.y
          p.y=10
          ray.set(p,down)
          const hits=ray.intersectObject(mesh,false)
          samples++
          if(hits.length<2){open++;continue}
          low=Math.min(low,y-hits[hits.length-1].point.y)
          high=Math.min(high,hits[0].point.y-y)
       }
    }
    console.log(JSON.stringify({small,name:o.name,samples,open,low,high}))
    if(check&&(open||low<.03||high<.03))process.exitCode=1
 }
}
