// 迎客松 · the slender, wind-blown northern sentinel of the autumn path.
import {T,vec,group,PI,tau,half,sin,cos,hypot,smooth,abs,min,max,floor,lerp,col,tint,rng,Batch,surface,WHITE,LEAF,STONE} from './base'
import {stem} from './bough'
import {herbarium,rib,fern,broadleaf,starflower} from './herbarium'
import {pair,weld,turn} from './craft'
import {agate} from './agate'
import {walkmesh} from './valleystone'

// Only the top fifty centimetres or so have uniform relief. Calculate
// the root height on this device's actual (15 or 25 sector) summit.
function shoulder(s){
 const g=s.w.pinePass,ind=g.index.array,p=g.attributes.position,O=s.p.position
 const A=vec(),B=vec(),C=vec(),list=[]
 for(let i=0;i<ind.length;i+=3){
    A.fromBufferAttribute(p,ind[i]).sub(O)
    B.fromBufferAttribute(p,ind[i+1]).sub(O)
    C.fromBufferAttribute(p,ind[i+2]).sub(O)
    if(max(A.y,B.y,C.y)<-1.461)continue
    B.sub(A);C.sub(A)
    const det=B.x*C.z-B.z*C.x
    if(det<-.00003)list.push([A.x,A.z,A.y,C.z/det,-C.x/det,-B.z/det,B.x/det,B.y,C.y])
 }
 return (x,z)=>{
    let y=-16
    for(let [X,Z,h,U,V,S,T,m,n] of list){
       const u=(x-X)*U+(z-Z)*V,v=(x-X)*S+(z-Z)*T
       if(u>=-.0000001&&v>=-.0000001&&u+v<=1.0000001)y=max(y,h+u*m+v*n)
    }
    return y
 }
}
const twig={name:'涧口 · 松针',distance:15.4,full:.26,make(b,small){
 const roll=rng(7071),n=small?11:24
 for(let i=0;i<n;i++){
    const a=i*2.3997,x=sin(a),z=cos(a)
    const dx=roll(.239,.668),dy=roll(.248,.75)
    const p=[.038*x,.061*(i%3),.038*z],q=[dx*x,dy,.237+dx*z]
    const hue=i%2?[0x19342c,0x42744a,0x879c4c]:[0x1d4039,0x215c43,0x4d915c]
    rib(b,p,q,roll(.019,.041),hue,small?2:3,.126,.224,[x,0,z])
 }
}}
const madder=0xba492c,russet=0x722a23,brass=0xbf8942,pewter=0x385551,white=0xf3d092
// The mouth continues to an inner wall and a free-hanging physical tongue.
// Only the rings of the upper bearing are fixed to the tree.
function windbell(s,p,scale,seed){
 const {b,w}=s,f=b.detail,q=group(s.p,...p),rng0=rng(seed)
 q.name='听松 · 风铎'
 const [x,y,z]=p
 f.ring(russet,x,y,z,.074*scale,.013*scale,0,0,0,14,6)
 const bell=group(q,0,-.061*scale,0),piece=new Batch()
 bell.scale.setScalar(scale)
 piece.ring(brass,0,-.022,0,.027,.005,0,half,0,10,5)
 const size=.088
 piece.rod(madder,[0,-.027,0],[0,-.225,0],.007,.005,0,7)
 for(let i=0;i<3;i++)piece.egg(i===1?0x33816e:brass,0,-.067-i*.031,0,.015,.018,.015,0,10)
 piece.ring(brass,0,-.233,0,.023,.005,0,0,0,10,5)
 const H=-.253,brassEdge=piece.n
 const curve=[[-.149,.81,pewter],[-.166,1.261,brass],[-.16,1.417,white],[-.149,1.416,brass],[-.141,1.217,pewter],
    [-.131,1.188,brass],[-.126,1.061,pewter],[-.116,.984,pewter],[-.063,.934,0x436454],
    [-.055,.965,brass],[-.048,.933,brass],[-.041,.801,pewter],[-.021,.647,0x517a62],
    [-.008,.377,brass],[0,.223,brass],[.005,.091,white]]
 // Winding ascends the outer lip. Inner cone is wound inside out.
 const lip=(a,v,k)=>k<7?.049*sin(a*6+.2):.021*cos(a*6)
 turn(piece,0,H,0,curve.map(([h,r,c])=>[h,r*size,c]),24,lip)
 turn(piece,0,H,0,[[-.04,.009,0x373226],[-.063,.064,0x513b2b],[-.122,.073,0x765132],[-.149,.81*size,pewter]],14)
 for(let i=0;i<9;i++){
    const a=i*tau/9
    piece.frame(0,H,0,a,()=>{
       // Raised scrollwork: chased vines spring from the band at two
       // heights and curl into a ridge on either side of the jade bead.
       for(let d of pair){
          const pts=[[.001*d,-.103,.085],[.019*d,-.109,.081],[.028*d,-.092,.079],[.017*d,-.078,.081],[.014*d,-.088,.083]]
          piece.tube(0xa27439,pts,.0023,10,5,.0012)
       }
       piece.egg(brass,0,-.088,.082,.009,.015,.007,0,10)
       piece.egg(i%3?0x39826f:0xbad295,0,-.089,.088,.0051,.008,.0036,0,9)
       piece.egg(brass,.028,-.117,.087,.003,.003,.003,0,7)
    })
 }
 piece.code.fill(26,brassEdge,piece.n)
 const tongue=group(bell,0,H-.071,0),clapper=new Batch()
 clapper.cyl(russet,0,-.074,0,.005,.163,.005,0,6)
 clapper.egg(brass,0,-.102,0,.029,.024,.029,0,12)
 clapper.ring(white,0,-.16,0,.022,.004,0,half,0,12,5)
 // Kingfisher knot and a narrow silk windcatcher. An overlapping cut
 // separates the two swallow-tail points at the end of the fabric.
 clapper.egg(0x29736e,0,-.184,0,.018,.029,.016,0,11)
 for(let d of pair){
    const g=surface(9,33,(u,v)=>{
       const a=v*5.321+seed,v0=u*.5+(d>0?.5:0),k=v0*2-1
       const L=.439+.082*abs(k)
       const P=-.203-v*L
       const R=sin(v*PI)*.018+.038*smooth(v,0,.119)+.004
       const cross=abs(v-.151)<.014||abs(v-.786)<.015
       const c=abs(k)>.91||cross?0xdca657:abs(k)<.135?0xc64b36:0x983324
       const A=.691+v*1.26+.171*cos(k*6.+13*v)
       return [k*R*cos(A)+.087*v*v,P,k*R*sin(A)+.047*sin(a)*v+.0026*cos(k*4-v*7.421),.286*v0,1.581*v,tint(c,.773+.217*cos(k*3.741+a))]
    })
    clapper.add(g,WHITE,16)
 }
 const body=piece.draw(bell,w.pal.arch),tail=clapper.draw(tongue,w.pal.arch)
 body.name='六瓣风铎';tail.name='翡翠锁与燕尾结'
 const phi=rng0(0,tau)
 const at=vec(...p).add(s.p.position)
 w.actors.push(({pos,t})=>{
    const d=pos.distanceToSquared(at)
    q.visible=d<65*65
    if(!q.visible)return
    const breeze=sin(t*1.566+phi)*.098+sin(t*2.132+.63*phi)*.044
    const impulse=smooth(10-d,0,10)
    const sway=sin(t*3.215+phi)*(.054+impulse*.12)
    bell.rotation.z=breeze+.059
    bell.rotation.x=.054*cos(t*1.912+phi)
    bell.rotation.y=phi+.25*sin(1.363*t)
    tongue.rotation.z=.139+1.81*breeze+sway
    tongue.rotation.x=.082*sin(t*3.134+phi)
    tongue.rotation.y=sin(t*1.289+phi)*.348
 })
}
export function passPine(s){
 const {b,w,t}=s,m=b.detail
 const top=shoulder(s)
 const x=26.708,z=1.323,y=top(x,z),earth=0x84634c,roll=rng(81304),plants=herbarium(s)
 // Lift the crown over the sword's launch arc. Keep the small
 // outward boughs and hanging chime at a human viewing height.
 const P=([dx,dy,dz])=>{
    const crown=1.237*smooth(dy,1.803,2.661)*(.972+.19*smooth(-dz,.23,1.112))
    return [x+dx,y+dy+crown,z+dz]
 }
 const shaft=[[.051,-.268,.011],[0,.072,.0],[-.134,.408,.12],[.031,.712,.201],[.25,1.067,.418],
   [.32,1.492,.384],[.213,1.806,.127],[.153,2.236,-.331],[.206,2.561,-1.021],[.48,2.658,-1.233],
   [.338,2.943,-1.423],[.069,3.287,-1.329],[-.131,3.533,-1.666],[.044,3.744,-2.012],[.147,4.14,-2.172],[.21,4.261,-2.836]]
 const trunk=stem(b,shaft.map(P),.315,.03,earth,72,22,8450,.96)
 for(let i=0;i<13;i++){
    const a=i*2.4,l=roll(.73,1.406),width=roll(.041,.12)
    const root=[trunk.near(P([0,.251,0]))]
    for(let j=1;j<=6;j++){
       const u=j/6,v=a+.297*sin(u*7.563+i)
       const X=x+sin(v)*l*u,Z=z+cos(v)*l*u
       root.push([X,top(X,Z)+.133*(1-u)**2-.125*u**7,Z])
    }
    stem(i%2?m:b,root,width,.014,earth,12,8,61254+343*i,.527)
 }
 const limbs=[
   [5,[-.214,1.363,.952],[-.793,1.268,1.821],[-1.996,1.664,2.147],1.56],
   [4,[.664,.932,.779],[1.213,1.078,1.182],[1.93,1.438,1.064],1.213],
   [6,[-.307,1.862,-.131],[-.994,1.964,-.283],[-1.834,2.103,-.354],1.093],
   [8,[.621,2.417,-1.884],[1.307,2.747,-2.99],[1.264,3.041,-4.026],1.664],
   [9,[-.116,2.698,-2.043],[-.812,2.834,-2.559],[-1.291,3.031,-3.447],1.319],
   [10,[.681,2.769,-.742],[.914,2.834,.508],[1.496,3.121,1.683],1.635],
   [10,[-.304,3.004,-.932],[-.813,3.284,-.591],[-1.836,3.533,-.132],1.358],
   [12,[.507,3.483,-2.39],[.681,3.604,-3.172],[.784,3.819,-4.237],1.46],
   [13,[-.643,3.696,-2.362],[-1.297,3.949,-2.673],[-2.097,4.19,-2.319],1.319],
   [14,[.313,4.022,-1.634],[.32,4.328,-.632],[.613,4.561,.064],1.356],
   [15,[-.118,4.447,-3.079],[-.389,4.558,-3.321],[-.564,4.771,-3.659],1.239]]
 let primary
 for(let [k,[idx,elbow,knee,tip,L]] of limbs.entries()){
    const root=trunk.near(P(shaft[idx]))
    const branch=stem(b,[root,P(elbow),P(knee),P(tip)],.108-k*.006,.019,earth,27,10,17738+k,.42)
    if(k===2)primary=branch
    const count=w.compact?7:10
    for(let i=0;i<count;i++){
       const a=i*2.399+.793*k
       const D=i?L*roll(.331,.834):0
       const from=branch.along(i?roll(.322,.947):.977)
       const goal=P(tip)
       const X=goal[0]+D*cos(a),Z=goal[2]+D*sin(a),Y=goal[1]+roll(.071,.467)
       const end=[X,Y,Z]
       const mid=end.map((p,j)=>lerp(from[j],p,.619))
       mid[1]-=.127*L
       stem(i%4?m:b,[from,mid,end],.0232,.004,earth,7,5,737+k*13+i,.415)
       const R=L*roll(.626,1.17),H=R*roll(.311,.523)
       const c=tint(i%3===0?0xaabd7f:i%3===1?0x89ac84:0x7daa94,roll(.618,.938))
       const phi=a+.41*roll(-.628,1.373)
       for(let j=0;j<3;j++)t.plane(c,X,Y+.031*j,Z,R,H,LEAF,j===2?-1.163:roll(-.433,.252),phi+j*1.189,.121*sin(a+j),1,1,j===2)
       if(k<5&&i%2===0){
          plants.place(twig,vec(...end),roll(.381,.569),a,0xfdf9cf,.13+i*.015)
          plants.place(twig,vec(...mid),roll(.287,.395),a+1.72,0xe1e7a9,.23)
       }
    }
 }
 windbell(s,primary.along(.696),1.085,308)
 const shelf=new Batch()
 for(let [i,[u,v,r]] of [[24.926,-2.86,.57],[25.295,-2.744,.373],[27.82,-3.04,.472],[26.31,2.706,.713],[26.867,2.312,.424],[25.92,2.133,.446],[28.025,.494,.486]].entries()){
    const h=top(u,v)
    agate(shelf,u,h+r*.71,v,r,r*.815,r*1.31,230832+i,2,i*1.316,.841)
    for(let k=0;k<8;k++){
       const X=u+cos(k*2.4)*r*.872,Z=v+sin(k*2.4)*r*.812
       const y0=top(X,Z)
       if(y0<-.761)continue
       plants.place(k%2?fern:broadleaf,vec(X,y0-.028,Z),roll(.144,.36),k*2.4+u,0xf7dda7)
    }
 }
 for(let i=0;i<42;i++){
    const a=i*2.399,r=roll(.409,1.544),X=x+r*sin(a),Z=z+r*cos(a),h=top(X,Z)
    if(Z<-.076||h<-.512)continue
    plants.place(i%3?broadleaf:fern,vec(X,h-.023,Z),roll(.159,.348),a,0xf7d499)
    if(i%3===1){
       const stem=vec(X,h+.176,Z+.037)
       m.rod(0x634822,[X,h-.011,Z],stem,.007,.004,0,4)
       plants.place(starflower,stem,roll(.067,.097),a,0xff9352)
    }
 }
 walkmesh(s,shelf,'听松 · 风磨石')
 if(__DEBUG__)s.pass={top,shaft,y,branch:primary.along(.696),limbs}
}
