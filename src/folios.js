import {T,PI,tau,sin,cos,rng,canvasMap,mesh,lit,surface,WHITE} from './base'

import {letterPage,silkCentre} from './scrollpainting'
import {flood} from './inklake'
import {movingSeal,sealPrint} from './signature'
import {writingStation} from './stationery'
// Each manuscript is readable in the world. The brush drawings are
// original diagrams for that desk, mapped to a curved sheet of silk.
const folios=[
 ['浮生笺','月见入炉','新茶作引','朱卷一开','纸鹤知音'],
 ['云鲸记','西楼春夏','东楼秋冬','四灯照水','唤鲲乘风'],
 ['引鲤篇','以圆引鲤','花影之下','明珠出水','千瓣自开'],
 ['风经','两笔相连','一峰凌云','踏罡七步','可摘星辰'],
 ['无锋谱','心无旁骛','一线破封','古剑既醒','可问天门'],
 ['入门三诀','一线断邪','画圆聚灵','借风成峰','以剑入道']
]
const stock=new Map()
function letter(k,sealed=true){
 const key=sealed?k:k+8
 if(stock.has(key))return stock.get(key)
 const map=canvasMap(1024,740,(c,W,H)=>{
    const rand=rng(8144+k),ink='#263334',line='#546a66'
    const BG=c.createLinearGradient(0,0,W,-51)
    for(let [t,C] of [[0,'#cf9a58'],[.097,'#f1d9a3'],[.41,'#fff0c9'],[.87,'#fae3b1'],[1,'#d8a56b']])BG.addColorStop(t,C)
    c.fillStyle=BG;c.fillRect(0,0,W,H)
    for(let n=0;n<5300;n++){
       c.fillStyle=n%2?'#8d5f2013':'#fff6e22a'
       c.fillRect(rand(0,W),rand(0,H),rand(.26,1.664),rand(1.11,13.79))
    }
    const path=(p,color=ink,q=5,fill=false)=>{
       c.beginPath();for(let v of p){if(v.length===2)c.lineTo(...v);else c.bezierCurveTo(...v)}
       c.lineWidth=q;c.strokeStyle=c.fillStyle=color;c.lineCap='round';c.lineJoin='round'
       if(fill)c.fill();else c.stroke()
    }
    const dot=(x,y,r,v)=>{c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
    c.lineWidth=3;c.strokeStyle='#9b663f';c.strokeRect(78,47,W-156,H-94)
    c.lineWidth=1;c.strokeRect(85,54,W-170,H-108)
    c.beginPath();c.rect(89,59,451,623);c.save();c.clip()
    dot(245,208,83,'#ca4f30cd')
    for(let j=0;j<4;j++){
       let row=[[36,711]]
       for(let a=0;a<91;a++){
          const x=34+a*6
          row.push([x,409+67*j-116*cos(a*.048+1.76*j)-74*sin(a*.173+.831*j)+rand(-12,12)])
       }
       path([...row,[567,711]],['#a3987177','#778d86aa','#446665ac','#174954cc'][j],1,true)
    }
    for(let n=0;n<18;n++){
       let x=rand(90,438),y=rand(501,668)
       path([[x,y],[x+87,y+rand(-7,4)],[x+133,y]],'#ffeabb84',rand(1,6))
    }
    if(k===0){
       path([[157,368],[247,309,346,421,446,208],[414,362,372,398,332,388],[307,421,258,414,210,379]],'#fff5d9',1,true)
       path([[327,376],[369,332,375,264,450,207],[446,273,413,348,334,378]],ink,2,true)
       path([[313,372],[216,217,212,346,159,271],[218,408,271,392,313,372]],'#163c43',2,true)
       path([[193,369],[263,405,314,409,356,378],[427,325,398,304,469,313]],ink,7)
       dot(463,309,9,'#ae3021')
       path([[465,311],[532,332]],ink,4)
       for(let i=0;i<4;i++)path([[331,361+i*6],[373,347+i*9,407,313+i*9,432-i*4,271+i*14]],'#eadfae',3)
    }else if(k===1||k===2){
       path([[132,323],[192,334,174,392,206,358],[336,213,483,277,499,347],[477,427,341,422,227,382],[174,381,182,435,121,426],[144,386,154,386,132,323]],'#125b62',3,true)
       path([[163,372],[267,355,395,475,489,356]],'#dfb159',7)
       dot(454,342,12,'#f4c85c');dot(458,344,6,ink)
       path([[367,349],[263,248,255,457,193,432],[323,414,276,392,367,349]],'#177a77',3,true)
       for(let i=0;i<40;i++)dot(rand(271,422),rand(302,347),rand(.58,3.36),'#f9ebbf')
    }else{
       const sign=(id,x,y,s)=>{
          if(!id)path([[x-s,y+s],[x+s*.9,y-s*.8]],ink,11)
          else if(id===1){c.beginPath();c.arc(x,y,s,0,tau);c.lineWidth=12;c.strokeStyle=ink;c.stroke()}
          else path([[x-s,y+s*.74],[x,y-s*.86],[x+s,y+s*.74]],ink,11)
       }
       if(k===5)for(let a=0;a<3;a++)sign(a,167+a*133,345,.31*144)
       else sign(k===3?2:0,331,319,118)
    }
    c.restore()
    c.textAlign='center';c.textBaseline='middle'
    for(let [row,text] of folios[k].entries()){
       let size=row?58:78
       const x=864-row*72
       c.fillStyle=row?'#37261b':ink
       c.font=(row?'':'bold ')+size+'px STXingkai,KaiTi,STKaiti,"Kaiti SC","Noto Serif CJK SC",serif'
       for(let [i,t] of Array.from(text).entries()){
          c.save()
          c.translate(x+rand(-3,3),(row?221:138)+i*(size*1.081)+rand(-3,3))
          c.rotate(rand(-.064,.091));c.fillText(t,0,0)
          c.restore()
       }
    }
    if(!sealed)return
    c.save();c.translate(592,545);c.rotate(-.069);c.fillStyle='#b42917';c.fillRect(-32,-32,64,64)
    c.strokeStyle='#f7b65a';c.lineWidth=2;c.strokeRect(-28,-28,56,56)
    c.font='43px KaiTi,serif';c.fillStyle='#ffdf8a';c.fillText('云',0,1);c.restore()
 })
 map.anisotropy=4
 const material=lit(WHITE,{map,shininess:5,emissive:0x55462e,emissiveMap:map,side:T.DoubleSide})
 stock.set(key,material)
 return material
}
export function silkLeaf(w,p,b){
 writingStation(w,p,b)
 b.letter=()=>{
   let k=b.site
   if(k===0&&p.name!=='浮生院')k=5
   if(k===1&&b.matrix.elements[13]<0)k=0
   if(!folios[k])return
   const live=k===0&&p.name==='浮生院'
   const g=letterPage()
   g.translate(silkCentre.x,0,silkCentre.z)
   g.applyMatrix4(b.matrix)
   const writing=letter(k),bare=live?letter(k,false):writing
   const page=mesh(p,g,bare)
   page.name=folios[k][0]
   if(k===1&&p.name==='天阙宫'&&b.matrix.elements[13]>8)flood(w,page)
   const center=p.localToWorld(vecFrom(g))
   const seal=live?movingSeal(w,p,b.matrix):null
   if(__DEBUG__&&seal)w.letterSeal={page,bare,writing,seal}
   w.actors.push(({pos})=>{
     page.visible=pos.distanceToSquared(center)<28*28
     if(!seal)return
     seal.holder.visible=page.visible
     if(!page.visible)return
     const age=w.realm?.elapsed('signed-letter')??1e6
     const signed=w.realm?.has('signed-letter')&&(age>=sealPrint||w.realm.sealedBefore)
     page.material=signed?writing:bare
     seal.update(age)
   })
   return live
 }
}
function vecFrom(g){g.computeBoundingSphere();return g.boundingSphere.center.clone()}
