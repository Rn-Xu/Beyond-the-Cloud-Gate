// The small constellation in flight is the saved handwriting, including
// the order of the strokes. The moving knots dock to its five extrema.
import {T,tau,sin,cos,min,max,abs,hypot,smooth,group,mesh,flat,glow,vec} from './base'
import {constellationPose,bank,lampTip} from './lampflight'

// A regular five-sided support fan finds the five turns independently
// of line density or direction, even when the stroke starts halfway
// down an edge. Re-centre by those points, not by the enclosing square.
export function tracePlan(drawing){
 if(!Array.isArray(drawing)||drawing.length!==49)return null
 const p=drawing.map(([x,y])=>[(x-127.5)/126,(127.5-y)/126])
 let best=0,ends
 for(let step=-18;step<=18;step++){
    const angle=step*tau/180,indices=[]
    let support=0
    for(let k=0;k<5;k++){
       const a=k*tau*.4+angle,x=sin(a),y=cos(a)
       let far=-1e3,at=0
       for(let i=0;i<p.length;i++){
          const d=p[i][0]*x+p[i][1]*y
          if(d>far){far=d;at=i}
       }
       support+=far;indices.push(at)
    }
    if(support>best){best=support;ends=indices}
 }
 if(!ends||new Set(ends).size!==5)return null
 const mean=f=>ends.reduce((s,k)=>s+f(p[k]),0)*.2
 const x=mean(q=>q[0]),y=mean(q=>q[1])
 const r=mean(q=>hypot(q[0]-x,q[1]-y))
 if(!Number.isFinite(r)||r<.387)return null
 const raw=p.map(([a,b])=>[(a-x)/r,(b-y)/r])
 if(raw.some(p=>hypot(p[0],p[1])>1.522))return null
 // Preserve every deviation and the original direction of the pen.
 // Only a very tilted stroke is turned as a unit in the sky to protect
 // the swept volumes. The mark on the blade never gets this rotation.
 const ref=ends.map((_,i)=>lampTip(i*tau*.4))
 for(let step=0;step<=108;step++){
    const angle=Math.ceil(step*.5)*(step%2?1:-1)*tau/360
    const c=cos(angle),s=sin(angle)
    let ok=true
    for(let i=0;i<5;i++){
       const [x,y]=raw[ends[i]]
       if(hypot(x*c-y*s-ref[i][0],y*c+x*s-ref[i][1])>.512){ok=false;break}
    }
    if(ok){
       const points=raw.map(([x,y])=>[x*c-y*s,y*c+x*s])
       const tips=ends.map(k=>points[k])
       for(let i=0;i<5;i++)for(let j=0;j<i;j++){
          const dx=ref[i][0]-ref[j][0],dy=ref[i][1]-ref[j][1]
          const dist=((tips[i][0]-tips[j][0])*dx+(tips[i][1]-tips[j][1])*dy)/hypot(dx,dy)
          if(dist<.617)ok=false
       }
       if(ok){
          let radius=.34
          for(let i=0;i<5;i++)radius=Math.max(radius,hypot(tips[i][0]-ref[i][0],tips[i][1]-ref[i][1]))
          return {points,tips,order:ends,angle,splay:.34/radius}
       }
    }
 }
 return null
}

export function skyLetter(w,parent){
 const root=group(parent)
 root.name='飞星合阵 · 亲书'
 root.visible=false
 const pen=glow(root,w.maps.glow,0xffda9b,0,0,0,.267,.63)
 const ink=flat(0xffdd8f,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const hit={value:0}
 ink.onBeforeCompile=s=>{
    s.uniforms.advance=hit
    s.vertexShader='varying float pen;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npen=uv.x;')
    s.fragmentShader='varying float pen;uniform float advance;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float gap=advance-pen;
       float wet=1.-smoothstep(.0,.231,gap);
       float twist=.931+.069*cos(pen*108.5+sin(pen*51.3));
       diffuseColor.a*=smoothstep(.0,.063,gap)*(.512+.432*wet)*twist;
       outgoingLight+=vec3(.591,.51,.32)*wet;
       #include <opaque_fragment>
    `)
 }
 ink.customProgramCacheKey=()=>'fivefire-1'
 let thread=null,curve=null
 const pose={},look=vec(),projected=vec()
 const edges=Array.from({length:5},()=>vec())
 let miss=false
 // Preview the next bend of the arc in world coordinates. Leave the
 // camera and user tracking untouched. Give directions only when a tip
 // is going to fall outside this view, with hysteresis near the edge.
 function bearing(){
    if(w.verse?.kind!=='five'||w.verse.open||w.ink?.active||w.ink?.armed)return null
    const age=w.realm.elapsed('awaken')
    if(age<.467||age>3.29||!thread)return null
    const xr=w.journey.vr
    const cameras=xr?w.renderer.xr.getCamera().cameras:null
    let outside=0,offset=0
    for(let i=0;i<(xr?cameras.length:1);i++){
       const eye=xr?cameras[i]:w.eye
       projected.copy(look).project(eye)
       offset=max(offset,projected.z>1?2:abs(projected.x),abs(projected.y))
       for(const pt of edges){
          projected.copy(pt).project(eye)
          outside=max(outside,projected.z>1?2:abs(projected.x),abs(projected.y))
       }
    }
    miss=miss?outside>.917&&offset>.246:outside>1.009&&offset>.32
    return miss?look:null
 }
 function set(plan){
   miss=false
   if(thread){root.remove(thread);thread.geometry.dispose();thread=null}
   if(!plan)return
   const frame=constellationPose(2.71,pose)
   parent.localToWorld(look.set(0,frame.height,frame.z))
   const q=new T.Quaternion().setFromEuler(new T.Euler(bank,0,frame.rotation))
   edges.forEach((p,i)=>p.set(...plan.tips[i],0).multiplyScalar(frame.size).applyQuaternion(q).add(look))
   const path=plan.points.map(([x,y],k)=>vec(x,y,-.016+.029*sin(.424*k)))
   curve=new T.CatmullRomCurve3(path)
   const g=new T.TubeGeometry(curve,w.compact?96:166,w.compact?.0167:.0121,w.compact?5:7,false)
   thread=mesh(root,g,ink)
   thread.name='五曜落笔 · 飞丝'
 }
 function animate(t){
    root.visible=!!thread&&t>2.379&&t<3.201
    if(!root.visible)return
    const q=constellationPose(t,pose)
    root.scale.setScalar(q.size)
    root.rotation.set(bank,0,q.rotation)
    root.position.set(0,q.height,q.z)
    const u=smooth(t,2.378,2.904)
    hit.value=u*1.074
    ink.opacity=smooth(t,2.396,2.538)*(1-smooth(t,3.065,3.201))
    curve.getPointAt(min(1,hit.value),pen.position)
    pen.material.opacity=.681*smooth(u,.001,.059)*(1-smooth(u,.917,1))
 }
 return {set,animate,root,bearing}
}
