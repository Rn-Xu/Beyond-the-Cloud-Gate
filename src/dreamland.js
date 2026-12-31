import {T,PI,tau,half,sin,cos,abs,hypot,min,max,lerp,clamp,smooth,vec,group,mesh,glow,Batch,WHITE} from './base'
import {edition} from './edition'
import {weather,calendar} from './brushrain'
import {rise} from './silkpath'
import {paintRocks} from './greenstone'
import {pondMargins} from './irispond'
import {watercourse} from './splashink'
import {album} from './papermount'
import {country,pigment} from './landform'
import {threshold} from './stepwithin'
import {validMark} from './wish'

export function inkLandscape(w){
 const d=w.dream,{x,y,z,sw,site}=album
 const scroll=group(w.scene,x,y,z)
 scroll.name='入画 · 云外一纸江山'
 scroll.rotation.y=PI
 const stone=pigment(w)
 const {desk,sheet,emb}=d.mount
 const paper=sheet.clone(),binding=emb.clone()
 scroll.add(paper,binding)
 paper.userData.walkSite=site
 const art=group(scroll),reduced=group(desk)
 scroll.visible=false
 let field=null,live=null
 threshold(w,d)
 // Only the exterior is large enough to take a player. The model shares
 // its geometry, so the ridge the player painted is literally the one they climb.
 function build(r,animate=false){
    if(live===r.painting)return
    w.edition.reset()
    d.masonry=[]
    if(field){
       for(let g of field.geo)g.dispose()
       for(const close of field.release)close()
       art.clear();reduced.clear();live=field=d.field=null
    }
    if(!r.painting){
       scroll.visible=false;d.refresh?.()
       return
    }
    const hill=country(r.painting,w.compact)
    live=r.painting
    d.field=field={hill,art,reduced,geo:new Set(),release:[],animate:[],start:animate?w.journey.t:-1000,full:scroll}
    d.masonry.push(paper)
    function share(obj,physical=0,own=true){
       art.add(obj)
       const replica=obj.clone()
       reduced.add(replica)
       if(own)obj.traverse(o=>{if(o.geometry)field.geo.add(o.geometry)})
       if(physical){
          obj.traverse(o=>{
             if(o.geometry){
               if(physical===2)o.userData.walkSite=site
               d.masonry.push(o)
             }
          })
       }
       return replica
    }
    field.share=share
    const peaks=mesh(null,hill.g,stone)
    peaks.name='青绿 · 由笔迹生成的山脊'
    share(peaks,2)
    paintRocks(w,field,stone)
    watercourse(w,field)
    pondMargins(w,field,stone)
    rise(w,field)
    weather(w,field)
    w.edition.build(field,r)
    reduced.scale.y=animate?.001:1
    scroll.visible=true
    scroll.updateWorldMatrix(true,true)
    field.stats=d.refresh?.()
 }
 function paint(mark){
    if(!validMark(mark)||!d.canPaint())return false
    const r=w.realm
    r.painting=mark;build(r,true)
    r.obtain('landscape')
    w.sound.event('arrive')
    r.message('一笔起青山','Mountains in ink','山势已定。再触长卷入画，或对着笔架重画。','The peaks are yours. Touch the model to enter, or face the brushes to repaint.',5.31)
    return true
 }
 function arrive(){
    const r=w.realm
    const first=r.obtain('intopaper')
    r.message(first?'天地在纸上':'重入画中',first?'A world on silk':'Back in the painting','两旁印案上可取印造屋、架桥。也能沿两侧卷轴登山换天。','Pick a seal on either side. Build a house or bridge. Climb the margins to change the sky.',4.623)
 }
 function render({t,pos}){
   if(!field)return
   const q=smooth(t-field.start,.026,1.756)
   reduced.scale.y=.001+.999*q
   if(w.journey.mode==='play'&&!d.travelling&&!w.journey.fly&&w.journey.floor?.site===site&&!w.realm.has('intopaper'))arrive()
   scroll.visible=pos.distanceToSquared(scroll.position)<244*244
   if(scroll.visible||d.base.visible)for(let tick of field.animate)tick(t,pos)
 }
 Object.assign(d,{paint,arrive,rebuild:build,scroll})
 calendar(w)
 edition(w)
 w.actors.push(render)
}
