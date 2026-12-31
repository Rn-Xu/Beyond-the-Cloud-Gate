const fs=require('node:fs')
const folder=process.argv[2]||'boat',chosen=(process.argv[3]||'').split(',').filter(Boolean),width=Number(process.argv[4])||1600
const out='work/review/'+folder
fs.mkdirSync(out,{recursive:true})
const shots={
 west:[-23,4,-16,0,5.16,0],hero:[-16,1.88,-18,0,3.531,-1.865],
 full:[-17,-2.8,-12,0,3.006,-2.907],east:[22,7.141,.672,0,5.332,0],
 backside:[14,6,16,0,4.83,1.2],bow:[.4,3.97,-20,0,4.241,-5.5],
 neardeck:[-6.843,4.7,-9.686,0,1.6,-3.78],top:[0,23,.01,0,0,-.001],ridge:[6.1,9.98,.12,0,3.87,2.57],
 bird:[-3.524,1.41,-14.17,0,.521,-11.24],face:[-1.909,1.6,-12.118,0,1.077,-11.673],front:[-2.202,1.241,-16.08,0,.981,-11.211],
 keel:[6.2,-5,-9,.21,-1.266,-4.95],strake:[-8.176,-1.759,-1.17,0,-.672,-2.113],tail:[-4.545,1.23,14.69,0,.543,8.13],
 canvas:[-9.447,9.476,-9.845,.04,8.73,-2.614],approach:[-13.15,1.491,-4,0,2.32,0],
 quay:[-11.996,1.641,0,0,1.47,0],feet:[-5.98,1.65,0,0,.814,0],gangway:[-1.618,1.652,-.234,-9.176,1.03,0],
 wheel:[.002,1.65,-4.171,0,.975,-6.087],guide:[0,1.65,-5.403,0,1.171,-10],
 wake:[1.991,1.65,-6.444,.161,2.191,1.6],entry:[0,1.65,-.647,0,1.24,2.16],
 room:[.113,1.742,1.598,.424,1.312,4.864],cabinet:[.802,1.731,3.863,-1.17,1.247,4.479],
 meals:[-1.014,1.698,4.51,1.63,1.05,3.98],door:[.539,1.72,5.795,-.49,1.241,1.16],
 port:[-2.821,1.651,5.878,-2.714,1.481,.333],abaft:[-.886,1.819,7.734,-.621,1.237,4.862],
 night:[-14.51,3,-16.167,0,4.89,-1.68,1],evening:[-10.991,1.544,.034,0,1.436,-.78,1],
 lamp:[.249,1.669,.247,.112,1.381,2.231,1],chart:[.052,1.742,2.411,-1.62,.992,3.769,1],
 cabinnight:[-.58,1.742,1.681,.137,1.501,4.844,1],nightprow:[-6.262,1.181,-16.124,0,.511,-10.118,1]
}
require('./browser.cjs')(async p=>{
 const stats=await p.evaluate(()=>{
   const {w,j}=dev
   j.start('explore')
   j.flight=j.arm=0
   let n=0,parts={},m=0,seen=new Set()
   const s=w.ship
   s.root.traverse(o=>{
     if(!o.isMesh)return
     const a=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
     n+=a;m++
     if(o.name)parts[o.name]=a
   })
   return {n,m,parts,coll:s.coll.stats}
 })
 console.log(stats)
 for(let id of chosen.length?chosen:Object.keys(shots)){
    const shot=await p.evaluate(({a,id})=>{
       const {T,w,j,draw,pose,blocked}=dev,ship=w.ship
       const [x,y,z,X,Y,Z,dark=0]=a
       w.sky.set(!!dark,0)
       const eye=ship.root.localToWorld(new T.Vector3(x,y,z)),target=ship.root.localToWorld(new T.Vector3(X,Y,Z))
       const d=target.sub(eye)
       const time=dark?9.3:8.67
       pose(...eye.toArray(),Math.atan2(d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z)),time,0,0)
       draw()
       return {blocked:!!blocked(w,...eye.toArray(),true),tri:w.renderer.info.render.triangles,
       data:w.renderer.domElement.toDataURL('image/jpeg',.984).split(',')[1]}
    },{a:shots[id],id})
    if(shot.blocked)console.log('camera blocked',id)
    fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(shot.data,'base64'))
 }
},{width,height:width*9/16})
