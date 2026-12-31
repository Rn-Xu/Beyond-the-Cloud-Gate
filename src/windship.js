import {T,group,mesh,vec,min,max,PI,clamp,smooth,Batch} from './base'
import {sternGardens} from './gardenpot'
import {buildHull,deck} from './boatyard'
import {steering} from './shiphelm'
import {mainsail} from './sail'
import {luan,pinions} from './prow'
import {shipCabin} from './boatcabin'
import {buildClearance} from './clearspace'

export const homeMooring={x:23.812,y:.164,z:39.562}
export function shipwright(w){
 const root=group(w.scene)
 root.name='扶摇 · 鸾羽楼船'
 const groups={hull:'龙骨与舷板',trim:'彩漆镶金',walk:'弧形甲板',lamps:'舷灯',fittings:'铜饰',roof:'舱顶',cabin:'舱壁',inside:'舱内'}
 const c={root,w}
 for(const key in groups)c[key]=new Batch()
 buildHull(c)
 sternGardens(c)
 luan(c)
 shipCabin(c)
 const helm=steering(c)
 const wings=pinions(root,w.pal.arch)
 const sail=mainsail(c)
 const pieces={},masonry=[]
 for(const key in groups){
    if(!c[key].i.length)continue
    const o=c[key].draw(root,key==='lamps'?w.pal.light:w.pal.arch)
    pieces[key]=o;o.name=groups[key]
    if(['walk','hull','cabin','roof'].includes(key)){
       masonry.push(o)
       if(key==='walk'||key==='roof')o.userData.walkSite=-6
    }
 }
 // Bake in the boat's rest frame before mooring.
 masonry.push(...sail.sails)
 const coll=buildClearance({masonry})
 root.position.copy(homeMooring)
 root.updateMatrixWorld()
 const rig={root,pieces,coll,sail,wings,masonry,helm}
 function pose(t,rate=0,h=0,night=0,near=true){
     helm.pose(t,-root.rotation.y,rig.turn||0,rig.piloting)
     sail.pose(t,rate,night,near)
     wings.pose(t,rate,h)
 }
 w.actors.push(({pos,t})=>{
    let d=pos.distanceToSquared(root.position)
    const near=d<(w.compact?36:53)**2
    pieces.trim.visible=d<(w.compact?72:111)**2
    pieces.fittings.visible=near
    sail.cloth.paint(w.realm?.livery||0,w.realm?.emblem||w.realm?.glyph||null)
    pose(t,rig.rate||0,smooth(root.position.y,.73,7.5),w.dark.value,near)
 })
 Object.assign(rig,{pose})
 w.ship=rig
 return rig
}
