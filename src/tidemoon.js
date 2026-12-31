// Two tide dials, a conch-shaped cage and a family of sea spirits. The
// keeper's bent path fits through the same aperture the player walks through.
import {T,PI,tau,half,sin,cos,max,min,hypot,abs,sqrt,lerp,clamp,smooth,damp,vec,col,group,mesh,flat,lit,glow,surface,Batch,GLAZE,WHITE} from './base'
import {pair,turn,gilt,bronze,wire,teal,malachite,leafRelief,flourish,lotusBoss} from './craft'
import {point} from './interest'
import {medusa} from './medusa'
const ivory=0xffe5ba,foam=0xa2fff5,navy=0x101f39,lapis=0x24566f,lap=0x195884,hibiscus=0x913b44
const height=-1.711,wall=-12.497
function arcDial(w,s,d,root,base){
 const r=d<0?'west':'east',key='tide-'+r,x=2.74*d
 const outer=new Batch(),face=new Batch(),light=new Batch(),arrow=new Batch()
 const faceplate=group(root,x,height,wall+.104)
 faceplate.name=d<0?'潮汐盘 · 弦月':'潮汐盘 · 朔月'
 outer.rod(navy,[0,0,-.134],[0,0,.031],.871,.839,0,56)
 for(const [r,c,t] of [[.844,gilt,.031],[.793,teal,.041],[.726,wire,.016],[.638,bronze,.048],[.61,gilt,.013]]){
     outer.ring(c,0,0,.049,r,t,0,0,0,68,6)
 }
 for(let i=0;i<24;i++){
    const a=tau*i/24
    const map=(u,v,l)=>[cos(a)*u+sin(a)*v,-sin(a)*u+cos(a)*v,.071+l]
    leafRelief(outer,map,[.0,.669],[i%2?.079:-.064,.797],.074,[gilt,teal,ivory],.024,6,.014)
    if(i%6===0)outer.egg(teal,...map(0,.801,.038),.066,.066,.047,0,11)
 }
 // A gilded tip on the fixed bezel and a sliding crescent on the dial.
 for(const d of pair){
    flourish(outer,(u,v,h)=>[d*(.059+u*.491),.867+v*.393,h+.051],.022,gilt)
    leafRelief(outer,(u,v,h)=>[d*u,v,h+.084],[0,.888],[.187,1.107],.046,[teal,malachite,wire],.041,8,.022)
 }
 arrow.add(surface(1,1,(u,v)=>[(u-.5)*.249*v,.561+.347*v,.196]),ivory)
 arrow.egg(ivory,0,.898,.181,.043,.054,.034,0,13)
 outer.draw(faceplate,w.pal.arch)
 const fixed=arrow.draw(faceplate,flat(WHITE,{vertexColors:true,side:T.DoubleSide}))
 const hub=group(faceplate,0,0,.066)
 face.rod(lap,[0,0,-.093],[0,0,.001],.61,.577,0,44)
 face.ring(wire,0,0,.027,.354,.014,0,0,0,44,6)
 face.ring(bronze,0,0,.017,.532,.017,0,0,0,44,6)
 for(let k=0;k<8;k++){
    const a=tau*k/8
    const plane=(u,v,h)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),.011+h]
    leafRelief(face,plane,[0,.059],[.025,.354],.073,[teal,gilt,wire],.054,9,.032)
    if(k!==0)face.box(k%2?gilt:ivory,...plane(0,.443,.022),.062,.081,.041,0,0,0,.785-a)
 }
 face.egg(0x7fe5d2,0,0,.044,.077,.077,.05,0,13)
 face.draw(hub,w.pal.arch)
 light.add(surface(23,4,(u,v)=>{
     const k=(u-.5)*PI,h=sin(k),z=.487-.141*cos(k),x=.166*h
     return [x,z+v*.121*cos(k)**.48,.071+.039*sin(v*PI),u,v,v<.5?0xffa93e:0xfff4b2]
 }),WHITE)
 light.egg(ivory,0,.463,.068,.037,.037,.026,0,11)
 const moon=light.draw(hub,flat(WHITE,{vertexColors:true,side:T.DoubleSide})),halo=glow(hub,w.maps.glow,0xffae57,0,.45,.14,.832,.683)
 const tip=glow(faceplate,w.maps.glow,0xffd891,0,.836,.216,.543,.631)
 const count=d<0?3:2
 const left=r=>{for(let i=count;i>0;i--)if(!r.has(key+'-'+(count-i)))return i;return 0}
 const tone=r=>{
   const n=left(r)
   if(n===0||r.elapsed(key+'-'+(count-n-1))<.623)return
   r.obtain(key+'-'+(count-n));w.sound.event('stone',n+(d>0?2:0))
   if(n===1){
      r.obtain(key)
      if(r.has('tide-west')&&r.has('tide-east')){
         r.obtain('seamoon')
         r.message('潮锁解开了','The tide turns','回头看，海月会穿过石门，游到桃花水面。','Look back through the arch. The jellies will rise above the pool.',6.73)
         w.sound.event('arrive')
      }else r.message('月牙对齐了','One lock is open','去另一边，把月牙也转到金尖下方。','Turn the other crescent until it sits beneath the gold point.',3.593)
   }else r.message('转动潮盘','Turn the dial','让发光的月牙正对上面的金尖。','Line the glowing crescent up with the gold pointer.',2.26)
 }
 point(s,key,[x,height,wall+.266],d<0?'转动左潮盘':'转动右潮盘',d<0?'Turn left dial':'Turn right dial',tone,
    {range:2.784,facing:.59,weight:.339,when:(r,j)=>!r.has(key)&&r.has('dew')&&j.pos.y<6&&j.pos.z< -63.157})
 return (r,t)=>{
    const n=left(r),elapsed=r.elapsed(key+'-'+(count-n-1))
    const a=smooth(elapsed,0,.62)
    hub.rotation.z=d*(n+1-a)*half
    const active=!n&&a>.94
    moon.material.color.set(active?0x60ffed:0xffebbb)
    tip.material.color.set(active?0x3dffdd:0xffb753)
    halo.material.color.set(active?0x44fddf:0xffc04a)
    halo.material.opacity=(active?.753:.523)+.106*cos(t*3.347)
    fixed.material.color.set(active?0x6fffea:0xffde83)
 }
}
function conch(w,p){
 const shell=group(p,0,height,wall+.12),body=new Batch()
 shell.name='潮生殿 · 海月盏'
 body.rod(navy,[0,0,-.142],[0,0,.057],1.084,1.051,0,61)
 for(const [r,c,m] of [[1.03,gilt,.043],[.956,teal,.069],[.879,wire,.025],[.751,gilt,.018],[.663,lapis,.036]]){
    body.ring(c,0,0,.113,r,m,0,0,0,64,8)
 }
 for(let i=0;i<16;i++){
   const a=tau*i/16
   const at=(u,v,z)=>[cos(a)*u+sin(a)*v,-sin(a)*u+cos(a)*v,.131+z]
   const q=Array.from({length:14},(_,k)=>at(.251*sin(k*.145),k*.049-.011,.021))
   body.tube(i%2?teal:bronze,q,.013,17,6,.023)
   leafRelief(body,at,[-.021,.738],[-.108,.966],.116,[lapis,teal,wire],.076,9,.031)
   leafRelief(body,at,[.017,1],[.043,i%2?1.123:1.198],.062,[gilt,bronze,wire],-.041,8,.023)
   body.egg(i%2?foam:ivory,...at(0,.991,.044),.044,.044,.036,0,10)
 }
 body.draw(shell,w.pal.arch)
 const cages=[]
 for(let d of pair){
   const veins=new Batch()
   for(let i=0;i<5;i++){
      const a=(i-2)*.34
      const path=Array.from({length:25},(_,k)=>{
         const u=k/24,h=u*PI
         return [d*(.066+(.113+i*.137)*sin(h)),.859*cos(h),.152+(.954-.06*i)*sin(h)]
      })
      veins.tube(i%2?bronze:gilt,path,.014,27,6)
      for(let j=3;j<24;j+=6)veins.egg(0xffbf69,...path[j],.031,.04,.03,0,10)
   }
   const cage=veins.draw(shell,lit(WHITE,{vertexColors:true,shininess:72,specular:0xcd8536}))
   cage.name='海月笼'
   cages.push(cage)
 }
 return cages
}
function sconces(w,p,d){
 const lamp=group(p,d*4.124,height,-10.933),base=new Batch(),glaze=new Batch()
 lamp.rotation.y=-d*half
 lamp.name='流火 · 海棠灯'
 for(let i=0;i<2;i++)base.ring(i?wire:teal,0,0,-.179,.84+i*.072,i?.029:.063,0,0,0,52,7)
 for(let i=0;i<18;i++){
    const a=i*tau/18
    leafRelief(base,(x,z,v)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a),v-.158],[0,.413],[0,.814],.112,[gilt,lapis,wire],.132,8,.035)
 }
 turn(base,0,-.918,0,[[0,.066,gilt],[.162,.092,teal],[.352,.13,malachite],[.424,.19,gilt],[.527,.12,lap],[.567,.312,bronze],[.591,.349,gilt],[.659,.264,teal],[.662,0,bronze]],16)
 for(let d of pair){
    const q=[[.019,-.652],[.279,-.699],[.533,-.381],[.633,.011],[.41,.482],[.147,.645],[.0,.746]]
    base.tube(gilt,q.map(([x,y])=>[d*x,y,0]),.029,21,6,.024)
    base.tube(lap,q.map(([x,y])=>[d*x*.889,y*.773,.041]),.024,21,6,.009)
 }
 for(let i=0;i<9;i++)base.frame(0,-.286,0,i*tau/9,()=>{
    leafRelief(base,(x,y,q)=>[x,y,.173+q+.394*y],[-.04,0],[.079,.313],.087,[teal,bronze,wire],.02,10,.043)
 })
 turn(glaze,0,-.323,0,[[0,.082,0xff622f],[.169,.202,0xff9438],[.271,.181,ivory],[.546,.087,0xffcc74],[.761,.04,0xffc469],[.782,.001,0xe48449]],16)
 base.draw(lamp,w.pal.arch)
 glaze.draw(lamp,w.pal.light)
 return glow(lamp,w.maps.glow,0xff9c42,0,0,.161,2.106,.851)
}
function passage(w,s){
 const {b}=s
 // Short stylized waves on the shoulders of the arch.
 b.box(0x336667,0,-.419,-7.991,2.727,.193,.096)
 for(let d of pair){
    const at=(a,r,z)=>[d*r*sin(a),-1.827+r*cos(a),-7.819+z]
    for(let k=0;k<11;k++){
       const a=(k+.5)*PI/22
       const relief=(u,v,q)=>at(a+u,v,q)
       leafRelief(b.detail,relief,[-.05,1.129],[.061,1.307],.034,[wire,gilt,lap],.004,7,.031)
    }
    const x=1.219*d
    turn(b,x,-2.997,-7.981,[[0,.327,malachite],[.103,.291,teal],[.162,.266,gilt],[.244,.212,lap],[.291,.229,wire],[.315,.219,gilt]],12)
    for(let h of [-2.478,-2.384,-2.304])b.detail.ring(gilt,x,h,-7.982,.214,.013,half,0,0,22,6)
 }
}

export function tidePuzzle(w,s,chamber){
 const {p,b,solid}=s
 const assembly=group(p),centre=vec(-86,4.39,-64.91)
 assembly.name='潮生殿'
 const cages=conch(w,assembly)
 solid(0,-2.561,-11.971,.657,1.742,.664,true)
 const contact=w.blocks.at(-1);contact.mobile=true
 for(const d of pair){
    solid(2.74*d,-2.553,wall+.084,.862,1.73,.156)
    solid(4.089*d,-2.623,-10.933,.276,1.711,.644)
 }
 const dials=pair.map(d=>arcDial(w,s,d,assembly)),lights=pair.map(d=>sconces(w,assembly,d))
 passage(w,s)
 point(s,'tide-cage',[0,-1.546,-11.29],'查看海月笼','Inspect the cage',r=>{
    r.message('潮生殿 · 双月开合','The twin moons','左右各一座潮盘，把两弯月牙都转到金尖下方。','Turn both crescents so they align with the gold points.',6.136)
 },{range:2.74,weight:-.043,when:(r,j)=>!r.has('seamoon')&&r.has('dew')&&j.pos.y<6&&j.pos.z< -63.13,handle:contact})
 const school=group(p),family=[0,1,2].map(k=>medusa(w,school,k)),target=vec(),eye=vec()
 school.name='海月游灯'
 chamber.assembly=assembly;chamber.cages=cages;chamber.family=family
 const path=new T.CatmullRomCurve3([
    vec(.0,-1.394,-11.861),vec(-.132,-1.271,-11.302),vec(-.302,-1.667,-10.613),vec(-.123,-1.49,-9.535),vec(.12,-1.422,-8.161),
    vec(.031,-1.155,-7.548),vec(.588,-.381,-6.736),vec(1.264,.851,-6.426),vec(1.663,1.296,-6.442)
 ])
 function unfold(pos,dt,jump){
    const j=w.journey,r=w.realm
    const freed=r?.has('seamoon')&&j.mode==='play'
    const age=freed?r.elapsed('seamoon'):0,u=smooth(age,.136,1.737)
    for(let i=0;i<2;i++){
       const d=i?1:-1,a=d*.92*u
       cages[i].rotation.y=a
       cages[i].scale.z=1-.204*u
       cages[i].position.x=d*.107*u
    }
    contact.z=-54-11.971-.201*u;contact.rz=.664-.227*u;contact.rx=.657+.306*u
    if(!jump&&j.mode==='play'&&pos.y<5.93&&pos.z< -63.42&&pos.z> -66.72&&abs(pos.x+86)<4.5&&!r.has('submerged-hall')){
       r.obtain('submerged-hall')
       if(!freed)r.message('潮生殿','Sunken sanctuary','转动两侧的月盘，放海月回到池里。','Turn both moon dials to set the jellies free.',5.422)
    }
 }
 ;(w.movingParts??=[]).push({update:unfold})
 w.actors.push(({pos,t})=>{
    const r=w.realm,j=w.journey
    const distance=pos.distanceToSquared(centre),awake=r.has('seamoon')&&j.mode==='play'
    const age=awake?r.elapsed('seamoon'):0
    assembly.visible=distance<22**2&&pos.y<9
    school.visible=distance<47**2&&(awake||assembly.visible)
    if(assembly.visible){
       for(let i=0;i<2;i++){
          dials[i](r,t)
          lights[i].material.opacity=(r.has(i?'tide-east':'tide-west')?.892:.651)+.082*sin(4*t+i)
       }
    }
    if(!school.visible)return
    eye.copy(pos).sub(p.position)
    family.forEach((fish,k)=>{
       const at=t*1.37+k*2.15,V=age-1.66-k*1.537
       const f=smooth(V,0,7.116),size=k===0?.814:.465
       fish.visible=awake||!k
       if(!fish.visible)return
       const w0=k===0?1:smooth(V,-.84,.421)
       const u=smooth(V,5.532,8.844)
       const a=age>2000?at*.437:(V-6.48)*.547+k*1.741
       const z=-6.456+.812*sin(a*1.23)
       target.set(2.064*cos(a),1.026+.553*cos(a*1.367)+.237*k,z)
       const cur=path.getPointAt(f)
       const bend=1-smooth(cur.z,-7.143,-6.373)
       cur.x+=.102*sin(at*1.427)*f
       cur.lerp(target,u)
       cur.y+=.067*sin(at*3.1)
       // Give a player standing in the throat a shoulder's width.
       const gap=cur.distanceTo(eye),dodge=1-smooth(gap,.316,1.102)
       const side=k===1?-1:1
       const lane=clamp((cur.x-eye.x)*2.2+.35*side,-1,1)
       cur.x+=dodge*lane*.436
       cur.y+=dodge*(.545-.294*abs(lane))
       fish.position.copy(cur)
       fish.rotation.z=.153*sin(at*.7);fish.rotation.x=.122*sin(at*1.21)+.466*sin(PI*f)
       fish.rotation.y=at*.377
       fish.scale.setScalar(max(.001,w0*size*(1-bend*.176)))
    })
 })
}
