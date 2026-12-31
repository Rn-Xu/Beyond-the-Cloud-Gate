// The round window is an entrance to a little aquarium. Its water has a
// thin moving meniscus, a Fresnel edge and the reflected cabin lattice.
import {T,Batch,group,mesh,vec,col,lit,flat,glow,shader,tint,rng,PI,half,tau,cos,sin,lerp,clamp,smooth,abs,min,max,WOOD,WHITE} from './base'
import {pair,teal,gilt,wire,turn,bronze,leafRelief,flourish,lotusBoss} from './craft'
import {sweep,X,Y,plume} from './carving'
import {penumbra} from './penumbra'
import {plaque} from './insignia'
import {navy,ebony,green,kingfisher,ash,red,timber,pine,ivory,sun,cyan} from './boatyard'
import {cabinZ} from './boatcabin'
import {specimen,fauna,cloudKey} from './bestiary'
import {point} from './interest'

const seal=0xce4221,ink=0x111c32,pale=0x90f2e7,jade=0x308379
const rise=.705,sea=.371
const readings=[-1.324,-.748,.748,1.324]
function water(w,p){
 const g=new T.SphereGeometry(sea,52,36)
 const shell=mesh(p,g,shader({
   side:T.FrontSide,transparent:true,depthWrite:false,
   uniforms:{t:w.time,night:w.dark},
   vertexShader:`
   uniform float t;
   varying vec3 n,eye,v;
   void main(){
     vec3 p = position;
     float w = sin(19.78*p.x+2.55*t+6.03*p.z) + .52*cos(24.6*p.y+12.3*p.x+2.1*t);
     p += normal*(w*.00312);
     vec4 q = modelViewMatrix*vec4(p,1.);
     n=normalMatrix*normal;
     eye=-q.xyz;
     v=normal;
     gl_Position=projectionMatrix*q;
   }`,
   fragmentShader:`
   uniform float t,night;
   varying vec3 n,eye,v;
   void main(){
     vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
     float d=clamp(1.-dot(N,V),.0,1.);
     float rim=pow(d,2.42);
     float w=v.y+.044*sin(4.9*v.x+2.3*t)+.031*cos(8.1*v.z+2.34*t);
     float haze=.5+.5*sin(w*19.2+v.x*5.31+.85*t+cos(t+7.*v.z));
     float crest=smoothstep(.889,1.,haze)*pow(abs(w),1.8);
     vec3 dye=mix(vec3(.012,.306,.387),vec3(.028,.758,.812),.38+.475*v.y+.24*haze);
     float edge=smoothstep(.76,.981,d);
     float catchlight=pow(max(0.,dot(R,normalize(vec3(-.661,.707,.36)))),42.);
     float lattice = (1.-smoothstep(.43,.46,abs(R.x+.38)))*(1.-smoothstep(.249,.36,abs(R.y-.591)))*step(-.12,R.z);
     vec2 pane=fract((R.xy-.134)*vec2(5.21,4.67));
     float bars=step(.129,pane.x)*step(.113,pane.y);
     float window=lattice*bars*.169*smoothstep(.23,.79,d+.19);
     float blade=smoothstep(.953,.999,dot(R,normalize(vec3(.786,-.517,-.352))));
     float light=catchlight*.77+window+blade*.653;
     vec3 color=dye+rim*vec3(.42,.71,.639)+edge*.346+light*vec3(.875,.69,.532);
     float alpha=.069+.556*rim+.143*crest+.333*edge+.389*light;
     color+=night*vec3(.007,.114,.129);
     gl_FragColor=vec4(color,clamp(alpha,.048,.836));
     #include <colorspace_fragment>
   }`
 }),0,rise,0)
 shell.renderOrder=4
 const foam=new Batch()
 for(let i=0;i<17;i++){
    const a=i*2.78,u=(i/17-.5)*1.852,r=.326*Math.sqrt(1-u*u)
    const x=r*cos(a),y=u*.33,z=r*sin(a),d=.00463+.005*sin(i*1.3)**2
    foam.egg(0x58e2d9,x,y,z,d,d,d,0,7)
    foam.egg(0xffefbc,x+.002,y+.0032,z+d*.561,d*.537,d*.361,d*.436,0,6)
 }
 const air=foam.draw(p,w.pal.arch)
 air.position.y=rise
 return {shell,air}
}

function cradle(b){
 turn(b,0,0,0,[
    [0,.279,ink],[.013,.301,bronze],[.021,.319,gilt],[.036,.316,wire],
    [.064,.273,red],[.088,.232,ash],[.106,.228,bronze],[.117,.224,sun],
    [.125,.189,green],[.143,.129,jade],[.184,.112,teal],[.199,.137,gilt],
    [.214,.169,bronze],[.24,.226,navy],[.268,.275,teal],[.279,.286,gilt],
    [.301,.277,wire],[.306,.239,gilt],[.301,.163,green],[.292,0,ink]
 ],40)
 for(let i=0;i<12;i++){
    const a=i*PI/6
    b.frame(0,0,0,a,()=>{
       b.egg(i%2?jade:0xb9382c,0,.046,.295,.031,.026,.017,0,10)
       b.rod(gilt,[0,.093,.199],[0,.137,.144],.009,.013,0,6)
       const m=(u,v,z)=>[u,v,.172+(v-.19)*.92+z]
       leafRelief(b,m,[0,.184],[0,.305],.049,[teal,sun,wire],.009,9,.014)
       b.tube(gilt,[[0,.206,.148],[0,.277,.263],[0,.319,.291],[0,.37,.255]],.0127,9,5,.00441)
       if(i%2){
          for(let d of pair)plume(b,[[0,.261,.222],[.038*d,.291,.233],[.061*d,.336,.229],[.038*d,.389,.216]],
             .047,[navy,jade,kingfisher,pale,wire],X,.219*d,11,.28,7)
       }
    })
 }
 // Curved arms hold miniature mother-of-pearl fish. The space inside is
 // deliberately clear of the animal on its way through the window.
 for(let d of pair){
    const side=pts=>pts.map(([x,y,z])=>[d*x,y,z])
    let path=side([[.146,.096,.039],[.362,.154,.011],[.438,.327,.024],[.416,.567,.009],[.456,.788,.005],[.406,.949,-.048],[.354,.992,-.051]])
    sweep(b,path,[.041,.073,.043,.024,.016,.003],[ink,0xc26926,wire,gilt,bronze],.698,9,26,[0,0,1])
    b.tube(wire,path.map(([x,y,z])=>[x,y,z+.027]),.0077,23,5,.0028)
    let whisk=side([[.416,.356,.021],[.509,.472,.039],[.512,.556,.059],[.454,.562,.067],[.455,.517,.073]])
    b.tube(teal,whisk,.022,16,6,.0078)
    b.egg(wire,...whisk.at(-1),.016,.023,.014,0,10)
    const cheek=(x,y,h)=>[(.436+x)*d,.723+y,.021+h]
    for(let sign of pair)leafRelief(b,cheek,[.014,.041],[.041*sign,-.098],.019,[kingfisher,gilt,pale],sign*.017,7,.017)
    const collar=[[0,-.047,.016],[.016,.021,.027],[.017,.054,.038],[.015,.091,.037],[-.027,.126,.019]]
    sweep(b,collar.map(t=>cheek(...t)),[.011,.032,.059,.054,.013],[navy,gilt,kingfisher,jade,gilt,wire],.79,10,17,X)
    for(let k of pair){
       const fin=[[.013,.049,.061],[.021+k*.034,.011,.077],[.026+k*.064,-.019,.068],[.019+k*.082,-.017,.066]]
       plume(b,fin.map(t=>cheek(...t)),.026,[bronze,gilt,kingfisher,pale],Y,.3*k,10,.4,7)
       b.tube(gilt,fin.map(([x,y,z])=>cheek(x,y+.013,z+.009)),.0058,8,5,.0017)
    }
    b.egg(gilt,...cheek(.009,.091,.076),.025,.023,.013,0,12)
    b.egg(ink,...cheek(.008,.092,.083),.018,.017,.012,0,11)
    b.egg(wire,...cheek(.013,.098,.092),.0068,.0057,.0056,0,8)
    for(let i=0;i<4;i++){
       const path=Array.from({length:10},(_,k)=>cheek(.016+.048*sin(k*PI/9-half),.061-.014*i-.016*sin(k*PI/9),.051+(.032-.003*i)*sin(k*PI/9)))
       b.tube(i%2?wire:gilt,path,.0027,9,4)
    }
    const arabesque=(u,v,h)=>[d*(.384+.123*v),.249+.222*u,.056+h]
    flourish(b,arabesque,.008,gilt)
    for(let m=0;m<7;m++){
       const k=m*PI/6-.53
       b.egg(m%2?teal:wire,d*(.294+.092*sin(k)),.142-.056*cos(k),.062,.012,.014,.011,0,8)
    }
 }
}
function coral(b,seed,x,z,tint){
 const R=rng(seed)
 b.frame(x,0,z,0,()=>{
    const paint=[0x651727,tint,0xffbd75],axis=[0,0,1]
    function arm(a,l,level){
       const d=R(-.63,.63),s=level===2?.094:.067,p=[[0,0,0],[s*d,.24*l,0],[s*d*.826,.55*l,d*.051],[s*d+.078*sin(a),l*.77,d*.066],[s*d+.121*sin(a),l,d*.047]]
       let w=.009+level*.007
       sweep(b,p,[w,w*.88,w*.76,.009,.0026],paint,.821,6,10,axis)
       b.egg(wire,...p[4],.009,.012,.009,0,7)
       if(!level)return
       for(let k of pair)b.frame(...p[k>0?1:2],R(-.647,.647),()=>arm(k*1.518,l*R(.504,.741),level-1))
    }
    turn(b,0,0,0,[[0,.129,ink],[.013,.134,wire],[.047,.117,ash],[.052,.086,bronze],[.078,.103,teal],[.107,.137,jade],[.119,.133,gilt],[.121,0,ink]],16)
    b.frame(0,.114,0,0,()=>arm(.154,R(.272,.443),2))
 })
}

function titleStone(w,root,b,i){
 const x=readings[i],z=.085,yaw=-x*.199,node=group(root,x,0,z)
 node.rotation.y=yaw
 const v=fauna[i]
 b.frame(x,0,z,yaw,()=>{
    for(let [y,h,W,D,k] of [[.011,.022,.336,.32,ash],[.029,.014,.341,.324,gilt],[.059,.046,.318,.307,green],[.095,.031,.338,.311,timber]]){
       b.box(k,0,y,0,W,h,D)
    }
    for(let d of pair){
       b.rod(bronze,[.084*d,.114,.113],[.057*d,.209,.019],.027,.018,0,8)
       b.tube(gilt,[[d*.097,.111,.096],[.139*d,.213,.028],[.124*d,.337,-.054],[.071*d,.529,-.051],[.008*d,.598,-.069]],.011,11,5,.0056)
    }
    b.egg(gilt,0,.539,-.033,.036,.064,.032,0,11)
 })
 const trim=new Batch()
 plaque({p:node,b:trim},0,.347,0,v.zh,.208,.425,0,true)
 trim.draw(node,w.pal.arch)
 const gem=mesh(node,new T.OctahedronGeometry(.056),lit(v.tint,{emissive:v.tint,shininess:63}),0,.627,0)
 gem.scale.set(.818,1.201,.818)
 const halo=glow(node,w.maps.glow,v.tint,0,.627,0,.342,.24)
 return {node,gem,halo}
}

export function shelfSwim(a,t,id){
 const v=fauna[id],u=.641*t,angle=-1.54+.694*sin(u)
 const lead=[.121,.087,-.01,.004][id]
 a.position.set(sin(angle)*lead,rise+.035*sin(2.347*t),cos(angle)*lead+.024*sin(u))
 a.rotation.set(.086*sin(u*2.561),angle,.124*cos(u*1.372),'YXZ')
 a.scale.setScalar(v.reach)
}

export function waterMirror(w){
 const b=w.ship,j=w.journey,r=w.realm
 const root=group(b.root,1.593,.843,cabinZ)
 root.rotation.y=-half;root.name='涵光水镜'
 const stand=new Batch()
 cradle(stand)
 const rows=fauna.map((_,id)=>titleStone(w,root,stand,id))
 for(let d of pair)coral(stand,d+311,.977*d,-.206,d>0?0xeb6137:0xde5346)
 const fittings=stand.draw(root,lit(WHITE,{side:T.DoubleSide,vertexColors:true,specular:0x3c2a19,shininess:44}))
 const ao=penumbra(root)
 ao.at(0,.003,0,1.183,.742,.75)
 for(let x of readings)ao.at(x,.003,.082,.631,.553,.618,true,-x*.199)
 for(let d of pair)ao.at(.977*d,.003,-.184,.591,.381,.517)
 ao.finish()
 const reflection=mesh(root,new T.PlaneGeometry(1.683,.753),flat(0x53ebff,{map:w.maps.glow,transparent:true,opacity:.251,blending:T.AdditiveBlending,depthWrite:false}),0,.006,0)
 reflection.rotation.x=-half
 const base=new Batch()
 for(let i=0;i<24;i++){
    let a=tau*i/24
    base.egg(i%2?0xfcb042:0x40d2b3,.206*cos(a),.304,.206*sin(a),.017,.006,.017,0,7)
 }
 base.ring(0x46caae,0,.309,0,.154,.0061,half,0,0,39,5)
 base.draw(root,w.pal.light)
 const {shell,air}=water(w,root),pet=specimen(w,root)
 const jewel=mesh(root,new T.IcosahedronGeometry(.074,1),lit(0xefe6af,{emissive:0xdd7831,shininess:91}),0,rise,0)
 const pulse=glow(root,w.maps.glow,0xffda6b,0,rise,0,.717,.65)
 const hoop=mesh(jewel,new T.TorusGeometry(.145,.006,6,42),lit(gilt,{emissive:0x9e4917}))
 const local={w,p:root,data:{id:-6}}
 const can=()=>!b.piloting&&!b.returning&&!w.angling.swimmingHome&&b.aboard()
 let mirror
 function show(id){
    const v=fauna[id]
    if(r.has(cloudKey(id))){
       r.keeper=id;r.save();w.sound.event('arrive')
       r.message(v.zh,v.en,r.familiar?'御剑时，它会从右侧飞来。':'碰一下水镜，邀它一同御剑。',r.familiar?'It joins you in flight.':'Touch the water globe to fly with it.')
    }else{
       w.sound.event('piece')
       const hint=id===1?'入夜后，在船舷的竹竿处云钓。':'白昼前往'+v.at+'，停舟云钓。'
       r.message(v.zh+' · 未遇',v.en+' · Unseen',hint,id===1?'Fish off the starboard rail after dark.':'Fish near '+v.where+' during the day.')
    }
 }
 for(let i=0;i<4;i++){
    const known=fauna[i]
    point(local,'ship-gem-'+i,[0,.373,.052],known.zh,known.en,()=>show(i),
       {parent:rows[i].node,aim:.368,range:2.854,tolerance:.279,weight:.616,when:can})
 }
 function toggle(){
    if(r.keeper<0){
        w.sound.event('stone')
        r.message('借星作饵','A pearl for bait','走出前门向右看。竹竿在船腰，停舟即可抛竿。','Leave by the forward door and look right. Use the bamboo rod at midships.')
        return
    }
    r.familiar=!r.familiar
    w.sound.event('arrive')
    const pet=fauna[r.keeper]
    if(r.familiar){
       r.obtain('kindred')
       r.message(pet.zh+' · 同行',pet.en+' · Joined','御剑离船，留意右侧。重返水镜可换同伴。','Fly on your sword and look right. Choose other companions here.')
    }else{
       r.save()
       r.message('归镜休憩','At rest','想它时，再来水镜前唤它。','Visit the globe to invite a companion again.')
    }
    refresh()
 }
 mirror=point(local,'ship-mirror',[0,rise,.101],'涵光水镜','Water globe',toggle,
     {range:2.466,facing:.587,weight:.143,tolerance:.288,when:can})
 const marks=['涵光水镜','相邀同行','回镜歇息'],english=['Water globe','Invite along','Let it rest']
 let state=-1
 function refresh(){
    const q=r.keeper>=0?r.familiar?2:1:0
    if(q!==state){
       state=q;mirror.zh=marks[q];mirror.en=english[q];r.revision++
    }
 }
 let old=-1,shown=-40
 w.actors.push(({pos,t})=>{
    root.visible=pos.distanceToSquared(b.root.position)<(w.compact?21:29)**2
    if(!root.visible)return
    refresh()
    const i=r.keeper,home=w.angling.swimmingHome
    reflection.material.opacity=.126+w.dark.value*.43
    fittings.material.emissive.setHex(0x3e4138).multiplyScalar(.847*w.dark.value)
    air.rotation.set(.189*sin(.931*t),t*.552,.163*cos(1.511*t))
    for(let j=0;j<4;j++){
       const {gem,halo}=rows[j],known=r.has(cloudKey(j))
       gem.position.y=.636+.007*cos(2.224*t+j)
       gem.rotation.y=known?t*1.962:PI*.294
       gem.material.emissiveIntensity=known?i===j?1.376:.53:.015
       gem.material.color.setHex(known?fauna[j].tint:0x303743)
       halo.visible=known
       if(known){halo.position.y=gem.position.y;halo.material.opacity=i===j?.621+.173*sin(t*3.689):.158}
    }
    jewel.visible=pulse.visible=i<0
    jewel.rotation.set(sin(t*.826),1.372*t,.719)
    jewel.position.y=pulse.position.y=rise+.026*sin(t*2.069)
    hoop.rotation.y=.697*t
    if(home){shown=-100;old=i}
    if(!(i>=0)||home){pet.hide();return}
    if(i!==old){shown=t;old=i}
    pet.use(i,t*fauna[i].pace,w.dark.value)
    shelfSwim(pet.root,t,i)
    pet.root.scale.multiplyScalar(.027+.973*smooth(t-shown,0,.474))
 })
 return {root,fittings,shell,air,rows,pet,toggle}
}
