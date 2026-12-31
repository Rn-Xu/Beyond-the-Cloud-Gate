import {T,PI,tau,half,sin,cos,hypot,abs,lerp,max,min,smooth,group,mesh,Batch,vec,glow,WOOD,GLAZE,WHITE} from './base'
import {turn,pair,gilt,wire,bronze,teal,malachite,fine,flourish,leafRelief} from './craft'
import {point} from './interest'
import {carpet,cushion,table} from './studio'
import {thread} from './dreamthread'
import {brushStand} from './atelier'
import {restingBrush,peaks,duanStone} from './duanstone'
import {album,writing,paperBand} from './papermount'
import {platform} from './flight'

function accessories(b){
 // Split lotus rest. A light thread of gold is carried over the stone.
 b.contact?.(-.873,.012,0,.399,.394,.782)
 turn(b,-.873,0,0,[[.006,.121,bronze],[.021,.15,gilt],[.046,.14,teal],[.059,.099,malachite],[.073,.084,wire],
    [.081,.058,gilt],[.113,.032,teal],[.196,.025,malachite],[.219,.061,bronze],[.236,.077,teal],[.273,.128,wire],
    [.286,.134,0x469ba7],[.29,.105,0x154553],[.295,.01,gilt]],26)
 for(let i=0;i<11;i++){
    b.frame(-.873,.191,0,i*tau/11,()=>{
       leafRelief(b,(u,v,d)=>[u,v,.059+v*.757+d],[0,.001],[0,.121],.033,[teal,malachite,wire],.008,11,.016)
       b.egg(gilt,0,.093,.144,.011,.018,.012,GLAZE,7)
    })
 }
 b.contact?.(.957,.0007,-.213,.232,.643,.593,true)
 b.contact?.(.933,.0007,.173,.347,.433,.726)
 b.frame(.953,0,-.218,-half,()=>brushStand(b),.802)
 b.frame(.933,0,.173,-.291,()=>duanStone(b))
 // Keep the wet tip away from the interactive silk.
 b.frame(1.355,0,.245,0,()=>{peaks(b);restingBrush(b)},.752)
}
export function silkAtlas(s,top){
 const {w,p,b}=s,{x,y,z}=writing
 const base=group(p,x,top+y,z)
 base.name='一纸江山 · 寸中山河'
 b.frame(x,top,z,0,()=>{
    carpet(b,2.814,2.164,0x315458)
    b.frame(0,.021,0,0,()=>table(b,2.346,1.293,.825,1))
    b.frame(0,.016,.913,0,()=>cushion(b,.34,teal))
    b.box(0x5b2521,0,.886,0,1.336,.075,.874,WOOD)
    b.box(gilt,0,.915,0,1.337,.014,.875)
    b.box(0x30737a,0,.923,0,1.336,.013,.876)
    fine(b,f=>f.frame(0,.846,0,0,()=>accessories(f)))
 })
 const marker=glow(base,w.maps.glow,0xffda70,0,.033,.031,.782,.318)
 const dream=w.dream={base,top,p,entry:vec(x,top+y,z+p.position.z),visit,follow,reset,canPaint}
 const A=new Batch(),B=new Batch()
 paperBand(A,B)
 const desk=group(base)
 desk.scale.setScalar(album.sw)
 const sheet=A.draw(desk,w.pal.arch),emb=B.draw(desk,w.pal.arch)
 sheet.name='缥玉长卷';emb.name='花绫 · 裱背'
 A.release();B.release()
 dream.mount={sheet,emb,desk}
 // The crane folio lives beside the other bound volumes now.
 point(s,'archive',[-6.739,top+1.458,.299],'翻阅鹤谱','Read the crane folio',r=>r.read('archive'),{range:2.252})
 dream.thread=thread(s,top,dream)
 const art=point(s,'landscape',[x,top+y+.11,z],'一笔起青山','Draw the mountains',(r,j)=>{
    if(!r.has('silkwake'))return follow()
    if(r.has('landscape')&&dream.enter)return dream.enter()
    r.trace('mountains')
 },{range:2.417,weight:.106,when:(r,j)=>!w.borrow?.on&&!j?.fly,facing:.076})
 point(s,'rewrite',[x+.941,top+1.18,z-.198],'提笔重画','Paint again',r=>r.trace('mountains'),
   {range:2.329,aim:.271,weight:.122,when:(r,j)=>!!r?.has('landscape')&&!j.fly&&!w.borrow?.on})
 function canPaint(){
   if(!w.realm?.has('silkwake')||w.journey?.fly||w.borrow?.on||w.journey?.pos.distanceToSquared(dream.entry)>2.661**2)return false
   const key=w.realm.focus()?.key
   return key==='landscape'||key==='rewrite'
 }
 function follow(){
   const r=w.realm
   if(!r.has('silkwake'))r.message('空着的画卷','A blank scroll','绣在旁边锦被上的蝶，方才好像动了一下。','Did that embroidery just move? Look for a moth in the bedding.',4.712)
   else r.message('蝶栖在砚边','Where the moth came to rest','看向书案上的长卷。试试用一笔画远山。','Look at the scroll on the table and paint a distant ridge.',4.449)
 }
 function visit(where=false){
    const j=w.journey,r=w.realm
    j.warp(0);j.vel.set(0,0,0)
    const draft=where===true||where!=='bed'&&r.has('silkwake')
    j.pos.set(draft?x:-5.465,top+j.eyeH,draft?z+p.position.z+1.431:40.384)
    j.floor=platform(w,j.pos.x,j.pos.z,top+.21)
    j.goalYaw=j.yaw=0
    j.goalPitch=j.pitch=draft?-.472:-.246
    w.movingParts.forEach(m=>m.update(j.pos,0,true))
    w.vr?.realign?.(j.yaw)
    w.controls?.clear()
    r.draft=-100;r.settle=null
    if(draft)r.message('一纸江山','A world on silk',r.has('landscape')?'触碰长卷入画。对着笔架还能重画山脉。':'触碰墨卷，从左到右画出山势。',r.has('landscape')?'Touch the model to enter it, or face the brushes to repaint it.':'Touch the scroll. Draw the mountains from left to right.',3.812)
    else r.message('浮生阁 · 蝶梦','The silk moth','靠近罗帐，唤醒锦被上的绣蝶。','Approach the curtains and wake the moth in the quilt.',3.822)
 }
 function reset(r){
    dream.rebuild?.(r,false)
 }
 w.actors.push(({pos,t})=>{
    const r=w.realm,has=r.has('silkwake')
    base.visible=pos.distanceToSquared(dream.entry)<25*25
    if(!base.visible)return
    art.zh=!has?'查看空卷':r.has('landscape')?'步入画中':'一笔起青山'
    art.en=!has?'Read the scroll':r.has('landscape')?'Step inside':'Draw mountains'
    marker.visible=has&&!r.has('landscape')
    marker.material.opacity=.294+.136*sin(2.976*t)
 })
 return dream
}
