// 点景 · a die in the hand becomes a place to walk in. All of this is in
// continuous world coordinates. The camera is never detached for editing.
import {PI,tau,sin,cos,abs,min,max,mod,hypot,vec,group} from './base'
import {point} from './interest'
import {album} from './papermount'
import {cases,sets,slots,limits,matches,ready,reasons,decode,siteFor,pointIn,place} from './siteplan'
import {seals} from './sealcase'
import {workshop} from './impressions'
import {homecomings} from './homecomings'

export function edition(w){
   const d=w.dream,{scroll}=d,{site,x:X,y:Y,z:Z}=album
   const store=workshop(w)
   const zone={w,p:scroll,data:{id:site}}
   const entries=[],tabs=[]
   const pointer=vec(),delta=vec(),roofed=[]
   let held=null,field=null,plan=[],full=null,small=null
   function here(){
      const j=w.journey
      return !!field&&!d.travelling&&j?.mode==='play'&&!j.fly&&!j.riding&&!w.borrow?.on&&j.floor?.site===site
   }
   function eye(){
      const p=w.journey.pos
      return pointer.set(X-p.x,p.y-Y,Z-p.z)
   }
   function reset(){
      cancel()
      field=null;plan=[];entries.length=0;roofed.length=0
      full?.removeFromParent();small?.removeFromParent()
      full=small=null
      d.construction?.([])
      w.cot?.bind()
   }
   function ceiling(x,z){
      for(let a of roofed)if(pointIn(a,x,z,-.26))return a.y+a.def.roof
      return -20
   }
   function refresh(){
      for(let e of entries){
         e.root.removeFromParent();e.mini.removeFromParent()
      }
      entries.length=0;roofed.length=0
      const masonry=[]
      for(let i=0;i<plan.length;i++){
         const a=plan[i],e=store.make(a.k,site)
         for(let p of [e.root,e.mini]){
            p.position.set(a.x,a.y,a.z);p.rotation.y=a.angle
         }
         if(a.def.roof)roofed.push(a)
         full.add(e.root);small.add(e.mini)
         entries.push(e)
         const button=tabs[i],label=a.def
         button.parent=e.root;button.at.copy(e.socket);button.at.z+=.072
         button.zh='挪动'+label.zh;button.en='Move '+label.en.toLowerCase()
         masonry.push(...e.physical)
      }
      for(let i=entries.length;i<tabs.length;i++)tabs[i].parent=scroll
      w.cot.bind()
      full.updateWorldMatrix(true,true)
      field.placed=d.construction?.(masonry)
      for(let rain of field.ceiling)rain(ceiling)
      w.realm.layout=plan.map(a=>a.tile)
   }
   function build(f,r){
      field=f
      full=group(f.art);small=group(f.reduced)
      full.name='我的洞天';small.name='长卷 · 我的洞天'
      plan=decode(r.layout,f.hill)
      seals(w,f,buttons)
      refresh()
   }
   function cancel(){
      if(!held)return false
      held.ghost.removeFromParent()
      held=null
      if(w.realm)w.realm.revision++
      return true
   }
   function pick(k,i=-1){
      const r=w.realm
      if(!here()||!sets[k]||i>=0&&plan[i]?.k!==k)return false
      if(i<0&&!ready(plan,k)){
         // Unique objects can be repositioned from the original case.
         if(limits[sets[k].id]===1&&matches(plan,k))return pick(k,plan.findIndex(a=>a.k===k))
         r.message('这枚印已用尽','No more impressions','看向旧物上的朱印可以挪动或收回。','Look at a red seal to move or recall its piece.')
         return false
      }
      cancel()
      const {ghost}=store.get(k),label=sets[k]
      held={k,i,label,ghost,offset:null,chosen:null,scene:w.journey.startTrail}
      scroll.add(ghost)
      w.ink?.reset()
      w.sound.event('summon')
      r.revision++
      const xr=w.journey.vr,m=w.ui?.mobile
      const tip=xr?'转头对准草地，左手轻捏落印。抬头轻捏取消。':m?'拖动画面选位置，点落印放置，点取消放回。':'拖动视角选位置，F 落印，X 转向，Q 取消。'
      r.message((i<0?'执印 · ':'挪动 · ')+label.zh,(i<0?'Place ':'Move ')+label.en,
         i>=0?(xr?'左手轻捏移位，低头看脚再捏可收回。':'落印可以移位，低头看脚再确认可收回。'):k===2?'找一段溪流。桥会自动对齐两岸。':tip,
         i>=0?'Place to move. Look at your feet and confirm to remove.':k===2?'Look at the stream. The bridge spans both banks.':xr?'Aim at grass and tap left. Look up and tap to cancel.':m?'Look at grass and tap Place.':'Aim at grass. F place, X rotate, Q cancel.',4.311)
      preview()
      return true
   }
   function standing(a,p){
      return pointIn(a,p.x,p.z,.068)&&p.y-w.journey.eyeH>field.hill.at(p.x,p.z)+.045
   }
   function sample(){
      if(!here()||plan.length)return false
      const next=decode([[0,-973,176,0],[1,1008,171,0],[2,0,417,0],[3,-1467,167,6],[3,1459,173,18],[6,-1336,807,0],[7,1344,772,0],[5,836,799,0],[4,-832,845,0],[4,-545,124,0],[4,552,132,0],[4,1021,619,0]],field.hill)
      const p=eye(),r=w.realm
      if(next.some(q=>pointIn(q,p.x,p.z,.469))){
        r.message('你站在图样的位置','Step clear','退到两张印案中间，再试一次。','Return to the space between the seal cases.')
        return false
      }
      cancel();plan=next;refresh()
      r.obtain('layout')
      r.message('山居图 · 已落印','A garden on silk','左边进茶庐，右边观星。屋前朱印可以挪动景物。','Tea on the left, stars on the right. Move any piece using its red seal.',4.16)
      w.sound.event('arrive')
      return true
   }
   function recall(i){
      if(!here()||!plan[i])return false
      const a=plan[i],p=eye()
      if(standing(a,p)){
         w.realm.message('请先走出印外','Stand clear','离开这件景物，再挪动或收回它。','Step away before moving or removing this piece.')
         return false
      }
      cancel();plan.splice(i,1);refresh()
      w.realm.save()
      w.realm.message('景已收回','Recalled','印案上可以再次取用。','Pick up the seal again at the case.',2.74)
      return true
   }
   function turn(dir=1){
      if(!held||held.k===2)return false
      held.offset=mod((held.chosen?.tile[3]??0)+dir,24)
      preview()
      return true
   }
   function preview(){
      if(!held)return null
      const j=w.journey
      if(!here()||held.scene!==j.startTrail){cancel();return null}
      const p=eye()
      const face=j.vr&&w.vr?.heading?w.vr.heading:delta.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
      const {k,i,ghost,offset}=held
      if(face.y>.631||face.y<-.929){
         ghost.visible=false
         held.chosen=face.y<0&&i>=0?{recall:true}:{cancel:true}
         return held.chosen
      }
      const tag=[p.x,p.y,p.z,face.x,face.y,face.z,offset].join('/')
      if(tag===held.tag&&held.chosen?.tile)return held.chosen
      held.tag=tag
      const a=siteFor(k,field.hill,plan,i,p,-face.x,-face.z,face.y,offset)
      held.chosen=a
      if(!a.issue&&i>=0&&standing(plan[i],p))a.issue='self'
      if(!a.issue){
         const ray=delta.set(X-a.x-j.pos.x,Y+a.y+1.037-j.pos.y,Z-a.z-j.pos.z)
         const distance=ray.length()
         if(w.collision.cast(j.pos.x,j.pos.y,j.pos.z,ray,1,.006)*distance<distance-.721){
            // When moving a piece it remains solid until the next position
            // is accepted. A ray hitting the source itself may pass through.
            const prev=i>=0?plan[i]:null
            if(!prev||!pointIn(prev,p.x,p.z,2.41))a.issue='blocked'
         }
      }
      const xz=abs(a.x)<18&&a.z<12&&a.z>-4
      ghost.visible=xz&&!pointIn(a,p.x,p.z,-.799)
      ghost.position.set(a.x,a.y+.036,a.z)
      ghost.rotation.y=a.angle
      store.colour(!!a.issue)
      return a
   }
   function stamp(){
      if(!held||!here())return false
      const target=preview()
      if(!target)return false
      const {k,i,label}=held,r=w.realm
      if(target.cancel)return cancel()
      if(target.recall)return recall(i)
      if(target.issue){
         const words=reasons[target.issue]
         r.message(words[0],words[1],'走到开阔处。青色可放，朱色需挪动。','Try a clear space. Cyan is clear, red is blocked.',2.26)
         return false
      }
      const after=plan.slice()
      if(i<0)after.push(target);else after[i]=target
      const valid=decode(after.map(a=>a.tile),field.hill)
      if(valid.length!==after.length)return false
      cancel()
      plan=valid;refresh()
      r.obtain('layout')
      w.sound.event('arrive')
      const tip=k===0?'进屋看看茶桌。':k===1?'亭里有一架浑天仪。':k===2?'沿桥板走到对岸试试。':'看向朱印可挪动，山行录里可以选下一枚。'
      const line=k===0?'Step inside and look at the tea tray.':k===1?'Try the armillary under the roof.':k===2?'Walk across to the other bank.':'Aim at the red seal to move. Pick more in the Journal.'
      r.message(label.zh+' · '+(i<0?'落成':'移位'),label.en+(i<0?' placed':' moved'),tip,line,3.43)
      return true
   }
   function focus(){
      const a=preview()
      if(!a)return null
      const save=a.cancel?['放回印案','Cancel']:a.recall?['收回'+held.label.zh,'Remove '+held.label.en]:a.issue?reasons[a.issue]:['落印 · '+held.label.zh,'Place '+held.label.en]
      return {key:'stamp-'+held.k+'-'+save[1],zh:save[0],en:save[1],use:stamp}
   }
   const buttons=sets.map(({zh,en},k)=>point(zone,'pick-'+k,[0,0,0],'取'+zh+'印','Take '+en.toLowerCase(),()=>pick(k),
      {range:3.781,aim:.404,weight:.15,when:here}))
   for(let i=0;i<slots;i++){
      tabs.push(point(zone,'move-'+i,[0,0,0],'挪动','Move',()=>pick(plan[i].k,i),{range:3.117,aim:.217,weight:.335,
           when:()=>plan.length>i&&here()}))
   }
   function draw({pos}){
      if(!field)return
      if(held)preview()
      const u=X-pos.x,v=Z-pos.z
      const D=w.compact?12.87:22.12
      for(let i=0;i<plan.length;i++){
         const a=plan[i],e=entries[i]
         e.lod((a.x-u)**2+(a.z-v)**2+(a.y+1.82+Y-pos.y)**2>D*D)
      }
   }
   w.actors.push(draw)
   const control=w.edition={build,reset,sample,cancel,focus,stamp,pick,turn,recall,here,buttons,tabs,entries,
      get plan(){return plan},get active(){return !!held},get held(){return held}}
   if(__DEBUG__)control.testPlan=tiles=>{
      if(!field)throw Error('No album')
      cancel();plan=decode(tiles,field.hill);refresh()
      return plan.map(a=>a.tile)
   }
   homecomings(w,control)
   return control
}
