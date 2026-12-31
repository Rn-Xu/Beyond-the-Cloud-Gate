// Checks actual world space vertices and triangles rather than the
// nominal radius of a tree or the distance to a planted origin.
const run=require('./browser.cjs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile')
run(async p=>{
 const report=await p.evaluate(()=>{
    const {w,j,T,platform}=dev
    j.start('play')
    const {s,path}=w.stag,{p,soil,outcrops,cassia}=s
    const {track,tracks}=soil
    const down=new T.Raycaster(),axis=new T.Vector3(0,-1,0),origin=p.position
    const point=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
    p.updateWorldMatrix(true,true)
    let samples=0
    function check(o,shape=0){
       let low=60,minGap=50,side=50,shins=50,front=0,bad=[]
       const g=o.geometry,P=g.attributes.position,I=g.index.array
       const vertex=value=>{
          const {x,y,z}=value
          if(y>4.856)return
          const h=s.elevation(x,z)
          samples++
          if(y>h-.083&&y<h+3.63)minGap=Math.min(minGap,track.gap(x,z))
          if(y>h+.187&&y<h+2.17)for(let t of tracks)side=Math.min(side,t.gap(x,z))
          if(!shape||y<1.614||y>4.567)return
          const r=point.copy(value).add(origin)
          const foot=platform(w,r.x,r.z,r.y-.082)
          const clear=r.y-(foot?.y??h+origin.y)
          if(clear<low){bad=[x,y,z,...(foot?[foot.y-origin.y,foot.site]:[])];low=clear}
          if(clear<1.75)front++
       }
       const pt=new T.Vector3()
       for(let i=0;i<P.count;i++)vertex(pt.fromBufferAttribute(P,i))
       for(let i=0;i<I.length;i+=3){
          u.fromBufferAttribute(P,I[i])
          v.fromBufferAttribute(P,I[i+1])
          pt.fromBufferAttribute(P,I[i+2]).add(u).add(v).multiplyScalar(1/3)
          vertex(pt)
       }
       return {name:o.name,low:+low.toFixed(4),minGap:+minGap.toFixed(3),side:+side.toFixed(3),front,bad:bad.map(k=>+k.toFixed(3))}
    }
    const geo=[check(outcrops.group),check(cassia.body),check(cassia.tips,1),check(cassia.crown,1)]
    const flowers=s.beds?.map(a=>[a.o.name,a.count,a.o.geometry.index.count/3])||[]
    return {geo,count:outcrops.count,samples,flowers}
 })
 console.log(JSON.stringify(report,null,0))
 for(let item of report.geo){
    assert(item.minGap>.91,item.name+' intersects deer')
    assert(item.side>.432,item.name+' intersects path')
    assert(item.low>=2.01,item.name+' low branches above a walkable rock '+JSON.stringify(item.bad))
 }
},{mobile})
