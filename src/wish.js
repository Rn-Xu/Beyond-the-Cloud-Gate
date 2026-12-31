import {T,PI,tau,half,sin,cos,max,min,abs,smooth,lerp,clamp,vec,col,rng,flat,group,mesh,canvasMap,surface,Batch,glow,WOOD,WHITE} from './base'
import {turn,leafRelief,teal,wire,gilt,bronze,malachite,fine,flourish,pair} from './craft'
import {point} from './interest'

// Keep the shape of the brush mark, not tracked positions, timestamps or
// controller data. Regardless of input speed, store 49 pairs on a byte grid.
export function paperMark(points,plane,vr){
 const q=new T.CatmullRomCurve3(points)
 const right=vec(-plane.z,0,plane.x).normalize(),up=right.clone().cross(plane).normalize()
 const ps=q.getSpacedPoints(48)
 const x=ps.map(p=>p.dot(right)),y=ps.map(p=>p.dot(up))
 const W=max(...x)-min(...x),H=max(...y)-min(...y),L=max(W,H)
 if(!Number.isFinite(L)||L<(vr?.051:.112))return null
 return x.map((a,k)=>[Math.round(127.5+(a-min(...x)-.5*W)*252/L),
   Math.round(127.5-(y[k]-min(...y)-.5*H)*252/L)])
}
export function validMark(data){
 return Array.isArray(data)&&data.length===49&&data.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=255))
}
function paint(c,stroke){
 const rand=rng(9607)
 const bg=c.createRadialGradient(248,315,42,267,349,446)
 for(const [u,k] of [[0,'#fff4c6'],[.44,'#ffe79c'],[.71,'#ffc36a'],[.97,'#de6628'],[1,'#ffb23c']])bg.addColorStop(u,k)
 c.fillStyle=bg;c.fillRect(0,0,512,640)
 for(let i=0;i<3000;i++){
   const x=rand(0,512),y=rand(0,640)
   c.fillStyle=i%2?'#944c1525':'#ffefe345'
   c.fillRect(x,y,rand(1,2),rand(3,13))
 }
 c.lineWidth=5;c.strokeStyle='#922c1f';c.strokeRect(12,21,488,598)
 c.lineWidth=3;c.strokeRect(23,35,466,570)
 for(let d of pair){
    c.save();c.translate(256,320);c.rotate(d<0?PI:0)
    c.strokeStyle='#983314';c.lineWidth=6
    c.beginPath();c.moveTo(-228,-216)
    for(let i=-4;i<=4;i++){
       const x=i*48
       for(let [u,v] of [[-26,28],[-26,3],[8,3],[8,23],[-11,23],[-11,15],[1,15]])c.lineTo(x+u,v-263)
       c.moveTo(x+21,-235)
    }c.stroke()
    c.restore()
 }
 c.lineWidth=3;c.strokeStyle='#db8539';c.beginPath();c.arc(256,305,211,0,tau);c.stroke()
 if(stroke){
   const pts=stroke.map(([x,y])=>[81+x*1.37,132+y*1.37])
   c.lineCap='round'
   for(let j=0;j<4;j++){
     for(let i=0;i<pts.length-1;i++){
       const [x,y]=pts[i],[x1,y1]=pts[i+1]
       const f=i/(pts.length-1),w=.564+.543*sin(PI*f+.521)
       const R=rand(-2,2)
       c.beginPath();c.moveTo(x+R,y);c.lineTo(x1+R,y1)
       c.strokeStyle=['#a84a18','#602619','#501718','#412028ad'][j]
       c.lineWidth=(24-3*j)*w;c.stroke()
     }
   }
   c.fillStyle='#a1221b';c.fillRect(374,453,64,63)
   c.fillStyle='#ffdaa7';c.font='46px KaiTi, STKaiti, serif';c.fillText('愿',383,501)
 }else{
    c.strokeStyle='#db853e88';c.lineWidth=4;c.setLineDash([7,12]);c.beginPath()
    c.moveTo(256,148);c.lineTo(422,307);c.lineTo(256,471);c.lineTo(89,307);c.closePath();c.stroke()
    c.setLineDash([])
 }
}
function lantern(w,p){
 const root=group(p),b=new Batch(),g=new Batch()
 const skin=canvasMap(512,640,c=>paint(c,null))
 skin.anisotropy=4
 const material=flat(WHITE,{map:skin,side:T.DoubleSide})
 // The four sheets bow between the lacquered ribs.
 for(let i=0;i<4;i++){
    const a=i*half
    b.frame(0,0,0,a,()=>{
      for(let d of pair){
         b.box(0x772825,0,d*.413,.322,.716,.064,.061,WOOD)
         b.box(gilt,0,d*.398,.358,.774,.014,.031)
         b.box(0x116467,0,d*.442,.331,.736,.031,.066)
         b.egg(wire,.331,d*.4,.332,.06,.044,.055,0,8)
      }
      b.box(bronze,.323,0,.328,.05,.821,.049,WOOD)
      b.box(wire,.339,0,.344,.022,.823,.022)
      b.rod(gilt,[.336,.456,.336],[0,.612,0],.016,.013,0,6)
      b.rod(bronze,[.324,-.453,.317],[0,-.578,0],.011,.019,0,6)
      b.egg(0xb22d19,.312,-.487,.319,.034,.047,.034,0,7)
      b.cyl(0xe65822,.318,-.594,.321,.032,.159,.016,0,8)
    })
    const geo=surface(8,12,(u,v)=>[(u-.5)*.638,(v-.5)*.788,.322+.057*sin(u*PI)*sin(PI*v)+.003*sin(v*61)])
    mesh(root,geo,material).rotation.y=a
 }
 turn(b,0,.564,0,[[0,.097,bronze],[.041,.127,gilt],[.066,.084,teal],[.136,.043,bronze],[.173,0,wire]],12)
 b.ring(gilt,0,.72,0,.054,.011,0,0,0,14,5)
 b.cyl(0x76281e,0,-.57,0,.12,.043,.139,0,14)
 g.egg(0xffedaf,0,-.145,0,.188,.278,.184,0,13)
 g.egg(0xffac3e,0,-.487,0,.07,.154,.07,0,12)
 const metals=b.draw(root,w.pal.arch),fire=g.draw(root,w.pal.light)
 const light=glow(root,w.maps.glow,0xff9930,0,-.12,0,1.986,.472)
 root.name='山河一笔 · 祈愿灯'
 function repaint(stroke){
    paint(skin.image.getContext('2d'),stroke)
    skin.needsUpdate=true
 }
 return {root,material,repaint,light,fire,metals}
}
function dais(s,z){
 const {b,l}=s
 const h=.184
 turn(b,0,h,z,[[0,.928,0x293a49],[.054,.904,gilt],[.099,.891,malachite],[.139,.892,teal],
    [.148,.834,gilt],[.207,.683,bronze],[.254,.66,gilt],[.286,.437,teal],[.449,.34,malachite],
    [.551,.547,gilt],[.566,.652,teal],[.645,.672,bronze],[.671,.645,wire],[.683,.392,teal],[.689,0,malachite]],16)
 s.solid(0,h,z,.701,.68,.701,true)
 for(let k=0;k<12;k++){
   b.frame(0,h,z,k*PI/6,()=>{
      leafRelief(b,(a,v,r)=>[a,v,.512-.12*sin(PI*(v-.23)/.36)+r],[0,.236],[0,.588],.103,[0x602722,gilt,wire],.041,12,.046)
      b.egg(wire,0,.593,.66,.107,.027,.029,0,9)
      b.egg(0x42bbb1,0,.599,.679,.051,.051,.028,0,10)
      b.tube(gilt,[[.103,.16,.72],[0,.256,.817],[-.102,.159,.721]],.022,8,6,.013)
   })
 }
 l.ring(0xffdc93,0,h+.696,z,.571,.013,half,0,0,39,6)
 b.ring(0x3b9c98,0,h+.704,z,.442,.013,half,0,0,39,6)
}
function festival(w,p){
 const q=new T.Object3D(),N=65,dots=new T.InstancedMesh(new T.OctahedronGeometry(.056),flat(0xffd76c),N*3)
 const strips=new Batch(),b=new Batch()
 strips.box(0xffb968,0,0,0,.41,.57,.41)
 for(let d of pair){
   strips.box(0xff5926,0,d*.277,0,.45,.052,.45)
   for(let dir of pair){
     b.box(0x904628,d*.201,0,dir*.201,.037,.565,.037)
   }
 }
 b.egg(0xab4728,0,-.313,0,.074,.127,.074,0,7)
 const panels=new T.InstancedMesh(strips.geo(),w.pal.light,N)
 const frames=new T.InstancedMesh(b.geo(),w.pal.arch,N)
 const parts=[panels,frames,dots]
 for(let part of parts){part.frustumCulled=false;p.add(part)}
 return (pos,t,age)=>{
    const show=age>1.146&&pos.distanceToSquared(p.position)<89**2
    for(let part of parts)part.visible=show
    if(!show)return
    for(let i=0;i<N;i++){
      // A ring of rising lights over the cliff, clear of the tree and pier.
      const a=.33+(i*.381966%1)*(tau-.66)
      const rad=14.34+sin(i*1.739)*3.455+2.58*sin(i+t*.246)
      const u=(t*(.041+.025*(.5+.5*sin(i*8)))+i*.61803399)%1
      const x=sin(a)*rad,y=u*21.345-3.81,z=cos(a)*rad
      const k=(.61+.331*sin(i*7.11))*smooth(u,0,.21)*(1-smooth(u,.761,1))*smooth(age,1.146,5.488)
      q.position.set(x,y,z)
      q.rotation.set(.157*sin(2*t+i),a+t*.29,.136*cos(1.71*t-i))
      q.scale.setScalar(k*smooth(pos.distanceTo(q.position.clone().add(p.position)),.445,1.63))
      q.updateMatrix();panels.setMatrixAt(i,q.matrix);frames.setMatrixAt(i,q.matrix)
      for(let v=0;v<3;v++){
        q.position.set(x+.472*sin(i+t+v),y-.57-.461*v,z+.412*cos(i+t))
        q.scale.setScalar(k*(1-.27*v));q.updateMatrix();dots.setMatrixAt(i*3+v,q.matrix)
      }
    }
    for(let part of parts)part.instanceMatrix.needsUpdate=true
 }
}
export function wishAltar(s){
 const {p,w}=s,z=1.812,h=1.661
 dais(s,z)
 const lamp=lantern(w,p),{root}=lamp,wind=festival(w,p)
 const home=group(w.scene,0,0,40)
 home.name='灯归浮生'
 const copies=pair.map(d=>{
   const lantern=root.clone(),x=d*2.463,y=2.339,z=-6.19
   const hook=new Batch()
   hook.rod(0x7e2a24,[x,y+.47,z],[x,4.492,z],.016,.023,0,6)
   for(let height of [2.874,3.095,4.269]){
      hook.egg(gilt,x,height,z,.044,.052,.044,0,7)
   }
   hook.draw(home,w.pal.arch)
   lantern.position.set(x,y,z);lantern.scale.setScalar(.677);home.add(lantern)
   return lantern
 })
 const mark=p.localToWorld(vec(0,h,z)),eligible=()=>w.journey.mode==='play'&&!w.journey.riding&&mark.distanceToSquared(w.journey.pos)<8.671
 let past=null
 const memory={
   mark,root,home,
   accepting:()=>eligible()&&(!w.realm.has('wish')||w.realm.elapsed('wish')>11.41),
   release(data){
      const r=w.realm
      if(!memory.accepting())return false
      r.glyph=data
      r.obtain('wish')
      w.sky.set(true,3.49)
      w.sound.event('arrive')
      r.message('一笔长明','A light of your own','抬头看灯。浮生阁檐下，也会挂起你亲手画的灯。','Look up. Your mark also hangs at the entrance to the Scholar’s House.',6.27)
      return true
   }
 }
 point(s,'wish-paper',[0,h,z],'为天灯落笔','Inscribe a lantern',r=>r.trace('wish'),
    {range:2.932,weight:.484,when:()=>memory.accepting(),tolerance:.415})
 w.actors.push(({pos,t})=>{
   const r=w.realm,lit=r?.has('wish')&&!!r.glyph
   if(past!==(r.glyph||null)){past=r.glyph||null;lamp.repaint(past)}
   const age=lit?r.elapsed('wish'):0
   const progress=smooth(age,1.48,9.731)
   const spent=age>9.718
   // The inscribed lantern goes up. Another folded sheet takes its place.
   wind(pos,t,age)
   root.visible=pos.distanceToSquared(p.position)<91**2
   if(root.visible){
      root.position.set(spent?0:1.236*progress*sin(t),h+.056*sin(2*t)+(spent?0:progress*9.371),z+(spent?0:1.186*sin(progress*PI)))
      root.rotation.set(.04*sin(2.3*t),.074*sin(t*1.59)+(spent?0:progress*tau*.631),.044*sin(t*1.62))
      root.scale.setScalar(spent?smooth(age,9.79,11.173):1-smooth(progress,.779,1))
      lamp.light.material.opacity=.376+.085*sin(t*4.736)+.389*smooth(age,.02,.256)*(1-smooth(age,2.66,4))
      lamp.fire.visible=!!lit
   }
   home.visible=!!lit&&pos.distanceToSquared(home.position)<71**2
   if(home.visible)for(let i=0;i<2;i++){
      copies[i].rotation.y=.133*sin(t*1.42+i*3.211)
      copies[i].rotation.z=.047*cos(t*1.634+i)
   }
 })
 w.wish=memory
}
