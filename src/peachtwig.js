import {T,PI,tau,sin,cos,abs,clamp,lerp,min,max,sqrt,pow,vec,col,tint,rng,smooth,surface,lit,Batch,WHITE,FLOWER} from './base'

// Each spray drapes over a convex support. The tips roll under the crown;
// the reverse angle sees another curved spray and the twigs underneath.
export function bloomSpray(t,hue,x,y,z,width,height,pitch,yaw,roll,flip,seed){
 const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
 const m=new T.Matrix4().makeRotationFromQuaternion(q)
 const top=abs(pitch)>1
 const g=surface(t.compact?3:5,t.compact?2:3,(u,v)=>{
    const a=2*u-1,b=2*v-1
    const lip=sin(PI*u)*sin(PI*v)
    const ripple=.074*sin(5.61*u+seed)*cos(3.86*v+.68*seed)*lip
    const depth=(.247*lip-.069*a*a-.031*b*b+ripple+.079*sin(seed)*a*b)*height*(top?.819:.729)
    const h=height*(.53*b+.061*(1-a*a)-.034+.073*cos(PI*u+seed))
    const span=width*(.507-.021*b*b)*a
    const value=(.843+.273*v+.135*lip+.056*sin(seed+u*2.417))*(top?1.016:.95)
    return [span,h,depth,flip?1-u:u,v,tint(0xfff9f7,value)]
 })
 t.add(g,hue,FLOWER,m.setPosition(x,y,z))
}

function local(b,p){return b.matrix?p.clone().applyMatrix4(b.matrix):p.clone()}
export function woodLine(b,points,r0,r1){
 if(!b.detail)return
 const branch=b.peachWood??=[]
 const path=points.map(v=>local(b,v))
 for(let i=1;i<path.length;i++){
    const r=(r1+(r0-r1)*pow(1-(i-1)/(path.length-1),1.103))*1.167
    branch.push({line:new T.Line3(path[i-1],path[i]),r})
 }
}
export function bud(b,from,point,k,yaw,lilt,turn,hue){
 const axis=new T.Quaternion().setFromEuler(new T.Euler(lilt,yaw,turn,'YXZ'))
 const p=vec(...point),m=new T.Matrix4().makeRotationFromQuaternion(axis).setPosition(p)
 if(b.matrix)m.premultiply(b.matrix)
 const buds=b.buds??=[]
 buds.push({base:m,at:vec().setFromMatrixPosition(m),k,hue,from:local(b,vec(...from))})
}
// Find a free cone for each flower at its maximum open size, extending
// the pedicel in the same direction when it would pierce a woody branch.
// The broad phase is local to an island and lives only during construction.
function spread(b){
 const rows=new Map(),result=[],A=vec(),C=vec(),D=vec(),Q=vec(),candidate=vec(),support=vec()
 const orient=new T.Quaternion(),face=vec(),goal=vec(),axis=vec(0,1,0)
 const cell=v=>Math.floor(v*2.71),key=(x,y,z)=>x*65536+y*256+z
 function place(obj){
   const {line,r}=obj,lo=A.copy(line.start).min(line.end),hi=C.copy(line.start).max(line.end)
   const wide=r+.116
   for(let x=cell(lo.x-wide);x<=cell(hi.x+wide);x++)
    for(let y=cell(lo.y-wide);y<=cell(hi.y+wide);y++)
     for(let z=cell(lo.z-wide);z<=cell(hi.z+wide);z++){
       const k=key(x,y,z),a=rows.get(k)
       if(a)a.push(obj)
       else rows.set(k,[obj])
     }
 }
 for(const obj of b.peachWood||[])place(obj)
 function open(p,r){
   const targets=rows.get(key(cell(p.x),cell(p.y),cell(p.z)))
   if(targets)for(const {line,r:radius} of targets){
     line.closestPointToPoint(p,true,Q)
     if(p.distanceToSquared(Q)<(radius+r)**2)return false
   }
   return true
 }
 const begin=b.detail.a.length/3
 for(const item of b.buds){
    const {from,at,k,base}=item
    const len=max(1.429*k,at.distanceTo(from)),r=1.148*k
    const out=D.subVectors(at,from).normalize()
    for(let j=0;j<10;j++){
       const offset=j?(j%2===1?1:-1)*(.31+.188*j):0
       const normal=out.clone().applyAxisAngle(axis,offset)
       candidate.copy(from).addScaledVector(normal,len+k*j*.098)
       if(!open(candidate,r))continue
       support.copy(from).lerp(candidate,.549)
       if(!open(support,k*.103))continue
       // Keep the supporting pedicel behind the corolla. The previous
       // unconstrained azimuth could send it through a cupped petal.
       face.set(0,0,1).transformDirection(base)
       const dot=face.dot(normal)
       if(dot<.459){
          goal.copy(face).addScaledVector(normal,-dot)
          if(goal.lengthSq()<.00001)goal.set(.703,.212,.417).cross(normal)
          goal.normalize().multiplyScalar(.839).addScaledVector(normal,.544).normalize()
          orient.setFromUnitVectors(face,goal)
          base.premultiply(new T.Matrix4().makeRotationFromQuaternion(orient))
       }
       base.setPosition(candidate);at.copy(candidate)
       b.detail.rod(0x82532e,from,at,.071*k,.047*k,0,5)
       result.push(item)
       place({line:new T.Line3(at,at),r})
       break
    }
 }
 ;(b.detail.micro??=[]).push([begin,b.detail.a.length/3])
 b.peachWood=null;b.buds=null
 return result
}

// The joint sits at z=0. Each cupped petal starts inside the calyx.
// Stamen filaments are low-sided spikes. The five recessed tips and
// branching crimson veins are built into each petal, not pasted on.
function flower(small){
 const f=new Batch(),pink=col(0xf17486),sunlit=col(0xffecd9),heart=col(0xad244c)
 const base=col(0xffafbe)
 const polar=(a,r,t,h)=>[r*sin(a)+t*cos(a),r*cos(a)-t*sin(a),h]
 for(let j=0;j<5;j++){
   const a=j*tau/5+.058*sin(j*2.13)
   const size=.964+.067*sin(j*2.17)
   const pigment=base.clone().lerp(sunlit,.19+.198*cos(j*3.34))
   f.add(surface(small?4:6,small?3:6,(u,v)=>{
      const l=u*2-1
      const pulse=sin(v*PI*.917)
      const w=l*(.029+.424*pow(max(0,pulse),.675))*(.657+.38*v)
      const cut=v**5*(.137*l*l+.065*Math.exp(-l*l*41))
      const r=.043+size*(.946*v-cut)
      const z=.112+v*v*(.128+.097*cos(j*1.717))+.238*w*l+.037*cos(l*7.4+v*2.83)*v+.081*l*v+.023*l*l
      const wash=heart.clone().lerp(pink,smooth(v,.036,.431)).lerp(pigment,smooth(v,.138,.824))
      wash.lerp(sunlit,.411*smooth(abs(l),.349,.974)+.186*v)
      const vein=1-.39*pow(abs(cos(l*6.73+v*.398)),7)*(1-smooth(v,.04,.632))
      return [...polar(a,r,w,z),u,v,wash.multiplyScalar(vein*(.776+.237*v))]
   }),WHITE,1)
   f.add(surface(2,3,(u,v)=>{
      const t=(u*2-1)*.139*sin(PI*v)
      return [...polar(a+.628,.027+.459*v,t,.023+.153*v-.052*abs(t)),u,v,
        tint(j%2?0x70833b:0x89333e,.497+.382*v)]
   }),WHITE)
 }
 f.egg(0xef963b,0,0,.153,.152,.152,.101,0,7)
 const n=small?5:8
 for(let j=0;j<n;j++){
    const a=j*2.399,r=.185+.077*cos(j*5.047),h=.463+.082*cos(j*2.14)
    const tip=polar(a,r,0,h)
    f.rod(0xffcc80,polar(a+.172,.057,0,.216),tip,.011,.007,0,3)
    if(!small||j%2===0)f.egg((j%3)?0xffc041:0xf99e27,...tip,.027,.031,.019,0,4)
 }
 return f.geo()
}
function flowerFinish(w){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,specular:0x322429,shininess:24})
 m.customProgramCacheKey=()=> 'peach-porcelain'
 m.onBeforeCompile=s=>{
    s.uniforms.night=w.dark
    s.vertexShader='attribute float atlas; varying vec3 peachUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npeachUv=vec3(uv,atlas);')
    s.fragmentShader='uniform float night; varying vec3 peachUv;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float rim=1.-abs(dot(normal,normalize(vViewPosition)));
       float bleed=gl_FrontFacing?.0:.17;
       vec3 warmth=mix(vec3(.279,.162,.176),vec3(.044,.038,.116),night);
       outgoingLight=.738*outgoingLight+diffuseColor.rgb*(warmth+.188+bleed);
       outgoingLight+=vec3(.123,.041,.025)*rim*(1.-night);
       if(peachUv.z>.5){
          float x=peachUv.x*2.-1.,y=peachUv.y;
          float vein=x*31.+sin(y*5.1-x*2.)*.71;
          float visible=1.-smoothstep(.5,2.86,fwidth(vein));
          float fibres=sin(vein)*.5+cos(1.41*vein)*.26;
          outgoingLight*=1.+visible*fibres*.096*(1.-smoothstep(.57,.981,y));
          float filament=exp(-15.*abs(x-.037*cos(y*6.)));
          outgoingLight.gb*=1.-.277*filament*(1.-smoothstep(.16,.748,y));
          outgoingLight+=vec3(.079,.038,.033)*smoothstep(.84,1.,y)*(1.-night);
       }
       #include <opaque_fragment>`)
 }
 return m
}
export function mountFlowers(w,parent,b){
 if(!b.buds?.length)return
 const {meshGeo,material}=w.peachDetail??={meshGeo:flower(w.compact),material:flowerFinish(w)}
 const list=spread(b),o=new T.InstancedMesh(meshGeo,material,list.length)
 o.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 parent.add(o)
 o.name='桃萼 · 五瓣重蕊'
 o.frustumCulled=false;o.count=0;o.visible=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const transform=new T.Matrix4(),scale=vec(),bounds=new T.Sphere()
 parent.updateWorldMatrix(true,false)
 const zone=new T.Box3()
 for(const bud of list){
    bud.world=bud.at.clone().applyMatrix4(parent.matrixWorld)
    zone.expandByPoint(bud.world)
 }
 zone.expandByScalar(.174)
 const limit=w.compact?5.861:7.852
 if(__DEBUG__){
    ;(w.peachSites??=[]).push({o,buds:list,site:b.audit})
 }
 // Use one shared mesh per material. Scale from the attachment point at
 // sub-pixel distance instead of switching with a hard cut during flight.
 ;(w.closeSprays??=[]).push(view=>{
    const eye=view.center
    let count=0
    if(zone.distanceToPoint(eye)<limit&&view.box(zone))for(const {world,base,k,hue} of list){
       const r=min(limit,k*(w.compact?79:108))
       const d=eye.distanceToSquared(world)
       if(d>=r*r||!view.sphere(bounds.set(world,k*1.224)))continue
       const height=k*(1-smooth(sqrt(d),r*.667,r))
       if(height<.0011)continue
       transform.copy(base).scale(scale.setScalar(height))
       o.setMatrixAt(count,transform);o.setColorAt(count,hue);count++
    }
    o.count=count;o.visible=count>0
    if(count){
       o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*count);o.instanceMatrix.needsUpdate=true
       o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,3*count);o.instanceColor.needsUpdate=true
    }
 })
}
