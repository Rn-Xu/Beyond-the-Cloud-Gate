// Ground contacts are tested in the same local metres as the active shop.
// Uses transformed sleeve skin and rice morphs and excludes ornamental
// joints intentionally turned around the common axis of the hinge.
const {update,cross,span}=require('./meshclearance30.cjs')
const compact=process.argv.includes('--mobile'),full=process.argv.includes('--long')
const {T,hare,cage,mill,tick,jug,food,H,tibia,seat}=require('./kilnrig.cjs')(compact)
let phases=0,tests=0,bad=0,peak={},first={},closest=10,clear=10,drift=0
let light=0,late=0,min=99,max=-99,errors=0
const queries=(name,a,b)=>{
 tests++
 const ha=boxes.get(a),hb=boxes.get(b)
 if(!ha.intersectsBox(hb))return
 const out=cross(a,b,1)
 if(!out.hits)return
 peak[name]=Math.max(out.hits,peak[name]??0)
 first[name]??=[phases,out.hits,...out.where]
 bad++
}
const boxes=new WeakMap()
function get(o){
 const g=update(o)
 boxes.set(g,span(g))
 return g
}
const stone=get(mill.stone),rim=get(mill.gilt),jar=get(jug),wall=get(cage.basket),pin=get(cage.pin)
const anchor=new T.Vector3(0,seat,-tibia).applyMatrix4(cage.base.matrixWorld)
const sample=full?120:42,levels=new Set()
for(let i=0;i<=sample*3;i++)levels.add(i/sample)
for(const t of [.354,.386,.393,.405,.413,.451,.456,.462,.51,.675,.841,1.319,1.678,1.703,1.851,1.957,2.227,2.236,2.352,2.459])levels.add(t)
const scenes=Array.from(levels).sort((a,b)=>a-b)
for(const t of scenes){
 const take=Math.max(0,t-2.474)
 tick(2.347+t,t,t,take)
 phases++
 const work=t<=.889||t>=1.64
 const tool=get(hare.pestle.core),ring=get(hare.pestle.ferrule)
 if(work){
    const links=[tool,ring,get(hare.arms[0].tube),get(hare.arms[1].tube),get(hare.arms[0].cloth),get(hare.arms[1].cloth)]
    links.forEach((g,i)=>{
       queries('bowl-'+i,g,stone)
       queries('rim-'+i,g,rim)
       queries('vase-'+i,g,jar)
    })
 }
 if(food.glutinous.visible){
    const loaf=get(food.glutinous)
    queries('bottom',loaf,stone)
    queries('strike',loaf,tool)
    const attr=loaf.attributes.position
    const crest=boxes.get(tool).min.y
    if(t>=.405&&t<=.452){
       const pos=food.glutinous.position
       let top=-100
       for(let k=0;k<attr.count;k++){
          if(Math.hypot(attr.getX(k)-pos.x,attr.getZ(k)-pos.z)<.074)top=Math.max(top,attr.getY(k))
       }
       min=Math.min(min,crest-top);max=Math.max(max,crest-top)
       if(crest-top<0||crest-top>.00055)errors++
       light++
    }
 }
 const lid=get(cage.lid)
 if(t>=.51&&t<2.41){
    queries('rim-lid',wall,lid)
    queries('axle-lid',pin,lid)
    const h=new T.Vector3(0,0,-tibia).applyMatrix4(cage.lid.matrixWorld)
    drift=Math.max(drift,anchor.distanceTo(h))
 }
 const buns=food.items.map(o=>o.visible?get(o):null)
 for(let i=0;i<3;i++){
    const g=buns[i]
    if(!g)continue
    for(const [k,o] of Object.entries({stone,tool,ring,wall,jar,lid}))queries(k+'-'+i,g,o)
    for(let j=i+1;j<3;j++)if(buns[j])queries('cakes'+i+j,g,buns[j])
 }
 if(t>2.248&&t<=2.474){
    for(let o of food.items){
       o.position.y-=.00061
       o.updateMatrixWorld(true)
       if(!cross(update(o),wall,0).hits)errors++
       o.position.y+=.00061
       o.updateMatrixWorld(true);late++
    }
 }
}
const status={compact,phases,tests,bad,drift,min,max,contact:light,bearing:late,errors,peak}
console.log(status)
console.log(JSON.stringify(first))
if(process.argv.includes('--check')&&(bad||errors||drift>1e-7||!light||!late))process.exitCode=1
