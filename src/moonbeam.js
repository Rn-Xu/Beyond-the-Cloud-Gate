// The Cloud Palace's upper floor sits above the hip of the lower roof.
// A row of mortised brackets carries each existing post. The shallow panels
// in between hold an ivory moon cycle and two carved curls of cloud.
import {T,PI,half,cos,sin,abs,min,vec,tint,col,surface,WHITE} from './base'
import {pair,fine,leafRelief} from './craft'
import {CINNABAR as lacquer,BRASS as metal} from './woodscreen'

const rose=0xa04d3c,cherry=0x7d3933,ink=0x393b46,deep=0x2a4b50,malva=0x527c79
const bronze=0xa86f42,lip=0xe8b36f,peach=0xf7dec4,gold=0xc18c53
// Cut a stepped moulding along a closed, clipped-corner path. Unlike stacked
// plates, the bevel has no overlapping coplanar faces in the opening.
function mould(f,x,y,z,w,h,cut,t,depth,small=false){
 const edge=[[1,1,0,1],[1,1,1,0],[-1,1,1,0],[-1,1,0,1],[-1,-1,0,1],[-1,-1,1,0],[1,-1,1,0],[1,-1,0,1],[1,1,0,1]]
 const bands=small?[[0,0,cherry],[.47,1,lip],[1,.181,bronze]]:[[0,0,ink],[.21,.676,malva],[.3,1,0xafd0bd],[.51,.799,0x426966],[.74,.536,deep],[.86,.79,0xb28047],[1,.141,ink]]
 f.add(surface(8,bands.length-1,(u,v,i,j)=>{
    const [dx,dy,px,py]=edge[i],[k,l,c]=bands[j],a=t*k,b=cut-.39*a
    return [x+dx*(w*.5-a-px*b),y+dy*(h*.5-a-py*b),z+l*depth,u*3,v,tint(c,.88+.121*dy)]
 }),WHITE,small?metal:lacquer)
}
// Five phases are joined along the curved terminator. The lens is continuous
// at top and bottom. At each pole both halves end in triangles, not quads.
function moon(f,index,r,depth){
 const cuts=[.515,-.376,-1,-.376,.515],line=cuts[index],dir=index<=2?1:-1
 const data=[],uv=[],rgb=[],idx=[],n=f.compact?14:26
 for(const light of [false,true]){
   if(line===-1&&!light)continue
   const a=light?line:-1,b=light?1:line
   const base=data.length/3,color=col(light?0xffe0a1:0x426373)
   for(let j=0;j<=n;j++){
     const k=j/n,phi=PI*k,wide=j>0&&j<n,cols=wide?5:1,y=-cos(phi)
     const first=data.length/3
     for(let i=0;i<cols;i++){
       const x=wide?(a+(b-a)*i/4)*sin(phi)*dir:0
       data.push(x*r,y*r,depth+.012*(1-x*x-y*y))
       uv.push(.5+.5*x,.5+.5*y)
       const c=color.clone().multiplyScalar((1.008-.189*x*x-.201*y*y)*(.957+.146*y))
       rgb.push(c.r,c.g,c.b)
     }
     if(!j)continue
     const link=(A,B,C)=>dir>0?idx.push(A,B,C):idx.push(C,B,A)
     for(let i=0;i<4;i++){
       if(j===1)link(base,first+i+1,first+i)
       else if(j===n)link(first-5+i,first-4+i,first)
       else{link(first-5+i,first-4+i,first+i);link(first+i,first-4+i,first+i+1)}
     }
   }
 }
 const g=new T.BufferGeometry()
 for(const [key,array,size] of [['position',data,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size))
 g.setIndex(idx);g.computeVertexNormals()
 f.add(g,WHITE,72)
}
// Closed shoulder, splayed neck and two crossed blocks. The top of the
// moulding sits beneath the course above and the foot clears the tile caps.
function bracket(b,x,end){
 b.frame(x,0,0,0,()=>{
   const weight=end?.639:1
   const rows=[[-.827,.193,.036,deep],[-.751,.226,.082,malva],[-.718,.211,.092,rose],[-.568,.297,.098,cherry],[-.526,.387,.099,0xb45a38],[-.453,.399,.102,rose],[-.402,.464,.076,deep],[-.298,.643,.085,malva],[-.255,.672,.091,deep]]
   b.add(surface(5,rows.length-1,(u,v,i,k)=>{
     const [y,w,z,c]=rows[k],e=1-abs(2*u-1)
     return [(u-.5)*w*weight,y,z*(e<.1?-.042:e<.7?.92:1.035),u,v,tint(c,e<.1?.39:e<.7?.755:1.29)]
   }),WHITE,lacquer)
   b.box(cherry,0,-.781,.029,.217,.091,.092,lacquer)
   b.box(bronze,0,-.724,.052,.226,.022,.106,metal)
   b.box(rose,0,-.235,.061,.681*weight,.071,.148,lacquer)
   b.box(0x4b736a,0,-.436,.052,.491*weight,.083,.136,lacquer)
   fine(b,f=>{
     f.box(0xae7a48,0,-.462,.071,.499*weight,.011,.109,metal)
     for(const d of pair){
       f.box(0x93432b,d*.201*weight,-.337,.069,.081,.126,.111,lacquer)
       f.box(0xd69b57,d*.201*weight,-.309,.089,.097,.031,.092,metal)
     }
     f.rod(bronze,[0,-.564,.092],[0,-.564,.116],.061,.049,metal,8)
     f.rod(lip,[0,-.564,.115],[0,-.564,.121],.032,.028,metal,8)
   })
 })
}
// A rabbit working the stone mortar is cut into the centre medallion.
// Depth is measured from the domed face. The smallest bevel is 0.65 mm.
function pestle(f,r){
 const jade=0x285560,agate=0x765140,dawn=0xffc172,moss=0x488583,berry=0x97402e
 const dome=(x,y)=>.083+.012*(1-x*x-y*y)
 function seal(path,color,raise,height,bevel=.004){
    const s=new T.Shape()
    s.moveTo(...path[0])
    for(const p of path.slice(1)){
       if(p.length===6)s.bezierCurveTo(...p)
       else if(p.length===4)s.quadraticCurveTo(...p)
       else s.lineTo(...p)
    }
    s.closePath()
    const g=new T.ExtrudeGeometry(s,{depth:height/r,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1,curveSegments:f.compact?5:8})
    const p=g.attributes.position,t=g.attributes.uv
    for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i)
       p.setXYZ(i,x*r,y*r,dome(x,y)+(p.getZ(i)<=1e-7?min(raise,-.00185):raise)+p.getZ(i)*r)
       t.setXY(i,.5+x*.38,.5+y*.38)
    }
    g.computeVertexNormals()
    f.add(g,color,lacquer)
 }
 // Hard-stone cameo with the ears, nape, folded haunch and toe in one contour.
 seal([[-.47,-.492],[-.686,-.339,-.617,-.117,-.415,-.042],
       [-.297,.047,-.287,.061],[-.493,.094,-.626,.21,-.718,.385],
       [-.64,.438,-.461,.431,-.278,.249],[-.425,.459,-.437,.585,-.399,.745],
       [-.273,.72,-.204,.539,-.121,.309],[-.033,.366,.133,.294,.169,.181],
       [.26,.107,.227,.047,.131,.016],[.086,-.028,-.024,.006],[-.063,-.078,.002,-.151],
       [.008,-.323,-.094,-.388],[-.023,-.402,.115,-.448,.059,-.502],[-.213,-.547,-.47,-.492]],
       jade,-.0023,.008,.007)
 seal([[-.615,.356],[-.495,.374,-.338,.226,-.278,.17],[-.383,.162,-.544,.273,-.615,.356]],dawn,.0048,.0036)
 seal([[-.379,.644],[-.277,.577,-.204,.379,-.177,.285],[-.302,.373,-.369,.493,-.379,.644]],dawn,.0045,.004)
 seal([[-.504,-.264],[-.473,-.107,-.265,-.039,-.194,-.236],[-.16,-.308,-.269,-.367,-.234,-.422],[-.335,-.409,-.505,-.439,-.504,-.264]],moss,.0038,.0034)
 seal([[-.042,.145],[.002,.21,.067,.214,.116,.166],[.095,.117,.035,.092,-.042,.145]],0xe8c388,.0048,.0032)
 const stud=(x,y,s,z,c,mat=metal)=>f.rod(c,[r*x,r*y,dome(x,y)-.00185],[r*x,r*y,dome(x,y)+z],r*s*1.24,r*s,mat,12)
 stud(.052,.16,.031,.0099,0x142536,lacquer)
 stud(.063,.172,.006,.0119,peach)
 stud(.21,.11,.014,.006,berry)
 stud(-.621,-.206,.083,.0046,moss,lacquer)
 // A raised sash streams behind the neck.
 seal([[-.289,.037],[-.241,-.013,-.114,-.066,-.052,-.021],[-.037,-.068,-.031,-.085],[-.165,-.122,-.263,-.049,-.313,.006],
       [-.49,-.051,-.622,-.009,-.701,.044],[-.507,-.005,-.403,.041,-.289,.037]],berry,.004,.0053,.0035)
 // The tilted pestle passes behind the forepaw and into the mortar.
 seal([[.167,.312],[.109,.378,.198,.416,.237,.351],[.464,-.273],[.4,-.286]],agate,-.0018,.0053,.005)
 seal([[-.094,-.111],[.023,-.219,.227,-.122,.281,.03],[.291,.083,.373,.091,.369,-.021],
       [.322,-.192,.09,-.308,-.11,-.244]],jade,.0038,.005,.006)
 seal([[.121,-.232],[.692,-.232],[.687,-.355,.569,-.438,.551,-.449],
       [.574,-.511],[.24,-.511],[.267,-.449],[.143,-.39,.121,-.232]],0x30525e,-.0028,.008,.006)
 seal([[.113,-.22],[.7,-.22],[.675,-.278],[.135,-.278]],gold,.004,.0036)
 seal([[.201,-.328],[.608,-.328],[.585,-.36],[.237,-.36]],malva,.004,.003)
 seal([[-.607,-.575],[.002,-.528,.607,-.56],[.378,-.602,-.158,-.636,-.607,-.575]],bronze,-.002,.005)
 // Spray of osmanthus over the mortar. Restrict the relief to the face.
 const branch=[[.81,-.006],[.694,.231],[.507,.337],[.45,.549],[.207,.667]]
 f.tube(agate,branch.map(([x,y])=>[r*x,r*y,dome(x,y)+.0006]),.0035,16,6,.0018)
 for(const [x,y,scale,a]of [[.313,.626,.76,.18],[.466,.427,1,.47],[.666,.279,.702,.86]]){
   for(let j=0;j<4;j++){
     const angle=half*j+a,u=x+.054*scale*cos(angle),v=y+.054*scale*sin(angle)
     stud(u,v,.039*scale,.004,berry,lacquer)
   }
   stud(x,y,.024*scale,.0069,lip)
 }
}
function scroll(f,side,reach,y,k){
 // Cut shallow shoulders along an open spiral. Tip and root remain in the
 // dark lacquer ground. Warm and cold folds meet along a narrow plane.
 const pts=[[.267,-.006],[.482,.133],[.726,.159],[.829,.047],[.763,-.039],[.653,.009],[.689,.063]]
 const width=[.011,.039,.04,.034,.03,.018,.003]
 const p=new T.CatmullRomCurve3(pts.map(([x,a])=>vec(side*x*reach,y+a*k,.038)))
 const n=f.compact?21:36
 const curve=[]
 for(let i=0;i<=n;i++){
    const u=i/n,t=u*6,j=min(5,Math.floor(t)),d=p.getTangent(u)
    curve.push([p.getPoint(u),d,k*(width[j]+(t-j)*(width[j+1]-width[j]))])
 }
 f.add(surface(4,n,(u,v,i,j)=>{
    const [q,d,w]=curve[j],a=(u*2-1)*w
    return [q.x+d.y*a,q.y-d.x*a,.035+[-.009,.017,.029,.021,-.009][i],u,v,[deep,0x6a9a8b,0xc7bf8b,0x517977,0x473c39][i]]
 }),WHITE,lacquer)
 const map=(x,v,z)=>[side*x*reach,y+v*k,.027+z]
 leafRelief(f,map,[.213,-.04],[.69,-.146],.037*k,[0x87aba1,deep,0xb6bb96],.023*k,14,.022)
 leafRelief(f,map,[.445,-.17],[.895,-.097],.024*k,[0x9c7054,bronze,lip],.035*k,13,.018)
 for(let i=0;i<2;i++){
   const x=(.918+.065*i)*reach*side
   f.rod(i?bronze:lip,[x,y,.025],[x,y,.052],i?.016:.025,i?.009:.017,metal,6)
 }
}
// The returning face meets the rising pitch of a hip, not a flat apron.
// Leave a full bay over the ridge. A short pair of stepped shoulders
// carries the corner post without crossing the glazed rib below it.
function shoulder(b,x,d){
 b.frame(x,0,0,0,()=>{
   b.box(rose,0,-.244,.061,.429,.084,.15,lacquer)
   b.box(deep,-d*.092,-.302,.032,.523,.044,.097,lacquer)
   b.box(bronze,-d*.064,-.323,.051,.441,.018,.089,metal)
   fine(b,f=>{
      for(let i of pair){
        f.box(0xa04e3a,i*.119,-.278,.094,.065,.076,.053,lacquer)
        f.box(0xc68f58,i*.119,-.28,.115,.071,.022,.019,metal)
      }
   })
 })
}
function course(b,W,n,front,short,hero=false){
 const dx=W/n,wide=W+.45,scale=short?.817:1
 b.box(cherry,0,-.254,.019,wide,.119,.071,lacquer,0,0,0,6,.216)
 b.box(0x9f7251,0,-.312,.017,wide,.016,.084,metal)
 for(let i=0;i<=n;i++){
    const x=dx*(i-n*.5)
    const end=!i||i===n,dir=i?-1:1,inset=short?1.217:0
    if(short&&end)shoulder(b,x,-dir)
    bracket(b,x+(end?dir*inset:0),end)
    if(i===n)continue
    const outer=!i||i===n-1,span=dx-(outer?inset:0)
    const X=x+dx*.5+(outer?dir*inset*.5:0),h=outer?.61*scale:.718*scale
    const y=-.301-.5*h
    b.frame(X,0,0,0,()=>{
      const w=span-.218
      b.box(0x34535a,0,y,.009,w,h,.038,lacquer,0,0,0,1.19,.677)
      b.box(0x814536,0,y-.49*h,.024,span-.068,.053,.071,lacquer)
      b.box(0xbd8350,0,y-.49*h+.024,.051,span-.129,.012,.019,metal)
      const r=(front?.209:.162)*(outer?.887:1)*scale
      const N=b.compact?24:40
      b.rod(0x9e6e46,[0,y,.023],[0,y,.058],r+.051,r+.046,metal,N)
      b.rod(0x447071,[0,y,.057],[0,y,.084],r+.032,r+.021,lacquer,N)
      fine(b,f=>{
        mould(f,0,y,.024,w-.018,h-.022,.101,.057,.04)
        f.frame(0,y,0,0,()=>{
           f.ring(lip,0,0,.084,r+.009,.009,0,0,0,N*2,6)
           moon(f,n===5?i:1+i,r,.083)
           if(hero&&i===2)pestle(f,r)
        })
        for(const side of pair)scroll(f,side,(w-.35)*.497,y,h/.667)
      })
    })
 }
}
export function moonBeam(s,cx,h,cz,W,D){
 const {b}=s
 for(const d of pair){
   b.frame(cx,h,cz+d*(D*.5+.371),d<0?PI:0,()=>course(b,W,5,true,false,d===1))
   b.frame(cx+d*(W*.5+.253),h,cz,d*half,()=>course(b,D,3,false,true))
 }
}
// A carved side leaf at the open threshold. Preserve the opening, the lower
// sill and the physical slab. Give each side its own fitted inset.
export function moonLeaf(b,x,y,z,W,H,d){
 b.box(0x80432d,x,y+H*.5,z,W,H,.124,lacquer,0,0,0,.41,2)
 fine(b,f=>{
   for(const side of pair)f.frame(x,y,z,side>0?0:PI,()=>{
     const foot=.928,span=H-foot-.202,w=W-.124
     const v=foot+span*.5
     f.box(0x355658,0,v,.065,w,span,.018,lacquer)
     mould(f,0,v,.071,w+.016,span+.012,.095,.041,.027)
     mould(f,0,.515,.061,w+.016,.622,.067,.038,.023)
     for(const dir of pair){
        f.box(0xa85135,dir*(W*.5-.029),H*.5,.064,.05,H,.036,lacquer)
        f.box(bronze,dir*(W*.5-.038),H*.5,.082,.012,H,.006,metal)
        const flip=dir*d*side
        const route=(u,k,q)=>[u*w*flip,v+k*dir*span,.073+q]
        leafRelief(f,route,[0,.032],[.048,.396],w*.114,[0xd8a060,0x786245,0xffd799],.012*flip,12,.02)
        for(let m of pair)leafRelief(f,route,[.042*m,.064],[.219*m,.327],w*.076,[0x80a892,0x244f4a,0xd6dcc1],-.051*flip*m,10,.019)
     }
     f.box(0xae5f33,0,.889,.063,W,.093,.074,lacquer)
     f.box(0xdfaa6e,0,.897,.101,W,.013,.004,metal)
     for(let Y of [.514,v]){
       f.rod(gold,[0,Y,.060],[0,Y,.097],.089,.061,metal,8)
       f.rod(0x73ad9e,[0,Y,.096],[0,Y,.104],.046,.034,lacquer,8)
     }
   })
 })
}
