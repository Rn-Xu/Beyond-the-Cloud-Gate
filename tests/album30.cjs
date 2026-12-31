const fs=require('node:fs'),run=require('./browser.cjs')
const [folder='paint',mode='all',W='1440',pattern='triple']=process.argv.slice(2),out='work/review/'+folder
fs.mkdirSync(out,{recursive:true})
const pics={
 climate:[.185,14.198,-11.049,.032,14.189,-12.909,3.42,0,0,0,false,1],
 clear:[1.417,14.393,-11.76,.012,13.721,-12.913,3.42,0,0,0,false,0],
 porch:[7.379,13.354,-9.134,0,14.481,-11.82,3.42,0,0,0,false,0],
 storm:[-3.163,2.51,4.764,.05,2.144,-5.841,8.892,0,0,0,false,1],
 autumn:[-.315,2.548,6.113,0,4.638,-3.728,11.727,0,0,0,false,2],
 winter:[-.315,2.548,6.113,0,4.638,-3.728,13.738,0,0,0,false,3],
 deskice:[.254,1.558,.961,-.039,1.079,-.077,6.671,0,0,0,true,3],
 drawing:[0,2.361,1.353,0,.935,-.56,1,0,0,0,true],
 raised:[-.143,1.471,.793,-.037,1.076,-.191,8.54,0,0,0,true],
 eyeline:[0,2.526,10.55,-.592,3.915,-5.56],
 fern:[-8.36,2.637,6.234,-.073,2.821,-5.793],
 pond:[-.164,2.444,5.18,.719,2.766,-2.578],
 peak:[1.335,4.312,-1.762,-4.48,7.574,-8.384],
 shoreline:[1.621,1.36,3.343,.122,.440,1.611],
 ripple:[-.317,1.824,.673,1.135,.31,1.913],
 fall:[.426,1.466,-.463,-.112,1.722,-2.94],
 water:[2.196,2.056,-1.34,.384,2.114,-3.921],
 steps:[-17.835,1.936,3.516,-17.717,2.318,-2.87],
 summit:[-.117,15.226,-11.76,0,3.871,2.164],
 ascent:[-18.12,6.727,-5.316,-17.672,6.716,-10.567],
 backside:[1.224,13.122,-28.117,.146,8.01,-7.461],
 west:[-15.963,2.667,7.148,-4.231,4.134,-6.346],
 east:[14.31,2.681,-1.861,-1.662,5.442,-7.875],
 stage:[-13.631,5.938,-4.373,2.115,3.289,2.301],
 night:[-5.263,3.889,6.13,-1.062,2.35,-8.273,7.16,0,0,1],
 belly:[9.893,-11.866,20.135,-2.134,.151,0],
 paper:[-9.638,16.651,28.764,0,3.12,-1.045],
 altitude:[.246,37.472,12.917,0,.1,.103],
 crests:[2.471,14.231,-11.773,.48,4.315,2.065],
 sunset:[-20.431,10.781,5.594,.189,3.426,.156],
 out:[29.462,11.238,34.719,-2.133,1.676,0],
}
run(async p=>{
 const a=await p.evaluate(pattern=>{
    const {w,j}=dev;j.start('explore');const d=w.dream,r=w.realm
    r.marks.set('silkwake',-199);r.marks.set('landscape',-147);r.marks.set('intopaper',-89)
    r.painting=Array.from({length:49},(_,i)=>{
       const t=i/48
       const q=({triple:110+48*Math.cos(t*6*Math.PI)+19*Math.cos(3*Math.PI*t)+13*Math.sin(13*Math.PI*t),
          needle:179*Math.abs(t-.61),ridge:181-128*t,sun:87+111*Math.abs(.5-t)*2,
          steps:138+69*Math.sin(t*17)*Math.sin(13*t+1.34),
          origin:162-112*Math.exp(-41*(t-.337)**2)-52*Math.exp(-159*(t-.747)**2)})[pattern]
       return [Math.round(251*t+2),Math.round(q)]
    })
    d.rebuild(r)
    return [d.field.stats,d.field.hill.high,d.field.hill.at(0,10.627)]
 },pattern)
 console.log(a)
 for(let [name,v] of Object.entries(pics)){
    if(mode!=='all'&&!mode.split(',').includes(name))continue
    const res=await p.evaluate(v=>{
       const [x,y,z,X,Y,Z,t=7.913,fly=0,arm=0,dark=0,desk=false,month=0]=v
       const {w,j,pose,blocked}=dev
       const a=desk?-2.474:32.813,b=desk?4.482:10.774,c=desk?38.228:92.485,m=desk?1:-1
       w.realm.season=month
       j.fly=!!fly;w.sky.set(!!dark,0)
       const u=a+x*m,h=b+y,r=c+z*m
       j.pos.set(u,h,r);w.movingParts.forEach(t=>t.update(j.pos,0,true))
       const stats=pose(u,h,r,Math.atan2(m*(X-x),m*(z-Z)),Math.atan2(Y-y,Math.hypot(X-x,Z-z)),t,fly,arm)
       return {tri:stats.triangles,draws:stats.calls,hit:!!blocked(w,u,h,r,true),data:w.renderer.domElement.toDataURL('image/jpeg',.979).split(',')[1]}
    },v)
    console.log(name,res.tri,res.draws,res.hit?'hit':'')
    fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(res.data,'base64'))
 }
},{width:+W,height:Math.round(W*9/16),mobile:process.argv.includes('--compact')})
