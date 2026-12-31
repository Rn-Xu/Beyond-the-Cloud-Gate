// The navigator's table is a relief of the same surveyed islands the
// pilot actually flies over. Every mark lives in the frame of the cabin.
import {T,group,Batch,mesh,vec,col,tint,glow,lit,flat,sin,cos,PI,half,tau,clamp,lerp,smooth,min,max,floor,hypot,abs,surface,WHITE,WOOD,GOLD,canvasMap,rng} from './base'
import {pair,gilt,wire,bronze,teal,leafRelief,turn,jewel,lotusBoss,flourish} from './craft'
import {X,Y,sweep,plume} from './carving'
import {timber,ash,navy,ebony,green,red,sun,cyan,ivory,kingfisher} from './boatyard'
import {homeMooring} from './windship'
import {penumbra} from './penumbra'
import {cabinZ} from './boatcabin'
import {point} from './interest'
import {plaque} from './insignia'

export const ports=[
 {id:'peach',zh:'照花汀',en:'Peach Lake',x:-111,z:-85,at:[-86,-54],hue:0xff829a},
 {id:'manor',zh:'浮生院',en:'The manor',...homeMooring,at:[0,40],hue:0xffcb65},
 {id:'dusk',zh:'日月盘',en:'Sun and moon',hue:0xe7a236},
 {id:'stars',zh:'摘星楼',en:'Star Tower',x:53,z:3,at:[89,-30],hue:0x73d8ed},
 {id:'market',zh:'鳌背集',en:'Market',x:-38,z:46,at:[-84,97],hue:0x83efbc},
 {id:'gate',zh:'听风台',en:'Wind Terrace',x:-22,z:41,at:[0,6],hue:0xffe8a7},
 {id:'blade',zh:'藏剑峰',en:'Sword Peak',x:-35,z:-165,at:[27,-176],hue:0xb2deec},
 {id:'bell',zh:'天阙宫',en:'Palace',x:-10,z:-36,at:[32,-91],hue:0xff9c39},
 {id:'isle',zh:'长明洲',en:'Lantern Isle',x:52,z:99,at:[89,99],hue:0xfab798}
]
const outside=[-1.477,-.976,.976,1.477],flags=[-.631,-.309,0,.309,.631]
const wave=0x1c818a,crust=0x112732,cinnabar=0xc33d27,pale=0x73e1c6,azure=0x22558c
const px=x=>x*.004063,pz=z=>(z+37)*.001837
function survey(b,w){
 const {cell,summits}=w.ship.space.fixed
 const get=(i,j)=>max(0,summits[(i+128)*256+128+j]+9)
 const blend=(x,z)=>{
    let a=floor(x/cell),b=floor(z/cell),value=0
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
       value+=get(a+i,b+j)*(i===0?2:1)*(j===0?2:1)
    return value/16
 }
 const dark=col(0x123055),mid=col(0x1c797e),green=col(0x40bb8c),ivory=col(0xffdc94)
 const texture=surface(w.compact?79:122,w.compact?85:125,(u,v)=>{
    const x=(u-.5)*334,z=(v-.5)*368-37
    const h=blend(x,z),w=.5+.44*sin(.263*z+.116*x+.782*sin(.129*x+.219*z))
    const normal=smooth(h,0,13)
    const n=smooth(h,8,61),dye=dark.clone().lerp(mid,.239*w+.393*normal)
    const r=hypot(x+1,z*.641),angle=Math.atan2(z*.641,x+1)
    const curve=(.5+.5*cos(r*.241))**12,star=(.5+.5*cos(angle*16))**110
    dye.lerp(ivory,(1-normal)*(.141*curve+.057*star)*smooth(r,23,46))
    dye.lerp(green,n*.871+.324*normal).lerp(ivory,smooth(h,43,68)+.254*smooth(sin(h*.53),.81,1)*normal)
    return [px(x),.1429+h*.00171+.0041*w,pz(z),u,v,dye]
 },true)
 b.add(texture,WHITE)
 function height(x,z){
    let h=.152
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)h=max(h,.151+blend(x+i*2.942,z+j*3.886)*.00171)
    return h
 }
 for(let s of ports){
    if(!s.at)continue
    const [x,z]=s.at,Y=height(x,z)
    b.frame(px(x),0,pz(z),0,()=>{
       b.cyl(bronze,0,(.136+Y)*.5,0,.024,Y-.136,.016,0,9)
       b.ring(wire,0,Y+.004,0,.024,.0035,half,0,0,13,5)
       b.egg(s.hue,0,Y+.01,0,.015,.024,.015,0,8)
    })
 }
 // Patinated bronze rails. Inlaid graduations continue round all sides.
 for(let d of pair){
    b.box(gilt,0,.153,d*.346,1.409,.024,.019)
    b.box(gilt,d*.694,.153,0,.026,.024,.704)
    b.box(crust,d*.689,.172,0,.036,.021,.711,WOOD)
    b.box(crust,0,.172,d*.352,1.413,.021,.023,WOOD)
    for(let i=-19;i<=19;i++){
       b.box(i%4?bronze:wire,i*.0343,.184,d*.351,i%4?.003:.006,.005,i%4?.011:.021)
       if(i%2===0)b.box(i%4?bronze:wire,d*.691,.184,i*.0171,i%4?.014:.029,.005,i%4?.004:.006)
    }
 }
 for(let [h,th,x,z,c] of [[.021,.042,1.383,.699,ash],[.046,.011,1.408,.729,sun],
    [.087,.073,1.366,.692,green],[.124,.018,1.414,.73,timber],[.134,.009,1.426,.734,gilt]]){
    b.box(c,0,h,0,x,th,z)
 }
 for(let i=0;i<flags.length;i++){
    b.box(gilt,flags[i],.091,.353,.249,.072,.021)
    b.box(navy,flags[i],.091,.364,.228,.059,.011)
    b.egg(i===2?kingfisher:wire,flags[i],.091,.374,.018,.018,.011,0,9)
 }
 return height
}

function smallRoof(b,x,y,z,r,h,kind=0,n=6){
 const paint=kind?0x144455:0x294669
 let k=0,prev=1.03
 for(let [level,size,color] of [[-.011,1.021,bronze],[.007,.999,gilt],[.031,.976,paint],[.36,.657,navy],[.877,.22,teal],[.991,.106,bronze]]){
    const q=size*r
    if(level<0)b.cyl(color,x,y,z,q,h*.063,q*.975,0,n)
    else b.cyl(color,x,y+h*(k+level)*.5,z,r*prev,h*(level-k),q,0,n)
    k=level;prev=size
 }
 for(let i=0;i<n;i++){
    const a=tau*i/n,p=(u,v)=>[x+r*u*sin(a),y+h*v,z+r*u*cos(a)]
    b.tube(i%2?gilt:wire,[p(.061,.952),p(.622,.368),p(.993,.079),p(1.124,.147)],.0046,6,5,.0024)
    b.egg(sun,...p(1.124,.147),.0057,.007,.0057,0,7)
 }
}
function lanternTower(b){
 for(let j=0;j<3;j++){
    let y=.139+.135*j,r=.123-.014*j
    b.cyl(0xf3bb6c,0,y+.049,0,r*.636,.105,r*.607,0,6)
    b.cyl(cinnabar,0,y+.015,0,r*.831,.023,r*.831,0,6)
    for(let i=0;i<6;i++){
       let a=PI*i/3
       b.cyl(red,r*.627*sin(a),y+.061,r*.627*cos(a),.009,.124,.0078,WOOD,6)
    }
    smallRoof(b,0,y+.103,0,r*1.372,j===2?.097:.072,1)
 }
 b.cyl(gilt,0,.645,0,.024,.079,.007,0,9)
 for(let q=0;q<3;q++)b.egg(q===1?0x43cedd:wire,0,.631+q*.033,0,.022-q*.004,.021,.022-q*.004,0,10)
}
function modelHome(b){
 for(let d of pair){
    b.box(red,.134*d,.203,-.021,.101,.158,.149)
    b.box(gilt,.133*d,.232,.056,.079,.071,.013)
    b.box(teal,.133*d,.232,.067,.067,.062,.01)
    for(let j=-1;j<=1;j++)b.box(sun,.134*d+j*.019,.232,.078,.004,.061,.009)
    smallRoof(b,.133*d,.281,-.021,.102,.067,1,4)
    for(let s of pair)b.cyl(cinnabar,d*.081,.244,.081*s-.008,.013,.206,.014,WOOD,8)
    b.egg(wire,d*.132,.381,-.022,.012,.027,.012,0,8)
    b.egg(cinnabar,d*.092,.281,.097,.024,.029,.022,0,9)
    b.cyl(gilt,d*.092,.25,.097,.014,.009,.017,0,8)
 }
 b.box(timber,0,.246,-.083,.149,.181,.028,WOOD)
 b.box(navy,0,.25,-.064,.107,.159,.013)
 smallRoof(b,0,.33,-.015,.172,.113,0,4)
 b.cyl(sun,0,.445,-.015,.021,.042,.014,0,9)
 b.egg(wire,0,.473,-.015,.014,.022,.014,0,9)
 for(let i=0;i<4;i++)b.box(ivory,0,.164-i*.014,.051+i*.03,.136,.021,.035)
}
function grove(b){
 const R=rng(38644)
 const p=(x,y,z)=>[x,y,z]
 function twig(a,x,y,z,len,n){
    const dr=len*.581*sin(a),up=len*(.584+.522*cos(a)),h=len*R(-.41,.41)
    const end=[x+dr,y+up,z+h]
    const path=[p(x,y,z),p(x+dr*.35-.027,y+up*.33,z+.009),p(x+dr*.83,y+up*.63,z+h*.356),end]
    sweep(b,path,[len*.189,len*.074,len*.047,len*.031],[0x441e1b,timber,0x893c26],1,7,7,X)
    if(n>0)for(let d of pair)twig(a*.746+d*R(.701,1.466),...end,len*.729,n-1)
    if(n<2){
       for(let k=0;k<9;k++){
          let X=end[0]+R(-.052,.054),Y=end[1]+R(-.016,.019),Z=end[2]+R(-.041,.043)
          let q=R(.018,.036)
          b.egg([0xef6271,0xffb9a5,0xf88985,0xec5062][k%4],X,Y,Z,q,q*.757,q*.836,0,6)
          if(k%2)b.egg(ivory,X,Y+.009,Z+q*.776,.005,.006,.005,0,5)
       }
    }
 }
 twig(.056,0,.127,0,.182,3)
 for(let d of pair)b.egg(0x3f9878,.069*d,.152,.099,.061,.026,.037,0,11)
}

function orrery(w,p){
 const b=new Batch(),axis=group(p,0,.385,0),sign=new Batch()
 turn(b,0,.139,0,[[0,.139,navy],[.021,.104,gilt],[.031,.082,green],[.046,.065,sun],[.078,.061,teal]],18)
 b.ring(gilt,0,.385,0,.179,.0137,0,0,0,36)
 b.ring(wire,0,.385,0,.204,.0069,0,0,0,42)
 for(let j=0;j<24;j++){
    let a=tau*j/24
    b.rod(j%6?bronze:cyan,[.174*sin(a),.385+.174*cos(a),0],[.212*sin(a),.385+.212*cos(a),0],.0039,.0051,0,6)
 }
 b.egg(0x487db9,0,.389,0,.06,.058,.064,0,18)
 b.ring(gilt,0,.39,0,.076,.007,half,.19,.36,24,5)
 for(let d of pair){
    sign.rod(bronze,[.046*d,0,0],[.149*d,0,0],.011,.0067,0,7)
    sign.egg(d>0?0xfc952a:0x596aaa,.125*d,0,0,.049,.049,.049,0,17)
 }
 for(let i=0;i<7;i++)sign.egg(wire,.125+.041*cos(i*tau/7),.041*sin(i*tau/7),.023,.007,.007,.007,0,7)
 sign.ring(ivory,-.126,0,.04,.025,.0048,0,0,0,19)
 sign.egg(cyan,-.116,.009,.048,.019,.021,.011,0,9)
 sign.draw(axis,w.pal.arch);b.draw(p,w.pal.arch)
 const light=glow(axis,w.maps.glow,0xffb547,.125,0,.02,.288,.598)
 return (t,dark)=>{
    axis.rotation.z=half+PI*dark+.173*sin(t*1.332)
    light.material.opacity=.617-dark*.376
 }
}

function miniature(w,root,b,s,i){
 const x=outside[i],yaw=-x*.177
 const p=group(root,x,0,0)
 p.rotation.y=yaw
 b.frame(x,0,0,yaw,()=>{
    turn(b,0,0,0,[[0,.193,ash],[.015,.21,gilt],[.031,.189,timber],[.056,.174,green],[.096,.159,teal],[.111,.201,navy],[.121,.203,sun],[.136,.183,wave],[.138,0,kingfisher]],12)
    for(let k=0;k<9;k++){
       let a=tau*k/9
       b.egg(0xefe1a1,.173*cos(a),.072,.172*sin(a),.013,.014,.011,0,8)
    }
    if(i===0)grove(b)
    if(i===1)modelHome(b)
    if(i===3)lanternTower(b)
 })
 const trim=new Batch()
 plaque({p,b:trim},0,.102,.237,s.zh,.281,.128)
 for(let d of pair)trim.rod(gilt,[.094*d,.048,.137],[.094*d,.095,.221],.014,.011,0,7)
 trim.draw(p,w.pal.arch)
 return {p,pose:i===2?orrery(w,p):null}
}

// A brass shaft and two reels. The silk is cropped to what is physically
// between the reels so the calligraphy never stretches as a strip unwinds.
function tab(w,table,trim,s,i){
 const x=flags[i],z=-.306,H=.441,y=.219
 const root=group(table,x,y,z)
 const rod=new Batch()
 for(let d of pair){
    trim.rod(gilt,[x+d*.108,.156,z-.023],[x+d*.108,y,z-.023],.015,.019,0,7)
    rod.rod(gilt,[d*.108,0,-.023],[d*.108,.451,-.023],.009,.0051,0,7)
    rod.rod(0x157e82,[d*.092,0,-.006],[d*.092,.449,-.006],.006,.0055,0,7)
 }
 const prop=rod.draw(root,w.pal.arch)
 const roll=new Batch()
 roll.rod(ash,[-.13,0,0],[.13,0,0],.021,.021,WOOD,10)
 roll.rod(teal,[-.102,0,0],[.102,0,0],.026,.026,0,13)
 for(let d of pair){
    roll.rod(wire,[d*.093,0,0],[d*.107,0,0],.028,.029,0,10)
    roll.egg(s.hue,d*.132,0,0,.019,.021,.021,0,10)
 }
 const bottom=roll.draw(root,w.pal.arch),top=bottom.clone()
 root.add(top)
 const map=canvasMap(312,737,(c,W,H)=>{
    const base=c.createLinearGradient(0,2,W*1.164,0)
    base.addColorStop(0,'#55201e');base.addColorStop(.06,'#9f3424')
    base.addColorStop(.128,'#f6cd8b');base.addColorStop(.67,'#fae3a5')
    base.addColorStop(.86,'#e8ae71');base.addColorStop(.941,'#912924')
    c.fillStyle=base;c.fillRect(0,0,W,H)
    c.textBaseline='middle';c.textAlign='center'
    c.lineWidth=4;c.strokeStyle='#ffde9a';c.strokeRect(16,32,W-32,H-64)
    c.font='164px KaiTi, STKaiti, "Kaiti SC", serif'
    for(let k=0;k<3;k++){
       c.fillStyle='#f8eaba';c.fillText(s.zh[k],W/2,166+185*k)
       c.fillStyle='#102f35';c.fillText(s.zh[k],W/2,162+185*k)
    }
    c.fillStyle='#bd3921';c.fillRect(119,604,74,74)
    c.font='57px KaiTi,serif';c.fillStyle='#ffe3a9';c.fillText('行',156,643)
 })
 const face=mesh(root,new T.PlaneGeometry(.185,H),lit(WHITE,{map,emissiveMap:map,emissive:0xf2b684,emissiveIntensity:.267,side:T.DoubleSide}))
 function pose(q){
    prop.visible=top.visible=face.visible=q>.009
    prop.scale.y=max(.004,q)
    top.position.y=q*H;bottom.rotation.x=q*7
    top.rotation.x=-q*8
    face.scale.y=max(.004,q);face.position.y=H*q*.5
    map.repeat.y=q
    map.offset.y=1-q
 }
 return {root,pose}
}

function indicator(w,table){
 const b=new Batch()
 b.rod(gilt,[0,-.049,0],[0,.027,0],.003,.004,0,6)
 b.rod(cinnabar,[0,0,.024],[0,.011,-.04],.022,.004,0,8)
 b.ring(wire,0,0,0,.049,.002,half,0,0,24,5)
 b.egg(ivory,0,.025,0,.008,.008,.008,0,7)
 for(let d of pair)b.rod(sun,[0,.008,-.042],[d*.022,.008,.032],.0027,.0076,0,7)
 const o=b.draw(table,w.pal.arch)
 const flare=glow(table,w.maps.glow,0xff7138,0,0,0,.143,.721)
 const chain=new T.InstancedMesh(new T.OctahedronGeometry(.0056),flat(0xffd772),18)
 chain.frustumCulled=false;table.add(chain)
 const tr=new T.Object3D()
 function pose(ship,t){
    const P=ship.root.position
    o.position.set(px(P.x),.305+.018*sin(3*t),pz(P.z))
    flare.position.copy(o.position)
    o.rotation.y=-Math.atan2(sin(ship.heading)*.004063,cos(ship.heading)*.001837)
    const a=ship.passage
    chain.visible=!!a
    if(!a)return
    const goal=a.bound,start=o.position
    const dx=px(goal.x)-start.x,dz=pz(goal.z)-start.z
    chain.count=min(18,floor(hypot(dx,dz)*38))
    for(let i=0;i<chain.count;i++){
       let u=(i+(t%1))/chain.count
       tr.position.set(start.x+dx*u,.29+.016*cos(t*2+i*.46),start.z+dz*u)
       tr.updateMatrix();chain.setMatrixAt(i,tr.matrix)
    }
    chain.instanceMatrix.needsUpdate=true
 }
 return {o,pose}
}

export function shipMap(w){
 const ship=w.ship,r=w.realm,table=group(ship.root,-1.593,.843,cabinZ)
 table.name='一舆山河 · 引航图';table.rotation.y=half
 const s={w,p:table,data:{id:-6}}
 const b=new Batch(),shadow=penumbra(table)
 const height=survey(b,w)
 const edges=outside.map((x,i)=>miniature(w,table,b,ports[i],i))
 const roll=flags.map((x,i)=>tab(w,table,b,ports[i+4],i))
 const marker=indicator(w,table)
 const tray=b.draw(table,w.pal.arch)
 shadow.at(0,.0023,0,1.782,.755,.66,true)
 for(let u of outside)shadow.at(u,.0021,.011,.753,.641,.842)
 shadow.finish()
 let opening=false,amount=0,when=0,source=0
 function setOpen(k){
    opening=k;source=amount;when=w.journey.t
    w.sound.event('piece')
    r.revision++
 }
 function can(){
    return ship.aboard()&&!ship.returning&&!ship.piloting
 }
 function pick(i){
    if(!can())return
    if(i===2){
       w.sky.toggle();w.sound.event('stone')
       r.message('日月移影','Day and night','夜色落定，再去船腰的竹竿旁试一试。','Try the bamboo rod again after nightfall.')
       return
    }
    if(opening)setOpen(false)
    if(i===1)ship.call()
    else ship.call(ports[i])
 }
 for(let i=0;i<4;i++){
    const dest=ports[i]
    point(s,'chart-'+dest.id,[0,.286,.014],i===2?'拨转日月':i===1?'返浮生院':'往'+dest.zh,i===2?'Day / night':i===1?'Go home':'To '+dest.en,()=>pick(i),
       {parent:edges[i].p,range:2.917,facing:.315,aim:.381,tolerance:.267,weight:.343,when:can})
 }
 for(let i=0;i<5;i++){
    const dest=ports[i+4]
    point(s,'chart-'+dest.id,[0,.228,.016],'往'+dest.zh,'To '+dest.en,()=>pick(4+i),
       {parent:roll[i].root,range:2.886,aim:.211,tolerance:.271,weight:.713,when:()=>opening&&amount>.738&&can()})
 }
 const chart=point(s,'chart-open',[0,.222,.119],'展开五路签','More routes',()=>{
    if(!can())return
    if(opening)setOpen(false)
    else{
       setOpen(true)
       r.message('五路签','Five routes','对准签面即可出发，触碰下方舆图收起。','Aim at a scroll to sail. Touch the map below to close it.')
    }
 },{range:2.461,facing:.481,tolerance:.279,weight:.208,when:can})
 function reset(){opening=false;source=amount=0;when=0}
 w.actors.push(({pos,t})=>{
    table.visible=pos.distanceToSquared(ship.root.position)<(w.compact?21:28)**2
    if(!table.visible)return
    const d=t-when
    if(opening&&(!ship.aboard()||ship.piloting||ship.returning))setOpen(false)
    amount=lerp(source,+opening,smooth(d,0,.719))
    chart.zh=opening?'卷起路签':'展开五路签';chart.en=opening?'Hide routes':'More routes'
    for(let i=0;i<5;i++)roll[i].pose(smooth(amount,.083*abs(2-i),.817+.083*abs(2-i)))
    marker.pose(ship,t)
    edges[2].pose(t,w.dark.value)
 })
 return {table,roll,tray,edges,marker,reset,height,get open(){return opening}}
}
