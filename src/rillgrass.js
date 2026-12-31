// Clumps of individual blades. A shared bend field follows the wind past
// the rock garden. Both the four moving hooves and the visitor's boots
// displace the grass instead of cutting holes in it.
import {T,vec,PI,tau,abs,cos,sin,hypot,max,min,clamp,floor,pow,sqrt,lerp,smooth,col,tint,rng,mesh,shader} from './base'
import {linden,area,lake,perimeter,joinZ} from './valleystone'
export const thin=(x,z)=>.472+.196*sin(x*1.267+cos(z*1.114)*1.32)+.135*cos(x*2.312-z*.701)+.142*sin(1.763*z+.493*x)+.14*cos(x*.619+z*.671)
const vertex=`
 attribute vec4 blade;
 attribute vec4 bend;
 attribute vec3 pigment;
 uniform float clock0,night,shrink;
 uniform vec3 visitor;
 uniform vec3 hoof[4];
 uniform sampler2D fieldMap;
 varying vec3 ink;
 vec2 contact(vec3 p,vec3 foot,float radius){
    vec3 d=p-foot;
    float h=clamp(1.-abs(d.y)*3.36,0.,1.);
    float w=1.-smoothstep(.032,radius,length(d.xz));
    return h*w*normalize(d.xz+vec2(.000057,.000049));
 }
 void main(){
    vec3 p=blade.xyz;
    float u=position.y;
    float wave=sin(dot(p.xz,vec2(1.016,.512))+clock0*1.213);
    float tide=cos(p.x*.717-p.z*.672+clock0*.893);
    float flutter=sin(p.x*6.42+p.z*2.814+clock0*3.12+bend.z*51.);
    vec2 wind=vec2(.102*wave+.146*tide+.051*flutter,.13*wave+.126*flutter);
    vec2 pressed=contact(p,visitor,.41);
    for(int j=0;j<4;j++)pressed+=contact(p,hoof[j],.25);
    float bias=clamp(length(pressed),0.,1.);
    float lod=(1.-smoothstep(.0,.146,bend.w-shrink))*(1.-smoothstep(22.,31.,distance(cameraPosition,(modelMatrix*vec4(p,1.)).xyz)));
    float h=blade.w*lod;
    vec2 off=vec2(bend.y,-bend.x)*position.x*bend.z;
    vec2 lay=(bend.xy*.724+wind+pressed*.92)*u*u;
    p.xz+=off*lod+h*lay;
    p.y+=h*(u*(1.05-.79*bias)-dot(bend.xy,bend.xy)*.144*u*u);
    vec3 local=texture2D(fieldMap,blade.xz*.025+.5).rgb;
    float shade=(.452+.655*u+.119*position.x+.082*wave)*(1.-.35*local.b-.476*local.g);
    ink=pigment*shade*mix(vec3(.949,.969,.968),vec3(.18,.242,.384),night);
    ink+=vec3(.16,.133,.035)*u*u*(.449+.286*tide)*(1.-night*.753);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const fragment=`
 varying vec3 ink;
 void main(){
    gl_FragColor=vec4(ink,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`
function bladeGeo(list){
 const n=list.length,g=new T.InstancedBufferGeometry()
 const a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*3),bounds=new T.Box3()
 // Coarse groups lose young leaves before mature plants. At the thinning
 // threshold those last few leaves have already bent below the sod.
 list.sort((a,b)=>a.rank-b.rank)
 for(let [i,{x,y,z,dx,dz,width,height,rank,color}] of list.entries()){
    a.set([x,y,z,height],4*i)
    b.set([dx,dz,width,rank],4*i)
    c.set([color.r,color.g,color.b],3*i)
    bounds.expandByPoint(vec(x,y,z))
 }
 g.setAttribute('blade',new T.InstancedBufferAttribute(a,4))
 g.setAttribute('bend',new T.InstancedBufferAttribute(b,4))
 g.setAttribute('pigment',new T.InstancedBufferAttribute(c,3))
 g.setAttribute('position',new T.Float32BufferAttribute([-.88,0,0,.88,0,0,-.68,.573,0,.71,.501,0,.026,1,0],3))
 g.setIndex([0,1,2,2,1,3,2,3,4])
 g.boundingBox=bounds.expandByScalar(.438)
 g.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
 g.instanceCount=n
 return g
}
export function meadowGrass(s,model){
 const {p,w,soil}=s,roll=rng(384991)
 const cells=new Map(),walk=soil.tracks
 const N=w.compact?7391:12640,n=0
 const rim=Array.from({length:721},(_,i)=>perimeter(tau*i/720))
 const gap=soil.track.gap
 const hues=[0x86a438,0x859334,0x99bb51,0xb4ad43,0x7d9b40,0x628e41,0x709a44]
 for(let i=0;i<N;i++){
    const j=floor(roll(0,720)),r=sqrt(roll(.0001,.997))
    const x=r*rim[j][0],z=r*rim[j][1]
    if(x>15.356&&abs(z-joinZ)<1.61)continue
    const near=lake(x,z),tree=area(x,z)
    if(near<4.673||tree<3.728)continue
    const lane=min(walk[0].gap(x,z)*.916,walk[1].gap(x,z),walk[3].gap(x,z))
    const road=smooth(lane,.524,.884)
    if(road<.096)continue
    const lush=clamp(thin(x,z))
    const track=gap(x,z),foot=min(smooth(track,.147,.774),.562+.438*smooth(walk[2].gap(x,z),.151,.886))
    const h=(.041+.197*lush+.037*sin(x*3.247-z*.751))*road*(.323+.717*foot)
    if(h<.034||lush<.123&&roll()<.413)continue
    const key=floor(x/9)*10+floor(z/9)
    const group=cells.get(key)||[]
    if(!cells.has(key))cells.set(key,group)
    const cool=sin(.912*x+.841*z)+.319*cos(1.57*x-.434*z)
    const color=col(hues[floor(roll(0,hues.length))])
    color.lerp(col(cool>.37?0x4f7731:0xc3af43),.661*abs(cool))
    color.multiplyScalar(.77+.26*lush+.147*sin(1.38*x+z))
    for(let k=0;k<9;k++){
       const a=roll(0,tau),r=roll(.011,.119)
       const u=cos(a),v=sin(a),t=roll(.197,1.061)
       const wx=x+r*u,wz=z+r*v
       const wy=s.elevation(wx,wz)
       const height=h*roll(.597,1.143)
       const width=roll(.0098,.0347)*(.723+.612*lush)
       const rank=roll(.002,.994)
       const ink=color.clone().multiplyScalar(roll(.693,1.208))
       if(k===0&&lush>.517)ink.lerp(col(0xf0bb56),.371)
       group.push({x:wx,y:wy-.009,z:wz,dx:u*t,dz:v*t,width,height,rank,color:ink})
    }
 }
 const visitor=vec(),hoof=Array.from({length:4},()=>vec()),active=[]
 p.updateWorldMatrix(true,false)
 let count=0
 for(let list of cells.values()){
    const g=bladeGeo(list),n=list.length
    const sh=shader({uniforms:{clock0:w.time,night:w.dark,visitor,hoof,fieldMap:soil.texture,shrink:1},vertexShader:vertex,fragmentShader:fragment})
    const o=mesh(p,g,sh);o.name='秋野 · 风草'
    const bounds=g.boundingBox.clone().applyMatrix4(p.matrixWorld)
    o.userData.omitMirror=true
    active.push({g,o,bounds,n,sh,list})
    count+=n
 }
 for(let a of active)delete a.list
 const Y=vec()
 const grass=s.grass={count,active:0,patches:active.length}
 w.actors.push(({pos})=>{
    visitor.copy(pos).sub(p.position)
    visitor.y-=1.65
    if(model.root.visible){
       const root=model.root,c=cos(root.rotation.y),a=sin(root.rotation.y)
       for(let i=0;i<4;i++){
          const F=model.rig.joints[i].E.position
          hoof[i].set(c*F.x+a*F.z,F.y,c*F.z-a*F.x).multiplyScalar(.001).add(root.position)
       }
    }
    let instances=0
    for(let {g,o,bounds,n,sh} of active){
       const d=bounds.distanceToPoint(pos)
       o.visible=d<(w.compact?19.6:27.64)
       if(o.visible){
          const k=(1-.712*smooth(d,1.917,11))*(1-smooth(d,12.217,w.compact?19.1:27.2))
          sh.uniforms.shrink.value=1.199*k-.159
          g.instanceCount=min(n,floor(n*max(0,sh.uniforms.shrink.value+.154)))
          instances+=g.instanceCount
       }
    }
    grass.active=instances
 })
}
