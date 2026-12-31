// An open-ended river cabin. Sliding along its sides reveals a real opening
// through both round windows, the curved ribs and the tiled barrel vault.
import {T,PI,tau,half,sin,cos,sqrt,abs,min,max,clamp,lerp,tint,group,surface,WOOD,TILE,GOLD,DOOR,WHITE,Batch} from './base'
import {wire,gilt,bronze,teal,pair,turn,leafRelief,flourish,lotusBoss,jewel,fine} from './craft'
import {sweep,plume,Y,side} from './carving'
import {navy,green,pine,ash,timber,red,sun,rope,ebony,ivory,kingfisher,cyan} from './boatyard'
import {lantern} from './lantern'
import {plaque} from './insignia'
import {table,book,teaSet,carpet} from './studio'

export const cabinX=2.132,cabinZ=3.891,cabinL=2.27
const slate=0x213847,ink=0x121a32,steel=0x46627a,paper=0xffd38d,reed=0xb97737
const cornice=2.977,clearance=2.31
const width=2.797,depth=2.899
function crown(s){
 const {roof:b,trim:f,fittings:g}=s
 const at=(x,z,o=0)=>{
    const t=abs(x/width),a=abs((z-cabinZ)/depth)
    const rise=1.125*(1-t**2.723)-.101*(1-t)+.291*t**6*a**3+.178*a**8
    return [x,cornice+rise+o,z]
 }
 // Surface normals are upward, making every course landable.
 b.add(surface(21,32,(u,v)=>{
    const x=(v*2-1)*width,z=cabinZ+(u*2-1)*depth
    return [...at(x,z),u*2.8,v*2.81,tint(0x9daac4,.623+.344*abs(cos(v*PI)))]
 }),WHITE,TILE)
 f.add(surface(16,23,(u,v)=>{
    const x=(v*2-1)*width,z=cabinZ+(u*2-1)*depth
    return [...at(x,z,-.177),u*2,v*2,tint(0x7c311e,.618+.228*cos(v*tau*4))]
 },true),WHITE,WOOD)
 for(let d of pair){
    const Z=cabinZ+depth*d,X=width*d
    const path=(t,drop=0,offset=0)=>Array.from({length:31},(_,j)=>
        t?at(X+d*offset,cabinZ+(j/15-1)*depth,drop):at(width*(j/15-1),Z+d*offset,drop))
    for(const t of [0,1]){
       const pane=path(t)
       b.add(surface(30,2,(u,v,i)=>[pane[i][0],pane[i][1]-.217*v,pane[i][2],u*2,v],d>0!==!!t),timber,WOOD)
       b.tube(green,path(t,-.001,.016),.076,32,7)
       f.tube(gilt,path(t,-.163,.024),.042,32,5)
       f.tube(pine,path(t,-.219,.012),.059,32,6)
       g.tube(wire,path(t,-.069,.036),.026,32,5)
    }
    {
       const point=at(X,Z,-.023)
       for(let i=0;i<3;i++){
          plume(f,[[X*.832,point[1]+.041,Z],[X*.942,point[1]+.239,Z+d*.068],[X+d*(.143+i*.032),point[1]+.243-i*.038,Z+d*.178],
            [X+d*(.21+i*.113),point[1]+.587-i*.149,Z+d*.277]],.127,
            i===2?[green,kingfisher,cyan,wire]:[navy,teal,gilt,wire],Y,.118,11,.436,7)
       }
    }
 }
 // Separate barrel tiles scallop the two long eaves.
 for(let j=0;j<=24;j++){
    const z=cabinZ+depth*(j/12-1)
    const wide=.071
    f.add(surface(35,5,(u,v)=>{
       const q=PI*v,x=(u*2-1)*(width+.039)
       const lift=.016+.053*sin(q)
       return [...at(x,z+wide*cos(q),lift),u,v,tint(j%2?slate:0x17344b,1+.439*sin(q))]
    },true),WHITE)
    for(let d of pair){
       const p=at(width*d,z,.006),q=[p[0]+d*.087,p[1],z]
       f.rod(slate,p,q,.091,.076,0,8)
       g.rod(j%4===0?gilt:steel,q,[q[0]+.018*d,p[1],z],.059,.039,0,8)
       if(j%4===0)jewel(g,q[0]+.022*d,q[1],q[2],.041,teal,d*half)
    }
 }
 for(let x of [-.081,.081]){
    let path=Array.from({length:25},(_,j)=>at(x,cabinZ+depth*(j/12-1),.129))
    b.tube(green,path,.093,24,8)
    f.tube(gilt,path.map(([X,Y,Z])=>[X*1.301,Y+.071,Z]),.027,25,6)
 }
 for(let d of pair){
    const Z=cabinZ+d*depth
    for(let q of pair){
       let X=width*q
       if(d===q)continue
       let p=at(X,Z,-.024)
       for(let i=0;i<3;i++)plume(f,[[X*.843,p[1],Z],[X*.949,p[1]+.228,Z+d*.106],[X+q*.122,p[1]+.231-i*.026,Z+d*.179],
        [X+q*(.216+i*.115),p[1]+.571-i*.135,Z+d*.272]],.12,
        [pine,teal,i===1?kingfisher:gilt,wire],Y,.2,12,.412,7)
    }
    const apex=at(0,Z)[1]
    sweep(f,[[0,apex-.145,Z-.362*d],[0,apex+.195,Z-.153*d],[0,apex+.325,Z+d*.154],[0,apex+.589,Z+.072*d]],
      [.117,.144,.112,.009],[teal,green,gilt,wire],.731,9,16,[1,0,0])
 }
 for(let i=-3;i<=3;i++){
    const z=cabinZ+i*.709
    const path=Array.from({length:23},(_,j)=>at(cabinX*(j/11-1),z,-.242))
    b.tube(i%2?timber:ash,path,.091,24,7,.091,WOOD)
    g.tube(i%2?bronze:gilt,path.map(([x,y,z])=>[x,y-.083,z]),.018,24,5)
 }
}
function jamb(b,f,x,z,cap){
 b.cyl(timber,x,cap*.48,z,.086,cap*.98,.078,WOOD,11,1.37)
 turn(f,x,.03,z,[[0,.137,ebony],[.049,.152,gilt],[.094,.137,navy],[.171,.126,green],[.184,.123,wire],[.294,.101,ash],[.303,.09,gilt]],11)
 for(const d of [.498,1.91,2.167,2.459])f.cyl(d>2?gilt:bronze,x,d,z,.091,.031,.091,0,10)
 b.box(green,x,cap-.126,z,.364,.161,.289,WOOD)
 f.box(gilt,x,cap-.21,z,.254,.044,.234)
}
function sidePanels({cabin:b,trim:f,fittings:g},d){
 const x=d*cabinX,Z=cabinZ,H=1.608,R=.944
 const F=(u,v,h)=>[x+d*h,v,Z+u]
 b.box(timber,x,.331,Z,.139,.572,2*cabinL,WOOD)
 b.box(navy,x,.652,Z,.233,.115,2*cabinL)
 b.box(timber,x,2.814,Z,.158,.628,2*cabinL,WOOD)
 b.box(green,x,2.914,Z,.248,.198,2*cabinL)
 for(const h of [.169,.594,.705,2.49,2.748,3.005]){
    const t=h>2?2*cabinL+.119:2*cabinL
    f.box(h===.705?wire:gilt,x,h,Z,.253,.026,t)
 }
 for(let sign of pair){
    const z=Z+1.156*sign
    jamb(b,f,x,z,3.123)
    b.box(paper,x,1.586,Z+1.718*sign,.066,1.782,.922,DOOR)
    for(let k=-2;k<=2;k++){
       const at=Z+1.722*sign+k*.169
       f.box(0x60251e,x,1.594,at,.122,1.781,.027,WOOD)
       for(let j=0;j<4;j++){
          const h=.971+j*.416
                for(let s of pair)g.rod(ash,[x,h,at],[x,h+.195*s,at+.083],.019,.017,0,5)
          if(k===0)g.box(gilt,x,h,at,.146,.081,.081,0,PI/4)
       }
    }
    for(let h of [.836,1.612,2.351])f.box(timber,x,h,Z+1.717*sign,.136,.042,.983,WOOD)
 }
 // Four spandrels stop exactly at the cut-out. The circle has a deep
 // reveal and two concentric brass lips, visible from inside and out.
 for(let h of pair){
    const r=1.154
    b.add(surface(42,3,(u,v)=>{
       const z=(u*2-1)*r
       const edge=sqrt(max(0,R**2-z*z))
       const y=H+h*lerp(edge,.959,v)
       return [x,y,Z+z,u,v,tint(0x1a4a51,.81+.156*sin(u*17.711))]
    },d*h>0),WHITE)
    for(let q of pair){
       for(let k of pair){
          flourish(f,(u,v,t)=>[x+k*(.023+t),H+h*(.871-v*.352),Z+q*(1.026-u*.521)],.0171,gilt)
       }
    }
 }
 b.ring(ash,x,H,Z,R,.086,0,half,0,49,9)
 for(let q of pair){
    f.ring(gilt,x+q*.074,H,Z,R,.027,0,half,0,54,6)
    f.ring(wire,x+q*.02,H,Z,R+.09,.0141,0,half,0,51,5)
    for(let j=-2;j<=2;j++){
       const m=(u,v,h)=>[x+q*(.082+h),.381+v*.272,Z+j*.843+u*.351]
       for(let sign of pair){
          leafRelief(g,m,[0,-.479],[sign*.915,.427],.208,[green,gilt,wire],sign*.13,7,.023)
          leafRelief(g,m,[0,-.315],[sign*.849,-.296],.111,[bronze,teal,gilt],.125,6,.016)
       }
       g.box(sun,...m(0,.139,0),.052,.086,.086,0,PI/4)
    }
 }
}
function gable(c,d){
 const {cabin:b,trim:f,fittings:g,w,root,lamps:l}=c
 const z=cabinZ+d*cabinL,a=d>0?0:PI
 const s={b:f,l,w,p:root}
 for(let q of pair){
    jamb(b,f,q*cabinX,z,3.074);jamb(b,f,q*1.082,z,2.667)
    b.box(timber,q*1.597,1.337,z,.883,2.558,.166,WOOD)
    b.box(teal,q*1.59,.226,z,.939,.211,.208)
    b.box(gilt,q*1.59,.322,z,.926,.038,.259)
    b.box(paper,q*1.589,1.615,z,.736,1.341,.211,DOOR)
    for(let i=-2;i<=2;i++){
       const x=q*1.596+.164*i
       f.box(ash,x,1.601,z,.034,1.409,.301,WOOD)
       g.box(gilt,x,1.961,z,.059,.132,.327,0,0,0,0)
       g.box(gilt,x,1.261,z,.059,.132,.329)
    }
    for(let h of [.894,1.13,1.282,1.573,1.99,2.167,2.295]){
       f.box(h===1.573?teal:ash,q*1.591,h,z,.839,h===1.573?.086:.036,.285,WOOD)
    }
    for(let sign of pair){
       lotusBoss(g,q*1.592,.608,z+sign*.111,.187,sign>0?0:PI,7)
       g.ring(gilt,q*1.592,.608,z+sign*.126,.193,.012,0,0,0,19,4)
    }
    // Tied curtains leave the entire opening clear at eye level.
    {
       const fn=(u,v)=>{
          const w=.201+.212*v**5+.083*Math.cos(v*PI*1.821)
          return [q*(1.001-w*u+.074*sin(PI*v)),.276+v*2.171+.049*cos(PI*u)*v,
             z+d*(.124+.023*cos(22*u)+.149*v**3)]
       }
       {
          f.add(surface(18,19,(u,v)=>[...fn(u,v),u,v,tint(0xd74420,.796+.251*cos(u*22)+.15*sin(v*PI))],q*d>0),WHITE)
          g.tube(wire,Array.from({length:17},(_,i)=>fn(.964,i/16)),.014,19,5)
          for(let h of [.39,.418])g.tube(gilt,Array.from({length:13},(_,i)=>{
              const [X,Y,Z]=fn(i/12,h);return [X,Y,Z+.038*d]
          }),.028,13,5)
       }
    }
    lantern(s,q*2.339,2.32,z+d*.411,.676,true,3.163)
 }
 b.box(ash,0,2.512,z,4.331,.251,.337,WOOD)
 b.box(gilt,0,2.366,z,4.261,.048,.264)
 b.box(green,0,2.671,z,4.419,.139,.274)
 for(let x of [-1,1]){
    f.frame(x*1.091,2.321,z+d*.106,a,()=>{
       flourish(f,(u,v,h)=>[-d*x*u*.639,.218*v,.026+h],.019)
    })
 }
 // Arc tympanum beneath the end rafter.
 b.add(surface(32,3,(u,v)=>{
    const x=(2*u-1)*cabinX,t=abs(x/width),rise=cornice+1.125*(1-t**2.723)-.101*(1-t)-.098
    return [x,lerp(2.631,rise,v),z,u*1.26,v,tint(0x9a3f26,.579+.451*(1-v))]
 },d<0),WHITE,WOOD)
 for(let q of pair){
    const m=(u,v,h)=>[q*(.882+u*1.263),2.838+v*.842,z+d*(.021+h)]
    flourish(f,m,.028)
    for(let k of pair)leafRelief(f,m,[0,.029],[.432,.736],.094,[gilt,teal,wire],k*.223,8,.027)
 }
 plaque(s,0,3.073,z+d*.057,d<0?'扶摇':'云归',1.643,.562,a)
}
export function shipCabin(c){
 const {roof:b,cabin:w,trim:f,fittings:g,walk:p}=c
 w.detail=g;b.detail=g;f.detail=g
 crown(c)
 for(let d of pair){sidePanels(c,d);gable(c,d)}
 p.box(timber,0,.037,cabinZ,4.29,.093,4.639,WOOD)
 for(let d of pair){
    f.box(gilt,0,.086,cabinZ+d*2.287,4.304,.017,.038)
    w.box(ash,0,.105,cabinZ+d*2.273,2.124,.059,.167,WOOD)
 }
 g.frame(0,.086,cabinZ,0,()=>carpet(g,1.973,4.231,0x1b5361))
 for(let d of pair){
    const x=1.593*d
    w.frame(x,.084,cabinZ,-half*d,()=>table(w,3.565,.799,.759,1))
 }
}
