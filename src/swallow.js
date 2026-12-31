// A pair of paper swallows built on flexible spars. Skin coordinates
// are shared by the bamboo frame, the scored lines and the silk painting.
import {T,Batch,group,vec,tint,col,mesh,lit,glow,flat,PI,half,tau,sin,cos,pow,abs,smooth,clamp,min,max,lerp,WHITE,WOOD,surface,canvasMap} from './base'
import {gilt,bronze,wire,pair,teal,turn,flourish,leafRelief,jewel,lotusBoss} from './craft'
import {pa,ramp,sweep,plume,side} from './carving'
const lacquer=0x76221b,verm=0xf24624,jade=0x06a197,cyan=0x6ce6cc,ebony=0x091b30,ink=0x0e2b49,snow=0xffedbf,dawn=0xff9732
const leaf='#ffde8f',night='#07283b',green='#23b5aa',red='#d83625',cream='#fff1cc'
function embroidery(c,W,H){
 c.scale(W/1024,H/512)
 const path=(d,paint=null,h=0,edge=leaf)=>{
    const m=new Path2D(d)
    if(paint){c.fillStyle=paint;c.fill(m)}
    if(h){c.strokeStyle=edge;c.lineWidth=h;c.stroke(m)}
 }
 const ellipse=(x,y,a,b,fill,t=0,stroke=leaf)=>{
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau)
    c.fillStyle=fill;c.fill()
    if(t){c.strokeStyle=stroke;c.lineWidth=t;c.stroke()}
 }
 const g=c.createLinearGradient(0,0,0,512)
 g.addColorStop(0,'#131938');g.addColorStop(.24,'#143656');g.addColorStop(.58,'#047f8e')
 g.addColorStop(.9,'#08c5c2');g.addColorStop(1,'#a2ffca')
 c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(let h=0;h<512;h+=6){
    c.fillStyle=h%12?'#fffcbe0a':'#fffcbe17';c.fillRect(0,h,1024,2)
 }
 // A scalloped lower register painted as nested, tapering flight feathers.
 for(let j=0;j<13;j++){
    c.save()
    c.translate(j*89-88,0)
    path('M-56 213 Q-62 362 56 487 Q55 407 24 226Z',j%2?'#07616b':'#023d55',5)
    path('M-37 247 Q-27 361 44 454 Q28 380 10 331Z',j%2?'#1eaa9c':'#187782',3)
    path('M-23 276 Q-5 344 44 454',null,3)
    for(let k=0;k<5;k++)ellipse(-11+k*9,376+15*k,2.9,4.5,leaf)
    c.restore()
 }
 path('M-22 76 Q377 -36 1073 235 Q622 432 197 238 Z',night,8)
 path('M-13 106 Q417 11 1024 234 Q520 382 196 217 Z',green,4)
 path('M-46 136 Q470 38 1039 241 Q464 157 117 221 Z',night,7)
 path('M1038 0V164 Q835 65 558 53 Q279 33 0 102 V0Z',red,5)
 for(let i=0;i<34;i++){
    const x=i*32,y=33+28*((x-355)/486)**2
    ellipse(x,y,4,6,cream)
 }
 for(let i=0;i<5;i++){
    c.save();c.translate(209+i*148,270+i*8);c.scale(1-.061*i,1)
    path('M-63 -54 Q8 -104 108 -36 Q5 41 -63 -54',i%2?night:'#005974',5)
    ellipse(-13,-46,32,31,red,3)
    ellipse(-12,-44,18,18,night,3)
    ellipse(-17,-49,6,6,cream)
    c.restore()
 }
 // The wing root carries a stylised peony.
 c.save();c.translate(103,225)
 for(let k=0;k<11;k++){
    c.rotate(tau/11)
    path('M0 -26 C-64 -55 -28 -117 0 -123 C28 -117 64 -55 0 -26',k%2?red:'#ff8733',4)
    path('M0 -26 Q-32 -61 0 -107 Q32 -61 0 -26',night,3.5)
    path('M0 -37 Q-6 -53 0 -82',null,3.4)
 }
 ellipse(0,0,44,52,'#772027',5);ellipse(0,0,29,33,green,6)
 c.restore()
 c.fillStyle=leaf;c.fillRect(0,490,1024,7);c.fillStyle=night;c.fillRect(0,499,1024,13)
}
function vane(b,x,y,z,d){
 b.frame(d*x,y,z,0,()=>{
   b.rod(ebony,[0,0,-.023],[0,0,.021],.099,.093,0,32)
   b.ring(gilt,0,0,.021,.089,.009,0,0,0,29,7)
   b.rod(snow,[0,0,.018],[0,0,.031],.082,.074,0,28)
   b.egg(teal,-d*.006,0,.035,.061,.062,.019,0,21)
   b.ring(dawn,-d*.005,.001,.052,.049,.006,0,0,0,26,5)
   b.egg(ebony,-d*.011,.004,.049,.044,.046,.02,0,18)
   b.egg(WHITE,-.023,.018,.068,.011,.013,.005,0,9)
   b.egg(0x4eaaa6,.006,-.018,.068,.006,.005,.003,0,7)
   for(let i=0;i<4;i++){
      let a=.716+i*.309
      const s=sin(a),c=cos(a)
      leafRelief(b,(u,v,h)=>[d*(s*v+u*c),c*v-u*s,.024+h],[0,.096],[0,.146],.012,[gilt,verm,wire],0,6,.006)
   }
 })
}
function head(b){
 // The moulded paper face carries two raised eye sockets and the golden beak.
 b.egg(ebony,0,.218,.039,.292,.236,.117,0,27)
 b.egg(ink,0,.338,.055,.212,.139,.096,0,23)
 for(let d of pair){
    const map=(x,y,h=0)=>[x*d,y,.122+h]
    const brow=(x,y,h=0)=>[x*d,y,.163+h]
    b.egg(verm,d*.134,.194,.124,.151,.153,.051,0,21)
    b.tube(wire,side([[.03,.379,.112],[.092,.459,.092],[.143,.381,.124],[.279,.356,.087],[.326,.391,.052]],d),.008,21,6,.004)
    plume(b,side([[.009,.281,.149],[.094,.37,.163],[.184,.379,.153],[.285,.341,.139],[.339,.414,.078]],d),.046,[wire,cyan,teal,ink], [0,1,0],.282*d,20,.31,9)
    leafRelief(b,brow,[.023,.312],[.278,.389],.021,[teal,cyan,wire],-.027,12,.022)
    vane(b,.128,.207,.162,d)
    leafRelief(b,map,[.051,.109],[.324,.012],.047,[gilt,verm,snow],-.023,12,.017)
    leafRelief(b,map,[.046,.091],[.281,-.048],.037,[wire,teal,jade],.023,11,.008)
    b.tube(ebony,side([[.077,.045,.137],[.212,.015,.129],[.306,.047,.113],[.254,.101,.13],[.239,.066,.157]],d),.012,17,6,.006)
 }
 b.egg(lacquer,0,.104,.173,.06,.089,.029,0,17)
 for(let d of pair)b.add(surface(6,3,(u,v)=>{
    let x=.069*u*(1-v)
    return [d*x,.188-.129*v-.079*u*(1-v),.182+.077*(1-u)*sin(PI*v*.76),u,v,tint(d>0?dawn:wire,.696+.373*sin(v*PI))]
 },d>0),WHITE)
 b.rod(wire,[0,.191,.184],[0,.072,.244],.006,.003,0,6)
 leafRelief(b,(u,v,h)=>[u,v,.146+h],[0,.253],[0,.469],.045,[verm,bronze,wire],0,9,.02)
 jewel(b,0,.341,.185,.036,0xe3272b)
}
function breast(b){
 const P=[[0,-.426,.009],[0,-.318,.019],[0,-.191,.019],[0,-.051,.018],[0,.085,.017]]
 sweep(b,P,[.041,.136,.173,.188,.146],[lacquer,verm,snow,dawn,ebony],.393,25,16,[1,0,0])
 for(let d of pair){
    b.tube(ebony,side([[.153,.018,.065],[.193,-.115,.058],[.114,-.345,.054],[.01,-.433,.01]],d),.022,18,6,.012)
    b.tube(wire,side([[.182,-.116,.059],[.177,-.278,.059],[.08,-.363,.058],[.024,-.391,.064]],d),.008,14,6,.004)
 }
 for(let i=0;i<3;i++){
    let z=.088-i*.004
    b.ring(i===0?gilt:i===1?bronze:teal,0,-.155,z,.131-i*.017,.01)
 }
 b.rod(ink,[0,-.155,.075],[0,-.155,.096],.128,.123,0,22)
 lotusBoss(b,0,-.155,.102,.126,0,10)
 jewel(b,0,-.155,.118,.038,verm)
 for(let d of pair){
    leafRelief(b,(u,v,h)=>[d*u,v,.076+h],[.018,-.279],[.139,-.263],.023,[teal,jade,wire],.027,8,.016)
 }
 const foot=[0,-.392,.057]
 b.egg(gilt,...foot,.041,.036,.026,0,12)
 b.ring(wire,0,-.431,.034,.038,.005,0,0,0,20,5)
 b.rod(verm,[0,-.463,.034],[0,-.583,.034],.018,.028,0,11)
 b.rod(gilt,[0,-.458,.034],[0,-.502,.034],.023,.024,0,11)
 for(let i=-3;i<=3;i++)b.rod(i%2?verm:dawn,[.006*i,-.508,.036],[.009*i,-.621+.009*abs(i),.036],.004,.001,0,5)
}
function wing(d,b,q,fabric){
 const high=[.128,.173,.224,.244,.271,.269,.281,.335,.446,.502]
 const low=[-.148,-.224,-.272,-.318,-.334,-.307,-.259,-.164,.036,.502]
 const M=(u,v,h=0)=>{
    const a=sin(PI*u),t=sin(PI*v),g=1-u**13
    const x=u*1.376+(.112*sin(v*PI)-.07)*a
    const y=lerp(pa(low,u),pa(high,u),v)+.027*cos(tau*6.45*u)*(1-v)**4*a
    const z=-.087*a-.159*pow(u,3)+(.067+.023*cos(13*PI*u))*t*g+h
    return [d*x,y,z]
 }
 const g=surface(72,16,(u,v)=>[...M(u,v),u,v,tint(WHITE,.807+.178*cos(v*6.283)+.06*sin(13*tau*u))],d<0)
 mesh(q,g,fabric)
 for(let [v,h,w,c] of [[0,0,.012,bronze],[1,0,.016,bronze],[.978,.009,.007,wire],[.037,.009,.006,wire],[.895,-.009,.007,gilt],[.813,.004,.005,wire]]){
    b.tube(c,Array.from({length:25},(_,i)=>M(i/24,v,h)),w,48,6,w*.42)
 }
 for(let i=0;i<7;i++){
    const u=(i+.25)/7.4
    b.tube(gilt,[0,.17,.34,.5,.66,.84,1].map(v=>M(u-.044*v,v,-.006)),.007,12,5,.004)
 }
 // A lacquered spur and a curled tip clear the ties of the wing.
 const P=[[.171,.118,.027],[.422,.211,-.033],[.927,.274,-.09],[1.239,.37,-.112],[1.354,.466,-.14]]
 b.tube(gilt,side(P,d),.014,22,6,.005)
 b.tube(verm,side([[1.376,.498,-.158],[1.403,.518,-.154],[1.419,.496,-.143],[1.411,.475,-.134],[1.396,.479,-.127]],d),.008,10,6,.003)
 b.rod(lacquer,[0,-.149,0],[0,.141,0],.029,.03,0,9)
 b.ring(wire,.091*d,.005,.053,.033,.005,0,0,0,16,4)
 for(let i=0;i<4;i++){
    const v=i*.25+.064
    b.egg(jade,...M(.021,v,.006),.019,.022,.013,0,7)
 }
}
function tail(d,b){
 const axis=[0,0,1]
 for(let i=0;i<3;i++){
    const r=i*.114,h=-.052-i*.052
    const P=side([[.012,-.006,h],[.142+r*.143,-.119+r*.051,h],[.343+r*.201,-.233+r*.531,h-.006],[.497+r*.737,-.414+r*.669,h-.017],[.759+r,-.739+r*.833,h-.038]],d)
    const colors=i===0?[wire,verm,verm,dawn,wire]:i===1?[ink,jade,cyan,teal,snow]:[ebony,ink,jade,cyan,gilt]
    sweep(b,P,[.022,.069,.117,.11,.066,.026,.003],colors,.13,11,24,[1,1.172*d,0])
    b.tube(i===0?snow:wire,P.map(([x,y,z])=>[x,y,z+.014]),.007,24,5,.003)
 }
 const path=side([[.026,-.026,.012],[.138,-.205,.013],[.393,-.291,.019],[.454,-.505,.003],[.678,-.768,-.019]],d)
 plume(b,path,.134,[ink,jade,teal,ink,ebony], [1,1.19*d,0],-.174*d,28,.197,10)
 for(let n=0;n<2;n++)b.tube(n?gilt:wire,path.map(([x,y,z],k)=>[x+d*(n?-.038:.039)*sin(PI*k/4),y+(n?-.041:.042)*sin(PI*k/4),z+.022]),.009,22,6,.002)
 b.egg(verm,d*.426,-.428,.036,.063,.08,.013,0,15,0,0,.708*d)
 b.ring(wire,d*.426,-.428,.047,.058,.006,0,0,0,17,5)
 b.egg(ink,d*.426,-.428,.052,.033,.041,.008,0,11)
 b.egg(snow,d*.418,-.412,.063,.012,.01,.009,0,6)
 const P=side([[.032,-.017,-.019],[.109,-.266,-.024],[.249,-.478,-.032],[.416,-.641,-.034],[.427,-.791,-.018]],d)
 plume(b,P,.058,[ink,teal,cyan,bronze,gilt], [1,1.172*d,0],.27*d,22,.253,9)
 b.tube(wire,P,.006,19,5,.005)
 b.egg(gilt,...P.at(-1),.023,.03,.021,0,11)
}
export function paperSwallow(w){
 const art=canvasMap(w.compact?512:1024,w.compact?256:512,embroidery)
 const fabric=lit(WHITE,{map:art,vertexColors:true,side:T.DoubleSide,emissiveMap:art,emissive:0x865435,shininess:14})
 const root=group(),b=new Batch()
 const nodes=[]
 root.name='丹翎鸢'
 for(let d of pair){
    const wingRig=group(root,d*.167,.066,-.026),plumes=group(root,d*.052,-.236,-.007)
    const first=new Batch(),last=new Batch()
    wing(d,first,wingRig,fabric);tail(d,last)
    first.draw(wingRig,w.pal.arch)
    last.draw(plumes,w.pal.arch)
    nodes.push({d,wing:wingRig,tail:plumes})
 }
 // Rear crossbar, two wrapped joints and a silk-covered spine.
 b.rod(0x77471b,[0,-.447,-.062],[0,.398,-.062],.019,.022,WOOD,10)
 b.rod(gilt,[-.224,.073,-.063],[.224,.073,-.063],.022,.021,0,10)
 for(let d of pair)b.rod(verm,[d*.114,.073,-.063],[d*.182,.073,-.063],.028,.027,0,10)
 head(b);breast(b)
 b.draw(root,w.pal.arch)
 return {root,nodes}
}
export function rigFor(source,p){
 const root=source.clone(),nodes=pair.map((d,i)=>({d,wing:root.children[2*i],tail:root.children[2*i+1]}))
 p.add(root)
 function pose(t,fold=0,flutter=.11,turn=0){
   for(const row of nodes){
      const {d,wing,tail}=row
      // Spar axes meet in the bronze shoulder pins on either side.
      const flap=sin(t*3.719+d*.311)
      wing.rotation.set(fold*.277+d*flutter*.137,-turn*.183+d*(fold*.331-flutter*flap),d*(-1.285*fold+.043*flap),'YXZ')
      tail.rotation.set(.07*sin(t*3.456)+.21*fold,.067*d*.631*cos(t*2.993),d*(-.337*fold+.072*cos(t*3.717)+.083*turn),'YXZ')
   }
 }
 return {root,nodes,pose}
}
