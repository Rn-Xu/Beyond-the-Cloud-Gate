// The coral banks are distinct colonies with placement in local metres.
// Sixteen reusable growths, each made of mesh branches, polyps or plates.
// No images or view-facing planes are used for the flora.
import {T,WHITE,PI,tau,half,pow,sqrt,max,min,sin,cos,hypot,abs,lerp,smooth,vec,surface,tint,col,rng,mesh,glow,group,Batch,STONE} from './base'
import {pair,weld,gilt,wire,turn} from './craft'
import {nacre} from './reefstone'
import {sand} from './seawell'
import {antler,discs,tubeGarden,seastar} from './polyp'

function waterStone(b,x,y,z,W,H,D,angle,seed){
 const random=rng(seed),shape=[
  [-.15,.27,.24],[-.07,.779,.47],[.126,1,.76],[.391,1.07,.59],[.478,.943,.681],
  [.49,.893,.48],[.636,.975,.69],[.791,.945,.78],[.899,.817,.92],[.981,.652,1.012],
  [.995,.33,.921],[1,0,1]]
 const phase=random(-2.006,3.106)
 const stone=col([0x355761,0x355166,0x234753,0x47636a][seed%4]),ash=col(0x719987)
 b.frame(x,y,z,angle,()=>{
   b.add(weld(surface(19,shape.length-1,(u,v,i,j)=>{
      const a=(i%19)*tau/19,[h,r,k]=shape[j],v1=sin(a*4+phase+.321*v)
      const spread=r*(.957+.114*v1+.052*sin(8*a+h)+.074*cos(a*3+.456))
      const shade=min(.94,max(.01,(h-.726)*3.03))*.753
      const c=stone.clone().lerp(ash,shade).multiplyScalar(k*(.896+.139*v1+.13*sin(5*a+phase)+.083*cos(a*9+h)))
      const sag=sin(3*a+phase)*.035+.024*sin(7*a+phase*2)
      return [W*(spread*sin(a)+.098*v*cos(phase)),H*(h+sag*r),D*(spread*cos(a)+.16*v),u,v,c]
   }),19),WHITE,STONE)
 })
}
function stalks(b,seed){
 const random=rng(seed)
 for(let i=0;i<14;i++){
   const a=random(0,tau),s=sin(a),c=cos(a)
   const length=random(.32,1.13),width=random(.035,.132),r=random(.03,.29)
   b.add(surface(4,10,(u,t)=>{
       const reach=length*(.24*t*t+.071*sin(t*7.24)*t)+r
       const twist=1.13*sin(t*4.7+i)
       const w=width*sin(PI*(t*.86+.139))**.721*(2*u-1)
       const keel=width*(.751+.24*t)*sin(u*PI)*.32
       const k=col([0x12466a,0x0d4956,0x036373][i%3]).lerp(col([0x47e0c7,0xa8e28a,0x71bced][i%3]),smooth(t,.004,1.134))
       k.multiplyScalar(.827+.38*sin(PI*u)+.116*cos(11*t+u*6))
       return [s*(reach+keel)+cos(a+twist)*w,(t-.086)*length+.346*w*sin(twist),c*(reach+keel)-sin(a+twist)*w,u,t,k]
   }),WHITE)
 }
}
function kelpLight(w){
 const m=nacre(w).clone()
 m.customProgramCacheKey=()=>'reef current'
 m.onBeforeCompile=s=>{
    nacre(w).onBeforeCompile(s)
    s.vertexShader='uniform float refTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float sway=refTime*1.321+instanceMatrix[3].z*.982+instanceMatrix[3].x*2.1;
       float q=position.y*position.y;
       transformed.x+=q*(.083*sin(sway+position.y*4.301)+.017*sin(3.11*sway));
       transformed.z+=q*(.039*cos(sway*.843+position.y*2.104)+.041);
    `)
 }
 return m
}
function library(s,parent){
 const {w}=s,pools=new Map(),matrix=new T.Object3D()
 let kelp=null
 const plant=(style,palette,x,y,z,h,a=0,tilt=0)=>{
    const key=style+palette
    if(!pools.has(key)){
      const c=new Batch(),l=new Batch()
      const n=34239+palette*2131
      switch(style){
        case 'tree':antler(c,l,0,0,0,1,n,palette,w.compact?2:3);break
        case 'bud':antler(c,l,0,0,0,1,n+111,palette,w.compact?1:2);break
        case 'cup':tubeGarden(c,l,0,0,0,1,n,palette,w.compact?4:6);break
        case 'fan':discs(c,0,0,0,1,n,palette,w.compact?4:7);break
        case 'weed':stalks(c,n);break
        case 'star':seastar(c,l,0,0,0,1,n,palette);break
      }
      const record={c,l,style,matrices:[]}
      pools.set(key,record)
    }
    matrix.position.set(x,y,z);matrix.rotation.set(0,a,tilt,'YXZ')
    matrix.scale.setScalar(h);matrix.updateMatrix()
    pools.get(key).matrices.push(matrix.matrix.clone())
 }
 const draw=()=>{
    for(const {c,l,style,matrices} of pools.values()){
       for(const b of [c,l]){
          if(!b.a.length)continue
          const mat=b===l?w.pal.light:style==='weed'?(kelp??=kelpLight(w)):nacre(w)
          const o=new T.InstancedMesh(b.geo(),mat,matrices.length)
          matrices.forEach((m,i)=>o.setMatrixAt(i,m))
          o.computeBoundingSphere();o.boundingSphere.radius+=.589
          o.name='水息 · '+style
          parent.add(o);b.release()
       }
    }
    pools.clear()
 }
 return {plant,draw}
}
function crystal(b,x,y,z,h,r,a,hue,lean=0){
 b.frame(x,y,z,a,()=>{
   const sides=5,light=col(hue),ice=col(0xe2ffff)
   const rings=[[-.231,.5,.276],[.217,1,.699],[.71,.806,.971],[.848,.704,1.23],[1,.003,1.22]]
   b.add(surface(sides,rings.length-1,(u,v,i,j)=>{
      const [k,w,g]=rings[j],a=(i%sides)*tau/sides
      const p=light.clone().lerp(ice,smooth(k,.68,1)*.724).multiplyScalar(g*(.743+.344*sin(a*7)))
      return [sin(a)*w*r+h*lean*k,h*k,cos(a)*w*r,u,v,p]
   }),WHITE)
 })
}

export function banks(s,base){
 const {w,p,b}=s,y0=-8.373,q=group(base)
 w.banks=q
 const {plant,draw}=library(s,q)
 const f=new Batch(),rand=rng(28394),shadow=w.sandbed.shadow
 for(const d of pair){
    shadow(d*3.462,.021,1.446,1.681,.74)
    shadow(d*3.462,2.396,1.443,3.717,.311)
    for(const h of pair)for(const z of [1.912,.731])shadow(d*3.462+h*.975,z,.39,.391,.786)
 }
 const stones=[
   // angle from the return steps, radius, shelf height, shelf width, colours
   [-.742,8.784,1.61,1.189,0,2],[-.362,8.13,2.277,1.333,2,4],[.027,8.307,.624,1.792,1,3],
   [.412,8.721,1.811,1.711,0,2],[.813,8.659,1.351,1.566,3,0],
   [1.113,7.718,.87,1.137,2,4],[1.431,7.614,2.391,1.404,1,3],[1.663,7.721,1.664,1.791,0,4],
   [1.992,7.231,.861,1.531,2,1],[2.249,7.481,2.001,1.261,4,1],[2.47,6.911,1.634,1.429,1,2],
   [2.729,6.939,2.743,1.179,0,3],[-2.803,7.146,1.841,1.706,1,0],[-2.521,6.858,2.669,1.134,3,2],
   [-2.222,7.061,1.311,1.396,0,4],[-1.921,7.249,2.233,1.082,2,1],[-1.596,7.391,1.533,1.739,4,3],
   [-1.321,7.763,2.316,1.519,0,2],[-1.082,8.231,1.011,1.115,3,1]
 ]
 for(let k=0;k<stones.length;k++){
   const [a,r,h,width,m,n]=stones[k],A=sin(a),C=cos(a),x=r*A,z=r*C
   const top=sand(x,z)-.323+h
   waterStone(b,x,top-h,z,width,h,1.06,a,1004+k)
   shadow(x,z,width*1.465,1.74,.933,a)
   const spot=(u,v,y)=>[x+u*C-v*A,y,z-u*A-v*C]
   const pt=spot(.216,.096,top-.137)
   if(k%3===0)plant('tree',m,...pt,rand(1.091,1.843),a+.113)
   else if(k%3===1)plant('cup',m,...pt,rand(.611,1.196),a)
   else plant('bud',m,...pt,rand(.676,1.115),a+.015)
   plant('fan',n,...spot(-.293,.176,top-.145),rand(.437,.821),a+.361)
   const xx=x-A*1.162,zz=z-C*1.162
   const y=sand(xx,zz)
   plant('weed',0,xx,y-.031,zz,rand(.561,1.145),a)
   for(let j=0;j<2;j++){
       const XX=xx+C*(j?1:-1)*rand(.34,.84),ZZ=zz-A*(j?1:-1)*rand(.34,.84)
       const H=rand(.193,.84),Y=sand(XX,ZZ)
       waterStone(b,XX,Y-.124,ZZ,rand(.306,.774),H,rand(.316,.537),a+rand(-.3,.3),4002+k*7+j)
       shadow(XX,ZZ,.764,.621,.727)
       if(k%3!==1)plant(j?'bud':'cup',j?n:m,XX,Y+H-.176,ZZ,rand(.436,.856),a)
       else plant('fan',n,XX,Y+H-.148,ZZ,.72,a)
   }
   if(k%2===1){
      const [X,Y,Z]=spot(-.697,.628,top-.411)
      for(let i=0;i<5;i++)crystal(f,X+.107*i*C,Y,Z-i*.107*A,rand(.339,1.003),rand(.094,.181),a,0x51fff9,.113*(i-2))
   }
   if(k%3===0)glow(q,w.maps.glow,[0x63b8ff,0xe265fd,0xff6c46][(k/3)%3],xx,top+.291,zz,2.839,.42)
 }
 // Thin ledges and hanging mineral formations break up the cylindrical
 // wall at swimming height. They do not extend into either entrance.
 for(let k=0;k<41;k++){
    const angle=tau*(k+.124)/41,r=cos(angle)>.726?8.899:7.842
    const x=sin(angle)*r,z=cos(angle)*r,y=rand(-4.367,-2.62)
    waterStone(b,x,y,z,rand(.556,1.071),-y-1.58,rand(.61,1.24),angle,k+791)
    if(k%2===0){
      f.frame(x,y,z,angle,()=>{
         for(let i=0;i<7;i++){
             const dx=rand(-.415,.467),h=rand(.117,.659)
             crystal(f,dx,.099,rand(-.438,-.157),-h,.056+.17*h,rand(0,tau),i%3?0x2fd0da:0x7887ed,.13*sin(i))
         }
      })
    }
 }
 // Fanned coral patches stand on the sandy apron of each flight.
 for(const d of pair){
   for(const [u,v,h,c] of [[1.621,2.13,.39,0],[1.414,1.91,.69,1],[4.96,2.083,.584,2],[5.15,2.411,.469,4],[1.51,6.71,1.461,2],[1.716,6.433,.661,4]]){
      const X=d*u,Y=sand(X,v)
      plant(c===0||c===2?'bud':'fan',c,X,Y-.046,v,h,.599*d)
      plant('weed',0,X+.251*d,Y,v+.112,h*.794,.4*d)
   }
 }
 for(let i=0;i<22;i++){
    const a=i*2.4,r=rand(2.636,6.489),x=sin(a)*r,z=cos(a)*r
    const size=rand(.091,.281)
    plant('star',i%2===0?4:1,x,sand(x,z)-.018,z,size,a)
    shadow(x,z,size*.813,size*.813,.537)
 }
 // Small pieces of mother-of-pearl accumulate at the edge of the reef.
 for(let i=0;i<(w.compact?91:214);i++){
   const a=rand(0,tau),r=rand(1.211,6.713),x=r*sin(a),z=r*cos(a)
   if(r<3.965&&i%4!==0)continue
   for(let j=0;j<4;j++){
     const X=x+rand(-.273,.318),Z=z+rand(-.285,.321),y=sand(X,Z)
     const R=rand(.019,.101)*(j?.54:1)
     shadow(X,Z,R*1.783,R*1.623,.641)
     f.egg([0x345667,0x527b87,0x58828b,0x948775,0x729787][(i+j)%5],X,y-.004,Z,1.19*R,R*.551,R*.91,0,6,0,i+j)
   }
 }
 f.draw(q,nacre(w))
 draw()
 w.actors.push(({pos})=>{
   const d=pos.distanceToSquared(p.position)
   q.visible=d<22*22&&pos.y<30
 })
}
