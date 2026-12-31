import {T,PI,tau,half,sin,cos,sqrt,min,max,abs,pow,exp,clamp,smooth,lerp,vec,col,tint,group,Batch,surface,lit,glow,WHITE} from './base'
import {weld,flourish,leafRelief,pair,turn} from './craft'
import {sweep,side,ramp,Y} from './carving'
import {damascene} from './handcast'

// Low relief is carved directly into the convex face of the disk.
// Profiles are all in the plane of the moon, in units of one radius.
function oval(cx,cy,a,b,angle){
 const c=cos(angle),s=sin(angle)
 return (x,y)=>{
    const dx=x-cx,dy=y-cy
    const u=(dx*c+dy*s)/a,v=(dy*c-dx*s)/b
    return (sqrt(u*u+v*v)-1)*min(a,b)
 }
}
function join(a,b,k){
 const h=max(0,k-abs(a-b))/k
 return min(a,b)-h*h*k*.25
}
const ear=oval(-.136,.501,.303,.073,.872),back=oval(.003,.427,.321,.072,.413)
const inear=oval(-.106,.538,.219,.036,.872),inback=oval(.046,.447,.231,.034,.413)
const brow=oval(-.353,.233,.195,.163,.092),snout=oval(-.504,.212,.101,.082,.147)
const shoulder=oval(-.186,.067,.211,.144,-.927),torso=oval(.078,-.022,.309,.17,-.053)
const haunch=oval(.271,-.053,.179,.197,-.316),thigh=oval(.268,-.164,.156,.098,-.609)
const hock=oval(.444,-.247,.194,.055,-.197),hoof=oval(.655,-.235,.118,.034,.486)
const leg2=oval(.181,-.222,.151,.074,1.061),foot=oval(.044,-.395,.153,.041,.648)
const foreleg=oval(-.361,-.062,.222,.052,.697),paw=oval(-.609,-.177,.134,.034,.078)
const foreleg2=oval(-.237,-.113,.151,.051,1.288),paw2=oval(-.355,-.268,.134,.034,.481)
const tail=oval(.477,.106,.108,.095,.401),eye=oval(-.427,.269,.039,.025,.213)
const cheek=oval(-.42,.196,.082,.036,.177)
const knee=oval(.127,-.327,.086,.045,-.117)
function field(x,y){
 let head=join(brow(x,y),snout(x,y),.052)
 head=join(head,min(ear(x,y),back(x,y)),.026)
 let body=join(shoulder(x,y),torso(x,y),.174)
 const rear=join(join(leg2(x,y),knee(x,y),.033),foot(x,y),.027)
 const high=join(hock(x,y),hoof(x,y),.024)
 const backleg=join(haunch(x,y),join(thigh(x,y),high,.049),.023)
 const fore=join(foreleg(x,y),paw(x,y),.026)
 const reach=join(foreleg2(x,y),paw2(x,y),.036)
 body=join(body,fore,.067)
 body=join(body,reach,.031)
 body=join(body,head,.062)
 body=join(body,backleg,.089)
 body=join(body,rear,.027)
 body=join(body,tail(x,y),.061)
 return body
}
const R=.427
const thickness=r=>.041+.041*(1-r*r)
const gold=0xc58642,edge=0xf8da8f,dark=0x56331f,shadow=0x172334,blue=0x165062
const white=0xf6e8c5,amber=0xe89c4a,ice=0xa8decf
const G=(x,s)=>exp(-((x/s)**2))
function carving(b,small){
 const n=small?90:156
 const g=surface(n,n,(u,v)=>{
    const a=2*u-1,t=2*v-1
    const x=a*sqrt(1-t*t*.5),y=t*sqrt(1-a*a*.5)
    const r=sqrt(x*x+y*y),d=field(x,y)
    const hare=1-smooth(d,-.018,.012)
    const furrow=G(d-.014,.0168)
    const touch=max(0,-d)
    const height=pow(smooth(touch,0,.064),.653)
    const cheeky=G(cheek(x,y),.022)
    const socket=eye(x,y)
    const cut=max(1-smooth(inear(x,y),-.012,.012),1-smooth(inback(x,y),-.012,.012))
    const detail=G(back(x,y),.014)*smooth(x,-.257,-.151)*(1-smooth(y,.551,.721))
    const haunchLine=G(haunch(x,y),.012)*(1-smooth(x,.113,.279))*(1-smooth(y,-.041,.057))
    const seam=G(foreleg(x,y),.011)*smooth(y,-.093,.003)*(1-smooth(x,-.223,-.108))
    const eyeLine=G(socket,.008)
    const low=G(tail(x,y),.016)*smooth(x,.32,.411)
    const engraving=clamp(.73*detail+haunchLine+.842*seam+.84*low)
    const curve=G(y-.13,.203)*G(x+.338,.26)
    const bulge=.011*height+.017*hare+.011*G(d+.137,.083)*hare
    const z=thickness(r)+bulge-.0037*furrow+hare*(.009*curve-.0061*engraving-.007*cut-.0055*eyeLine)
    const C=col(0x344657).lerp(col(0x43827d),.379+.239*y+.209*(1-r))
    C.lerp(col(0xbd873b),.72*furrow)
    C.lerp(col(0xe5c499),.779*hare)
    C.lerp(col(0xfff6d3),hare*(.846+.149*height))
    C.lerp(col(0xcf7c49),.783*cut)
    C.lerp(col(0x875234),.617*engraving)
    C.lerp(col(0x533222),1-smooth(socket,-.001,.013))
    C.lerp(col(0x152331),1-smooth(socket,-.019,0))
    C.lerp(col(0xe29471),.34*cheeky)
    C.multiplyScalar(1-.517*smooth(r,.93,1))
    return [x*R,y*R,z,x,y,C]
 })
 b.add(g,WHITE,1)
 // A matching back and a thick beveled outer grip.
 const m=small?64:112
 const profile=[[0,-.073,blue],[.56,-.061,blue],[.71,-.061,0x2c746e],[.894,-.054,0x104c4b],[.944,-.068,blue],
   [.973,-.064,gold],[1.008,-.045,dark],[1.018,.011,blue],[1.006,.037,gold],[.99,.044,edge],[.984,.044,gold],[.979,.042,shadow]]
 const reverse=surface(m,profile.length-1,(u,v,i,j)=>{
    const [r,h,c]=profile[j],a=tau*(i%m)/m
    return [r*R*sin(a),r*R*cos(a),h,u,v,c]
 },true)
 b.add(weld(reverse,m),WHITE)
}
function chisel(w,strength){
 const mat=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:68,specular:0x434c40})
 mat.name='云母 · 月兔纹璧'
 mat.customProgramCacheKey=()=> 'jade orbit'
 mat.onBeforeCompile=s=>{
    s.uniforms.jadeGrain={value:w.maps.lace}
    s.uniforms.brightness=strength
    s.uniforms.darkness=w.dark
    const vary='varying vec3 relief; varying vec3 disk;\n'
    s.vertexShader=vary+'attribute float atlas;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nrelief=position;disk=vec3(uv,atlas);')
    s.fragmentShader=vary+'uniform float brightness,darkness; uniform sampler2D jadeGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 grit=texture2D(jadeGrain,relief.xy*2.917+relief.z*.346).rgb-.5;
       vec3 cell=texture2D(jadeGrain,relief.xy*.243+grit.yz*.036).rgb-.5;
       float line=relief.y*37.+relief.x*15.+7.41*cell.x+1.364*grit.b;
       float vein=pow(.5+.5*cos(line),5.);
       float dust=.52*grit.r+.18*grit.g+.169*cell.g;
       diffuseColor.rgb*=.931+dust*.796;
       diffuseColor.rgb+=vec3(.041,.089,.069)*vein*(.71+.439*cell.r);
       float ivory=smoothstep(.213,.709,diffuseColor.r);
       float moon=sqrt(max(0.,1.-disk.y*disk.y));
       float cusp=disk.x-cos(1.337+1.869*brightness)*moon;
       float phase=smoothstep(-.007,.074,cusp)*step(.5,disk.z);
       phase=mix(phase,1.,.94*smoothstep(.931,1.,brightness));
       vec3 heart=mix(vec3(.719,.615,.318),vec3(.319,.731,.667),brightness*.741+darkness*.23);
       diffuseColor.rgb=mix(diffuseColor.rgb,heart*(.236+.377*dust+.163*vein),phase*(1.-ivory)*.877);
    `).replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
       float rim=pow(1.-clamp(abs(dot(V,normal)),0.,1.),2.267);
       float sky=smoothstep(-.149,.614,R.y);
       float light=pow(max(0.,dot(R,normalize(vec3(.772,.49,-.68)))),37.);
       outgoingLight*=.694-.237*ivory;
       outgoingLight+=diffuseColor.rgb*(.211+.08*sky+.139*darkness);
       outgoingLight+=vec3(.372,.621,.641)*(.169*rim+.097*sky)+vec3(.768,.823,.687)*.38*light;
       outgoingLight+=heart*phase*(.071+.168*darkness)*(.743+.317*vein+.524*dust)*(1.-ivory);
       outgoingLight+=diffuseColor.rgb*ivory*(.081+.104*phase+.228*darkness);
       #include <opaque_fragment>
    `)
 }
 return mat
}

function setting(rim,small){
 const n=small?68:116
 rim.ring(dark,0,0,.022,.43,.018,0,0,0,n,7)
 rim.ring(gold,0,0,.04,.429,.012,0,0,0,n,8)
 rim.ring(edge,0,0,.049,.423,.004,0,0,0,n,6)
 rim.ring(blue,0,0,.048,.402,.007,0,0,0,n,8)
 rim.ring(gold,0,0,.051,.397,.004,0,0,0,n,6)
 rim.ring(gold,0,0,-.042,.424,.009,0,0,0,n,7)
 rim.ring(edge,0,0,-.065,.351,.006,0,0,0,n,6)
 rim.ring(0x345357,0,0,-.064,.172,.014,0,0,0,60,8)
 for(let i=0;i<56;i++){
    const a=tau*i/56,s=sin(a),c=cos(a)
    rim.egg(i%7===0?ice:gold,.413*s,.413*c,.049,.0036,.0068,.0036,0,6,0,0,-a)
 }
 // A small overlaid cloud below the paws, on both sides of the bezel.
 for(let d of pair){
    const back=(u,v,h)=>[d*(u*.324+.006),-.067+v*.42,-.071-h]
    flourish(rim,back,.007,gold,edge)
    for(let i=0;i<2;i++){
       const k=i?-.399:.221
       const front=(u,v,h)=>{
          const X=d*(.006+.292*u),Y=i?-.264+.157*v-.011*u:.148+.146*v+.047*u
          const r=Math.hypot(X,Y)
          return [X,Y,thickness(r/R)+.0031+h]
       }
       if(i===0&&d<0)continue
       if(i===0)continue
       flourish(rim,front,.0054,gold,edge)
    }
 }
 rim.egg(0x572826,-.43*R,.269*R,.117,.0143,.0091,.00783,0,14,0,0,.215)
 rim.egg(0xfbe5bd,-.44*R,.273*R,.1247,.0032,.0027,.0018,0,8)
}
function astrolabe(orbit,small){
 const n=small?62:96
 orbit.ring(0x815330,0,0,0,.511,.0097,0,0,0,n,7)
 orbit.ring(edge,0,0,.008,.515,.0036,0,0,0,n,5)
 orbit.ring(gold,0,0,-.014,.548,.0063,.013,.029,0,n,6)
 for(let i=0;i<28;i++){
    const a=tau*i/28,s=sin(a),c=cos(a)
    const h=i%7===0
    const r=h?.033:.012
    orbit.rod(i%2===0?edge:gold,[.506*s,.506*c,.0],[.55*s,.55*c,-.017-.015*s],.004,.004,0,5)
    orbit.egg(0x694024,.513*s,.513*c,.003,r*1.176,r*1.176,r*.893,0,h?14:7)
    orbit.egg(h?ice:amber,.513*s,.513*c,r*.51,r,r,r*.762,0,h?14:7)
    if(h)orbit.ring(gold,.513*s,.513*c,.019,r*1.011,.0059,0,0,0,24,7)
 }
}
export function lunarJade(w,parent,energy){
 const plate=group(parent,0,1.703,-.092)
 const b=new Batch(),rim=new Batch(),orbit=new Batch()
 carving(b,w.compact);setting(rim,w.compact);astrolabe(orbit,w.compact)
 const m=damascene(w,energy)
 const face=b.draw(plate,chisel(w,energy))
 face.name='月中影 · 奔兔浮雕'
 const surround=rim.draw(plate,m)
 surround.name='月中影 · 玉璧边框'
 const sky=orbit.draw(plate,m)
 sky.name='月中影 · 浑天仪'
 const halo=glow(plate,w.maps.glow,0xffdc8e,0,0,-.089,1.842,.217)
 const offset=w.dark
 // The setting is fixed on its spindle, so the physical disk can be
 // picked and touched. Only the outer armillary ring turns.
 w.masonry.push(face)
 return (t,a,age)=>{
    sky.rotation.set(.201+.086*cos(t*.78),.174*sin(1.14*t),.179*t+tau*a,'YXZ')
    halo.material.opacity=.121+.021*sin(t*2.18)+.113*a+.066*offset.value+.161*sin(PI*a)
    halo.scale.setScalar(1.647+.357*a+.719*sin(PI*a))
 }
}
