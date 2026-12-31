// Each feeler fills an opening in the cheek. The inner rings roll from
// the skin's own parameters into the tangent frame of the moving shaft.
import {T,PI,tau,sin,cos,sqrt,max,min,abs,pow,smooth,lerp,clamp,col,vec,surface,WHITE} from './base'
import {weld} from './craft'
import {pa,ramp} from './carving'
import {flowBeard} from './kuncurrent'
import {surfacePoint as P,rib,seam,colorPlate} from './kunhull'
import {pearl,trail} from './kunrill'
const gilt=ramp([0x281f25,0x654029,0xad6e38,0xf4c27a,0xffdfa7,0x9e612f,0x362724])
const shell=ramp([0x143439,0x258788,0x6db3a5,0xecd18e,0xdba961,0xa1703b,0xf2c77c,0xffe8ad])
const reed=ramp([0xa2b9ad,0x29616e,0x144c69,0x328e90,0x5fa895,0x91dcc3])
const stone=ramp([0x092331,0x156063,0x138580,0x49b48e,0xb0dac0,0xe7ffe2])
const setting=ramp([0x242830,0x875535,0xe5b569,0xffdc9c,0x7e4528,0x393237])
const line=ramp([0x0e243d,0x123a50,0x287080,0x4a9693,0x236473,0x0f3346])
const socketRows=14
function course(points,weights,ratio,d){
 const dir=vec(),core=vec(),E=vec(),D=vec(),tail=vec(),head=vec()
 const curve=new T.CatmullRomCurve3(points.map(a=>vec(...a)),false,'catmullrom',.472),n=points.length-1
 let length=-1,w=0
 function at(h,a,r=null,elliptic=false){
    if(h!==length){
       length=h
       const u=h/n
       curve.getPoint(u,core)
       dir.subVectors(curve.getPoint(min(1,u+.00021),head),curve.getPoint(max(0,u-.00021),tail)).normalize()
       E.set(0,1,0).addScaledVector(dir,-dir.y).normalize()
       D.crossVectors(dir,E).normalize()
       w=max(.0005,pa(weights,u))
    }
    const x=cos(a)*(r??w)
    const z=sin(a)*(r??w)*(r===null||elliptic?ratio:1)
    return [d*(core.x+E.x*x+D.x*z),core.y+E.y*x+D.y*z,core.z+E.z*x+D.z*z]
 }
 return {at,n}
}
export function whisker(d,low){
 const z=low?3.692:3.716,a=seam(z)+(low?.192:-.173),[x,y]=P(z,a)
 const points=low?[[x+.108,y-.014,z+.064],[1.398,-.438,3.817],[1.633,-.467,3.807],
  [1.881,-.594,3.681],[2.151,-.754,3.524],[2.614,-.944,3.172],[2.967,-1.021,2.732],[3.087,-.929,2.416]]:
  [[x+.111,y+.021,z+.063],[1.532,-.164,3.839],[1.711,-.212,3.873],[1.984,-.356,3.796],
  [2.443,-.641,3.489],[2.918,-.846,3.104],[3.317,-.858,2.684],[3.652,-.643,2.361],
  [3.776,-.394,2.289],[3.747,-.264,2.259]]
 const weights=low?[.049,.037,.041,.042,.037,.024,.016,.001]:[.056,.043,.038,.036,.032,.026,.019,.012,.008,.0011]
 return {z,a,...course(points,weights,low?.606:.823,d)}
}
function filament(b,d,low,frame,small,port){
 const {z,a,at,n}=frame,metric=rib(z)[1],dye=low?reed:shell
 const edge=port.boundary,around=edge.length,count=small?45:83
 const ny=low?.066:.055,nz=low?.066:.087
 // Follow radial rays across the original face, then ease into evenly
 // spaced meridians. This keeps corner triangles from turning inside out.
 const samples=edge.map((q,i)=>{
    const step=tau*i/around
    const ray=Math.atan2((q.Z-z)/nz,(a-q.A)*metric/ny)
    return ray+tau*Math.round((step-ray)/tau)
 })
 const g=surface(around,count+socketRows,(u,t,i,j)=>{
    const row=i%around,q=edge[row],v=max(0,(j-socketRows)/count)
    if(!j)return [...q.p,u,t,q.c]
    const s=lerp(samples[row],tau*row/around,smooth(j,3,socketRows-1))
    const bar=sin(8*s+6.7*v+.81*sin(19*v)),span=cos(s),dr=sin(s)
    const tinge=.827+.166*span+.098*dr+.063*bar+.079*cos(4*s+3.17*v)
    const x=sin(PI*clamp(v))
    const tint=dye(v*.83+(low?.076:.138),tinge*(.871+.132*x))
    const line=.56+.126*sin(4.012*v+.962)
    tint.lerp(col(low?0xc7ddae:0xffe5a3),smooth(dr,line,.97)*(.062+.076*cos(6*s+7*v))+.14*pow(abs(span),14))
    if(j>=socketRows)return [...at(n*v,s),u,t,tint]
    const Z=z+dr*nz,A=a-span*ny/metric
    if(j<=4){
       const h=j*.25,L=lerp(q.Z,Z,h),r=lerp(q.A,A,h)
       return [...P(L,d*r,.002*h*h),u,t,colorPlate(L,d*r)]
    }
    const f=(j-4)/(socketRows-4),p=1-f
    const start=P(Z,d*A,.002),cw=P(z+.693*(Z-z),d*(a+.693*(A-a)),.0035)
    const tip=at(0,s),axis=vec(...at(.036,s)).sub(vec(...tip)).normalize().toArray()
    const pos=start.map((v,h)=>v*p*p*p+3*cw[h]*f*p*p+3*(tip[h]-.052*axis[h])*f*f*p+tip[h]*f*f*f)
    const c=colorPlate(Z,d*A).lerp(tint,smooth(f,0,.952))
    return [...pos,u,t,c.multiplyScalar(1+(.08*bar-.066)*sin(PI*f))]
 },d<0)
 weld(g,around)
 const N=g.attributes.normal
 for(let i=0;i<=around;i++)N.setXYZ(i,...edge[i%around].n)
 const base=b.n
 b.edges??=[]
 for(let i=0;i<(around+1)*5;i++)b.edges.push(base+i)
 if(__DEBUG__){
    port.first=base
    port.rows=count+socketRows+1
    b.ranges??={}
    b.ranges[d+':'+Number(low)]=[b.faces,b.faces+g.index.count]
 }
 b.add(g,WHITE)
}
// A fitted, continuous, chased sleeve. Only the two narrow rims have
// polished high spots. There are no overlapping beads behind the stone.
function bracelet(m,l,d,small,frame){
 const {at}=frame
 const C=[
   [1.371,.032,0x222531],[1.385,.049,0x183238],[1.411,.057,0x9a6031],
   [1.458,.068,0xf2c879],[1.475,.069,0xb47935],[1.488,.058,0x422424],
   [1.544,.073,0x875133],[1.573,.084,0xe3a85f],[1.596,.085,0xf5cf85],
   [1.631,.086,0xb77436],[1.652,.079,0x452326],[1.669,.077,0x112635],
   [1.755,.083,0x1b5864],[1.972,.088,0x226169],[2.186,.085,0x1b5964],
   [2.26,.077,0x102536],[2.278,.076,0x432524],[2.297,.082,0xb5753c],
   [2.329,.087,0xf8ce7b],[2.347,.082,0xe8ae5f],[2.382,.07,0x89481f],
   [2.415,.055,0x381e28],[2.432,.064,0xd28d46],[2.456,.06,0xf6ca79],
   [2.489,.047,0xb46e36],[2.502,.029,0x564136]]
 const n=small?24:44
 const sleeve=surface(n,C.length-1,(u,v,i,j)=>{
    const [k,r,color]=C[j],a=tau*u
    const burnish=.95+.089*sin(a*6-.4)+.054*cos(a*23+v*7)
    return [...at(k,a,r),u,v,col(color).multiplyScalar(burnish)]
 },d<0)
 m.add(weld(sleeve,n),WHITE)
 // Around the unmarked side the leaf engraving follows the same bent axis.
 const phase=1.422
 const relief=h=>{
    let q=1
    while(q<C.length-1&&C[q][0]<h)q++
    const [a,x]=C[q-1],[b,y]=C[q]
    return lerp(x,y,(h-a)/(b-a))
 }
 for(let k=1;k<6;k++){
    const a=phase+tau*k/6
    const leaf=surface(4,small?8:14,(u,t)=>{
       const s=2*u-1,z=sin(PI*t)**.816
       const h=1.668+.604*t
       const r=relief(h)-.00042+(.0063-.0055*s*s)*z
       return [...at(h,a+(.236*s+.177)*z,r),u,t,(k%2?gilt:line)(u,.72+.26*z)]
    },d<0)
    m.add(leaf,WHITE)
 }
 const coord=(x,y,r)=>at(1.967+.299*x,phase+.692*y,r)
 const scallop=a=>.032*cos(6*a)-.021*sin(a)
 const rim=[[1.066,.071,.02],[1.054,.086,.24],[1.008,.094,.51],[.973,.095,.679],[.915,.095,.78],[.869,.091,.95],[.814,.09,1]]
 const bezel=surface(n,rim.length-1,(u,v,i,j)=>{
    const [f,h,s]=rim[j],a=tau*u
    const r=f+scallop(a)
    return [...coord(r*cos(a),r*sin(a),h),u,v,setting(s,.811+.164*cos(a*3))]
 },d>0)
 m.add(weld(bezel,n),WHITE)
 const moon=surface(n,small?10:19,(u,v)=>{
    const a=tau*u,x=v*cos(a),y=v*sin(a)
    const r=(.814+scallop(a))*v
    const h=.09+.0331*sqrt(max(0,1-v*v))
    const ray=.032*cos(19*a+v*4)+.024*cos(a*23-.4)
    const shade=.386+.225*(1-v*v)-.17*y+.129*x+ray*v
    const c=stone(shade,.95+.104*cos(5*a)*v)
    c.lerp(col(0xe2f9df),.824*Math.exp(-((x+.318)**2+(y+.476)**2)/.023))
    return [...coord(r*cos(a),r*sin(a),h),u,v,c]
 },d<0)
 m.add(weld(moon,n),WHITE)
 if(!small){
    for(let i=0;i<6;i++){
       const a=i*tau/6
       const pin=surface(4,9,(u,v)=>{
          const wing=sin(PI*v)**.6
          const j=a+.071*(u*2-1)*wing
          const f=1.041-.382*v,r=f+scallop(j)
          const h=.087+.020*v+.0042*wing*(1+sin(PI*u))+.0034*smooth(v,.52,.65)-.008*smooth(v,.81,1)
          return [...coord(r*cos(j),r*sin(j),h),u,v,setting(u)]
       },d>0)
       m.add(pin,WHITE)
    }
    for(let i=0;i<14;i++){
       const a=tau*i/14
       const p=at(2.328,a,.0875)
       m.egg(i%2?0x80441c:0x265b5d,...p,.0042,.0041,.0043,0,7)
    }
 }
 for(const [x,y,r] of [[-.157,-.268,.0065],[.256,.259,.0032]]){
    const s=sqrt(x*x+y*y)
    l.egg(0xb8ead4,...coord(x,y,.09+.0331*sqrt(1-(s/(.814+scallop(Math.atan2(y,x))))**2)),r,r,r,0,small?6:10)
 }
}

export function silkWhiskers(part,d,small,ports){
 const free=part('skin',flowBeard,'含光须'),m=part('metal',flowBeard,'须环'),l=part('star',flowBeard,'须珠')
 const root=part('skin',flowBeard,'须根')
 const upper=whisker(d,false),lower=whisker(d,true)
 filament(free,d,false,upper,small,ports.find(p=>p.d===d&&!p.low))
 bracelet(m,l,d,small,upper)
 filament(free,d,true,lower,small,ports.find(p=>p.d===d&&p.low))
 const orient=upper.a
 for(let k=0;k<4;k++){
    const z=upper.z-.083-.078*k
    const a=orient-.185-.06*sin(k*.763+.49)
    const L=.033-.003*k
    pearl(root,d,z,a,L,L*.72,.0081,0x122d4c,0x589886,small?8:13,5,.001,-.251)
 }
 trail(root,d,[[3.497,orient-.312],[3.615,orient-.299],[3.728,orient-.251],[3.837,orient-.211],[3.929,orient-.101]],
    [.001,.011,.017,.012,.001],.009,4,small?13:22,6,.001)
}
