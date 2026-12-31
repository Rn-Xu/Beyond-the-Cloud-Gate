import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {sites,GATE,localToWorld} from './locations'
import {gilt,wire,bronze,teal,malachite,pair,turn,lotusBoss,jewel} from './craft'

function drifting(w){
 const r=rng(138),rand=r,mat=flat(WHITE,{side:T.DoubleSide,vertexColors:false})
 const petal=surface(5,6,(u,v)=>[(u-.5)*sin(PI*v)**.62,.168*sin(PI*v)+.242*(u-.5)**2,(v-.5)*1.44])
 const spots=[[0,1,-4,7.26,7,74],[-86,7,-54,14,12,193],[32,34,-91,14,8,86]]
 // Drift out of view behind the ridge. Slow the fade as a petal
 // approaches tile or passes the viewer, with no particles indoors.
 const local=vec(),sheds=w.shelters||[]
 const clearance=(x,y,z)=>{
   let s=1
   for(const {local:mat,rx,rz} of sheds){
     local.set(x,y,z).applyMatrix4(mat)
     if(local.y>1.01||local.y< -18.5)continue
     const gap=max(abs(local.x)-rx,abs(local.z)-rz,local.y)
     if(gap<=0)return 0
     s=min(s,smooth(gap,0,.693))
   }
   return s
 }
 const petals=[],suns=[]
 const N=w.compact?56:133
 for(let [X,Y,Z,R,H,n] of spots)for(let i=0;i<n;i++){
    let a=rand()>.5?1:-1
    petals.push({X,Y,Z,R,H,x:r(-R,R),y:r(0,H),z:r(-R,R),size:r(.033,.103),a:r(0,6.28),s:r(.4,1.262)})
 }
 const cloud=new T.InstancedMesh(petal,mat,petals.length+N)
 cloud.frustumCulled=false;w.scene.add(cloud)
 const dummy=new T.Object3D(),colors=[0xffa899,0xffd1d6,0xff8586,0xffe5d9,0xffbdb8]
 for(let i=0;i<petals.length+N;i++)cloud.setColorAt(i,col(colors[floor(rand(0,colors.length))]))
 for(let i=0;i<N;i++)suns.push([r(-12,12),r(-7,7),r(-12,12),r(.031,.118),r(0,6)])
 let points=[],speed=[],tint=[]
 for(let i=0;i<(w.compact?493:1100);i++){
  let x=rand(-16,16),y=rand(-8,10),z=rand(-16,16)
  points.push(x,y,z);speed.push(rand(.28,.732));tint.push(1.34,rand(.672,1.13),rand(.318,.913))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 const glitter=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:.081,map:w.maps.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.776}))
 glitter.frustumCulled=false;w.scene.add(glitter)
 w.actors.push(({t,pos,velocity=0,flight=0})=>{
  let i=0
  for(let {X,Y,Z,R,H,x,y,z,size,a,s} of petals){
    const phase=s*t+a
    let dx=X+mod(x+phase*.814,2*R)-R,dy=Y-.285+mod(y-t*s*.613,H),dz=Z+z+sin(phase)*.844
    let dist=(dx-pos.x)**2+(dy-pos.y)**2+(dz-pos.z)**2
    if(dist>1344)continue
    dummy.position.set(dx,dy,dz)
    dummy.rotation.set(phase*1.843,phase*1.26,a+sin(phase)*1.306)
    const cover=clearance(dx,dy,dz)
    if(!cover)continue
    dummy.scale.setScalar(size*cover*smooth(dist,.077,.876)*smooth(dy-Y,-.3,.48)*(1-smooth(dy-Y,H-1.081,H-.29)))
    dummy.updateMatrix();cloud.setMatrixAt(i++,dummy.matrix)
  }
  if(flight>.05)for(let [x,y,z,size,a] of suns){
    let ax=mod(x-pos.x+t*.871,24)-12,ay=mod(y-pos.y-t*.54,14)-7,az=mod(z-pos.z,24)-12
    let r=hypot(ax,ay,az)
    let wind=velocity*clamp(1-r/8)*.18
    dummy.position.set(pos.x+ax+sin(a+t)*wind,pos.y+ay+cos(t*2.3+a)*wind,pos.z+az)
    dummy.rotation.set(a+t*1.829,t*.91,cos(a+2*t))
    dummy.scale.setScalar(size*flight*(1-smooth(r,8,12))*smooth(r,.3,1.4)*clearance(dummy.position.x,dummy.position.y,dummy.position.z))
    dummy.updateMatrix();cloud.setMatrixAt(i++,dummy.matrix)
  }
  cloud.count=i;cloud.instanceMatrix.needsUpdate=true
  let arr=g.attributes.position.array
  for(let j=0;j<arr.length;j+=3){
    arr[j]=pos.x+mod(points[j]-pos.x+t*speed[j/3],32)-16
    arr[j+1]=pos.y+mod(points[j+1]-pos.y+t*.24,18)-9
    arr[j+2]=pos.z+mod(points[j+2]-pos.z,32)-16
  }
  g.attributes.position.needsUpdate=true
 })
 // The old square ground billboards appeared suspended in the pond.
 // A notched, rolled petal has the same silhouette above and below it.
 const flake=surface(6,7,(u,v)=>{
    const a=u*2-1,leaf=sin(.035+v*(PI-.074))**.594
    return [a*.454*leaf,.144*a*a*leaf+.092*v*v-.047*cos(v*PI),(v-.483)*1.456-.192*v**3*(1-Math.abs(a)**.73)]
 },true)
 const mulch=new Batch()
 for(let [x,y,z,n] of [[0,.013,0,111],[-3.8,.075,-5.69,56],[-86,6.025,-54,206],[32,33.02,-91,138]]){
  for(let i=0;i<n;i++){
    let xx=rand(-2.97,2.96),zz=rand(-2.121,1.287),s=rand(.026,.064)
    if(y<.1&&z===0&&abs(xx)<.98)continue
    if(z< -25){xx*=3.2;zz*=4.8}
    const c=colors[floor(rand(0,5))],h=y+rand(.0,.007),a=rand(0,tau)
    const wet=x===-86&&hypot(xx,zz+1.31)<8.13
    if(wet&&(abs(xx)<1.733||abs(zz+1.316)<1.754||abs(xx)<2.938&&abs(zz+1.316)<2.937))continue
    mulch.frame(x+xx,wet?6.1112:h,z+zz,a,()=>mulch.add(flake,c),s*(wet?1.131:1))
  }
 }
 mulch.draw(w.scene,w.pal.light)
}
function streamers(w){
 const b=new Batch(),rand=rng(609),positions=[],feet=[]
 // Width and height are local metres. Pairs are anchored back from the
 // rail and open toward unobstructed air, away from the eave and tree.
 const pairs=[
    [0,4.864,0,-2.612,3.128,.954,-.38],
    [1,5.374,0,10.782,3.718,-.752,.673],
    [1,20.558,-14.628,17.536,2.634,-.817,.686],
    [3,1.831,.161,9.337,3.59,.908,.399],
    [4,3.424,.036,6.581,3.339,.797,.63]
 ]
 for(let [id,u,y,z,h,dx,dz] of pairs)for(const d of pair){
   const x=d*u,base=localToWorld(id,[x,y,z]),p=base.clone().add(vec(0,h,0))
   const spin=(id===1?GATE.turn:0)+Math.atan2(-dz,d*dx)
   if(__DEBUG__)feet.push({base,id,h})
   b.frame(base.x,base.y,base.z,spin,b=>{
      turn(b,0,0,0,[[-.018,.256,0x755447],[.073,.254,0xc9b891],[.147,.212,0x876745],[.193,.179,gilt],
       [.237,.173,teal],[.304,.124,malachite],[.349,.134,gilt],[.438,.083,bronze],[.447,.042,bronze]],10)
      b.cyl(0x8b3929,0,h*.5+.21,0,.072,h-.31,.05,WOOD,10,2,1)
      turn(b,0,0,0,[[h-.802,.051,bronze],[h-.769,.079,gilt],[h-.697,.074,malachite],[h-.661,.061,bronze],
        [h-.192,.063,0xbd652e],[h-.139,.077,gilt],[h-.116,.101,teal],[h-.074,.132,malachite],
        [h-.036,.104,wire],[h+.002,.059,bronze],[h+.082,.032,gilt],[h+.168,0,wire]],10)
      b.ring(gilt,0,h+.189,0,.095,.017,0,0,0,21,5)
      b.egg(0x4ec1ba,0,h+.19,0,.054,.065,.054,0,9)
      b.egg(wire,0,h+.31,0,.026,.054,.026,0,7)
      for(let j=0;j<3;j++){
        const Y=h-.242-j*.185
        b.ring(gilt,0,Y,0,.068,.014,half,0,0,20,4)
      }
      for(let j=0;j<3;j++)b.cyl(j===1?teal:wire,0,.63+.092*j,0,.087,.054,.088,0,10)
   })
   const ph=rand(0,tau)
   for(let k=0;k<3;k++){
     const L=[3.21,2.63,2.14][k]*(id===0||id===3||y< -12?.785:.971)*rand(.93,1.07),W=[.167,.113,.071][k]
     const width=[0,.08,.159,.266,.5,.766,.841,.92,1]
     const palette=k===0?[0x96171c,0xf24823]:k===1?[0xac2916,0xfd873c]:[0xb37436,0xffd46c]
     const g=surface(w.compact?20:36,width.length-1,(q,v,i,j)=>{
        const thread=j===1||j===7
        let c=thread?wire:palette[i%3===0?0:1]
        if(k===0&&!thread&&abs(.5-v)<.21&&i>1&&i<13)c=0xd53b22
        return [q*L,(width[j]-.5)*W,0,q,width[j],tint(c,.936+.123*cos(q*17.76))]
     })
     const a=g.attributes.position
     const f=mesh(w.scene,g,w.pal.light,p.x,p.y-.238-k*.186,p.z)
     f.name='云幡';f.rotation.y=spin
     g.computeBoundingSphere();g.boundingSphere.radius+=1.117
     const range=Array.from(a.array)
     const stride=a.count/width.length
      const sail=Array.from({length:stride},(_,i)=>{
         const x=range[i*3],u=x/L
         return {x,u,fold:.919+.126*sin(u*PI*3.5)-.227*u**2,tip:.318*u**14/W}
      })
      positions.push({f,g,a,range,L,W,ph,k,site:id,stride,sail})
   }
 }
 const poles=b.draw(w.scene,w.pal.arch)
 poles.name='幡座';w.masonry.push(poles)
 function animate(t){
  for(const {a,range,ph,k,stride,sail} of positions){
    const broad=.446*sin(t*.739+ph),xyz=a.array
    for(let col=0;col<stride;col++){
      const {x,u,fold,tip}=sail[col],wave=t*3.21-x*3.044+ph
      const tilt=.597*u*sin(wave-.159),s=sin(wave)
      const sx=.048+x*(.821+.037*s),sy=cos(tilt)*fold,sz=sin(tilt)*fold
      const dy=x*(-.143+.038*s+.077*cos(x*2+t*1.842))-.021*k*u
      const dz=u*(broad+.23*sin(wave-.486))+.017*k*u
      // All nine samples across a section share its angle and displacement.
      for(let i=col*3;i<xyz.length;i+=stride*3){
        const y=range[i+1]
        xyz[i]=sx+.023*y+abs(y)*tip
        xyz[i+1]=sy*y+dy
        xyz[i+2]=sz*y+dz
      }
    }
    a.needsUpdate=true
  }
 }
 w.actors.push(({t})=>animate(t))
 if(__DEBUG__)w.banners={positions,animate,poles,feet}
}
export function breathe(w){drifting(w);streamers(w)}

