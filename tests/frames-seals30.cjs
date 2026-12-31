const fs=require('node:fs'),run=require('./browser.cjs')
const [folder='paint',mode='all',W='1440',pattern='triple']=process.argv.slice(2),out='work/review/'+folder
fs.mkdirSync(out,{recursive:true})
const pics={
 start:[0,2.426,10.59,-.37,3.781,-6.743],
 cases:[-3.967,2.479,10.02,-4.881,2.122,8.07],
 sky:[13.148,17.514,21.115,0,1.18,1.516],
 overview:[-4.445,8.469,15.587,-3.674,2.416,.51],
 main:[-7.421,3.517,9.014,-11.135,2.891,2.324],
 entry:[-11,2.426,7.116,-11,2.309,1.813],
 kiln:[-10.864,2.836,3.764,-12.441,2.086,1.814],
 tea:[-11.085,2.808,1.994,-12.669,1.694,2.079],
 hat:[-11.244,2.81,2.218,-9.34,2.004,2.116],
 roof:[-11.347,2.675,2.189,-11.503,4.914,1.345],
 desk:[.343,1.495,.916,-.056,1.016,-.126,7.378,0,0,0,true],
 porch:[-3.416,3.816,8.713,8.95,2.663,1.779],
 bridge:[-5.856,2.537,4.066,4.716,2.454,3.417],
 arch:[3.716,2.591,4.516,10.673,2.929,1.849],
 stars:[10.402,2.826,3.233,11,2.319,1.912],
 park:[.223,2.648,9.362,-8.398,2.578,1.91],
 cloud:[-11.183,2.764,1.019,-11.174,2.091,4.048,8.014,0,0,0,false,1],
 night:[-6.553,3.231,5.26,-11.086,2.863,2.084,9.417,0,0,1],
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
    r.layout=[[0,-1100,200,0],[1,1100,200,0],[2,0,400,0],[3,1100,736,0],[3,-1100,736,0],[6,-592,134,0],[7,588,112,0],[4,-720,589,0],[5,723,652,0],[4,128,816,0],[6,-1420,765,0],[7,1430,760,0]]
    d.rebuild(r)
    return [w.edition.plan.map(q=>q.tile),d.field.placed,d.field.hill.high,d.field.hill.at(0,10.627)]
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
