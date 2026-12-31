const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const out=process.env.REVIEW||'work/remaster/new'
require('./browser.cjs')(async p=>{
 const res=await p.evaluate(()=>{
   const {w,j,T}=dev,{drift,lists,lanterns}=w.lamps
   j.start('play');w.sky.set(true,0);w.arm=w.flight=0;w.portrait=true
   const M=new T.Matrix4(),P=new T.Vector3(),eye=new T.Vector3(0,2,-1)
   const a=lanterns.geometry.attributes.position,contact=[],list=[]
   let count=0
   for(let i=0;i<=322;i++){
     drift(i*.513,eye)
     for(let k=0;k<lists.length;k++){
        lanterns.getMatrixAt(k,M)
        P.setFromMatrixPosition(M)
        if(!Number.isFinite(P.length()))throw Error('invalid path')
        if(i===0)list.push({k,pos:P.toArray(),size:M.getMaxScaleOnAxis()})
        if(M.getMaxScaleOnAxis()<.06)continue
        for(let f=i%11;f<a.count;f+=11){
           P.fromBufferAttribute(a,f).applyMatrix4(M);count++
           const hit=w.collision.body(P.x,P.y,P.z,false,true)
           if(hit&&contact.length<8)contact.push([k,i,P.toArray(),{...hit}])
        }
     }
   }
   const pick=list.filter(q=>q.pos[1]>13&&q.pos[1]<40&&q.pos[2]>-85).sort((a,b)=>b.size-a.size)[0]
   return {contact,count,pick,lights:lists.length}
 })
 console.log(res)
 assert.ok(!res.contact.length&&res.lights>90)
 fs.mkdirSync(out,{recursive:true})
 if(!process.argv.includes('--check'))for(const [name,view] of Object.entries({
   night:[12.91,17.693,-25.611,31,18.016,-91,12.41],
   twilight:[-86,8.11,-44.34,-86,8.293,-55.316,27.91],
   constellations:[88.66,24.14,-20.369,89,26.24,-30.7,13.61],
   hillside:[75.381,34.71,-48.56,31,18.016,-91,47.01],
   paper:[res.pick.pos[0]+1.747,res.pick.pos[1]-.156,res.pick.pos[2]+2.257,...res.pick.pos,.001]
 })){
   const img=await p.evaluate(v=>{
      if(v[6]===.001){dev.w.eye.fov=23;dev.w.eye.updateProjectionMatrix()}
      dev.look(...v)
      return document.querySelector('#scene').toDataURL('image/jpeg',.977).split(',')[1]
   },view)
   fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(img,'base64'))
 }
},{width:Number(process.env.W||1280),height:Number(process.env.H||720)})
