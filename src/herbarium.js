// Real folded leaves with a separate spine and a broad, soft underside.
// Each clump is one model. All instances of one species share its mesh.
import {T,vec,PI,tau,sin,cos,abs,pow,clamp,sqrt,lerp,min,max,smooth,tint,col,rng,surface,Batch,lit,WHITE} from './base'
import {ramp,sweep,X,Y} from './carving'
import {pair} from './craft'
export function rib(b,p,q,width,palette,n=5,bow=.136,fold=.27,plane=null,veined=false,cup=false){
 const P=vec(...p),tangent=vec(...q).sub(P),L=tangent.length()
 const normal=plane?vec(...plane).normalize():vec(0,1,0)
 const U=tangent.clone().cross(normal).normalize(),V=U.clone().cross(tangent).normalize()
 const point=vec(),hue=ramp(palette)
 const g=surface(veined?4:2,n,(u,v)=>{
    const d=u*2-1,f=sin(v*PI),k=pow(max(.001,f),cup?.518:.836)
    const w=width*k*(cup?.527+.896*v:1.247-.582*v)
    const ridge=veined?.079*cos(d*6.32)*w:0
    const y=bow*L*f+w*fold*(1-1.79*abs(d))+ridge
    point.copy(P).addScaledVector(tangent,v).addScaledVector(U,d*w).addScaledVector(V,y)
    const c=hue(v,(veined&&d===0?1.19:d>0?.937:1.047)*(.784+.251*v))
    return [point.x,point.y,point.z,u,v,c]
 },true)
 b.add(g,WHITE)
}
function shade(w){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:13,specular:0x071108})
 m.customProgramCacheKey=()=> 'young-leaves'
 m.onBeforeCompile=g=>{
    w.pal.light.onBeforeCompile(g)
    g.uniforms.zephyr=w.time
    g.vertexShader='uniform float zephyr; varying vec2 st0;\n'+g.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 home=instanceMatrix[3].xyz;
        float wave=sin(zephyr*1.38+home.x*.574+home.z*.493);
        float lift=sin(zephyr*2.247+home.y*.79+home.x*.947+1.31*position.x);
        float t=clamp(length(position)*.92,0.,1.);
        transformed.x+=t*(.043*wave+.027*lift);
        transformed.y+=t*.013*lift;
        transformed.z+=t*.037*cos(zephyr*1.17+home.z*.428+position.x);
        st0=uv;
      `).replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
    g.fragmentShader='varying vec2 st0;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
       float leafRange=length(cameraPosition-filmPos);
       float rib=abs(st0.x-.5);
       float stripe=19.15*st0.y-3.6*rib;
       float lamina=exp2(-rib*68.)+.537*pow(max(0.,cos(stripe*2.41)),8.);
       float edge=smoothstep(.414,.497,rib);
       float mask=(1.-smoothstep(.482,1.43,fwidth(stripe)))*(1.-smoothstep(2.1,4.5,leafRange));
       outgoingLight*=.85+(.18*lamina+.137*edge)*mask;
       vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
       float translucency=max(0.,dot(N,normalize(vec3(.588,-.631,.514))));
       vec3 v=normalize(cameraPosition-filmPos);
       float ground=1.-smoothstep(.01,.691,abs(v.y));
       outgoingLight+=diffuseColor.rgb*((.17+.215*translucency)*(1.-dusk*.782)+.059);
       outgoingLight+=vec3(.017,.013,.018)*ground*(1.-dusk*.664);
       #include <opaque_fragment>
    `)
 }
 return m
}
export function herbarium(s){
 if(s.herbs)return s.herbs
 const {w,p}=s,items=new Map(),rt=new T.Euler(0,0,0,'YXZ')
 const mat=shade(w)
 const api={place,commit,items}
 s.herbs=api
 function place(spec,at,scale,yaw=0,tint=WHITE,lean=0,roll=0){
    let slot=items.get(spec)
    if(!slot){
       const batch=new Batch()
       spec.make(batch,w.compact)
       slot={g:batch.geo(),list:[]}
       batch.release();items.set(spec,slot)
    }
    const S=typeof scale==='number'?vec(scale,scale,scale):vec(...scale)
    const q=new T.Quaternion().setFromEuler(rt.set(lean,yaw,roll))
    const T0=new T.Matrix4().compose(at,q,S)
    const color=col(tint)
    slot.list.push({T0,color,size:max(S.x,S.y,S.z)})
 }
 function commit(){
    p.updateWorldMatrix(true,false)
    const scale=vec()
    for(let [spec,{g,list}] of items){
       const o=new T.InstancedMesh(g,mat,list.length)
       o.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
       o.name=spec.name
       o.instanceMatrix.setUsage(T.DynamicDrawUsage)
       o.count=0;o.visible=false;o.frustumCulled=false;o.receiveShadow=true
       o.userData.omitMirror=true
       p.add(o)
       const bounds=new T.Box3(),t=new T.Matrix4()
       const radius=spec.distance*(w.compact?.849:1)
       const skirt=spec.skirt||.688
       for(let entry of list){
          const sphere=g.boundingSphere.clone().applyMatrix4(entry.T0).applyMatrix4(p.matrixWorld)
          sphere.radius+=.12*entry.size
          bounds.expandByPoint(sphere.center)
          entry.sphere=sphere
          // Stagger reduction by plant size. Isolated flowers should
          // remain visible further away than fine loose blades of grass.
          const r=radius*(.626+.374*smooth(entry.size,spec.min||.027,spec.full||.324))
          entry.d2=r*r
       }
       ;(w.closeSprays??=[]).push(view=>{
          let active=0
          if(bounds.distanceToPoint(view.center)<radius&&view.box(bounds)){
             for(let {T0,color,sphere,d2} of list){
                const d=sphere.center.distanceToSquared(view.center)
                if(d>=d2||!view.sphere(sphere))continue
                const h=1-smooth(d,skirt*skirt*d2,d2)
                if(h<=.016)continue
                o.setMatrixAt(active,h>=1?T0:t.copy(T0).scale(scale.setScalar(h)))
                o.setColorAt(active,color)
                active++
             }
          }
          o.visible=active>0;o.count=active
          if(active){
             o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*active);o.instanceMatrix.needsUpdate=true
             o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,3*active);o.instanceColor.needsUpdate=true
          }
       })
       if(__DEBUG__)(s.beds??=[]).push({o,bounds,count:list.length,range:radius})
    }
 }
 return api
}
const fernColors=[0x204538,0x598a52,0x9fba51]
export const fern={name:'石韦 · 披针叶',distance:21.62,make(b,small){
 const rnd=rng(15267)
 for(let i=0;i<(small?4:6);i++){
    const a=2.399*i,r=rnd(.407,.972),h=rnd(.072,.368),sn=sin(a),cs=cos(a)
    const v=t=>[sn*r*t,h*t+sin(t*PI)*r*.35,cs*r*t]
    const path=Array.from({length:7},(_,k)=>v(k/6))
    sweep(b,path,[.011,.008,.006,.001],[0x516d39,0x91ab46],1,4,6,[cs,0,-sn])
    const N=small?5:8
    for(let j=0;j<N;j++)for(let d of pair){
       const t=.081+.817*(j+(d===1?.371:0))/N
       const q=v(t),f=lerp(.346,.096,t),L=r*f*(.838+.319*sin(t*PI))
       const phi=a+d*(1.142-.628*t)
       const tip=[q[0]+L*sin(phi),q[1]+L*(.452-.723*t),q[2]+L*cos(phi)]
       const hue=i%2?fernColors:[0x24442c,0x619337,0xacda5f]
       rib(b,q,tip,L*(.173+.077*t),hue,small?2:3,.113,.246)
    }
    rib(b,v(.902),v(1.116),.044,[0x539045,0xb8cc65],3,.071)
 }
}}

// Water irises. Three lower falls, upright standards and a raised yellow
// signal. Local +Y remains the stalk even when the entire bloom leans.
export const bogIris={name:'溪边 · 紫鸢尾',distance:21.671,full:.193,make(b,small){
 const pale=0xfff3dc
 const axis=(a,t,x,y,r)=>[r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a)]
 for(let d=0;d<3;d++){
    const a=tau*(d+.121)/3
    for(let k=0;k<3;k++){
       const z=a+(k===1?1.053:0),width=[.173,.139,.061][k]
       const base=ramp([[0xffe496,0xe5cfee,0x6145a2,0x8b79cc],[0x7262b6,0xcfbef6,0x8165c7],[0xfdd573,0xfff0d6,0xe3bdff]][k])
       const n=small?4:8
       b.add(surface(n,small?5:11,(u,v)=>{
          const p=(u-.5)*2,h=sin(PI*pow(v,1.71))
          const r=[.529,.134,.298][k]*v+.096*sin(PI*v)
          const x=width*p*(.174+.85*pow(max(h,0),.48))
          const h1=k===0?.594*v-.817*v*v:k===1?.466*v:.249*v
          const edge=pow(abs(p),3)
          const y=h1+.057*p*p*sin(v*PI)+.034*sin(13*p+7*v)*edge*v+.017*sin(21*u)*v**4
          const c=base(v,.87+.131*cos(7.998*p)*h)
          if(k===0)c.lerp(col(0xffcc48),expIris(p,v))
          return [...axis(z,v,x,y,r),u,v,c]
       }),WHITE)
    }
    b.egg(0xdf973b,.024*sin(a),.151,.024*cos(a),.023,.043,.017,0,7,.17,a)
    b.egg(0x547956,.021*sin(a),-.051,.021*cos(a),.044,.122,.037,0,8,.127,a)
 }
}}
const expIris=(p,v)=>pow(max(0,1-p*p*4.18),5)*(1-smooth(v,.44,.739))
export const bluebell={name:'垂铃 · 素玉',distance:17.219,full:.114,make(b,small){
 const g=surface(small?10:15,7,(u,v)=>{
    const a=u*tau,r=(.097+.262*sin(v*2.286))*(1+.079*sin(a*5))
    return [r*cos(a),-.52*v-.117*cos(a*5)*v**4,r*sin(a),u,v,col(0xb7d996).lerp(col(0xfff4da),smooth(v,.047,.617))]
 })
 b.add(g,WHITE)
 for(let i=0;i<4;i++){
    const a=i*2.4
    const h=i%2?-.674:-.582
    const x=.127*cos(a),z=.127*sin(a)
    b.rod(0xf4e178,[0,-.317,0],[x,h,z],.014,.012,0,4)
    b.egg(0xffcb58,x,h,z,.031,.073,.031,0,6)
 }
}}
export const broadleaf={name:'血蕨 · 铜叶',distance:28.72,make(b,small){
 const rnd=rng(2392)
 for(let k=0;k<(small?8:13);k++){
    const d=2.4*k,r=rnd(.26,.86),h=rnd(.283,.837)*(.997-.45*r)
    const c=k%4===1?[0x352e1d,0x727b32,0xe5af3c]:[0x183a27,0x547735,0xa4b952]
    rib(b,[0,-.073,0],[r*sin(d),h,r*cos(d)],rnd(.103,.189),c,small?4:7,.261,.383,null,!small)
 }
}}
export const reed={name:'菖蒲 · 剑叶',distance:33.1,make(b,small){
 const rnd=rng(1417)
 for(let i=0;i<(small?11:19);i++){
    const a=i*2.4,k=i/18,r=.132+.482*k+rnd(-.076,.214),h=rnd(.54,1.057)*(1.186-.817*k)
    const low=[.14*r*sin(a),-.086,.14*r*cos(a)]
    const high=[r*sin(a),h,r*cos(a)]
    rib(b,low,high,rnd(.022,.047),i%3?[0x263e23,0x607c36,0xb8be56]:[0x33563e,0x77a45c,0xd8d476],small?4:7,.058+.224*k,.312)
 }
}}
export const starflower={name:'岩岫 · 重瓣秋英',distance:18.52,full:.149,make(b,small){
 const m=small?8:13
 for(let i=0;i<m;i++){
    const a=i*tau/m,dr=.38+.086*sin(2.21*i)
    const end=[dr*sin(a),.118+.081*cos(1.431*i),dr*cos(a)]
    rib(b,[0,0,0],end,.089,[0xf69445,0xffeb99,0xfff6d4],small?3:5,-.037,-.34,null,!small,true)
 }
 b.egg(0xf9a324,0,.026,0,.142,.108,.145,0,10)
 for(let i=0;i<7;i++){
    const a=tau*i/7
    b.egg(0xfbc751,.097*sin(a),.112,.097*cos(a),.031,.026,.03,0,6)
 }
}}
