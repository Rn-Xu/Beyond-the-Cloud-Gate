// Surface work at arm's length in the Keeper's maple.
// Coordinates are in metres, including the picked fruit and the basket.
import {T,PI,tau,half,sin,cos,abs,min,max,col,tint,rng,vec,lerp,surface,WHITE,GLAZE} from './base'
import {slips} from './keeperink'
import {weld,turn,pair,leafRelief} from './craft'
import {sweep,X} from './carving'

// Anchor every lenticel in a single triangle on the ripe skin. Its
// perimeter tucks inside the triangle and its crown breaks the surface.
// No unconnected spheres above a faceted revolved surface.
function pores(b,skin,columns,rows,seed){
 const picked=seed===9
 const random=rng(picked?247814:15266+seed*812)
 const number=picked?412:seed>=53?118:61
 const p=skin.attributes.position,buffer=[],rgb=[],norm=[],index=[]
 const a=vec(),s=vec(),t=vec(),up=vec(),v=vec(),centre=vec(),dir=vec(),used=new Set()
 for(let k=0;k<number;k++){
    const i=Math.floor(random(0,columns)),j=Math.floor(random(picked?5:3,rows-(picked?7:4))),side=random(0,1)>.5
    const n=j*(columns+1)+i,ref=2*n+Number(side)
    if(used.has(ref))continue
    used.add(ref)
    a.fromBufferAttribute(p,side?n+columns+2:n)
    s.fromBufferAttribute(p,side?n+columns+1:n+1).sub(a)
    t.fromBufferAttribute(p,side?n+1:n+columns+1).sub(a)
    up.crossVectors(s,t)
    const inset=up.length()/(3*max(s.length(),t.length(),s.distanceTo(t)))
    const r=min(inset*.89,random(.00034,.00099))
    if(r<.00023)continue
    centre.copy(a).addScaledVector(s,1/3).addScaledVector(t,1/3)
    up.normalize();s.normalize();v.crossVectors(up,s)
    const pale=random(0,1)<.18
    const fade=col(pale?0xffeb9d:0xa65e26).multiplyScalar(random(.75,1.15)),base=buffer.length/3
    function put(x,y,h,n){
       dir.copy(centre).addScaledVector(s,x).addScaledVector(v,y).addScaledVector(up,h)
       buffer.push(dir.x,dir.y,dir.z)
       norm.push(up.x,up.y,up.z)
       rgb.push(fade.r*n,fade.g*n,fade.b*n)
    }
    put(0,0,min(.00014,r*.21),pale?1:.574)
    for(let f=0;f<6;f++){
       const theta=f*tau/6
       put(r*sin(theta),r*.826*cos(theta),-.000039,.95)
       index.push(base,base+1+(f+1)%6,base+1+f)
    }
 }
 const g=new T.BufferGeometry()
 for(let [name,values]of [['position',buffer],['normal',norm],['color',rgb]])
    g.setAttribute(name,new T.Float32BufferAttribute(values,3))
 g.setIndex(index)
 b.add(g,WHITE)
}

function leaf(b,y,seed){
 const picked=seed===9
 const n=picked?24:12,m=picked?26:14
 const size=picked?1:.738+.108*cos(seed*.87)
 const point=(d,v,lower=false)=>{
    const W=(.839-.128*v)*sin(PI*v)**.77*(1+.033*cos(24*PI*v))
    const side=W*d
    const tip=.0043*v-.012*v*v
    const fold=.0027*W*(1-abs(d))**2
    const soft=.0035*sin(v*6.87)*abs(d)*W
    return [.0091-.073*v*size+.0127*side*size,.069*y+(.015*sin(PI*v)+tip+.0117*side+fold+soft)*size-(lower?.00036*sin(PI*v)**.35:0),
       -.002+(.039*v+.008*sin(4.108*v)+.0164*side)*size]
 }
 const L=surface(n,m,(u,v,i,j)=>{
    // The two faces are joined at the toothed margin.
    const a=tau*u,d=-cos(a)
    const p=point(d,v,i>n/2)
    if(i===0||i===n)p[1]=point(-1,v)[1]
    if(j===0||j===m){
       p[0]+=.00033*d
       p[2]+=.00041*d
    }
    const light=.72+.155*sin(PI*v)+.274*v
    const c=col(i<=n/2?0x577d36:0x566933).lerp(col(0x9eae44),abs(d)**4*.68)
        .multiplyScalar(light*(d<0?.814:1))
    return [...p,u,v,c]
 },true)
 b.add(weld(L,n),WHITE)
 const P=(i,j)=>vec().fromBufferAttribute(L.attributes.position,j*(n+1)+i).toArray()
 const mid=n/4
 for(let j=0;j<m;j++)b.rod(0xadb555,P(mid,j),P(mid,j+1),.000845-.00061*j/m,.000845-.00061*(j+1)/m,0,picked?5:4)
 if(!picked)return
 for(let d of pair)for(let j=3+(d===1?1:0);j<=19;j+=4){
    for(let i=0;i<4;i++){
       const at=q=>P(6+q*d,j+q)
       b.rod(i>2?0x92a547:0xa5b154,at(i),at(i+1),.00032-i*.000042,.00032-(i+1)*.000042,0,4)
    }
 }
}

export function pickedPear(b,x,y,profile,palette,seed=9){
 const held=seed===9,upper=seed>=53
 const n=held?56:upper?32:24,rows=held?39:upper?26:22
 const curve=(j,k)=>{
    const i=Math.floor(j),u=j-i,p=offset=>profile[max(0,min(13,i+offset))][k]
    const a=p(-1),c=p(0),d=p(1),e=p(2)
    return c+.5*u*(d-a+u*(2*a-5*c+4*d-e+u*(3*(c-d)+e-a)))
 }
 const skin=weld(surface(n,rows,(u,v)=>{
    const t=tau*u,j=v*13
    const h=curve(j,0),r=curve(j,1)*x
    const growth=1+.039*cos(5*t+h*6.274)+.021*sin(t*3+.3)
    const width=r*growth
    const shade=i=>col(palette[profile[i][2]])
    const c=shade(Math.floor(j)).lerp(shade(Math.ceil(j)),j%1)
    const warm=(held?.53:.76)*(.5+.5*sin(t+.466+(held?0:seed*.58)))**3*(1-v*.834)
    if(!held){
       c.lerp(col(palette[3]),.23*(.5+.5*cos(t*2+.08*seed)))
       c.multiplyScalar((.729+.271*sin(PI*v*.844))*(1+.045*sin(t*7-v*12)*cos(v*17+seed)))
    }
    c.lerp(col(0xb3541e),warm).lerp(col(0xf8df89),.12*sin(PI*v)**2)
    const catchLight=1+.048*sin(11*t+33*h)*cos(17*t-106*h)+.036*cos(28*t)*cos(18*PI*v)
    return [width*sin(t)+.006*v,h*y+.001*cos(5*t),width*cos(t),u,v,c.multiplyScalar(catchLight)]
 }),n)
 b.add(skin,WHITE);pores(b,skin,n,rows,seed)
 if(!held){
    // A cut stem on the centre pear keeps the second layer seated.
    if(seed===40)return
    sweep(b,[[.006,.049*y,0],[.009,.069*y,-.002],[.022,.082*y,.001],[.023,.092*y,.006]],
       [.00391,.00331,.0026,.0019],[0x4a3520,0x6f5125,0x936128],.862,7,10,X)
    b.egg(0x4e3824,.023,.092*y,.006,.002,.002,.0021,0,6)
    leaf(b,y,seed)
    return
 }
 // A recessed calyx and five dried sepals at the underside.
 b.egg(0x654524,0,-.046*y,0,.0036,.0017,.0033,0,8)
 for(let i=0;i<5;i++){
    const a=.289+tau*i/5
    b.egg(i===2?0x75402a:0x835124,.0042*sin(a),-.0476*y,.0042*cos(a),.00136,.00119,.003,0,7,.27,a,.08)
 }
 sweep(b,[[.006,.049*y,0],[.009,.069*y,-.002],[.022,.082*y,.001],[.023,.092*y,.006]],
    [.0039,.0034,.0024,.0019],[0x554127,0x76542a,0x9b703d],.874,10,17,X)
 b.egg(0x503819,.023,.092*y,.006,.00207,.00147,.002,0,7)
 leaf(b,y,seed)
}

// Each stake has one common winding phase at every height. An even
// number of stakes lets each horizontal ribbon return to the right side.
const stakes=32
export const weaveAt=(height,theta,row=0)=>{
 const r=.152+.079*(height-.023)/.114
 const drift=.057*(height-.023)/.114
 return [r+.00682*cos(theta*(stakes/2)+PI*row),theta+drift]
}
export function willow(b,compact=false,rim=null){
 const honey=0xca8744,tea=0x804629,reed=0xb77538
 b.contact(0,.004,0,.674,.592,.829)
 turn(b,0,0,0,[[.001,.108,0x60402c],[.012,.11,tea],[.028,.171,honey],[.039,.179,reed],
    [.046,.187,0x60402c],[.051,.124,0xcf913f],[.048,.001,0xb6864d]],64)
 for(let k=0;k<stakes;k++){
    const a=tau*k/stakes
    const flutes=compact?6:8
    const rib=surface(flutes,compact?2:3,(u,v)=>{
       const h=.025+.111*v,s=tau*u
       const r=.152+.079*(h-.023)/.114+.00336*cos(s)
       const theta=a+.057*(h-.023)/.114+.0057*sin(s)/r
       const dye=tint(k%3?0xae6639:0x9c6038,(.673+.264*v)*(1+.117*cos(s*3)))
       return [r*sin(theta),h,r*cos(theta),u,v,dye]
    })
    b.add(weld(rib,flutes),WHITE)
 }
 // An eight-point cross section gives each strand a light top bevel,
 // a darker underside and a second, continuous inner face.
 const section=[[-.0056,.0006,.746],[-.0049,.00118,.913],[.00479,.00118,1],
    [.0056,.00049,1.18],[.0056,-.0005,1.142],[.00499,-.00118,.75],
    [-.00487,-.00118,.71],[-.0056,-.0005,.681],[-.0056,.0006,.746]]
 for(let i=0;i<7;i++){
    const y=.0517+.01215*i,n=stakes*(compact?4:6)
    b.add(weld(surface(n,section.length-1,(u,v,k,j)=>{
       const a=tau*u,[z,d,c]=section[j]
       const h=y+z+.00034*sin(4*a+.27*i)
       const [r,t]=weaveAt(h,a,i)
       const light=c*(.887+.135*cos(16*a+PI*i)+.048*sin(5*a+i+.72))
       return [(r+d)*sin(t),h,(r+d)*cos(t),u,v,tint([0xa85d2c,0xc37c36,0xd2944b,0xde9f52][(5*i+1)%4],light)]
    }),n),WHITE)
 }
 // Two supporting hoops and a continuous spiral cane binding.
 if(rim)rim()
 b.ring(0x764125,0,.1276,0,.229,.0062,half,0,0,compact?64:96,compact?6:8)
 b.ring(0xb87433,0,.138,0,.231,.00738,half,0,0,compact?64:96,compact?7:10)
 const wind=64,N=wind*(compact?7:9)
 const wrap=surface(N,compact?5:6,(u,v)=>{
    const theta=tau*u,twist=wind*theta,a=tau*v
    const bend=.00723+.00183*cos(a)
    const r=.231+bend*cos(twist)
    const q=theta+.00177*sin(a)/r
    const h=.138+bend*sin(twist)
    return [r*sin(q),h,r*cos(q),u,v,tint(0xefb965,.922+.12*cos(a))]
 },true)
 b.add(weld(wrap,N),WHITE)
 for(let d of pair){
    const rail=[[d*.211,.125,-.081],[d*.247,.168,-.044],[d*.251,.179,0],[d*.247,.17,.053],[d*.207,.126,.082]]
    sweep(b,rail,[.011,.009,.011,.009,.011],0xa76539,.89,compact?7:10,compact?20:26,X)
    // Branch fibres follow the handle and meet both stakes.
    const runner=rail.map(([x,y,z])=>[x+d*.0078,y+.002,z])
    sweep(b,runner,[.003,.0025,.0028,.0024,.003],0xe2ac62,.85,compact?5:6,compact?16:22,X)
 }
}

// Thrown celadon medicine pot. Pairs are elevation above the foot and
// ring radius. Small changes of curvature at the foot, shoulder and lid
// keep their shadows separate. The body has a fired-stoneware underside.
export const potProfile=[
 [-.0014,.078,0x472d20],[.0001,.084,0x6a4231],[.006,.086,0x895f45],[.011,.087,0x563e32],
 [.014,.083,0x444035],[.018,.096,0x344641],[.024,.105,0x40645d],
 [.036,.115,0x467264],[.046,.126,0x528172],[.064,.141,0x73987d],
 [.074,.146,0x3b655c],[.077,.1475,0x92ac93],[.081,.149,0x507768],
 [.089,.151,0x678c78],[.11,.1545,0x69927f],[.131,.155,0x6c9988],
 [.154,.153,0x6b9a89],[.174,.148,0x74a08d],[.192,.142,0x87ad98],
 [.198,.14,0x50766c],[.203,.137,0x93b3a1],[.211,.131,0x8bb49c],
 [.22,.121,0x84a08a],[.23,.112,0x6d826d],[.236,.108,0x36433a],
 [.241,.109,0x6d694c],[.245,.12,0xa99b66],[.25,.123,0x95b198],
 [.255,.122,0xa6bea4],[.261,.117,0x678f7a],[.265,.109,0x445a50],
 [.269,.108,0x403b2e],[.272,.116,0x36352f],[.277,.125,0x8d6549],
 [.281,.13,0xc69363],[.285,.129,0xb4bd99],[.288,.126,0x8da68c],
 [.292,.124,0x72917d],[.298,.119,0x81a589],[.306,.111,0x85ab99],
 [.309,.105,0x57816e],[.314,.095,0x739b84],[.319,.082,0x83ac95],
 [.323,.069,0x90b29e],[.327,.05,0xacb998],[.329,.041,0x8da693],
 [.331,.036,0x486856],[.335,.026,0x514637],[.338,.025,0x795635],
 [.342,.026,0x5f442d],[.346,.035,0x8c5b39],[.352,.04,0xb4793a],
 [.359,.039,0x925632],[.365,.036,0x73412e],[.369,.034,0x633921],
 [.378,.024,0xae6541],[.382,.011,0xc79a57],[.383,.0006,0x754428]]
const potSlices=64,foot=.252
export function potSkin(h,a){
 const i=potProfile.findIndex((p,i)=>i>0&&p[0]>=h)
 if(i<1)throw Error('Pot meridian')
 const [y,r]=potProfile[i-1],[z,s]=potProfile[i],step=tau/potSlices
 // Correct for chord sagitta on the actual lathed polygon.
 const delta=a-step*(Math.floor(a/step)+.5)
 return lerp(r,s,(h-y)/(z-y))*cos(.5*step)/cos(delta)
}
function glaze(b){
 const g=surface(potSlices,potProfile.length-1,(u,v,i,j)=>{
    const a=tau*u,[y,r,clay]=potProfile[j]
    const mottled=sin(7*a+274*y)*cos(13*a-106*y)
    const ash=.5+.5*sin(3*a+.63*sin(7*a)+48*y)
    const dye=col(clay)
    if(y>.018&&y<.331){
       dye.lerp(col(0x235e57),.152*ash*ash)
       dye.multiplyScalar(.967+.054*mottled+.034*sin(26*a+912*y)+.037*sin(518*y))
       if(y>.075&&y<.201)dye.multiplyScalar(1-.198*Math.pow(abs(sin(a)),36))
    }else if(y>.341){
       dye.multiplyScalar(.835+.165*cos(10*a))
    }
    const width=y>.341&&y<.381?r*(1+.046*cos(10*a)):r
    return [width*sin(a),y+foot,width*cos(a),u,v,dye]
 })
 b.add(weld(g,potSlices),WHITE,GLAZE)
}
export function crock(b){
 glaze(b)
 for(let j=0;j<8;j++){
    const a=tau*(j+.5)/8
    const map=(u,y,d)=>{
       const t=a+u,h=.083+y*.108
       const r=potSkin(h,t)+d-.00038
       return [r*sin(t),foot+h,r*cos(t)]
    }
    for(let d of pair)leafRelief(b,map,[0,.102],[d*.336,.927],.082,[0x366158,0x244d47,0xa3b98a],-.071*d,16,.00323)
    const stem=[]
    for(let k=0;k<=15;k++)stem.push(map(0,.082+k*.051,.00046))
    sweep(b,stem,[.00164,.00097],0x95b584,.88,6,15,[0,0,1])
 }
 for(let [h,thick,c]of [[.019,.0021,0x815735],[.077,.00161,0xa8baa0],
    [.198,.0016,0x456f63],[.273,.00237,0x47382a],[.28,.00163,0xd9b679],
    [.312,.00144,0x456e6c],[.337,.0022,0x855832]])
     b.ring(c,0,foot+h,0,potSkin(h,0)-.00019,thick,half,0,0,64,6)
 // Two flat iron rests bridge the sloping supports inside the burner.
 // The foot ring meets both rests at four points.
 for(let d of pair)b.box(0x462f25,0,foot-.007,d*.057,.316,.014,.02)
 // Paired loop handles with flared roots in the mother clay and a
 // raised strand on the face. Interior stays open all the way through.
 for(let d of pair){
    const rail=[[.141,.116],[.161,.105],[.194,.114],[.219,.148],[.227,.179],
       [.215,.202],[.179,.208],[.146,.197],[.126,.192]].map(([x,y])=>[d*x,y+foot,0])
    const section=[.024,.018,.012,.0103,.0114,.014,.0128,.017,.023]
    const dye=(t,x,y)=>col(0x3e695d).lerp(col(0xa6bca0),.19+.38*x*x+.187*cos(3*tau*t)).multiplyScalar(.86+.11*y+.04*sin(13*t))
    sweep(b,rail,section,dye,.78,14,36,[0,0,1])
 }
 for(let d of pair){
    const rail=[[.146,.109,.01],[.16,.105,.0165],[.194,.114,.0115],[.219,.148,.0094],
       [.227,.179,.0106],[.215,.202,.0134],[.179,.208,.0121],[.146,.197,.015],[.128,.191,.012]]
       .map(([x,y,z])=>[x*d,y+foot,z])
    sweep(b,rail,[.00157,.0021,.00173,.00219,.0028,.0023,.00174,.0021,.00168],
       [0x55735e,0xa0af88,0xb7be8a,0x8aa77e,0x668076],1,6,36,[0,0,1])
 }
 // Everted vent collar and dark throat on the lid.
 b.ring(0xb9be92,0,foot+.324,.066,.00633,.00182,half-.229,0,0,24,8)
 b.egg(0x25392e,0,foot+.3237,.066,.00558,.00081,.00548,0,14,.226,0,0)
 // Incised paired sepals follow the sloping lid, leaving a free vent.
 for(let i=0;i<10;i++){
   const a=tau*(i+.5)/10
   const map=(u,v,d)=>{
      const t=a+u,h=.298+v*.03,r=potSkin(h,t)+d*1.5-.0012
      return [r*sin(t),foot+h+d*.69,r*cos(t)]
   }
   for(const d of pair)leafRelief(b,map,[0,.001],[d*.189,.947],.063,
      [0x5c8572,0x4a6c60,0xb8c29f],-.081*d,14,.00221)
 }
}

// The apothecary drawers and these caddies use the same ink and paper.
// The card wraps the fired cylinder. A little cut edge meets the glaze
// on all four sides instead of a floating flat rectangle.
export function caddy(b,h,color,index,compact=false){
 const R=.373*h,n=compact?24:36
 b.contact?.(0,.005,0,3.118*R,3.461*R,.713)
 const body=col(color),foot=body.clone().multiplyScalar(.31)
 const ivory=body.clone().lerp(col(0xfce3b0),.187)
 const light=body.clone().lerp(col(0xd9e1ce),.391)
 const brass=index%2?0xbc925b:0x9e723f
 const section=[[0,.646,0x664431],[.034,.666,0x795543],[.047,.599,foot],[.068,.644,foot],
     [.122,.823,body],[.197,.928,body],[.261,.977,ivory],[.289,.989,foot],
     [.301,.995,light],[.317,1,body],[.41,1,ivory],[.532,1,light],[.588,1,light],
     [.603,.997,foot],[.616,.982,ivory],[.65,.944,ivory],[.688,.853,body],
     [.717,.703,foot],[.728,.602,foot],[.748,.59,body],[.76,.67,ivory],
     [.792,.667,light],[.808,.631,foot],[.81,.008,foot]]
 const jar=surface(n,section.length-1,(u,v,i,j)=>{
    const [y,r,c]=section[j],t=tau*u
    const dye=(typeof c==='number'?col(c):c.clone()).multiplyScalar(.956+.087*sin(5*t-3*y+index)*cos(11*t+29*y)+.039*sin(257*y))
    return [R*r*sin(t),y*h,R*r*cos(t),u,v,dye]
 })
 b.add(weld(jar,n),WHITE,GLAZE)
 const walnut=index%3===0?0x754327:index%2?0x60352a:0x522f26
 // Plug, rolled collar, raised cover and a small carved finial.
 turn(b,0,0,0,[[.796,.593,0x4e2e23],[.824,.626,walnut],[.835,.687,0x955930],
    [.858,.706,walnut],[.883,.68,walnut],[.892,.623,0x3e2521],[.902,.682,brass],
    [.915,.679,0xa47341],[.93,.594,walnut],[.94,.203,0x4b2d23],[.955,.14,walnut],
    [.973,.196,0x95643b],[.993,.157,brass],[.998,.007,0x6f4126]]
    .map(([y,r,c])=>[h*y,R*r,c]),compact?18:28)
 for(let [y,r,c]of [[.286,.986,0x664939],[.603,.997,brass],[.753,.619,0x614432]])
   b.ring(c,0,h*y,0,r*R,.00694*h,half,0,0,n,compact?4:6)
 const extent=(n===24?3:4)*tau/n
 const point=(u,v,d)=>{
    const t=lerp(-extent,extent,u)
    const step=tau/n
    const delta=t-step*(Math.floor(t/step)+.5)
    const r=R*cos(step*.5)/cos(delta)+d
    return [r*sin(t),h*(.334+v*.235),r*cos(t)]
 }
 const across=index%6,down=Math.floor(index/6)
 const mul=n===24?3:4,segments=mul*2
 const at=(u,v,d)=>point(u,v,d)
 b.add(surface(segments,2,(u,v)=>[...at(u,v,.0013),
    (across+.013+.974*u)/6,1-(963+144*down+139*(1-v))/1536]),WHITE,slips)
 for(let s of [0,1]){
    const thick=v=>lerp(-.00051,.0013,v)
    b.add(surface(segments,1,(u,v)=>at(u,s,thick(v)),s===1),0x9e7247)
    b.add(surface(1,2,(u,v)=>at(s,v,thick(u)),s===1),0xcdab75)
 }
}
