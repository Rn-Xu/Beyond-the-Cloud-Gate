import {T,PI,half,tau,sin,cos,abs,smooth,lerp,rng,clamp,max,min,vec,col,group,mesh,flat,lit,glow,tint,Batch,surface,STONE,WOOD,PAVE,GLAZE,WHITE} from './base'
import {pair,teal,gilt,bronze,wire,malachite,turn,fine,flourish,weld,lotusBoss} from './craft'
import {teahouse,censer,vapour,plum,scribes} from './atelier'
import {bookcase,table,scroll,book,carpet,cushion,vessel} from './studio'
import {desk,stand} from './chambers'
import {hanging} from './scrollwork'
import {moonWindow,hinged} from './panel'
import {sword} from './blade'
import {point} from './interest'
import {plaque} from './insignia'
import {smallDial} from './westdial'
import {skyTable} from './chartdesk'

const deep=0x1f3540,straw=0xfed588,red=0x9e381c,ivory=0xffedd1,king=0x73e4cc
export const enamel=[[1,1,1],[3.83,.512,.081],[3.427,.267,1.12]]
export function illuminate(material,n){
 const c=enamel[n]||enamel[0]
 material.color.setRGB(c[0],c[1],c[2])
}

function swordRack(s,x,y,z,angle){
 const {b,p,w}=s
 b.frame(x,y,z,angle,()=>{
    table(b,2.271,.669,.758)
    b.box(0x682b23,0,.804,0,2.066,.088,.54,WOOD)
    for(let d of pair){
       const X=.48*d
       b.box(0x983b27,X,1.214,0,.096,.818,.143,WOOD)
       b.box(gilt,X,1.611,0,.115,.056,.171)
       b.egg(teal,X,1.683,0,.056,.066,.062,GLAZE,8)
       for(let h of [.891,1.184,1.495]){
          b.box(0x71271f,X,h,.112,.058,.069,.327,WOOD)
          b.box(gilt,X,h+.033,.264,.061,.098,.045)
          b.box(gilt,X,h+.031,-.016,.073,.051,.164)
       }
    }
    fine(b,f=>{
       f.frame(0,.882,-.128,0,()=>lotusBoss(f,0,.283,.184,.227))
       for(let d of pair)f.frame(d*.914,.846,-.13,0,()=>vessel(f,1,d>0?0x298980:0xc47f42),.222)
    })
 })
 const rack=group(p,x,y,z)
 rack.rotation.y=angle
 const bright=[]
 // Different blades and fittings. The middle sword also demonstrates the
 // colour that will be taken into flight.
 const sample=sword(w,rack,true,true)
 sample.rotation.set(0,-half,-half,'YXZ');sample.position.set(-.381,1.588,.162);sample.scale.setScalar(.208)
 const blades=new Batch()
 for(let j of [0,1]){
   const H=.974+j*.307
   blades.rod(j?0x30231e:0x722728,[-.793,H,.176],[-.408,H,.176],.022,.029,0,10)
   for(let i=0;i<8;i++)blades.rod(j?gilt:wire,[-.784+i*.046,H,.176],[-.775+i*.046,H,.176],.026,.026,0,8)
   blades.egg(gilt,-.821,H,.176,.045,.041,.056,0,10)
   blades.egg(j?teal:bronze,-.398,H,.176,.037,.12,.053,0,8)
   for(let d of pair){
     blades.add(surface(4,18,(u,v)=>{
        const q=(u-.5)*2,tip=1-smooth(v,.835,1)
        const A=H+q*tip*(.042+.018*j)+j*v*v*.069
        return [-.407+v*1.289,A,.176+d*tip*(1-abs(q))*.023,u,v,q<0?0x729cad:0xffefcd]
     },d<0),WHITE)
     blades.tube(gilt,[[-.477,H+d*.049,.164],[-.382,H+d*.102,.173],[-.328,H+d*.078,.18]],.014,7,5,.004)
   }
   blades.egg(j?0xffb354:0xf389b7,-.4,H,.236,.029,.033,.016,GLAZE,11)
 }
 blades.draw(rack,w.pal.arch)
 const orb=glow(rack,w.maps.glow,0xffbf58,0,1.291,.172,.941,.431)
 w.actors.push(({pos,t})=>{
   rack.visible=pos.distanceToSquared(p.position)<39**2
   if(!rack.visible)return
   const r=w.realm,index=r.temper||0
   orb.material.color.set([0x80fff4,0xff9c46,0xd593ff][index])
   orb.material.opacity=.326+.588*(1-smooth(r.elapsed('forge'),0,2.368))
   orb.position.set(-.387+.272*sin(2.989*t),[1.587,1.274,.977][index],.232)
 })
 point(s,'forge',[x,y+1.212,z],'淬炼剑色','Temper your blade',r=>{
    r.temper=((r.temper||0)+1)%3
    r.obtain('forge')
    w.sound.event('summon')
    const shades=[['碧霄','Celadon'],['流火','Firegold'],['紫微','Violet']]
    r.message(...shades[r.temper],'召剑可见剑芒与尾迹的新颜色，再触剑架可更换。','Summon to see the new edge and trail. Use the rack to cycle colours.')
 },{range:2.665})
}

function compass(s,x,y,z){
 const {b,p,w}=s
 b.frame(x,y,z,0,()=>{
   table(b,2.019,.856,.751)
 })
 skyTable(s,4,x,y+.751,z)
 const wind=smallDial(s,x,y,z)
 point(s,'compass',[x,y+1.544,z],'转动小浑仪 · 换昼夜','Turn the sky dial',r=>{
    wind(w.journey.t);r.obtain('compass')
    w.sky.toggle();w.sound.event('stone',w.sky.night?3:0)
    r.message('小浑仪 · 斗转星移','The hour wheel','转动日月石，窗外昼夜也随之交替。','Turn the stone to change the time of day.',3.38)
 },{
    range:2.36,aim:.449,tolerance:.342,
    // Share the room, not the same button. The platform centre always
    // takes a passenger upstairs. One step towards the desk frees F.
    when:(_r,j)=>{
       if(j.fly||Math.abs(j.pos.x-p.position.x-x)>1.05)return true
       const deck=w.lifts.find(q=>q.key==='starsW')
       return !deck||deck.station!==0||!deck.occupied(j)
    }
 })
}
export function wingRooms(s,d){
 const {b,data:{id}}=s
 if(id===4){
    const x=d*9.116,y=.055
    hinged(b,x,y,-3.032,3.627,3.205,PI)
    if(d===1)swordRack(s,x,y,-2.363,0)
    else{
      desk(s,x,y,-2.131,0,'steel','观无锋剑谱')
      hanging(s,x,y+1.956,-2.871,.836,0,'藏锋','cut')
    }
 }else if(id===3){
    const x=d*10.857,y=.141
    moonWindow(b,x,y,-2.191,3.933,3.239)
    if(d<0)compass(s,x,y,-1.583)
    else{
       // Leave the full width of the east-west bridge through the pavilion.
       b.frame(x,y,-1.691,0,()=>table(b,2.239,.573,.774))
       skyTable(s,5,x,y+.774,-1.691)
       hanging(s,x,y+1.756,-1.923,.82,0,'风经','wind')
       point(s,'star',[x,y+1.291,-1.519],'读风经','Read the wind scroll',r=>r.read('star'),{range:2.257})
    }
 }else if(id===1){
   const x=15.329*d,y=.063
   moonWindow(b,x,y,.047,4.112,3.814)
   if(d<0)teahouse(s,x,y,1.189,0,'tea-cloud')
   else{
     b.frame(x,y,.817,0,()=>table(b,2.256,.914,.992))
     fine(b,f=>f.frame(x,y+1,.815,0,()=>censer(f,.937)))
     vapour(s,x,y+1.819,.819,1.001)
     point(s,'votive',[x,y+1.523,.968],'献香祈愿','Offer incense',r=>r.incense())
   }
 }
}

export function sideChapel(s,x,y,z,kind,side){
 const {b}=s
 if(kind===0){
   if(side>0)teahouse(s,x,y,z-.078,0,'tea-cloud-low')
   else desk(s,x,y,z,0,'spring','读金鲤传')
   for(let d of pair){
     const X=x+d*3.996
     b.frame(X,y,z-1.433,0,()=>bookcase(b,2.274,1.86,.447,d+37,1))
     stand(b,X,y,z+.311,.919,d>0?1:2)
   }
 }else if(kind===1){
   b.frame(x,y,z-.822,0,()=>table(b,2.216,.741,.937))
   fine(b,f=>{
     f.frame(x,y+.94,z-.832,0,()=>censer(f,.71))
     for(let d of pair)f.frame(x+d*.813,y+.943,z-.817,0,()=>vessel(f,d===1?0:1),.459)
   })
   vapour(s,x,y+1.572,z-.829,.914)
   b.frame(x,y,z+.472,0,()=>cushion(b,.399,teal))
   point(s,'stillness-'+side,[x,y+1.241,z-.816],'焚香问道','Light incense',r=>r.incense())
 }else{
   b.frame(x,y,z-1.255,0,()=>table(b,2.017,.895,.833))
   fine(b,f=>f.frame(x,y+.836,z-1.263,0,()=>scribes(f)))
   b.frame(x+2.796*side,y,z-1.783,0,()=>bookcase(b,1.142,1.912,.535,360+side,0))
   b.frame(x-2.494*side,y,z-1.29,0,()=>table(b,.876,.752,1.051))
   fine(b,f=>f.frame(x-2.487*side,y+1.057,z-1.297,0,()=>plum(f,.491),.951))
   point(s,'record-'+side,[x,y+1.07,z-1.278],'展阅云笺','Read the letter',r=>r.read('letters'))
 }
}
export function palaceArts(s){
 const {b}=s,Y=1.817
 for(let d of pair){
   const x=d*6.919
   b.frame(x,Y,-5.869,0,()=>{
     carpet(b,3.721,3.53,d>0?0x81352a:0x26575c)
     b.frame(0,.017,-.877,0,()=>table(b,2.832,1.04,.989))
     for(let i=-1;i<=1;i++)b.frame(i*.796,.019,.893,0,()=>cushion(b,.305,d>0?0xa6322a:teal))
     fine(b,f=>{
       f.frame(0,1.019,-.836,0,()=>censer(f,.866))
       for(let k of pair)f.frame(k*.989,1.013,-.821,0,()=>plum(f,.526,d>0?0x88d7b8:0x64a2b7,k+17))
     })
   })
   hanging(s,x,Y+2.507,-8.301,1.753,0,d>0?'云开见月':'听钟问道')
   vapour(s,x,Y+1.756,-6.667,1.113)
   point(s,'tribute-'+d,[x,Y+1.462,-6.481],'上香问钟','Read the bell prayer',r=>r.message('天钟铭','Inscription','一过天门，二断剑锁，三还鲛珠，四引星火。','Cross the gate. Break the seal. Return the pearl. Receive the star.'))
   b.frame(8.893*d,Y,-2.391,-d*half,()=>bookcase(b,2.621,2.09,.529,228+d,0))
   stand(b,4.976*d,Y,-1.149,1.164,2)
 }
}
