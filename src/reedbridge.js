// 松风索桥. Meter space throughout: X runs along the ravine,
// Z follows the grain across each tread, Y is the height of a peg.
import {T,vec,tau,PI,half,abs,min,max,sin,cos,smooth,lerp,floor,rng,col,tint,Batch,surface,WHITE,STONE} from './base'
import {pair,turn,weld} from './craft'
import {sweep} from './carving'
const hemp=0xd6aa70,red=0xa4462d,iron=0x392e25,copper=0x956540,edge=0xbf9357,patina=0x345351
const timber=[0xa36b41,0x8f603d,0x976443,0xad7650,0x8f5937,0xba8152]
// Each tread has a worn arris, a dark inner shoulder and little chips
// taken out of the two exposed ends. Both shoulders meet exactly. The
// complete upper shell and lower binding strap are used for collision.
function tread(s,b,k,X0,X1,H0,H1,z,r){
 const x=lerp(X0,X1,.5),tone=timber[floor(r(0,timber.length))],span=r(.916,.963)
 const m=s.b.detail,uv=r(.12,2.794),z0=z+r(-.013,.013),scar=r(-.4,.4)
 const course=[[0,.011,.43],[.029,.005,.697],[.063,.001,1.05],[.152,0,1],[.469,0,1.093],[.821,0,.989],[.924,.001,1.078],[.971,.005,.697],[1,.011,.43]]
 const side=[[-1,.033,.681],[-.986,.012,.924],[-.935,.001,1.041],[-.753,0,.74],[-.595,0,1],
    [-.173,0,1.03],[.311,0,1.09],[.657,0,.979],[.836,0,.754],[.96,.001,1.05],[.989,.009,.921],[1,.033,.682]]
 const A=course.length-1,B=side.length-1
 const q=course.map(([v,drop,shade],i)=>side.map(([f,y,h],j)=>{
    const streak=.0037*cos(k*9.837+f*7.247)+.00362*sin(k*3.7+f*2.71)
    const cut=abs(f)>.985?.008*cos(i*.859+f*12.63+k*.86):0
    const c=lerp(X0,X1,v),Z=z0+f*span+cut
    const H=lerp(H0,H1,v)-y-drop+sin(PI*v)*streak
    const hue=tint(tone,shade*h)
    return [c,H,Z,Z+uv,v*(X1-X0)+scar,hue]
 }))
 const top=surface(A,B,(u,v,i,j)=>q[i][j],true)
 b.add(top,WHITE,24)
 // Closed underside. Keep the face normals of the end grain separate.
 const lower=(p,i)=>[p[0],lerp(H0,H1,course[i][0])-.127,p[2],p[3],p[4],tint(tone,.562)]
 const bottom=surface(A,1,(u,v,i,j)=>lower(q[i][j*B],i))
 b.add(bottom,WHITE,24)
 for(const d of pair){
    const endcap=surface(A,2,(u,v,i,j)=>{
       const p=q[i][d>0?B:0]
       const P=lower(p,i)
       return [p[0],lerp(p[1],P[1],v),p[2]+.005*d*sin(PI*v),p[4],.092*v+uv,tint(tone,(.586+.258*sin(PI*v))*(i===0||i===A?.47:1))]
    },d<0)
    b.add(endcap,WHITE,24)
    if((d<0&&!k)||(d>0&&k===30)){
       const i=d>0?A:0
       b.add(surface(1,B,(u,v,h,j)=>{
          const p=q[i][j],P=lower(p,i)
          return [p[0],lerp(p[1],P[1],u),p[2],p[3],.14*u,tint(tone,.532)]
       },d>0),WHITE,24)
    }
    const Z=z+d*.673,H=(H0+H1)/2+.001
    m.cyl(iron,x,H,Z,.049,.012,.044,0,8)
    m.cyl(copper,x,H+.009,Z,.026,.021,.021,0,6)
    m.cyl(0xe4b477,x,H+.019,Z,.008,.004,.006,0,6)
    m.box(0x694634,x,H-.151,Z,(X1-X0)*1.084,.081,.118,24,0,0,Math.atan2(H1-H0,X1-X0))
 }
}

function cap(b,post,x,h,z,end){
 const r=end?.097:.061,main=end?0x407966:0x83643e,glint=end?0x91b99c:0xb08456
 b.cyl(0x744834,x,h+.403,z,r*1.066,1.368,r,24,12,.479,.89)
 b.cyl(iron,x,h-.173,z,r*1.262,.142,r*1.262,0,10)
 turn(post,x,h,z,[[-.15,1.241*r,iron],[.012,1.23*r,patina],[.016,1.273*r,copper],[.032,1.268*r,edge],
    [.05,1.121*r,copper],[.138,1.118*r,iron],[.154,1.167*r,edge],[.167,r,iron]],12)
 const w=end?1.246:.886,metalStart=b.n,metalTrim=post.n
 const plinth=[[0,1.103,iron],[.009,1.211,copper],[.022,1.213,edge],[.026,1.109,patina],
    [.045,.928,patina],[.054,1.029,copper],[.061,1.091,edge],[.067,1.031,copper],[.068,1.024,main],[.084,1.021,main],
    [.116,.892,main],[.137,.693,main],[.151,.472,glint],[.16,.346,main],[.162,.267,copper],[.163,.313,edge],[.171,.293,0xdcb86f],[.174,.21,copper],[.186,.172,edge],[.196,0,edge]]
 const y=h+1.042
 turn(b,x,y,z,plinth.map(([H,R,c])=>[H*w,R*r,c]),end?30:18,
    (a,v,i)=>i>=8&&i<14?.065*cos(6*a):0)
 if(end){
    // Six curled sepals around a fluted green glaze finial.
    for(let j=0;j<6;j++){
       const a=tau*j/6
       post.add(surface(8,10,(u,v)=>{
          const k=2*u-1,angle=a+.491*k*(.957-.895*v**2)
          const radius=r*(.972+.238*sin(PI*v)-.306*v+.113*(1-k*k)+.025*cos(6.283*k))
          return [x+sin(angle)*radius,y+w*(.046+.094*v+.009*sin(PI*v)),z+cos(angle)*radius,
             u,v,tint(v>.935||abs(k)>.83?edge:abs(k)<.12?0x81a585:patina,.76+.433*v)]
       }),WHITE)
    }
    post.ring(edge,x,y+.063,z,1.127*r,.0061,half,0,0,24,5)
    post.ring(0xc68a46,x,y+.011,z,1.226*r,.0041,half,0,0,24,5)
 }
 b.code.fill(19,metalStart,b.n)
 post.code.fill(19,metalTrim,post.n)
}

function lashing(b,x,h,z,r,level,width,d,end){
 // Braided clove hitch: two flat windings sit under the diagonal lock.
 const n=end?3:2,inc=width*1.87,first=b.n
 const band=level>.7&&end?red:0xb18957
 for(let side of pair){
    const a=side<0?0:PI
    const samples=b.compact?14:21
    const path=Array.from({length:n*samples+1},(_,i)=>{
       const t=i/(n*samples),u=a+t*tau*n
       const Y=h+level+side*(.973*width+inc*(.324+n*t))
       const R=r*1.041+.74*width
       return [x+R*sin(u),Y,z+R*cos(u)]
    })
    // Tuck both ends into the post, below the cross-tie.
    const knot=(u,H)=>[x+.792*r*sin(u),H,z+.792*r*cos(u)]
    path.unshift(knot(a-.33,path[0][1]))
    path.push(knot(a+.37,path.at(-1)[1]))
    sweep(b,path,[width,width],[band,level>.7&&end?0xb1592d:hemp,band],1,b.compact?5:7,n*samples+2,[0,1,0])
 }
 for(const side of pair){
    const U=side>.5?r+.011:-r-.011
    const v=(.95+1.781*n)*width
    const ps=[[x-U*.61,h+level-v*.983,z+d*r*.461],[x-U*.81,h+level-v*.883,z+d*r*.812],[x-U*.583,h+level-v*.562,z+d*(r+width*1.853)],
       [x,h+level,z+d*(r+width*2.227)],[x+U*.583,h+level+v*.562,z+d*(r+width*1.853)],
       [x+U*.81,h+level+v*.883,z+d*r*.812],[x+U*.61,h+level+v*.983,z+d*r*.461]]
    sweep(b,ps,[width*.89,width,width*.867],side<0?band:level>.7&&end?0xdf7a41:hemp,1,6,13,[1,0,0])
 }
 b.code.fill(25,first,b.n)
}
function cable(b,k,x,h,z,compact){
 const r=k===1?.024:k===2?.044:.036,c=k===2?0x654833:hemp
 const n=compact?112:k===2?132:238,N=compact?9:12
 const move=u=>{
    const sag=abs(sin(u*8*PI))*(k===1?.103:k===2?.007:.058)
    return h(u)+[.916,.455,-.179][k]-sag
 }
 const g=surface(N,n,(u,v,i)=>{
    const a=tau*u,q=tau*3*(u-v*15.875)
    const slope=Math.atan2(move(v+.00001)-move(v-.00001),x(v+.00001)-x(v-.00001))
    const R=r*(1+.151*cos(q))
    const hue=tint(c,.811+.143*sin(a*4+.387)+.265*cos(q+.267))
    return [x(v)-R*sin(a)*sin(slope),move(v)+R*sin(a)*cos(slope),z+R*cos(a),u,v*7.73,hue]
 })
 b.add(weld(g,N),WHITE,25)
}
export function reedBridge(s,deck,span0,span1,joinZ,walkmesh){
 const {b}=s,m=b.detail,batch=new Batch(),roll=rng(7624)
 const n=31,L=span1-span0
 const x=t=>span0+L*t
 for(let i=0;i<n;i++)tread(s,batch,i,x(i/n),x((i+1)/n),deck(i/n),deck((i+1)/n),joinZ,roll)
 for(const d of pair){
    const z=joinZ+d*.871
    for(let i=0;i<9;i++){
       const t=i/8,h=deck(t),c=x(t),end=!i||i===8,r=end?.097:.061
       cap(b,m,c,h,z,end)
       lashing(m,c,h,z,r,.916,.0139,d,end)
       lashing(m,c,h,z,r,.455,.0092,d,false)
       if(end){
          const dir=i===8?1:-1
          const anchor=[c+dir*.449,h-.195,z+.019*d]
          b.rod(0x745338,[c,h+.731,z],anchor,.037,.045,0,8)
          b.rod(0x987446,[c,h+.168,z+.013*d],anchor,.029,.038,0,8)
          b.cyl(0x484841,...anchor,.085,.487,.093,0,8)
          m.cyl(edge,anchor[0],anchor[1]+.236,anchor[2],.095,.027,.097,0,10)
       }
    }
    for(let k=0;k<3;k++)cable(b,k,x,deck,z,s.w.compact)
 }
 // The eastern end meets a sloping granite saddle. Mortise a short
 // abutment under the last tread, graded exactly to the exposed rock.
 const sill=surface(7,13,(u,v,i,j)=>{
    const Z=(.812-.054*u)*(2*v-1)
    const X=span1-.073+.768*u
    const h=.169-.167*u-.049*u*u+.083*Z*u*u
    const c=tint(0xbda890,.679+.102*u+.074*cos(Z*9.911))
    return [X,h-.052*abs(Z)**9,joinZ+Z,u,v,c]
 },true)
 batch.add(sill,WHITE,STONE)
 const p=sill.attributes.position
 for(let a of [0,1,2]){
    const K=a===2?13:7
    batch.add(surface(K,1,(u,v,i)=>{
       const idx=a===2?i*8+7:a*8*13+i
       return [p.getX(idx),p.getY(idx)-.413*v,p.getZ(idx),u,v,tint(0x98837a,.861-.44*v)]
    },a===1),WHITE,STONE)
 }
 walkmesh(s,batch,'松风索桥 · 凿木与铆钉')
}
