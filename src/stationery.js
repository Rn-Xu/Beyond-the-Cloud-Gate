// A single shared set of scholar's tools. Physical models remain separate
// from the curved page, the moving seal and the legs of the writing desk.
import {T,Batch,PI,tau,half,cos,sin,pow,smooth,lerp,max,min,tint,col,vec,group,mesh,WOOD} from './base'
import {gilt,wire,pair,teal,turn} from './craft'
import {book} from './studio'
import {journal} from './boundpages'
import {brushStand} from './wolfhair'
import {restingBrush,peaks,duanStone} from './duanstone'
import {silkRoll,silkCentre as centre} from './scrollpainting'
import {hareSeal,redVessel} from './signature'
export {brushStand}
const register=[
 ['笔架',-.651,0,-.157,0,brushStand],
 ['卧笔',0,0,0,0,restingBrush],
 ['笔山',0,0,0,0,peaks],
 ['砚',.649,0,.092,-.117,duanStone],
 ['卷',centre.x,0,centre.z,0,silkRoll],
 ['印盒',0,0,0,0,redVessel],
 ['册',.642,0,-.211,-.053,b=>journal(b)]
]
export function scholarTools(b,names=null){
 for(let [name,x,y,z,a,fun] of register){
    const i=b.faces
    b.frame(x,y,z,a,()=>fun(b))
    if(names)names[name]=[i,b.faces]
 }
}
// Preserve the distinct silhouette of the five hanging brushes, the booklet,
// open scroll, seal box and wet surface above the ink well.
function sketch(b){
 b.frame(-.651,0,-.157,0,()=>{
   b.box(0x8f472c,0,.023,0,.54,.046,.165,WOOD)
   for(let d of pair)b.box(0x853a1c,d*.215,.315,-.019,.034,.622,.04,WOOD)
   b.box(0x9f4b2a,0,.626,-.018,.569,.068,.053,WOOD)
   for(let i=0;i<5;i++){
      const x=(i-2)*.0717,H=[.392,.443,.332,.408,.368][i]
      b.rod(gilt,[x,.624,.018],[x,.537,.032],.004,.003,0,5)
      b.rod(i%2?0x924626:0xca8b51,[x,.537,.032],[x,.636-H,.032],.0108,.013,0,7)
      b.rod(0xc9b487,[x,.636-H,.032],[x,.559-H,.032],.014,.008,0,7)
      b.rod(0x201d2a,[x,.559-H,.032],[x,.537-H,.032],.008,.0001,0,7)
   }
 })
 for(let d of pair){
    const x=centre.x+d*.359,z=centre.z
    b.rod(0xfce6bd,[x,.0599,z-.243],[x,.0599,z+.243],.056,.056,0,15)
    for(let s of pair){
       b.rod(0x315349,[x,.0599,z+.23*s],[x,.0599,z+.247*s],.057,.052,0,12)
       b.rod(0xa77842,[x,.0599,z+.247*s],[x,.0599,z+.299*s],.021,.019,0,10)
    }
    b.box(0x44716a,d*.071-.676,.014,.263,.034,.031,.098)
 }
 b.box(0xe7c790,centre.x,.0011,centre.z,.718,.0021,.487)
 b.rod(0xb67839,[-.878,.043,.263],[-.532,.043,.263],.009,.01,0,7)
 b.rod(0x192735,[-.532,.043,.263],[-.444,.043,.263],.013,.001,0,7)
 b.egg(0x433a42,.649,.024,.092,.121,.029,.143,0,12)
 b.egg(0x151621,.649,.049,.105,.081,.009,.09,0,12)
 b.cyl(0x508b72,-.779,.017,.087,.049,.033,.066,0,14)
 b.cyl(0xcd3821,-.779,.034,.087,.062,.002,.062,0,14)
 b.box(0x603729,-.552,.006,.087,.092,.012,.088)
 b.frame(.642,0,-.211,-.053,()=>book(b,.231,.253,.046,0,false))
}
function make(compact,light){
 const b=new Batch();b.compact=compact
 if(light)sketch(b)
 else scholarTools(b)
 const g=b.geo();delete g.parametric;return g
}
export function writingStation(w,p,b){
 b.stationery=live=>{
    const store=w.scribeTools??={near:make(w.compact,false),far:make(true,true)}
    const root=group(p)
    root.matrix.copy(b.matrix);root.matrixAutoUpdate=false
    root.name='四宝 · 案头'
    const tools=mesh(root,store.near,w.pal.arch)
    tools.name='笔墨纸砚'
    if(!live){
      if(!store.seal){
         const n=new Batch();n.compact=w.compact
         hareSeal(n)
         store.seal=n.geo()
      }
      const seal=mesh(root,store.seal,w.pal.arch)
      seal.name='白玉兔钮章'
      seal.position.set(-.552,.0122,.087);seal.rotation.y=-.172
    }
    const location=vec()
    root.getWorldPosition(location)
    let far=false
    w.actors.push(({pos})=>{
      const d=pos.distanceToSquared(location)
      root.visible=d<28**2
      if(!root.visible)return
      far=d>(far?5.917:6.46)**2
      tools.geometry=far?store.far:store.near
    })
    if(__DEBUG__)(w.writing??=[]).push({location,root,tools,live})
 }
}
export function scribes(b){
 const {x,z}=centre
 b.contact?.(-.651,.001,-.157,.718,.293,.663,true)
 b.contact?.(x,.0006,z,.948,.594,.547,true)
 b.contact?.(.649,.0007,.092,.379,.458,.822)
 b.contact?.(.642,.0008,-.211,.423,.302,.549,true)
 b.contact?.(-.779,.0007,.087,.206,.203,.686)
 b.contact?.(-.552,.0007,.087,.137,.153,.662,true)
 for(let dx of [-.745,-.604])b.contact?.(dx,.0007,.263,.119,.164,.679)
 const live=b.letter?.()||false
 if(b.stationery)b.stationery(live)
 else{
    scholarTools(b)
    b.frame(-.552,.0122,.087,-.172,()=>hareSeal(b))
 }
}
