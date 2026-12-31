const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(()=>{
    const {w,j,T}=dev
    const {cranes,pilgrims,dragonProps}=w
    const {head,body,pose,orb}=dragonProps
    const check=(d,type,time,i,detail)=>{
      if(!min[type]||d<min[type][0])min[type]=[+d.toFixed(4),+time.toFixed(3),i,detail]
    }
    const V=()=>new T.Vector3(),eye=V(),base=V(),Q=V(),D=V(),offset=V(),min={}
    const actors=()=>[...cranes.packs,...pilgrims.set]
    let encounter=0,paths=0,points=0
    for(const [kind,crew,list] of [['crane',cranes,cranes.packs],['rider',pilgrims,pilgrims.set]]){
       for(let k=0;k<list.length;k++){
          const {p}=list[k]
          for(let n=0;n<13;n++){
             const t=1.71+n*2.719
             crew.pose(t,null);base.copy(p.position)
             for(let u=0;u<=138;u++){
               eye.copy(base);eye.y+=-3+u*.074
               crew.pose(t,eye)
               check(p.position.distanceTo(eye),kind,t,k,u)
               paths++
               if(p.position.distanceTo(eye)>4.12)continue
               p.updateWorldMatrix(true,true)
               p.traverseVisible(o=>{
                 if(!o.isMesh)return
                 const a=o.geometry.attributes.position
                 for(let l=u%27;l<a.count;l+=27){
                    const d=Q.fromBufferAttribute(a,l).applyMatrix4(o.matrixWorld).distanceTo(eye)
                    check(d,kind+' surface',t,k,u);points++
                 }
               })
             }
          }
       }
    }
    for(let n=0;n<743;n++){
        const t=n*.147+.301
        pose(t)
        for(let k=0;k<9;k++){
          const start=k===0?90.15:3.611*k
          j.dragon=start
          cranes.pose(t+start,null);pilgrims.pose(t+start,null)
          let i=-1
          for(const {p} of actors()){
             i++;const name=i<10?'crane':'rider'
             check(p.position.distanceTo(head.position),name+' head',t,i,k)
             check(p.position.distanceTo(orb.position),name+' orb',t,i,k)
             let low=Infinity,best=0
             for(let k=0;k<body.bones.length;k++){
               const r=p.position.distanceToSquared(body.bones[k].position)
               if(r<low){low=r;best=k}
             }
             check(Math.sqrt(low),name+' bone',t,i,[k,best]);encounter++
          }
        }
    }
    return {paths,points,encounter,min}
 })
 console.log(JSON.stringify(result))
 fs.writeFileSync('work/remaster/encounters.json',JSON.stringify(result,null,2))
 if(process.argv.includes('--check')){
    for(const type of ['rider','crane']){
       assert(result.min[type+' surface'][0]>.5,type+' too close to an eye')
       assert(result.min[type+' head'][0]>9.5,type+' in dragon head zone')
       assert(result.min[type+' bone'][0]>6.1,type+' in dragon body zone')
       assert(result.min[type+' orb'][0]>4.36,type+' in pearl zone')
    }
 }
},{width:960,height:540})
