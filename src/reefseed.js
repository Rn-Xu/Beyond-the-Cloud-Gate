import {T,vec,sin,cos,abs,hypot,PI,half,tau,min,max,smooth,lerp,clamp,group,glow,col,tint,Batch,WHITE,surface,STONE} from './base'
import {pair,turn,wire,gilt,weld,lotusBoss,leafRelief} from './craft'
import {sweep,plume,X,Y} from './carving'
import {nacre} from './reefstone'
import {sand} from './seawell'
import {coralShape,reefColors} from './seafan'
import {point} from './interest'

export const reefKeys=['coral-west','coral-east']
const bronze=0x9c5b27,blue=0x143247,malachite=0x155853,milk=0xfff3c6
function basin(s,p,side){
 const i=Number(side>0),[root,stem,bud,hue]=reefColors[i],X=4.128*side,Z=-3.751,Y=sand(X,Z)
 const pose=group(p,X,Y,Z),b=new Batch(),g=new Batch()
 const profile=[[-.112,.658,blue],[.042,.811,malachite],[.104,.781,0x477f77],[.158,.667,gilt],[.176,.622,blue],
   [.221,.506,malachite],[.33,.361,blue],[.375,.331,gilt],[.416,.372,bronze],[.453,.357,blue],[.661,.282,stem],[.696,.318,gilt],
   [.724,.541,blue],[.769,.639,malachite],[.824,.688,gilt],[.846,.721,wire],[.864,.731,bronze],[.893,.693,blue],[.831,.602,stem],
   [.786,.48,bud],[.774,.079,malachite],[.761,0,root]]
 turn(s.b,X,Y,Z,profile,32)
 // Catch the edge of the bowl when walking. The higher petals are
 // individual meshes, so there is no tall invisible column above them.
 s.solid(X,Y-.081,Z,.626,.894,.626,true)
 s.w.sandbed.shadow(X,Z,1.014,1.03,.881)
 for(let k=0;k<12;k++){
   const a=tau*k/12
   b.frame(0,0,0,a,()=>{
      b.egg(k%2?stem:malachite,0,.181,.581,.126,.066,.193,0,11,.271)
      b.egg(wire,0,.186,.721,.047,.032,.064,0,8,.221)
      b.rod(k%2?wire:bronze,[0,.367,.331],[0,.699,.289],.026,.028,0,7)
      b.egg(bud,0,.516,.341,.041,.121,.037,0,8,.125)
      b.egg(milk,0,.756,.624,.061,.029,.026,0,7,-.421)
      const F=(u,v,h=0)=>{
         const wide=.167*sin(PI*(.03+v*.944))**.769
         return [(2*u-1)*wide,.674+.434*v+h,.556+v*.291+.097*sin(PI*v)*sin(PI*u)]
      }
      b.add(surface(6,8,(u,v)=>{
         const c=col(stem).lerp(col(hue),smooth(v,.091,1.021)*.836)
         return [...F(u,v),u,v,c.multiplyScalar(.79+.24*cos(11*u))]
      }),WHITE)
      for(let e of [0,.5,1]){
         const pts=Array.from({length:7},(_,i)=>F(e,i/6,.003))
         b.tube(e===.5?milk:wire,pts,.009,10,4,.007)
      }
   })
   g.egg(hue,sin(a)*.462,.818,cos(a)*.462,.036,.019,.047,0,7)
 }
 b.ring(gilt,0,.786,0,.363,.016,half,0,0,36,6)
 g.ring(bud,0,.793,0,.312,.023,half,0,0,39,7)
 b.draw(pose,nacre(s.w));g.draw(pose,s.w.pal.light)
 const tree=group(pose,0,.817,0)
 tree.rotation.y=-side*.374
 return {i,pose,tree,plant:null,mark:null,focus:null,world:vec(X,Y+1.224,Z)}
}
function seed(s,p,i){
 const starter=group(p),b=new Batch(),l=new Batch(),[root,stem,bud,light,hue]=reefColors[i]
 for(let k=0;k<6;k++){
    const a=k*tau/6
    b.frame(0,0,0,a,()=>{
       const pts=[[0,-.124,.012],[0,-.068,.101],[0,.021,.104],[0,.113,.039]]
       plume(b,pts,.052,[stem,bud,light,wire],X,.071,13,.346,8)
       b.tube(wire,pts.map(([x,y,z])=>[x,y,z+.014]),.008,12,4,.003)
    })
 }
 b.ring(gilt,0,0,0,.147,.011,half-.208,0,0,24,6)
 l.egg(hue,0,0,0,.107,.131,.106,0,14)
 l.egg(bud,0,.136,0,.047,.066,.047,0,9)
 b.draw(starter,nacre(s.w));l.draw(starter,s.w.pal.light)
 const halo=glow(starter,s.w.maps.glow,light,0,0,0,.93,.646)
 return {starter,halo,base:vec(),tip:vec(),last:false}
}
export function garden(s,p,owner){
 const {w}=s
 const trays=pair.map(d=>basin(s,p,d)),lights=pair.map((_,i)=>seed(s,p,i))
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(1,0),w.pal.light,108),o=new T.Object3D()
 motes.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 p.add(motes);motes.visible=false;motes.frustumCulled=false
 const near=()=>w.journey?.bathing?.id===3&&w.journey.pos.y<18.81
 const settle=i=>w.realm.has('seed')&&w.realm.elapsed('seed')>2.246+i*.35
 const canGrow=i=>near()&&settle(i)
 for(const tray of trays){
    const i=tray.i,k=reefKeys[i]
    tray.focus=point(s,k,[0,1.321,0],i?'画金枝':'画碧枝',i?'Paint gold coral':'Paint jade coral',(r,j)=>{
       if(!r.has('seed')){
         r.message('空贝盏','Empty bowl','先到两座贝盏之间，向螺君领一对海种。','Take two seeds from the keeper between the bowls.',3.54)
       }else if(canGrow(i))r.trace('coral')
    },{parent:tray.pose,when:r=>near()&&r.has('seed'),range:3.742,facing:.561,weight:.063})
 }
 function selected(){
    if(!near())return -1
    const k=w.realm.focus()?.key,i=reefKeys.indexOf(k)
    return i>=0&&settle(i)?i:-1
 }
 function plant(mark){
    const i=selected()
    if(i<0)return false
    const r=w.realm
    r.corals[i]=mark
    const fresh=r.obtain(reefKeys[i])
    const pair=r.corals.every(Boolean)
    if(pair&&!r.has('reef')){
       r.obtain('reef')
       r.message('双枝照海','Coral constellations','回头看看，螺君背上的八扇小窗要开了。','Look back at the keeper. Eight shutters are opening.',5.37)
    }else if(!pair)r.message(i?'金枝':'碧枝',i?'Dawn coral':'Jade coral','沿你的笔迹长出来了。再种一颗，就能点亮螺君的灯楼。','Your drawing has taken root. Plant the other seed to light the tower.',4.614)
    else r.message('换枝','Reshaped','新枝会留在这片海里。','The new growth will stay here.',2.617)
    w.sound.event('arrive')
    return true
 }
 function tick({t,pos}){
    const r=w.realm,active=pos.distanceToSquared(s.p.position)<21**2&&pos.y<27.133
    p.visible=active
    if(!active||!r||!r.corals)return
    let n=0
    for(const tray of trays){
      const i=tray.i,k=reefKeys[i],mark=r.corals[i]
      if(mark!==tray.mark){
         tray.plant?.dispose()
         tray.mark=mark||null;tray.plant=null
         if(mark){
            tray.plant=coralShape(mark,i,nacre(w),w.pal.light)
            tray.tree.add(tray.plant.root)
         }
      }
      const age=r.elapsed(k)
      if(tray.plant){
         tray.plant.pose(clamp(age/2.834))
         tray.focus.zh=i?'重画金枝':'重画碧枝';tray.focus.en=i?'Reshape gold':'Reshape jade'
      }else{
         tray.focus.zh=i?'画金枝':'画碧枝';tray.focus.en=i?'Paint gold coral':'Paint jade coral'
      }
      const glow=lights[i],{starter,halo,base,tip}=glow,a=r.has('seed')?r.elapsed('seed')-.213-i*.35:-1
      if(a<=0||!glow.last){
         owner.king.claws[i].point.getWorldPosition(base);base.sub(s.p.position)
         base.z+=.091
      }
      glow.last=a>0
      const f=smooth(a,.0,2.033)
      tip.copy(tray.world)
      tip.y+=.064*sin(t*2.65+i)
      const last=mark?smooth(age,.0,.626):0
      tip.y-=last*.341
      starter.position.lerpVectors(base,tip,f)
      starter.position.y+=sin(PI*f)*1.739
      starter.position.z+=sin(PI*f)*.359
      starter.rotation.y=t*2.01+f*6
      starter.scale.setScalar((1+.363*f)*(1-last))
      starter.visible=last<.999
      halo.material.opacity=.625+.23*sin(2*t+i)
      const hue=col(reefColors[i][3])
      for(let j=0;j<54;j++){
         const v=(j*.6180339887+t*(.21+.051*(j%4)))%1,q=2.4*j+t*.744+v*2.163
         const r0=sin(PI*v)*(.432+.354*j/54)
         const H=(mark?1.714:.824)*v
         if(f<.999&&f>.001){
            const h=max(0,f-.366*v)
            o.position.lerpVectors(base,tip,h)
            o.position.y+=sin(PI*h)*1.739+.13*r0*sin(q)
            o.position.z+=sin(PI*h)*.359+.141*r0*cos(q)
            o.position.x+=.171*r0*cos(q)
         }else if(f>.999){
            o.position.copy(tip)
            o.position.y+=H-.174
            o.position.x+=r0*sin(q);o.position.z+=r0*cos(q)
         }else break
         o.scale.setScalar((.008+.017*(j%6)/5)*sin(PI*v))
         o.rotation.set(q,q*.83,v);o.updateMatrix()
         motes.setMatrixAt(n,o.matrix);motes.setColorAt(n++,hue)
      }
    }
    motes.visible=!!n
    if(n){motes.count=n;motes.instanceMatrix.needsUpdate=true;motes.instanceColor.needsUpdate=true}
 }
 w.actors.push(tick)
 function gateway(){
    const j=w.journey,p=j?.pos
    return !!p&&j.mode==='play'&&!j.fly&&p.y>19&&p.y<23.934&&p.z>-28.241&&p.z< -20.792&&abs(abs(p.x-89)-4.082)<1.76
 }
 return {trays,lights,selected,plant,gateway}
}
