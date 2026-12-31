import {T,PI,half,tau,abs,sqrt,hypot,sin,cos,min,max,exp,lerp,clamp,smooth,group,vec,col,surface,mesh,lit,Batch,WHITE,rng} from './base'
import {halo,stamp,clothKit} from './anvilcraft'
import {ramp,pa,sweep,side,X,Y} from './carving'
import {pair,weld} from './craft'
import {snow,cream,biscuit,sandal,walnut,dark,ink,night,deep,fern,leaf,haze,frost,azure,iris,brass,gold,champagne,pale} from './doecoat'
const Z=[0,0,1]
function frame(knots,d,angle=0){
 const path=new T.CatmullRomCurve3(side(knots,d).map(p=>vec(...p)),false,'catmullrom',.47)
 const x=vec(),y=vec(),z=vec(),o=vec(),p=vec()
 return (v,a=angle,rx=0,ry=rx)=>{
    path.getPoint(v,o)
    path.getTangent(v,y)
    x.set(y.y,-y.x,0).normalize()
    z.crossVectors(x,y).normalize()
    return p.copy(o).addScaledVector(x,rx*sin(a)).addScaledVector(z,ry*cos(a)).toArray()
 }
}
export const crests=[
 {points:[[49,74,12],[61,145,13],[79,215,4],[123,279,-55],[221,334,-106],
 [321,391,-139],[379,478,-181],[371,576,-207],[332,667,-192],[314,741,-141]],
 radii:[29,28,24.6,23.2,22.1,21.2,16.51,12.96,8.27,.02],links:[.174,.24,.65],M:73,N:17},
 {points:[[74,198,6],[92,243,46],[152,281,112],[205,357,174],[218,438,206]],
 radii:[17.1,17.94,14.12,9.74,.02],M:31,N:13},
 {points:[[207,323,-97],[208,365,-147],[182,442,-209],[183,527,-264],[218,604,-291]],
 radii:[16.4,19.74,12.16,8.119,.024],M:28,N:12},
 {points:[[327,394,-147],[394,425,-153],[474,449,-131],[536,514,-103],[549,588,-87]],
 radii:[15.6,15.171,12.52,8.33,.017],M:31,N:12},
 {points:[[376,516,-191],[389,563,-259],[406,604,-323],[392,648,-399],[372,666,-431]],
 radii:[13.1,13.07,9.134,5.293,.021],M:29,N:11},
 {points:[[206,369,179],[233,413,153],[253,457,126],[247,497,118]],radii:[8.6,8.2,5.98,.011],M:23,N:10},
 {points:[[177,469,-224],[137,483,-224],[106,533,-192],[107,577,-179]],radii:[10.6,8.72,5.21,.03],M:22,N:10}
]
const green=ramp([night,deep,fern,leaf,haze,cream,champagne,gold,pale])
const glow=ramp([brass,gold,champagne,pale,champagne,gold,brass])
const honey=ramp([brass,0xe28335,0xffc04b,pale,0xffedab,0xf0a03b,brass])
const goldleaf=[brass,gold,champagne,pale]
function tine(B,H,d,j){
 const {points,radii,M,N}=crests[j],F=frame(points,d)
 const hornColor=j===0?v=>green(v**.901):v=>green(.362+.638*v)
 const ring=(v,a=0,inflate=0)=>{
    const r=pa(radii,v)*(1+.045*sin(a*7+v*7.4)+.038*sin(a*4-v*2.43))+inflate
    return F(v,a,r,r*.897)
 }
 const geom=surface(N,M,(u,v)=>{
    const a=tau*u
    const tint=hornColor(v).multiplyScalar(.925+.122*sin(7*a+8*v)+.097*cos(a*4+3*v))
    return [...ring(v,a),u,v,tint]
 })
 B.add(weld(geom,N),WHITE)
 const trim=(a,b,k,h)=>{
    const knot=surface(20,6,(u,v)=>{
        const r=h*(.734+.311*sin(PI*v)),q=tau*u+sqr(v)*.11
        return [...ring(lerp(a,b,v),q,r),u,v,k(v)]
    })
    H.add(weld(knot,20),WHITE)
 }
 if(j===0){
    trim(.036,.083,honey,7.511)
    trim(.084,.117,v=>green(.08+.423*sin(PI*v)),6.222)
    trim(.117,.135,honey,5.044)
    trim(.168,.182,glow,2.402)
    trim(.544,.562,glow,2.217)
    trim(.574,.586,honey,1.617)
    for(let k=0;k<10;k++){
       const a=tau*k/10
       const q=ring(.098,a,5.8)
       H.egg(k%2?pale:azure,...q,3.28,4.34,3.36,0,6)
    }
 }
 if(j===1){
    trim(.488,.525,honey,2.321)
    trim(.531,.551,glow,1.577)
 }
 if(j===3)trim(.45,.496,honey,2.973)
 if(j===4)trim(.587,.642,glow,2.105)
 for(let k of j===0?[0,1,2]:j<4?[0,1]:[]){
    const theta=k*tau/3+j*.14
    const pts=Array.from({length:21},(_,i)=>{
       let v=.154+.84*i/20
       return ring(v,theta+v*4.493,.14)
    })
    sweep(H,pts,[1.541,1.45,1.162,.723,.018],[sandal,champagne,gold,pale],.974,5,28,j===1?X:Z)
 }
}
function sqr(a){return a*a}
function pendant(parent,d,palette){
 const p=group(parent,452*d,442,-135)
 p.name='朝露 · 振子'
 const b=new Batch(),f=new Batch()
 for(let i=0;i<8;i++){
    b.ring(i%2?champagne:gold,0,-14-i*9.143,0,5.36,1.197,0,0,i%2?half:0,11,5)
 }
 for(let j of [0,1]){
    const r=j?12.731:16.776
    const c=j?champagne:gold
    const loop=Array.from({length:21},(_,i)=>{
       const a=PI*i/10
       return [r*sin(a)**3,-111+27*cos(a),0]
    })
    sweep(b,loop,[1.27,2.061,2.074,2.24,1.171],[brass,champagne,pale,gold,brass],1,6,31,Z)
 }
 b.egg(deep,0,-111,0,9.142,16.47,9.142,0,11)
 b.egg(leaf,0,-112,0,8.314,14.667,9.723,0,10)
 for(let j of [0,1]){
    b.cyl(gold,0,-84-54*j,0,5.047,9.56,6.11,0,11)
    b.egg(champagne,0,-91-39*j,0,3.106,4.915,3.101,0,7)
 }
 for(let i=0;i<7;i++){
    const x=3.184*sin(tau*i/7),z=3.184*cos(tau*i/7)
    sweep(f,[[x,-143,z],[x*1.22,-158,z],[x*1.814,-188,z*1.764],[x*2.686,-206+4*sin(i*4),z*2.587]],
      [1.728,2.17,2.392,.521],[brass,0xdc5432,0xec7545,0xffc865],.87,5,9,X)
 }
 stamp(p,b,palette.metal,'螺钿与链')
 stamp(p,f,palette.fiber,'流苏')
 return p
}
function bud(b,stem,position,k){
 const [x,y,z]=position
 for(let j=0;j<5;j++){
    const a=tau*j/5+k*.714
    b.egg([0xf29358,0xffce68,0xf77c51][k%3],x+7.47*sin(a),y+7.47*cos(a),z+2.6*sin(a+1.5),
       6.03,8.87,3.943,0,6,.22+.36*sin(a),.084,-a)
 }
 b.egg(pale,x,y,z+4.671,4.541,4.714,4.78,0,7)
 b.egg(gold,x,y,z-3.27,4.37,4.171,4.14,0,6)
}
export function moonAntlers(parent,palette){
 const main=new Batch(),edges=new Batch(),flowers=new Batch()
 const root=group(parent)
 root.name='照月 · 双角'
 for(let d of pair){
    for(let j=0;j<crests.length;j++)tine(main,edges,d,j)
    const twig=side([[342,401,-148],[381,469,-118],[449,507,-91],[474,582,-109]],d)
    sweep(edges,twig,[5.7,4.41,2.28,.071],goldleaf,.93,7,29,Z)
    for(let i=0;i<5;i++){
       const u=.213+i*.193,q=frame(twig,1)(u)
       const g=i%2===0?1:-1,h=(d===1?-3:i)*.086
       const sprig=[q,[q[0]+d*7*g,q[1]+11,q[2]+6],[q[0]+d*21*g,q[1]+23+h,q[2]+4]]
       sweep(edges,sprig,[1.717,1.31,.631],goldleaf,1,5,7,Z)
       bud(flowers,edges,sprig[2],i)
       const pts=[sprig[1],[q[0]+d*8*g,q[1]+34,q[2]+3],[q[0]-d*9*g,q[1]+53,q[2]-1]]
       sweep(main,pts,[1.441,6.113,.021],[deep,leaf,champagne],.29,7,9,X,.34,1)
    }
 }
 stamp(root,main,palette.skin,'温玉角枝')
 stamp(root,edges,palette.metal,'累丝金箍')
 stamp(root,flowers,palette.fiber,'丹桂')
 const bells=pair.map(d=>pendant(root,d,palette))
 return {root,bells,pose(t,pose){
    for(let i=0;i<2;i++){
       const phase=t*4.174+i*.771
       bells[i].rotation.set(.071*sin(phase)-pose.x,.14*sin(t*2.721+i*1.4),.101*cos(phase*1.124)-pose.z,'ZXY')
    }
 }}
}
