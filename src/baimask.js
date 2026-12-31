import {T,PI,tau,half,abs,sin,cos,exp,min,max,sqrt,pow,smooth,clamp,lerp,vec,col,group,surface,Batch,WHITE} from './base'
import {pa,ramp,sweep,side,X,Y} from './carving'
import {weld} from './craft'
import {silkLock} from './silkmane'
import {velvet} from './velvet'

export const ember=0xc4382d,madder=0x802334,coal=0x261421,cream=0xfff6e9,ivory=0xffebdb,snow=0xfff9ed
export const G=(x,r)=>exp(-((x/r)**2))
const Y0=-.172,Y1=.226
// Horizontal latitudes give a single continuous snout from the crown
// to the fine chin hairs. The lash line is evaluated on the same loft.
const W=[0,.118,.172,.196,.211,.215,.212,.204,.188,.161,.119,0]
const D=[0,.099,.129,.15,.164,.178,.186,.179,.163,.135,.099,0]
const Z=[.016,.014,.007,.000,-.007,-.013,-.021,-.027,-.034,-.042,-.049,-.053]
const B=[0,.062,.124,.158,.152,.116,.069,.025,.007,0,0,0,0,0,0,0,0]
export const centerEye=.55,halfEye=.346
function pole(a,t){
 const z=min(t,1-t)*11
 const round=(t<=.5?a[1]:a[a.length-2])*sqrt(max(0,z))
 return lerp(round,pa(a,t),smooth(z,.527,1.341))
}
export function foxArc(a,y,h=0){
 const t=clamp((y-Y0)/(Y1-Y0)),p=sin(a),q=cos(a),angle=abs(a)
 const eye=G(angle-centerEye,.316)*G(y-.019-.031*(angle-.53),.055)
 const crown=G(y-.067,.055)*G(angle-.666,.395)
 const ridge=.008*crown-.014*eye
 const W0=pole(W,t),D0=pole(D,t),Z0=pa(Z,t)
 const muzzle=max(0,pa(B,t)),tap=G(a,.493-.081*smooth(y,-.08,.075))
 const pads=.0167*G(angle-.219,.149)*G(y+.079,.031)
 const line=-.007*G(y+.123-.049*angle,.0095)*G(a,.559)
 const cheek=.011*G(angle-1.324,.541)*G(y+.041,.067)
 return [p*(W0+h+ridge+cheek),y,Z0+q*(D0+h+ridge)+muzzle*tap+pads+line]
}
function mask(s,compact){
 const n=compact?108:168,m=compact?74:105
 const g=surface(n,m,(u,v,i,j)=>{
    const a=i===n?-PI:tau*u-PI,t=.5-.5*cos(PI*v),y=lerp(Y0,Y1,t)
    const angle=abs(a),[x,Y,z]=foxArc(a,y)
    const bow=G(angle-.52,.447)*G(y-.069,.056)
    const orbit=G(angle-.597,.396)*G(y-.016-.024*(angle-.437),.049)
    const tear=G(angle-.313,.209)*G(y+.004,.027)
    const blush=G(angle-.819,.479)*G(y+.039,.039)
    const cheek=G(angle-1.32,.754)*G(y+.037,.077)
    const star=G(a,.171+.061*cos(y*33.7))*G(y-.037,.148)
    const ridge=G(a,.462)*G(y+.059,.057)
    const neck=(1-smooth(cos(a),-.87,.023))*(1-smooth(y,-.146,.089))
    const c=col(0xffede0).lerp(col(0xfffbed),.342+.372*t)
    c.lerp(col(0xe8a176),.246*bow+.208*G(a,.592)*G(y-.122,.122))
    c.lerp(col(0xf4b699),.388*blush)
    c.lerp(col(0xfff9ea),.636*star+.268*cheek)
    c.lerp(col(0xf5cfaf),.338*ridge)
    c.lerp(col(0xeaad84),.52*orbit)
    c.lerp(col(0x933c3a),.387*orbit+.417*tear)
    c.lerp(col(0xbb7866),.517*G(a,.518)*G(y+.113,.013))
    c.lerp(col(0xd49280),.371*G(a,.392)*G(y+.036,.039))
    c.lerp(col(0x9a7283),.491*neck)
    const lower=smooth(y,-.15,.021)
    c.multiplyScalar(.776+.132*lower+.119*star-.29*orbit-.293*neck)
    return [x,Y,z,u,v,c]
 })
 // The parameter runs from left to right across the front. Correct
 // both poles after removing the collapsed half-cells.
 const old=g.index.array,idx=[]
 for(let j=0;j<old.length;j+=3){
    const i=old[j],k=old[j+1],l=old[j+2]
    const bot=m*(n+1)
    if(+(i<=n)+ +(k<=n)+ +(l<=n)>1|| +(i>=bot)+ +(k>=bot)+ +(l>=bot)>1)continue
    idx.push(i,k,l)
 }
 g.setIndex(idx);g.computeVertexNormals()
 if(g.attributes.normal.getZ(Math.floor(m/2)*(n+1)+n/2)<0){
    for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]
    g.setIndex(idx);g.computeVertexNormals()
 }
 for(let k=0;k<=n;k++){
    g.attributes.normal.setXYZ(k,0,-1,0)
    g.attributes.normal.setXYZ(m*(n+1)+k,0,1,0)
 }
 s.add(weld(g,n),WHITE)
}
// Raised marks follow the underlying cheek, including the changing
// angle of the muzzle. The ends taper into the surrounding fur.
export function mark(b,d,points,radii,colors,lift=.00161,rows=28,across=6){
 const path=points[0].map((_,i)=>points.map(p=>p[i]))
 const dye=ramp(colors)
 const g=surface(across,rows,(u,v)=>{
    const x=2*u-1,a=pa(path[0],v),y=pa(path[1],v)
    const delta=.001
    const ax=(pa(path[0],v+delta)-pa(path[0],v-delta))*.208
    const ay=pa(path[1],v+delta)-pa(path[1],v-delta),len=Math.hypot(ax,ay)||1
    const width=pa(radii,v)*(1-.187*x*x)
    const at=d*(a+ay*width*x/(len*.206))
    const h=y-ax*width*x/len
    const lift0=lift+width*.318*(1-x*x)
    return [...foxArc(at,h,lift0),u,v,dye(v,.723+.281*(1-x*x)+.171*x)]
 },d<0)
 b.add(g,WHITE)
}
function nose(b,compact){
 const n=compact?42:72,m=compact?24:43
 const dye=ramp([0x411c27,0x2a1823,0x3f2934,0x493344,0x846060])
 const g=surface(n,m,(u,v,i)=>{
    const a=i===n?0:tau*u,x=cos(a),y=sin(a),b=cos(PI*v)
    const r=sin(PI*v)**.855
    const z=.294-.037*b
    let X=.0443*x*r*(1+.299*y*r)
    let Y=-.059+.0268*y*r+.0078*abs(x*r)-.0028*(x*r)**2
    const left=abs(X),rise=smooth(v,.339,.726)
    const dx=(left-.0203)/.00891,dy=(Y+.053-.251*(left-.021))/.00492
    const radius=sqrt(dx*dx+dy*dy)
    const hole=G(radius,.918)*rise,curl=G(radius-1.27,.419)*rise
    const line=G(X,.00225)*rise*(1-smooth(Y,-.051,-.034))
    const c=dye(.425+.425*y,.972-.19*line)
    c.lerp(col(0x1a0f22),clamp(hole*1.66))
    c.lerp(col(0x96615a),curl*.544)
    c.multiplyScalar(.79+.213*rise+.089*cos(X*417)*sin(484*Y))
    return [X,Y,z-.0091*hole+.0011*curl-.0015*line,u,v,c]
 })
 b.add(weld(g,n),WHITE,1)
}
function brushwork(s,metal,beard,compact){
 for(let d of [-1,1]){
    const rouge=[0x701725,0xba2828,0xde4930,0xa82f2e]
    mark(s,d,[[.292,.055],[.424,.084],[.564,.097],[.723,.105],[.896,.095]],[0,.006,.009,.0056,0],rouge)
    mark(s,d,[[.701,-.027],[.864,-.012],[1.003,.021],[1.141,.063]],[0,.0059,.005,0],rouge)
    mark(s,d,[[.817,-.045],[.992,-.025],[1.147,.013]],[0,.0041,0],[0xcc493d,0xe2734b,0xa72c30])
    mark(s,d,[[.063,.071],[.144,.094],[.178,.116],[.129,.149]],[0,.009,.007,0],rouge)
    mark(s,d,[[.139,.078],[.226,.099],[.281,.128]],[0,.004,0],rouge)
    // Mouth fold narrows towards the cheek.
    mark(s,d,[[0,-.119],[.116,-.118],[.278,-.107],[.388,-.101],[.456,-.086]],[.0021,.00246,.00187,.00137,.00009],[0x572b30,0x7d3b3c,0x884346,0xab7061],.00142,34)
    for(let i=0;i<3;i++){
       const a=d*(.235+.079*i),y=-.066-.009*i
       const p=foxArc(a,y,.0007)
       const k=compact?14:24
       s.egg(0x996159,...p,.0019,.00171,.0023,0,7)
       const gold=ramp([0x7b473e,0xb3784a,0xefbc77,0xffd597,0xe0a270])
       const w=surface(6,k,(u,v)=>{
          const r=.000914*(1-.949*pow(v,1.39))
          const x=p[0]+d*(.224+.027*i)*v
          const Y=y+(.023-.025*i)*v+.048*v*(1-v)
          const z=p[2]+.009*v-(.083+.019*i)*v*v
          return [x,Y+r*sin(u*tau),z+r*cos(u*tau),u,v,gold(v)]
       },d<0)
       beard.add(weld(w,6),WHITE)
    }
 }
 mark(s,1,[[0,-.072],[0,-.089],[0,-.117]],[.00231,.00156,.00187],[0x73322c,0x61403d,0x462635],.00183,18)
 mark(s,1,[[0,.066],[0,.096],[0,.122],[0,.16],[0,.18]],[.00014,.019,.022,.009,.0001],[0x9d2928,0xd9392a,0xdb4829,0x99212a,0x981e2a],.0024,38,10)
 mark(metal,1,[[0,.082],[0,.103],[0,.119],[0,.145]],[.0004,.009,.011,.0001],[0xc17827,0xffcd65,0xed9534,0xffbc44],.0118,25)
}
export function paintedMask(head,kit,compact){
 const fur=new Batch(),b=new Batch(),line=new Batch(),m=new Batch()
 mask(fur,compact)
 brushwork(line,m,b,compact)
 nose(b,compact)
 const skull=fur.draw(head,velvet('face'));skull.name='月白 · 颊与吻'
 line.draw(head,kit.mark).name='朱砂 · 丹痕'
 b.draw(head,kit.nose).name='月白 · 鼻与须'
 m.draw(head,kit.gold).name='鎏金 · 额心'
 return skull
}
