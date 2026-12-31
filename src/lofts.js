import {retainShell} from './rigidshell'
import {skyTable} from './chartdesk'
// Upper rooms are independent walkable shells. The hip below each room
// ends at its perimeter. Split beams and boards surround the elevator well.
import {T,PI,half,tau,abs,sin,cos,hypot,clamp,smooth,lerp,max,min,ceil,vec,group,mesh,lit,flat,glow,Batch,WOOD,STONE,GOLD,DOOR,WHITE} from './base'
import {gilt,bronze,wire,teal,malachite,pair,turn,leafRelief,flourish,fine} from './craft'
import {ceiling} from './coffer'
import {seasonBox,nameplates} from './solstice'
import {seasonScreen} from './seasonscreen'
import {point} from './interest'
import {roof,screens} from './eaves'
import {moonWindow} from './panel'
import {rimExtent} from './roofcut'
import {seaWell} from './hallrise'
import {well,lotusLift} from './lotuslift'
import {craftWing} from './workrooms'
import {table,bookcase,carpet} from './studio'
import {scribes,teahouse} from './atelier'
import {draught} from './incensetrail'
import {hanging} from './scrollwork'
import {plaque} from './insignia'
import {moonBeam,moonLeaf} from './moonbeam'
import {cloudCenser} from './openbronze'
import {plumBough} from './hanmei'
import {pairedSilk} from './twinsilk'
import {brocadeSeat} from './brocadeseat'
import {deskLamp} from './hushlamp'
import {hookRail} from './wolfhair'
import {pageScene,scrollDuration} from './papersky'
import {lantern} from './lantern'
const lacquer=0x873321,oak=0xd88248,ink=0x293a40,amber=0xffab4b

function timberFloor(s,cx,h,cz,rx,rz,H,X,Z,palace){
 const {b}=s
 // The opening goes through every layer including the soffit.
 function plank(left,right,back,front){
   const W=right-left,D=front-back,x=(left+right)*.5,z=(front+back)*.5
   if(W<.01||D<.01)return
   b.box(0x863b2a,x,h-H*.5-.013,z,W,H-.024,D,WOOD,0,0,0,W*.217,.68)
   b.box(0x622919,x,h-.047,z,W,.073,D,WOOD)
   s.floor(x,h,z,W*.5,D*.5,false,H)
   const N=max(1,ceil(D/.278))
   for(let i=0;i<N;i++)b.box([0xf68649,0xf4a367,0xffac76,0xffbf7e][i%4],x,h-.021,back+D*(i+.5)/N,W-.002,.039,D/N-.006,WOOD,0,0,0,W/2.68,.377)
   b.box(malachite,x,h-H+.014,z,W,.042,D)
   fine(b,f=>{
      const rows=max(1,Math.floor(D/.87))
      for(let i=0;i<=rows;i++){
         const Z=back+i*D/rows
         f.box(gilt,x,h-H-.021,Z,W,.033,.037)
         f.box(lacquer,x,h-H+.013,Z,W,.068,.119,WOOD)
      }
   })
 }
 plank(cx-rx,X-well,cz-rz,cz+rz)
 plank(X+well,cx+rx,cz-rz,cz+rz)
 plank(X-well,X+well,cz-rz,Z-well)
 plank(X-well,X+well,Z+well,cz+rz)
 for(let side of pair){
   for(let [y,c] of [[-.084,teal],[-.169,gilt],[-H+.075,gilt]]){
      b.box(c,cx,h+y,cz+side*rz,2*rx+.031,.046,.033)
      b.box(c,cx+side*rx,h+y,cz,.032,.046,2*rz+.023)
   }
   if(palace)continue
   b.box(0x542320,X+side*(well+.014),h-H*.5,Z,.045,H,well*2,WOOD)
   b.box(0x542320,X,h-H*.5,Z+side*(well+.014),well*2,H,.045,WOOD)
   b.plane(0xf2a04c,X+side*(well-.009),h-H*.5,Z,well*1.997,.143,GOLD,0,-side*half)
   b.plane(0xf2a04c,X,h-H*.5,Z+side*(well-.009),well*1.997,.143,GOLD,0,-side>0?0:PI)
 }
 if(palace)seaWell(s,X,Z,h,H)
}
function post(s,x,y,z,h){
 const {b}=s
 b.cyl(0xb53a1b,x,y+h*.5,z,.095,h,.087,WOOD,12,1.88,1)
 turn(b,x,y,z,[[.001,.139,ink],[.074,.137,gilt],[.082,.127,bronze],[.16,.116,teal],[.194,.103,wire]],11)
 for(let d of [.26,.515])b.cyl(gilt,x,y+h-d,z,.106,.039,.106,0,12)
 b.box(0xc0652d,x,y+h-.24,z,.301,.113,.316,WOOD)
}
function shell(s,x,y,z,W,D,H,palace,scene){
 const {b}=s
 const n=palace?5:W>5.11?3:1,dx=W/n,nz=palace?3:1,dz=D/nz
 for(let i=0;i<=n;i++)for(let d of pair){
   const X=x+i*dx-W/2,Z=z+d*D/2
   post(s,X,y,Z,H)
   if(i===n)continue
   const k=X+dx*.5
   if(d<0){
      if(scene>=0)seasonScreen(b,k,y,Z,dx,H,scene)
       else if(palace&&i===2)moonWindow(b,k,y,Z,dx,H)
      else screens(b,k,y,Z,dx,H)
   }else if(i!==(n-1)/2)screens(b,k,y,Z,dx,H)
   else{
      for(let dir of pair){
         const width=max(.397,(dx-2.113)*.5)
         const md=k+dir*(dx-width)*.5
         if(palace)moonLeaf(b,md,y,Z,width,H*.956,dir)
         else b.box(0xffc684,md,y+H*.478,Z,width,H*.956,.124,DOOR)
         b.box(lacquer,k+dir*(dx*.5-width),y+H*.48,Z,.113,H*.964,.189,WOOD)
         fine(b,f=>flourish(f,(a,h,q)=>[k+dir*(dx*.5-width-a*.396),y+H-.544+h*.526,Z+.096+q],.018))
      }
      b.box(0x274c52,k,y+.04,Z,dx,.081,.217,WOOD)
      b.box(gilt,k,y+.081,Z,dx,.019,.077)
   }
 }
 for(let d of pair){
    const X=x+d*W/2,Z=z+d*D/2
    for(let a=0;a<nz;a++){
       if(a>0)post(s,X,y,z-D/2+dz*a,H)
       if(a===(nz-1)/2)moonWindow(b,X,y,z-D*.5+dz*(a+.5),dz,H,d*half,false)
       else screens(b,X,y,z-D/2+dz*(a+.5),dz,H,half)
    }
    b.box(lacquer,x,y+H-.142,Z,W+.32,.32,.234,WOOD)
    b.box(lacquer,X,y+H-.142,z,.226,.32,D+.326,WOOD)
    b.plane(0xffde9c,x,y+H-.136,Z+d*.121,W,.214,GOLD,0,d<0?PI:0,0,n*2,1)
    b.plane(0xffde9c,X+d*.115,y+H-.136,z,D,.214,GOLD,0,d*half,0,nz*2,1)
    b.box(gilt,x,y+H-.297,Z,W+.34,.047,.253)
    b.box(gilt,X,y+H-.297,z,.246,.047,D+.237)
    if(palace||D>4.212)lantern(s,x+d*(W/2-.363),y+H-.751,z+D/2+.326,.493,true,y+H-.189)
 }
}
// Colours of the four active lamps on the miniature atlas.
const colors=[0xf5a48b,0x67f9d7,0xffb552,0x8db6fa]
const names=[['春','Spring'],['夏','Summer'],['秋','Autumn'],['冬','Winter']]
function season(s,k,x,y,z,W,D){
 const {w,b,p}=s,key='season-'+k,a=x-.41,Z=z-D/2+.492
 seasonBox(w,p,k,a,y+.762,Z)
 b.frame(x,y,Z,0,()=>table(b,W*.693,.618,.762,1))
 skyTable(s,k,x,y+.762,Z)
 const [zh,en]=names[k]
 for(let d of pair){
    const X=x+.621,Y=y+1.675+d*.183,B=z-D/2
    b.rod(bronze,[X,Y,B+.052],[X,Y,B+.153],.036,.028,73,12)
 }
 plaque(s,x+.621,y+1.675,z-D/2+.239,zh,.431,.696,0,true)
 point(s,key,[a,y+1.436,Z+.229],'点亮'+zh+'灯','Light the '+en+' lamp',r=>{
   r.obtain(key)
   const n=names.filter((_,idx)=>r.has('season-'+idx)).length
   w.sound.event('stone',k)
   if(n===4){
      r.obtain('year');w.sky.set(true,4.82)
      r.message('四时归一','A year in one night',r.kunMark?'去南渡口，对着云海再画一笔五角星。游衡还记得你。':'池中星河已亮。去南渡口画圆，星鲲会来接你。',r.kunMark?'Face the sky at the south pier and draw a star. The Kun remembers.':'Stars shine on the water. Draw a circle at the south pier to call the Kun.',5.692)
   }else r.message(nameplates[k],['Swallows and peach','A flash of jade','Deer among maples','A crane in snow'][k],'四时灯已亮 '+n+' / 4。两座楼的上层各藏着两盏。',n+' / 4. Find two lamps upstairs in each tower.')
 },{range:2.56,weight:.337,tolerance:.35,when:r=>!r.has(key)})
}
function palaceLoft(s,x,y,z,W,D,key){
 const {b}=s
 b.frame(x,y,z,0,()=>{
   carpet(b,6.274,3.264,0x244756)
   b.frame(0,.016,-.437,0,()=>table(b,3.646,1.202,.828,1))
   fine(b,f=>{
      // The 828 mm table stands on 16 mm of felt. All three objects
      // sit on its actual work surface, including their grounding shadows.
      const ledge=.016+.828
      f.frame(.251,ledge,-.501,0,()=>scribes(f))
      retainShell(s,f,'案上 · 玉壶与梅枝',stop=>{
         f.frame(-1.363,ledge,-.483,0,()=>plumBough(f,(kind,i)=>{if(kind==='pedicel'&&i===0)stop()}))
      })
      retainShell(s,f,'案上 · 铜炉',()=>f.frame(1.437,ledge,-.512,0,()=>cloudCenser(f,.411)))
   })
   for(let d of pair)b.frame(d*.581,.016,.745,-.039*d,()=>brocadeSeat(b,d))
 })
 for(let d of pair){
    b.frame(x+5.371*d,y,z-D/2+.433,0,()=>bookcase(b,3.521,2.346,.581,976+d,1))
    hanging(s,x+2.246*d,y+1.686,z-D/2+.229,1.287,0,d>0?'天地一息':'星落云台','',(c,title)=>pairedSilk(c,title,d))
 }
 // The brush rack has a rigid base, two uprights and an open centre.
 // Reuse its actual construction contours. The five soft brushes, wet
 // ink and paper scene have no rigid collision proxy.
 const holder=new Batch()
 holder.compact=s.w.compact
 retainShell(s,holder,'案上 · 笔架',()=>holder.frame(x-.4,y+.844,z-.658,0,()=>hookRail(holder)))
 deskLamp(s,x-.941,y+.844,z-.696)
 pageScene(s,x+.251,y+.844,z-.501,colors)
 teahouse(s,x-6.126,y,z+.251,half,'tea-vault')
 draught(s,x+1.437,y+.844,z-.512)
 point(s,'chronicle',[x,y+.927,z-.077],'翻阅天门志','Read the chronicles',r=>{
    if(r.elapsed('annals')<scrollDuration)return
    r.obtain('annals')
    s.w.sound.event('arrive')
    const idx=names.findIndex((_,j)=>!r.has('season-'+j))
    const n=names.filter((_,idx)=>r.has('season-'+idx)).length
    if(idx<0)r.message('云鲸记 · 四时照水','All four lamps are lit',r.kunMark?'回摘星楼南渡口，画星唤游衡，乘风去长明洲。':'回摘星楼南渡口，画圆唤鲲，乘风去长明洲。',r.kunMark?'Draw a star on the south pier at Star Pavilion. Ride the Kun to Lantern Isle.':'Draw a circle on the south pier at Star Pavilion. Board the Kun for Lantern Isle.',6.954)
    else{
       const d=idx<2?'西':'东',N=idx%2+2
       r.message('云鲸记 · '+n+' / 4','Star Pavilion · '+n+' / 4','去摘星楼'+d+'阁，乘莲台到'+(N===2?'二':'三')+'层，点'+names[idx][0]+'灯。','Ride the lotus to level '+N+' of the '+(idx<2?'west':'east')+' tower. Light the '+names[idx][1]+' lamp.',6.313)
    }
 },{when:r=>r.elapsed('annals')>=scrollDuration})
}
export function upperRooms(s,x,y,z,W,D,H,quality,levels){
 const {b,w,p}=s,palace=W>14,stars=s.data.id===3
 const key=(stars?'stars':palace?'hall':W>6?'high':'side')+(x>0?'E':'W')
 const eave=.36*H,rise=min(D*.269,H*.704)
 const X=x+(palace?6.48:0),Z=z+(palace?2.897:stars?.398:.665)
 const heights=[y]
 let h=y+H+.06
 for(let k=0;k<levels;k++){
   const u=1-k*.099,top=k===levels-1,rw=(W+eave*2)*u,rd=(D+eave*2)*u,ht=rise*u
   if(top){
      if(stars)(w.axisPlanks??=[]).push({p,x,h:h-.052,z,rx:W*u*.5+.146,rz:D*u*.5+.16})
      b.box(0x9e4823,x,h-.052,z,W*u+.293,.183,D*u+.321,WOOD)
      b.box(malachite,x,h-.132,z,W*u,.066,D*u)
      ceiling(b,x,h-.165,z,W*u-.127,D*u-.121,palace)
      roof(b,x,h,z,rw,rd,ht,!!quality)
      break
   }
   const roomWidth=W*(u-.099),roomDepth=D*(u-.099),roomHeight=palace?3.418:2.849
   const cut=rimExtent(rd,roomDepth,Z-z,well)
   roof(b,x,h,z,rw,rd,ht,!!quality&&k===0,cut)
   const floor=h+ht*.679+.263
   heights.push(floor)
   timberFloor(s,x,floor,z,roomWidth/2+.253,roomDepth/2+.371,floor-h+.116,X,Z,palace)
   if(stars)(w.axisPlanks??=[]).push({p,x,h:floor,z,rx:roomWidth/2+.253,rz:roomDepth/2+.371,
      depth:floor-h+.116,well,X,Z,rear:z-roomDepth/2,W:roomWidth,H:roomHeight})
   if(palace){
      w.studyFloor={p,x,z,X,Z,h:floor,well,roomWidth,roomDepth,roomHeight,rx:roomWidth/2+.253,rz:roomDepth/2+.371}
      moonBeam(s,x,floor,z,roomWidth,roomDepth)
   }
   shell(s,x,floor,z,roomWidth,roomDepth,roomHeight,palace,stars?(x<0?0:2)+k:-1)
   if(palace)palaceLoft(s,x,floor,z,roomWidth,roomDepth,key)
   else if(stars)season(s,(x<0?0:2)+k,x,floor,z,roomWidth,roomDepth)
   else craftWing(s,x,floor,z,roomWidth,roomDepth,key)
   h=floor+roomHeight+.08
 }
 lotusLift(s,X,Z,heights,key)
}
