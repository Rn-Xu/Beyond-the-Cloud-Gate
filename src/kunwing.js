// 凌波。Fin coordinates run along the leading spar and then from the
// leading to the trailing edge. Both sides meet in the same closed rim.
// Raised lepidotrichia and crescent markings sit on that moving surface.
import {PI,tau,half,cos,sin,pow,max,min,abs,sqrt,clamp,smooth,lerp,col,vec,tint,surface,WHITE,rng} from './base'
import {flowBody,flowWing} from './kuncurrent'
import {g} from './kunhull'
import {pair,weld} from './craft'
import {ramp,pa,sweep} from './carving'

const dark=0x092343,deep=0x153b67,blue=0x165775,leaf=0x208289,seaglass=0x52aba5
const jade=0x8ed2bc,ice=0xcbebcf,pearl=0xfff0c3,ochre=0xc38f51
const upper=ramp([0x102447,0x1b406a,0x1a4d77,0x225988,0x286991,0x358697,0x4aa2a4,0x73beb0,0xa5d7c2,0xd3e9ce])
const lower=ramp([0x174562,0x317284,0x59a1a0,0x7dbdad,0xb2d5bb,0xdde5ca,0xf0e8c7,0xc6e2c5,0x8bccb6])
function pleat(u,v,tail){
 const rays=tail?9.5:14.5
 const lane=rays*(u+.047*sin(PI*u)*sin(v*2.41))+v*.262+.024*sin(16.177*u+3.1*v)
 const shell=u<=0||u>=1?0:sin(PI*u)
 const t=clamp(v)
 const web=sqrt(t)*pow(1-t,.837)*2.46
 const ridge=sin(tau*lane)
 const bulb=1+.113*ridge*smooth(t,.244,.721)+.037*sin(t*32.33+u*31.126)
 const lamella=g(v-.227,.095)
 return [shell,lane,ridge,web*bulb,lamella]
}
export function finAt(tail,d,u,v,side=1,lift=0){
 const [s,lane,ridge,web,lamella]=pleat(u,v,tail)
 let x,y,z,t
 if(tail){
    const span=.843*(1-u)+.992*s+.071*s**.38
    x=(3.228*u-.215*s*v)
    y=-.066+.616*u**2-.253*s-.182*s*v+.106*sin(7.1*u+1.782*v)*s
    z=-4.421-.592*u-1.669*u*u-span*v+.081*s*v**2.794*ridge
    t=(.117*(1-u)+.114*s**.624)*web
 }else{
    const span=1.172*(1-u)+2.673*s+.092*s**.37
    x=1.187+4.677*u-.335*s*v+.156*s*sin(PI*v)
    y=-.063-.278*s+.532*u**2-.298*sqrt(max(0,1-u))*v+.117*s*sin(u*6.496+v*3.172)
    z=2.386-.748*u-1.697*u*u-2.183*u**4-span*v+.119*s*v**3.391*ridge
    t=(.293*(1-u)**1.242+.116*s**.653)*web
 }
 const raised=.026*lamella*s+.021*ridge*s*smooth(v,.13,.673)
 const billow=sin(8.614*u+2.119*v)*s
 return [d*x,y+side*(t+lift)+raised+.136*billow,z]
}
function tintFin(tail,u,v,side){
 const [s,lane,ridge,web]=pleat(u,v,tail)
 const grain=.174*cos(13.164*u+6.216*v)+.096*cos(lane*1.844+v*4.741)
 const start=.102+.127*sin(4.764*u+.714*v)
 const edge=.721+.096*sin(15.772*u+.263)+.029*cos(lane*6.283)
 const veil=.374+.227*u+.133*v+.094*sin(11.21*u+2.69*v)+.072*ridge
 const color=side>0?upper(veil* .73+start+grain*.514):lower(.362+.326*v+.167*u+grain*.295)
 const rim=.177+.421*smooth(u,.443,.853)+.207*smooth(u,.836,.98)
 color.lerp(col(0xbdddc3),rim*smooth(v,edge-.178,edge+.132))
 color.lerp(col(0xcee7c9),.703*smooth(u,.856,1))
 color.lerp(col(0x216278),.341*g(v-.263,.283))
 color.lerp(col(0x153956),.698*g(v-.076,.062))
 color.lerp(col(0x4d998e),.772*g(v-.022,.03))
 color.lerp(col(0x73b3ad),.736*g(v-edge,.023))
 color.lerp(col(0x3e867f),.614*g(v-.993,.041))
 color.lerp(col(0xa0d9c3),.763*g(v-1,.004))
 if(!tail)color.lerp(col(side>0?0x1d7483:0x93bcad),1-smooth(u,.079,.361))
 else color.lerp(col(side>0?0x174674:0x60acaa),1-smooth(u,.084,.32))
 return color.multiplyScalar(.947+.061*ridge+.034*sin(13.63*lane+22*v)-.181*g(u-.097,.082))
}
function blade(b,tail,d,small){
 const n=small?(tail?41:58):(tail?73:114),m=small?38:60
 // The first and last meridians are the rounded leading edge.
 const q=surface(m,n,(a,u,i,j)=>{
    const theta=i===m?0:a*tau,v=.5-.5*cos(theta),k=i===m||i<=m/2?1:-1
    const t=1-(1-u)**1.174
    const p=finAt(tail,d,t,v,k)
    const c=tintFin(tail,t,v,k)
    return [...p,t,v,c]
 },d<0)
 const tri=[],ix=q.index.array
 for(let i=0;i<ix.length;i+=3)if(i<(n-1)*m*6||i%6===0)tri.push(ix[i],ix[i+1],ix[i+2])
 q.setIndex(tri)
 q.computeVertexNormals()
 const N=q.attributes.normal
 if(N.getY((m+1)*Math.floor(n/2)+Math.floor(m/4))<0){
    for(let i=0;i<tri.length;i+=3)[tri[i],tri[i+1]]=[tri[i+1],tri[i]]
    q.setIndex(tri);q.computeVertexNormals()
 }
 const M=vec(),V=vec()
 for(let j=0;j<m;j++)M.add(V.fromBufferAttribute(N,n*(m+1)+j))
 M.normalize()
 for(let j=0;j<=m;j++)N.setXYZ(n*(m+1)+j,M.x,M.y,M.z)
 b.add(weld(q,m),WHITE)
}
function veins(b,tail,d,small){
 const ribs=tail?9:14
 const n=small?15:26
 for(let i=1;i<ribs;i++){
    const branch=(i+.661)/ribs
    for(let side of pair){
       if(small&&side<0&&i%2)continue
       const bold=i%3===0
       const v0=side>0?.092:.219,v1=.927+.057*sin(4.471*i)
       const wt=(tail?.0049:.0043)*(bold?1.646:1)
       const dye=ramp(side>0?(bold?[blue,leaf,jade,ice,0xd4b075,ice]:[deep,blue,seaglass,0x74b7be,jade]):[seaglass,jade,0x86b991,0x80b59c,0xc4dfbd])
       b.add(surface(4,n,(u,v)=>{
          const s=2*u-1,r=sin(v*PI)
          const chord=lerp(v0,v1,v)
          const t=branch-.05*sin(PI*branch)*sin(2.41*chord)-(.262*chord+.426)/ribs
          const k=t+s*wt*(.031+.969*r**.743)
          const l=(.002+.012*r)*(1-s*s)-.0033*s*s
          const p=finAt(tail,d,k,chord,side,l)
          return [...p,u,v,dye(v,.63+.496*(1-s*s)+.214*s)]
       },side*d<0),WHITE,-1)
    }
 }
}
const capture=(b,key,first)=>{if(__DEBUG__)(b.ranges??={})[key]=[first,b.faces]}
function slip(b,tail,d,small){
 const count=tail?3:4
 for(let i=0;i<count;i++){
    const u=1-(tail?.054:.037)*i
    const [x,y,z]=finAt(tail,d,u,.976)
    const len=tail?2.741-.476*i:3.073-.434*i
    const width=(i===0?.131:.111)-.012*i
    const end=tail?.57:.41,tw=.27*i+.098*d
    const dye=ramp(i===1?[seaGold,ochre,pearl,ice,jade]:i===0?[leaf,jade,0xb7dcc9,ice,pearl]:[blue,seaglass,jade,0xbfdfc9])
    const n=small?26:49,m=small?8:14
    const r=surface(m,n,(q,v,l)=>{
       const t=l===m?0:q*tau,c=cos(t),s=sin(t)
       const f=.041+.957*max(0,sin(PI*(.113+.887*v)))**.81
       const w=width*f*(.734+.231*cos(8.74*v-.167*i))
       const twist=.563+.612*sin(4.513*v+tw)+.316*sin(4.61*v-tw)+.947*v
       const W=c*w,H=s*w*(.218+.193*g(v,.184))
       const dx=.263*sin(PI*v)*v+.129*v*sin(6.121*v+tw)
       const X=x+d*(dx+.431*v+W*cos(twist)-H*sin(twist))
       const Y=y+.24*v+.589*v*v+v*end*sin(5.378*v+tw)-.037*i*v+W*sin(twist)+H*cos(twist)
       const Z=z+.072*g(v,.106)-len*v
       const color=dye(v,.883+.131*cos(2*t)+.093*s+.11*cos(4.714*t))
       color.lerp(col(0x26848d),.32*g(c+.571,.142))
       return [X,Y,Z,q,v,color]
    },d<0)
    const first=b.faces
    b.add(weld(r,m),WHITE,-3)
    capture(b,d+'-silk'+i,first)
 }
}
const seaGold=0x5b9f93
export function lunarFins(part,small){
 for(let tail of [false,true]){
    const type=tail?flowBody:flowWing
    const b=part('skin',type,tail?'双叶尾鳍':'垂天双翼')
    const light=part('star',type,tail?'尾星':'翼星')
    for(let d of pair){
       const first=b.faces
       blade(b,tail,d,small)
       capture(b,d+'-blade',first)
       veins(b,tail,d,small)
       slip(b,tail,d,small)
       const rand=rng((tail?9743:3938)+d)
       for(let j=0;j<(small?28:59);j++){
          const u=rand(.22,.862),v=.35+.139*sin(7.14*u)+rand(-.121,.258)
          const f=rand(.011,.036)
          const p=finAt(tail,d,u,v,1,.002)
          ;(j%8?b:light).egg(j%7?0x91c8bf:pearl,...p,f,.011,f*1.142,0,6)
       }
    }
 }
}
