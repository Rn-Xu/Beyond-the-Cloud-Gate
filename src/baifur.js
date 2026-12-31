import {T,PI,tau,sin,cos,abs,pow,min,max,sqrt,clamp,smooth,lerp,mod,col,vec,group,surface,Batch,WHITE} from './base'
import {weld} from './craft'
import {ramp,side,X,Y,pa} from './carving'
import {silkLock} from './silkmane'
import {G} from './baimask'
import {velvet} from './velvet'

export const almond=[0xb07c76,0xefbc9c,0xffead0,0xffeee1,0xfffafa,0xffeee4]
export const silk=[0xb98787,0xf3c7aa,0xfce7d4,0xfff4e3,0xfff5de,0xfff0cf]
export const frost=[0x965b5c,0xeab89e,0xffefe1,0xfffbe9,0xffe7ca]
export const peach=[0xaf6663,0xd0977e,0xf8ceb3,0xfde7ce,0xf0d0b0]
// Sections converge exactly to one point at both ends. For glTF and
// picking keep the useful triangle in each cell around the poles.
export function ends(g,n,m){
 const ix=g.index.array,out=new ix.constructor(ix.length-6*n)
 let a=0
 for(let i=0;i<ix.length;i+=3){
    if((i<6*n&&i%6===0)||(i>=ix.length-6*n&&i%6===3))continue
    out[a++]=ix[i];out[a++]=ix[i+1];out[a++]=ix[i+2]
 }
 g.setIndex(new T.BufferAttribute(out,1))
 const N=g.attributes.normal,A=vec(),q=vec()
 for(const j of [0,m]){
    A.set(0,0,0)
    for(let i=0;i<n;i++)A.add(q.fromBufferAttribute(N,(j?m-1:1)*(n+1)+i))
    A.normalize()
    for(let i=0;i<=n;i++)N.setXYZ(j*(n+1)+i,A.x,A.y,A.z)
 }
 return weld(g,n)
}
function concha(d,small){
 const n=small?56:84,m=small?32:54
 const inside=ramp([0x351d2c,0x76363e,0xb45146,0xe79b78,0xd66157,0x973946,0x4e2134])
 const outer=ramp([0x915964,0xcaa291,0xf6c7a8,0xffe1c5,0xfff0d7,0xfff7e5,0xffeddf,0x955769])
 const g=surface(n,m,(u,v,i,j)=>{
    const a=tau*(i%n)/n,k=cos(a),h=sin(a)
    const lip=G(abs(k)-.764,.199)*smooth(h,-.023,.391)
    const width=pa([0,.077,.101,.096,.081,.061,.039,.02,0],v)
    const thick=pa([0,.051,.067,.061,.055,.043,.026,.011,0],v)
    const cx=pa([-.017,-.003,.027,.061,.09,.111,.124,.128,.117],v)
    const cy=-.067+.313*v
    const cz=pa([-.014,.001,.005,-.002,-.008,-.016,-.022,-.029,-.041],v)
    const opening=smooth(v,.117,.417)*(1-smooth(v,.765,.954))
    const vein=.082*cos(16.1*k+2.34*v)+.056*sin(24.1*k-3.71*v)+.029*sin(39.3*k+1.74*v)
    const pocket=(.937-.118*k+vein)*G(k,.503)*smooth(h,.136,.8)
    const roll=1+.473*lip-opening*pocket
    const lean=.257+.195*v
    const X=d*(cx+width*k+lean*thick*h*roll)
    const Y=cy-.086*k*width
    const Z=cz+thick*h*roll-lean*width*k
    let c=outer(v,.896+.191*h+.136*lip+.16*vein)
    c.lerp(inside(v,.631+.48*abs(k)+vein*.691),(.864+.132*opening)*smooth(h,.592,.857)*smooth(v,.142,.348)*(1-smooth(v,.817,.973)))
    c.lerp(col(0xeea58f),G(h-.735,.109)*opening*.68)
    const foxpoint=smooth(v-.038*abs(k)-.019*vein,.798,.994)
    c.lerp(col(0xa2363c),.762*foxpoint)
    return [X,Y,Z,u,v,c]
 },d===1)
 return ends(g,n,m)
}
export function foxtuft(b,small,d,pts,w,dye=silk,axis=Y,twist=0,k=0,depth=.489){
 const fine=w<.013
 return silkLock(b,side(pts,d),w,dye,[d*axis[0],axis[1],axis[2]],twist*d,
    small?(fine?9:13):(fine?14:22),depth,small?(fine?6:8):(fine?8:12),k)
}
function fan(parent,kit,small,d){
 const ear=group(parent,d*.128,.117,-.028)
 ear.name=d<0?'月白 · 左耳':'月白 · 右耳'
 const b=new Batch(),tuft=new Batch()
 b.add(concha(d,small),WHITE)
 b.draw(ear,velvet('ear')).name=ear.name+' · 耳廓'
 // Short, overlapping down emerges from the lower auricular ridge.
 for(let i=0;i<7;i++){
    const u=i/6,x=-.018+.137*u,y=.027+.019*abs(u-.5),z=.041-.036*u
    const l=.071+.034*sin(PI*u)+.017*cos(4.461*i)
    const a=.039+.025*sin(PI*u)
    foxtuft(tuft,small,d,[[x-.016,y-.033,z-.023],[x,y-.009,z+.009],[x+a*.56,y+.014,z+.017],[x+a*.849,y+.57*l,z+.017-.015*u],[x+a,y+l,z-.013-.016*u]],
      .018+.008*sin(u*PI),i%3?almond:peach,X,.517-i*.131,i*.759,.617)
    if(!small&&i%2)foxtuft(tuft,false,d,[[x,y-.009,z-.025],[x+.009,y+.027,z+.019],[x+a*.337,y+.66*l,z+.026],[x+.584*a,y+l+.021,z+.002]],.0056,frost,X,-.606+i*.061,4+i*.859)
 }
 foxtuft(tuft,small,d,[[.049,-.013,-.014],[.102,.001,-.032],[.153,.036,-.037],[.174,.092,-.094]],.0183,peach,Y,.991,3.554)
 foxtuft(tuft,small,d,[[.056,-.019,-.016],[.104,-.011,-.011],[.163,.026,-.022],[.192,.031,-.055]],.0177,almond,Y,-.733,4.152)
 tuft.draw(ear,kit.plumes).name=ear.name+' · 耳绒'
 return {ear,d}
}
function ruffle(b,d,small){
 const tuft=(k,pts,size,color,axis,tw,depth)=>foxtuft(b,small,d,pts,size,color,axis,tw,k,depth)
 // Rake the cheeks backward in layers, leaving both vermilion lines
 // and the openings of the ears clear. The two sides have different tips.
 const op=d>0?.006:-.004
 tuft(.71,[[.097,-.057,.059],[.19,-.079,.021],[.239,-.103,-.056],[.28,-.135,-.164],[.282,-.168+op,-.225]],.054,peach,Y,.699,.71)
 tuft(1.694,[[.095,-.023,.002],[.196,-.038,-.041],[.268,-.046,-.127],[.296,-.071,-.209],[.304,-.105+op,-.278]],.064,almond,Y,1.152,.697)
 tuft(2.561,[[.113,.032,.03],[.181,.033,-.028],[.221,.054,-.11],[.259,.077,-.179],[.276,.078+op,-.236]],.066,silk,Y,-.688,.594)
 tuft(3.866,[[.11,-.059,.104],[.156,-.061,.057],[.227,-.082,-.004],[.287,-.099,-.091],[.333,-.09+op,-.172]],.0466,almond,Y,-.536,.696)
 tuft(4.802,[[.136,-.018,.063],[.168,-.017,.038],[.239,-.029,.002],[.314,-.036+op,-.065],[.354,-.031+op,-.133]],.052,almond,Y,-.554,.63)
 tuft(5.116,[[.128,.034,.053],[.185,.027,.018],[.254,.034,-.042],[.293,.053,-.094],[.321,.088+op,-.158]],.036,frost,Y,.989,.581)
 tuft(6.772,[[.136,-.03,.088],[.172,-.009,.066],[.235,-.016,.025],[.287,.003,-.013],[.356,.028+op,-.077]],.0251,silk,Y,.461,.543)
 tuft(7.193,[[.138,-.092,.061],[.178,-.113,.016],[.213,-.147,-.035],[.254,-.18+op,-.097]],.0291,frost,Y,.831,.69)
 if(!small){
    tuft(8.394,[[.14,-.071,.057],[.194,-.074,.049],[.257,-.068,.011],[.304,-.068,-.012],[.341,-.06+op,-.052]],.0117,frost,Y,-.731,.771)
    tuft(1.391,[[.15,.017,.068],[.212,.011,.031],[.249,.024,.003],[.295,.019+op,-.019]],.012,almond,Y,.495,.71)
    tuft(2.208,[[.108,-.087,.049],[.164,-.128,.007],[.209,-.139,-.012],[.261,-.169+op,-.055]],.009,frost,Y,.389)
    tuft(3.983,[[.093,.078,-.093],[.168,.097,-.118],[.215,.112,-.17],[.233,.148+op,-.22]],.023,almond,Y,.793)
 }
}
function fringe(b,small){
 foxtuft(b,small,1,[[-.05,.147,.037],[-.022,.189,.053],[.008,.208,.007],[.073,.238,-.095],[.043,.264,-.19]],.037,almond,X,.914,.122,.614)
 foxtuft(b,small,1,[[.02,.139,.049],[.042,.172,.019],[.077,.196,-.038],[.105,.206,-.102],[.118,.203,-.196]],.039,almond,X,-.745,2.831,.59)
 foxtuft(b,small,1,[[-.083,.128,.019],[-.069,.166,.038],[-.053,.2,-.032],[-.021,.243,-.107],[-.05,.251,-.183]],.036,silk,X,.979,1.161,.639)
 foxtuft(b,small,1,[[-.012,.136,.06],[.008,.164,.01],[.029,.215,-.046],[.074,.243,-.107],[.059,.254,-.149]],.018,silk,X,.773,4.76,.611)
 foxtuft(b,small,1,[[.027,.136,-.057],[.029,.192,-.068],[.011,.227,-.142],[.006,.227,-.197],[-.008,.224,-.271]],.046,almond,X,-.561,1.04,.731)
}
// Ease the direction and colour of guard hairs at the pelt surface.
// Sample the actual staggered head grid, including the forehead cap.
function soften(b,skull,small){
 const {position:P,normal:N,color:C}=skull.geometry.attributes
 const cols=small?108:168,n=cols+1,m=small?74:105
 const p=vec(),s=vec(),base=vec(),normal=vec(),c=col(0)
 for(let i=0;i<b.n;i++){
    p.fromArray(b.pos,i*3)
    if(b.tex[2*i+1]>.867)continue
    const j=Math.round(m*Math.acos(1-2*clamp((p.y+.172)/.398))/PI)
    const z=P.getZ(j*n+cols*3/4)
    const a=Math.atan2(p.x*.816,p.z-z)
    const k=Math.round(cols*(a/tau+.5))
    let nearest=1e6,winner=0
    for(let u=-4;u<=4;u++)for(let h=max(j-6,0);h<=min(j+6,m);h++){
       const index=h*n+(k+u+cols)%cols
       const sq=s.fromBufferAttribute(P,index).distanceToSquared(p)
       if(sq<nearest){nearest=sq;winner=index}
    }
    if(nearest>.068**2)continue
    base.fromBufferAttribute(N,winner)
    normal.fromArray(b.norm,i*3)
    const depth=p.sub(s.fromBufferAttribute(P,winner)).dot(base)
    const f=(1-smooth(depth,.001,.043))*(1-smooth(nearest,.0021,.0043))
    if(f<=0)continue
    if(normal.dot(base)>-.213)normal.lerp(base,f*.934).normalize().toArray(b.norm,i*3)
    c.fromArray(b.rgb,i*3).lerp(col(0).fromBufferAttribute(C,winner),.917*f).toArray(b.rgb,i*3)
 }
}
export function yueFur(rig,kit,small,skull){
 const sides=[-1,1],ears=[],b=new Batch()
 for(const d of sides){
    ears.push(fan(rig.skull,kit,small,d))
    ruffle(b,d,small)
 }
 fringe(b,small)
 soften(b,skull,small)
 b.draw(rig.skull,kit.plumes).name='月白 · 鬓羽与额发'
 return (t,yaw,pitch,{flight=0,run=0,step=0,stepPhase=0})=>{
    for(let {ear,d} of ears){
       const u=mod(t+d*1.997,6.286)
       const twitch=.235*sin(20.56*u)*G(u-.362,.131)
       const fold=.193*flight+.035*step*sin(stepPhase)+.052*flight*cos(run+.307*d)
       ear.rotation.set(-.093-.026*sin(3.81*t+d)-.182*pitch-fold-.593*twitch,
          d*(.062+.081*cos(2.71*t+.892*d)+.29*fold+twitch)-.153*yaw,
          d*(-.023+.051*sin(2.841*t+.691*d)-fold-.736*twitch)-.057*yaw,'ZXY')
    }
 }
}
