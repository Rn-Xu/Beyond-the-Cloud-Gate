import {T,vec,mesh,shader,clamp,smooth} from './base'
const passVertex=`
varying vec2 st;
void main(){
 st=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
const matrix=`
varying vec2 st;
uniform sampler2D colorTex;
uniform sampler2D depths;
uniform vec2 pixels;
uniform vec2 light;
uniform float extent;
uniform float sun;
uniform float glow;
uniform vec2 clips;
float distanceAt(vec2 p){
 float d=texture2D(depths,p).x;
 return clips.x*clips.y/((clips.x-clips.y)*d+clips.y);
}
float rnd(vec2 p){return fract(52.98289*fract(dot(p,vec2(.06711,.00583715))));}
vec3 readColor(vec2 uv){vec3 q=texture2D(colorTex,uv).rgb;return clamp(q,vec3(0.),vec3(2.14));}
`

const veil=matrix+`
uniform mat3 skyCam;
uniform vec2 aperture;
uniform vec3 vantage;
uniform float clock;
uniform sampler2D lace;
uniform float night;
// Sparse quadrature through a world-space density field, evaluated at quarter resolution.
// The same ray stays anchored to a mountain when the observer moves sideways.
void main(){
 vec3 ray=skyCam*vec3((st*2.-1.)*aperture,-1.);
 vec3 v=normalize(ray);
 vec3 key=normalize(mix(vec3(-.457,.084,-.89),vec3(-.278,.241,-.925),night));
 vec3 overhead=normalize(mix(vec3(-.693,.638,-.562),vec3(-.365,.679,-.831),night));
 float towards=max(0.,dot(v,key));
 float other=max(0.,dot(v,overhead));
 float ext=min(132.,distanceAt(st)*length(ray));
 float stepLength=ext/14.;
 float depth=stepLength*(.412+.143*rnd(floor(gl_FragCoord.xy)));
 vec2 wind=vec2(clock*.00067,-clock*.00038);
 float body=0.,lit=0.,shafts=0.;
 for(int i=0;i<14;i++){
   vec3 p=vantage+depth*v;
   vec2 a=p.xz*.0054+wind;
   vec3 base=texture2D(lace,a+p.y*.00146).rgb;
   vec3 ridges=texture2D(lace,a*1.674-.054*base.gb+.071).rgb;
   float height=-4.76+32.*(base.r-.482)+11.61*(ridges.g-.5);
   float lower=exp(-abs(p.y-height)*.152);
   float haze=.016+.213*lower+.258*(1.-smoothstep(-20.,11.,p.y));
   float volume=haze*(.21+smoothstep(.12,.787,base.g*.71+ridges.r*.29));
   vec2 u=(p.xz-overhead.xz*p.y/overhead.y)*.0066+wind*.47;
   vec3 flakes=texture2D(lace,u+.48).rgb;
   float ribbon=pow(smoothstep(.346,.714,flakes.r+.204*(flakes.g-.54)),2.);
   float shaft=ribbon*(.34+.59*flakes.g)*smoothstep(.444,4.211,depth);
   body+=volume;
   shafts+=shaft*(.62+volume);
   lit+=shaft*volume;
   depth+=stepLength;
 }
 float cloud=1.-exp(-stepLength*body*.00381);
 float radiance=stepLength*(lit*.00521+shafts*.00076);
 float angle=.28+.73*pow(towards,4.)+.281*pow(other,4.);
 vec3 dusk=mix(vec3(1.,.729,.496),vec3(.366,.545,.987),night);
 vec3 aura=mix(vec3(.695,.782,1.047),vec3(.13,.213,.581),night);
 vec3 tint=mix(aura,dusk,(.131+.72*pow(towards,4.)));
 vec3 air=tint*cloud+dusk*radiance*angle*(1.09-.593*night);
 gl_FragColor=vec4(air,cloud);
}`

// Broad, low-frequency light only. Keep the primary colour, depth,
// contact shadows and grain at full resolution. The radiance is
// attenuated by the original high-resolution geometry, including
// branches passing in front of the sun.
const radiance=matrix+`
uniform sampler2D blur;
void main(){
 float hash=rnd(floor(gl_FragCoord.xy));
 float fog=0.;
 if(sun>.001){
  vec2 ray=(light-st)*.045;
  vec2 loc=st+ray*hash;

  for(int i=0;i<21;i++){
   vec3 h=readColor(loc);
   float mask=smoothstep(.831,1.321,h.r)*smoothstep(.71,.956,h.g);
   mask*=smoothstep(60.,388.,distanceAt(loc));
   fog+=mask*(1.-float(i)*.027);
   loc+=ray;
  }
 }
 vec3 aura=vec3(0.);
 // A second soft shoulder for sunlit clouds and the lantern glow at night.
 for(int j=0;j<8;j++){
   float a=float(j)*2.39996,r=10.82+float(j)*2.715;
   aura+=texture2D(blur,st+vec2(cos(a),sin(a))*r*pixels).rgb*.125;
 }
 gl_FragColor=vec4(aura,fog*.0625);
}
`

const fragment=matrix+`
uniform sampler2D radianceMap;
uniform sampler2D blur;
uniform sampler2D mist;
uniform float night;
void main(){
 vec2 xy=st*2.-1.;
 vec2 d=st-light;
 d.x*=pixels.y/pixels.x;
 vec4 surface=texture2D(colorTex,st);
 vec3 c=clamp(surface.rgb,vec3(0.),vec3(2.14));
 float uncovered=clamp(surface.a,0.,1.);
 float z=distanceAt(st);
 float hash=rnd(floor(gl_FragCoord.xy));
 // Paired horizon samples suppress false contact shadows on smooth slopes.
 float occ=0.;
 if(z<46.){
   float radius=clamp(extent*(.58+z*.012)/z,3.,41.);
   float bias=.015+z*.00114;
   vec2 axis=vec2(cos(hash*2.39996),sin(hash*2.39996));
   const mat2 advance=mat2(-.7373667,.6754927,-.6754927,-.7373667);
   for(int i=0;i<9;i++){
    float r=(float(i)+.41+hash)*.105;
    vec2 ofs=axis*r*radius*pixels;
    axis=advance*axis;
    float p=z-distanceAt(st+ofs);
    float q=z-distanceAt(st-ofs);
    float eps=.036+z*.0041;
    float hi=.66+z*.041;
    float nearA=smoothstep(bias,eps,p)*(1.-smoothstep(.1*hi,hi,p));
    float nearB=smoothstep(bias,eps,q)*(1.-smoothstep(.1*hi,hi,q));
    occ+=max(nearA,nearB)*smoothstep(-bias,2.*eps,p+q);
   }
  c*=1.-.68*occ*uncovered/9.*(1.-smoothstep(14.,45.,z));
 }
 // Physically occluded dawn shafts. The sun position comes from the camera's projection.
 float lum=dot(c,vec3(.2126,.7152,.0722));
 vec4 soft=texture2D(radianceMap,st);
 if(sun>.001){
  float range=length(d);
  c+=sun*vec3(1.,.632,.277)*(soft.a*.1872)*exp(-range*3.47);
  c+=sun*vec3(1.,.462,.148)*.041*exp(-range*8.7);
 }
 vec3 bloom=texture2D(blur,st).rgb;
 vec3 aura=soft.rgb;
 vec4 fog=texture2D(mist,st);
 float feather=smoothstep(7.13,43.7,z);
 c=mix(c,c*(1.-fog.a)+fog.rgb,feather*(.794-.287*night));
 c+=bloom*glow*(1.-smoothstep(.61,1.28,lum)*.751);
 c+=aura*mix(vec3(.111,.088,.094),vec3(.239,.189,.153),night)*(.271+.684*feather)*(1.-.47*smoothstep(.31,.94,lum));
 c+=vec3(.035,.042,.047)*(1.-smoothstep(.02,.49,lum))*(.123+.163*feather);
 // Print-like shoulder, a hint of indigo in occluded stone and warm highlights.
 c=max(c,vec3(.001));
 c=mix(vec3(dot(c,vec3(.29,.61,.1))),c,1.089-.079*feather*(1.-night));
 c*=vec3(1.041,1.02,1.017);
 c*=mix(vec3(1.),vec3(.96,1.014,1.071),night);
 c+=vec3(.001,.004,.009)*clamp(1.-lum*5.,0.,1.);
 c=(c-.186)*1.079+.186;
 c+=vec3(.003,.004,.012)*(1.-smoothstep(.007,.271,lum));
 vec3 excess=max(c-.758,vec3(0.));
 c=min(c,vec3(.758))+.297*(1.-exp(-excess*3.37));
 c=clamp(c,0.,1.);
 c*=1.-.161*smoothstep(.328,1.762,dot(xy,xy));
 c+=vec3(hash-.5)*.003;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`
const scatter=`
varying vec2 st;
uniform vec2 delta;
uniform sampler2D from;
uniform float pick;
vec3 get(vec2 uv){
 vec3 q=texture2D(from,uv).rgb;
 q=clamp(q,vec3(0.),vec3(1.648));
 return mix(q,max(q-.428,vec3(0.))*smoothstep(.43,1.23,dot(q,vec3(.28,.611,.109))),pick);
}
void main(){
 vec3 s=get(st)*.225;
 for(int i=1;i<=5;i++){
  float u=float(i)*1.42;
  float f=.206*exp(-.104*u*u);
  s+=f*(get(st+delta*u)+get(st-delta*u));
 }
 gl_FragColor=vec4(s,1.);
}
`
export function lens(w){
 const {eye,renderer,scene}=w
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,2),quad=new T.PlaneGeometry(2,2)
 const stage=new T.Scene(),o=mesh(stage,quad,null);o.frustumCulled=false
 const linear=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
 const size=new T.Vector2()
 const target=new T.WebGLRenderTarget(1,1,{type:linear?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),depthBuffer:true,samples:Math.min(4,renderer.capabilities.maxSamples)})
 const small=new T.WebGLRenderTarget(1,1,{type:target.texture.type,depthBuffer:false})
 const small2=small.clone(),haze=small.clone(),halo=small.clone()
 const mist=shader({uniforms:{depths:target.depthTexture,skyCam:new T.Matrix3(),aperture:new T.Vector2(),vantage:vec(),clock:w.time,night:w.dark,lace:w.maps.lace,clips:new T.Vector2(eye.near,eye.far)},vertexShader:passVertex,fragmentShader:veil,depthTest:false,depthWrite:false})
 const wide=shader({uniforms:{delta:new T.Vector2(),from:target.texture,pick:1},vertexShader:passVertex,fragmentShader:scatter,depthTest:false,depthWrite:false})
 const grade=shader({uniforms:{radianceMap:halo.texture,colorTex:target.texture,pixels:new T.Vector2(),depths:target.depthTexture,light:new T.Vector2(),extent:552,sun:1,glow:.481,blur:small2.texture,mist:haze.texture,night:w.dark,clips:new T.Vector2(eye.near,eye.far)},vertexShader:passVertex,fragmentShader:fragment,depthTest:false,depthWrite:false})
 const {colorTex,depths,pixels,light,sun:beam,blur,clips}=grade.uniforms
 const diffuse=shader({uniforms:{colorTex,depths,pixels,light,sun:beam,blur,clips},vertexShader:passVertex,fragmentShader:radiance,depthTest:false,depthWrite:false})
 let prev=0
 const sun=vec(-.4573,.0838,-.88993).normalize(),v=vec()
 const flags={enabled:!w.compact,linear}
 function picture(warmView){
  if(!warmView&&w.reflectors)for(const reflect of w.reflectors)reflect()
  w.trimScenery?.()
  if(warmView||!flags.enabled||renderer.xr.isPresenting){
    w.pal.mode.value=0;renderer.render(scene,warmView||eye);return {...renderer.info.render}
  }
  renderer.getDrawingBufferSize(size)
  let W=size.x,H=size.y
  if(W!==target.width||H!==target.height){
   target.setSize(W,H)
   small.setSize(Math.ceil(W/4),Math.ceil(H/4));small2.setSize(small.width,small.height);haze.setSize(small.width,small.height)
   halo.setSize(Math.ceil(W/3),Math.ceil(H/3))
   grade.uniforms.pixels.value.set(1/W,1/H)
  }
  const u=grade.uniforms,b=wide.uniforms
  u.extent.value=H*.5*eye.projectionMatrix.elements[5]
  v.copy(sun).transformDirection(eye.matrixWorldInverse)
  let front=v.z<-.01
  v.applyMatrix4(eye.projectionMatrix)
  u.light.value.set(.5+.5*v.x,.5+.5*v.y)
  u.sun.value=front?(1-w.dark.value)*(1-smooth(Math.max(Math.abs(v.x),Math.abs(v.y)),.88,1.117)):0
  w.pal.mode.value=1
  renderer.setRenderTarget(target);renderer.render(scene,eye)
  const stats={...renderer.info.render}
  const m=mist.uniforms
  m.skyCam.value.setFromMatrix4(eye.matrixWorld)
  m.aperture.value.set(1/eye.projectionMatrix.elements[0],1/eye.projectionMatrix.elements[5])
  m.vantage.value.copy(eye.position)
  o.material=mist
  renderer.setRenderTarget(haze);renderer.render(stage,camera)
  o.material=wide
  b.delta.value.set(1/small.width,0);b.from.value=target.texture;b.pick.value=1
  renderer.setRenderTarget(small);renderer.render(stage,camera)
  b.delta.value.set(0,1/small.height);b.from.value=small.texture;b.pick.value=0
  renderer.setRenderTarget(small2);renderer.render(stage,camera)
  o.material=diffuse
  renderer.setRenderTarget(halo);renderer.render(stage,camera)
  o.material=grade
  renderer.setRenderTarget(null);renderer.render(stage,camera)
  return stats
 }
 // Warm the actual object variants (skinning, morphs, instance colours
 // and the double-sided transparent pair) while the next valley is built.
 // Use the actual target color space and lights. No pass is displayed
 // until the whole world, including its physics, is ready for input.
 const seen=new WeakSet()
 function prepare(first=false){
   const gl=renderer.getContext()
   if(first&&flags.enabled){
      renderer.setRenderTarget(haze)
      for(const material of [mist,wide,diffuse]){
         o.material=material
         renderer.compile(stage,camera)
      }
      renderer.setRenderTarget(null)
      o.material=grade
      renderer.compile(stage,camera)
   }
   const warm=new T.Group()
   if(first){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3))
      g.setAttribute('color',new T.Float32BufferAttribute([1,1,1],3))
      for(const m of Object.values(w.pal))if(m.isMaterial)mesh(warm,g,m)
   }else{
      // compile() only traverses this collection. Never reparent the real
      // models, which carry bone matrices, callbacks and per-instance colour.
      scene.traverse(p=>{
         if(!(p.isMesh||p.isSprite||p.isPoints||p.isLine)||!p.material||seen.has(p))return
         seen.add(p);warm.children.push(p)
      })
   }
   if(flags.enabled)renderer.setRenderTarget(target)
   renderer.compile(warm,eye,scene)
   if(flags.enabled){
      renderer.setRenderTarget(null)
      if(w.display.immersive)renderer.compile(warm,eye,scene)
   }
   gl.flush()
 }
 // Some drivers do the expensive final work only on the first draw.
 // Use the opening sightlines behind the loading screen, through a tiny
 // scissor. The world keeps its own pose. Never render into live XR views.
 // compile() can defer the final link until a material is first drawn.
 // Warm the market at the normal view angle after the shadow bake. Only
 // borrow visibility for the props that sleep when the title eye is far
 // from the street. No visit, inventory, actor tick or XR frame is run.
 function street(point){
    const props=new Map()
    function show(o,force=false){
       for(let part=o;part&&part!==scene;part=part.parent){
          if(!props.has(part))props.set(part,[part.visible,part.frustumCulled])
          part.visible=true
          if(part===o&&force)part.frustumCulled=false
       }
    }
    const tiny=flags.enabled?new T.WebGLRenderTarget(6,4,{type:target.texture.type,samples:target.samples}):null
    try{
       if(tiny)renderer.setRenderTarget(tiny)
       show(w.kitchen.p)
       show(w.lanternshop.p)
       show(w.marketRite.cup.anchor)
       for(const o of w.display.dusk)show(o,true)
       for(const lion of w.gateLions)show(lion.hi.frame)
       for(const {o} of w.performers)show(o)
       point.position.fromArray(w.display.market)
       for(const {o,bounds} of w.stageCells){
          if(!o.visible&&bounds.distanceToPoint(point.position)<31)show(o)
       }
       w.kitchen.p.traverse(o=>{if(o.isInstancedMesh)show(o,true)})
       show(w.marketRite.stars,true)
       for(let o of w.ink.nibs)show(o,true)
       for(let [x,y,z,yaw,pitch] of [w.display.market,[-88.51,27.88,97.81,-Math.PI*.5,-.125],[-84.01,28.05,90.2,0,-.196]]){
          point.position.set(x,y,z)
          point.rotation.set(pitch,-yaw,0,'YXZ')
          point.updateMatrixWorld()
          flags.picture(point)
       }
       // Looking back from the last flower exposes the maple, the sun
       // in the armillary, and the ginkgo in a single sweep. Keep the
       // opening shot of the Kun and this east-facing view on the same
       // shader path as the visit, independent of the window shape.
       for(const item of w.kun.children)if(item.geometry?.hullDistance)show(item,true)
       point.fov=69;point.aspect=1.27;point.updateProjectionMatrix()
       point.position.set(-84,56,-12.09)
       point.rotation.set(-.244,-1.844,0,'YXZ')
       point.updateMatrixWorld()
       flags.picture(point)
    }finally{
       for(const [part,[visible,cull]] of props){part.visible=visible;part.frustumCulled=cull}
       if(tiny){renderer.setRenderTarget(null);tiny.dispose()}
    }
 }
 function prime(){
    if(renderer.xr.isPresenting||renderer.getRenderTarget())return
    const viewport=renderer.getViewport(new T.Vector4()),rect=renderer.getScissor(new T.Vector4())
    const scissor=renderer.getScissorTest(),mode=w.pal.mode.value
    const warmXR=w.display.immersive&&flags.enabled
    try{
       renderer.setViewport(0,0,6,4)
       renderer.setScissor(0,0,4,3)
       renderer.setScissorTest(true)
       street(new T.PerspectiveCamera(eye.fov,eye.aspect,eye.near,eye.far))
       if(warmXR){
          const point=new T.PerspectiveCamera(96,1.45,eye.near,eye.far)
          point.position.fromArray(w.display.market)
          for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
             point.rotation.set(0,a,0,'YXZ')
             point.updateMatrixWorld()
             flags.picture(point)
          }
       }
       renderer.getContext().flush()
    }finally{
       renderer.setViewport(viewport)
       renderer.setScissor(rect)
       renderer.setScissorTest(scissor)
       w.pal.mode.value=mode
    }
    // Re-establish the title culling volumes and the untouched framebuffer.
    flags.picture()
 }
 return Object.assign(flags,{picture,prepare,prime})
}

