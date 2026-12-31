import {T,PI,tau,sin,cos,abs,pow,max,min,floor,lerp,smooth,clamp,rng,vec,col,group,mesh,shader,flat,WHITE} from './base'
import {localToWorld} from './locations'
import {bankFrame} from './bankframe'

// Four seamless octaves, plus channels for cloud erosion and a sparse star field.
// A single copy is sampled by the sky, the ground mist and the camera pass.
export function silkNoise(){
 const N=512,rand=rng(719031)
 const data=new Uint8Array(N*N*4)
 const noise=(cells)=>{
   let values=Float32Array.from({length:cells*cells},()=>rand())
   return (x,y)=>{
     let u=x*cells/N,v=y*cells/N,X=floor(u),Y=floor(v),dx=smooth(u-X),dy=smooth(v-Y)
     let a=Y*cells,b=((Y+1)%cells)*cells,q=(X+1)%cells
     return lerp(lerp(values[a+X],values[a+q],dx),lerp(values[b+X],values[b+q],dx),dy)
   }
 }
 const layers=[8,16,32,64,128,256].map(noise)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let i=(x+y*N)*4
   let a=layers[0](x,y),b=layers[1](x,y),c=layers[2](x,y),d=layers[3](x,y),e=layers[4](x,y),f=layers[5](x,y)
   data[i]=Math.round(255*(a*.416+b*.279+c*.164+d*.084+e*.036+f*.021))
   data[i+1]=Math.round(255*(b*.296+c*.334+d*.192+e*.116+f*.062))
   data[i+2]=Math.round(255*(.51*a+.49*b))
   data[i+3]=floor(256*rand())
 }
 const tex=new T.DataTexture(data,N,N,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
export const skydome=`
uniform sampler2D lace;
float starlight(vec2 start,float n,float cutoff){
 float repeatX=floor(n*6.283185+.5);
 vec2 uv=vec2((start.x*.159154943+.5)*repeatX,start.y*n);vec2 cell=floor(uv);cell.x=mod(cell.x,repeatX);
 float l=hash(cell),v=smoothstep(cutoff,1.,l);
 // Keep the whole ice halo inside its cell. Truncating the scattered
 // five-ray wings at a cell edge produced square bites in bright stars.
 vec2 a=fract(uv)-.5+.429*vec2(hash(cell+18.)-.5,hash(cell+114.)-.5);
 float k=dot(a,a);
 float flare=exp(-k*20.)*.376+exp(-k*196.)*1.165;
 flare+=.247*exp(-abs(a.x*a.y)*364.-length(a)*5.);
 return flare*(1.-smoothstep(.031,.080,k))*v*(.754+.256*sin(1.58*clock+l*36.));
}
vec3 tideSky(vec3 d,vec3 sky,float az,float elev,float l,float sun,float amt){
 vec2 p=vec2(az,elev),clockVec=vec2(clock*.00039,clock*.00012);
 vec4 n=texture2D(lace,p*vec2(.318309886,.713)+vec2(.412,.53)+clockVec);
 vec2 curl=.087*vec2(n.r-.5,n.b-.5);
 vec4 m=texture2D(lace,p*vec2(.159154943,.637)+vec2(.285,.394)+curl-clockVec*.72);
 float dust=texture2D(lace,p*vec2(.63661977,1.79)+curl+clockVec).g;
 float rise=smoothstep(.007,.36,elev)*(1.-smoothstep(.77,1.49,elev));
 float cloud=smoothstep(.425,.847,.47*m.r+n.r*.34+dust*.19);
 float blue=pow(smoothstep(.018,1.18,elev),.56);
 vec3 pale=mix(vec3(1.42,.898,.723),vec3(1.04,1.056,1.11),blue);
 vec3 tint=mix(vec3(1.25,.754,.592),vec3(.124,.431,.741),blue);
 sky=mix(sky,tint,.147*rise);
 sky=mix(sky,pale,cloud*rise*.582);
 // Thin, diffuse ice halo around the rising sun.
 float ring=exp(-abs(sun-.382)*62.);
 float outrider=exp(-abs(sun-.483)*139.);
 sky+=vec3(1.,.669,.315)*(.106*ring+.044*outrider+.136*exp(-sun*4.));
 sky+=vec3(.141,.054,.012)*cloud*(1.-smoothstep(.073,.43,elev));
 if(amt<.001)return sky;
 float high=smoothstep(-.052,.217,elev);
 vec3 dark=mix(vec3(.036,.112,.308),vec3(.003,.011,.054),smoothstep(-.074,.439,elev));
 dark+=l*vec3(.021,.035,.073)*(1.-high*.61);
 // A curved river of stars with a deep indigo lane, two coloured veils and isolated bright stars.
 float e1=elev-.383-.203*sin(az*2.+.67)-.137*cos(az*3.0-1.196);
 float bend=e1+.36*(m.r-.54)+.128*(n.r-.48);
 float i=exp(-abs(bend)*8.)*high;
 float fog=clamp(1.67*n.g+1.32*m.g+.63*dust-1.218,0.,1.);
 float river=i*(.345+.77*fog);
 vec3 weave=mix(vec3(.31,.148,.652),vec3(.052,.498,.726),smoothstep(.264,.727,n.b));
 dark+=river*weave*.512+(.012+.122*river)*dust*vec3(.41,.33,.685);
 dark+=vec3(.259,.168,.368)*exp(-abs(bend+.05)*19.)*smoothstep(.383,.712,m.r)*high;
 dark*=1.-.364*smoothstep(.663,.87,n.g)*exp(-abs(bend+.021)*16.)*high;
 float stars=starlight(p,36.,.927)*1.318+starlight(p,93.,.898)*(.594+river*.812);
 float glitter=starlight(p+vec2(.832,.27),137.,.801);
 dark+=high*(vec3(1.06,.956,.716)*stars+(.112+.827*river)*glitter*vec3(.779,.841,1.));
 vec3 moonDir=normalize(vec3(-.278,.241,-.925));
 float rad=length(d-moonDir);
 vec2 uv=(d.xy-moonDir.xy)*8.;
 float disc=1.-smoothstep(.064,.0654,rad);
 float hole=texture2D(lace,uv*.268+vec2(.61,.24)).r;
 float sea=smoothstep(.398,.642,hole*.826+.174*texture2D(lace,uv*.694).g);
 dark+=vec3(.094,.211,.392)*exp(-rad*5.1)+vec3(.51,.661,.742)*exp(-rad*21.);
 dark+=vec3(.238,.527,.724)*(.138*exp(-abs(rad-.133)*72.)+.031*exp(-abs(rad-.29)*48.));
 // Grazing light falls across one edge of the moon and reveals the
 // broad maria underneath. Stay below the shoulder of the bloom grade.
 vec2 local=(d.xy-moonDir.xy)*15.44;
 float relief=sqrt(max(0.,1.-dot(local,local)));
 float turn=.81+.19*clamp(relief-.39*local.x+.23*local.y,0.,1.);
 vec3 moon=turn*mix(vec3(.338,.524,.702),vec3(1.016,1.023,.927),sea);
 moon*=.926+.123*texture2D(lace,uv*1.379).a;
 dark=mix(dark,moon,disc);
 dark=mix(dark,vec3(.227,.293,.561),cloud*.326*(.77+.212*high));
 return mix(sky,dark,amt);
}
`
// In the compact pass, use the interpolated centre depth for a
// translucent fragment. Keeping the normal depth test and depthWrite
// off prevents the clouds from becoming occluders. The full desktop
// path keeps its own per-sample depths.
export const cloudDepth=w=>w.compact?'gl_FragDepth=gl_FragCoord.z;':''

// Mist anchored at the edges of terraces, hanging slopes and waterfalls.
function vapour(w){
 const rand=rng(65139),list=[]
 function veil(x,y,z,width,height,power=.35,speed=1,kind=0){
   list.push({x,y,z,width,height,power,speed,kind,seed:rand(0,8)})
 }
 for(let i=0;i<56;i++){
   let a=i*2.451,r=rand(105,263)
   veil(17+sin(a)*r,rand(-19,9),-57+r*cos(a),rand(52,128),rand(15,34),rand(.267,.681),rand(.26,.63))
 }
 for(let q of [
   [-31,-3,-60,80,9,.78],[-16,3,-123,83,8,.48],[66,4,-76,61,13,.425],[34,-3,-60,56,11,.61],
   [19,3.11,-72,51,5,.379],[31,1.52,-124,63,7,.49],[-14,7,-91,71,8,.44],[12,-5,-22,57,8,.48],
   [83,14,-38,61,7,.631],[-84,2.04,-44,53,5,.556],[-77,6.8,-78,47,5.1,.31],[36,5.31,-154,52,7.47,.641],
   [-8,10,-178,61,7.13,.42],[41,9.1,-196,41,8.21,.391],[-17,5.82,35,88,8.41,.47],[34,18,91,85,14,.41],
   [63,22,-139,82,9,.26],[-41,10.2,-115,71,11,.256],[8,18.61,-114,57,5,.241],[1,12.03,-78,51,5,.234],
   [-3,17.5,-94,42,4,.286],[61,16,-83,46,6,.389],[-17,-.5,4,36,8,.685]
 ])veil(...q)
 for(let i=0;i<5;i++)for(let j=0;j<6;j++){
   const r=i===0?9:i===1?13.81:12.33
   let a=tau*j/6+.28*i,at=localToWorld(i,[sin(a)*r,rand(.031,.514),cos(a)*r])
   veil(at.x,at.y,at.z,rand(9,16),rand(1.4,2.713),rand(.24,.499),.45,1)
 }
 for(let [x,y,z,W] of [[27,9.21,-177.63,11.161],[-86,6.765,-56.11,13.46],[88,22.63,-29.87,15.41],[32,33.469,-85.2,13.22],[1,-.15,-5.056,11.81]]){
   veil(x,y,z,W,1.761,.529,.49,1)
   veil(x-2,y-.156,z+1.566,W*.8,.86,.431,.381,1)
 }
 const geometry=new T.PlaneGeometry(1,1,5,1),cloudViewer=vec()
 const data=new T.InstancedBufferAttribute(new Float32Array(4*list.length),4)
 geometry.setAttribute('settings',data)
 const mat=shader({uniforms:{clock:w.time,night:w.dark,lace:w.maps.lace,cloudViewer},
  transparent:true,depthWrite:false,
  vertexShader:`
  ${bankFrame}
  attribute vec4 settings;
  varying vec2 q;varying vec4 spec;varying float d;varying float facing;varying float heightInVeil;
  void main(){
   spec=settings;q=uv;
   vec3 at=instanceMatrix[3].xyz;
   vec3 delta=at-cameraPosition;
   d=length(delta);facing=max(0.,dot(normalize(delta),normalize(vec3(-.457,.084,-.89))));
   float weight;
   vec2 wh=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
   vec3 loc=bankFrame(at,position.xy*wh,wh.x,weight);
   spec.x*=weight;
   heightInVeil=loc.y-at.y;
   // For a cloud surrounding the viewer every vertex has zero weight.
   // Cull its card before it can cover an entire eye with zero alpha.
   gl_Position=weight>0.?projectionMatrix*viewMatrix*vec4(loc,1.):vec4(2.,2.,2.,1.);
  }`,
  fragmentShader:`
   uniform sampler2D lace;
   uniform float night,clock;
   varying vec2 q;varying vec4 spec;varying float d;varying float facing;varying float heightInVeil;
   void main(){
     float wind=clock*.0053*spec.z;
     vec2 uv=q*vec2(.67,.32)+vec2(spec.y-wind,spec.y*.61);
     vec4 a=texture2D(lace,uv);
     vec4 b=texture2D(lace,uv*.622+vec2(.219-wind*.56,.42+wind*.194)+.144*a.gb);
     float x=abs(q.x*2.-1.);
     float y=(q.y-.471)*2.+(b.r-.5)*.754+(a.r-.531)*.392+.224*sin(q.x*7.66+spec.y);
     float h=clamp(1.-x*x-y*y*1.36,0.,1.);
     float curl=.466*a.r+.23*a.g+.31*b.r;
     float density=smoothstep(.239,.687,curl-.351*y*y-.364*x*x)*h;
     float k=spec.x*density*(.711+.281*spec.w)*smoothstep(.6,mix(13.,5.24,spec.w),d);
     k*=smoothstep(.0,.18,min(q.y,1.-q.y));
     k*=mix(1.,smoothstep(-.034,.614,heightInVeil)*.651,spec.w);
     vec3 mist=mix(vec3(.504,.673,.892),vec3(1.00,.968,.946),smoothstep(-.527,.493,y+curl*.43));
     mist+=vec3(.311,.108,.042)*pow(facing,5.);
     mist=mix(mist,vec3(.132,.331,.592)*(.702+.31*b.r),night);
     gl_FragColor=vec4(mist,k);
     ${cloudDepth(w)}
     #include <colorspace_fragment>
   }`
 })
 const clouds=new T.InstancedMesh(geometry,mat,list.length),o=new T.Object3D()
 clouds.frustumCulled=false;clouds.renderOrder=-4;w.scene.add(clouds)
 w.actors.push(({t,pos})=>{
   let i=0
   cloudViewer.copy(pos)
   for(const {x,y,z,width,height,power,speed,kind,seed} of list){
     if(kind&&Math.hypot(x-pos.x,y-pos.y,z-pos.z)>95)continue
     o.position.set(x+sin(t*.126*speed+seed)*width*.077,y+.076*height*sin(t*.157+seed),z+height*.076*cos(t*.05+seed))
     o.scale.set(width,height,1);o.updateMatrix()
     clouds.setMatrixAt(i,o.matrix);data.setXYZW(i,power,seed,speed,kind);i++
   }
   clouds.count=i;clouds.instanceMatrix.needsUpdate=true;data.needsUpdate=true
 })
}
// Points follow the physical terraces. Near particles soften before they reach the viewer.
function lights(w){
 const rand=rng(13302),data=[],ph=[]
 function cluster(x,y,z,r,h,n){
   for(let i=0;i<n;i++){
    let a=rand(0,tau),k=r*Math.sqrt(rand())
    data.push(x+k*sin(a),y+rand(0,h),z+k*cos(a))
    ph.push(rand(0,tau),rand(.223,1.377),rand(),rand(.23,.93))
   }
 }
 for(const q of [[0,0,2,10,6,85],[32,33,-91,17,9,131],[32,2,-91,11,22,131],[-86,6.31,-55,13,5,136],[89,22.43,-30,12,7,124],[27,8.68,-176,12,7,149],[22,-4,-76,105,44,926]])cluster(...q)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(data,3))
 g.setAttribute('seed',new T.Float32BufferAttribute(ph,4))
 const mat=shader({uniforms:{clock:w.time,night:w.dark,vh:731},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec4 seed;
    varying vec3 glow;
    varying float lum;
    uniform float clock,vh,night;
    void main(){
      float t=clock*seed.w+seed.x;
      vec3 p=position+vec3(.586*sin(t*.721),.591*cos(t*.813),.566*sin(t*.669+seed.z));
      vec4 loc=modelViewMatrix*vec4(p,1.);
      float z=max(.001,-loc.z);
      float k=pow(.5+.5*sin(t*2.316+seed.x),3.);
      glow=mix(vec3(1.5,.833,.312),vec3(.238,1.29,1.561),step(.764,seed.z));
      lum=smoothstep(.84,2.43,z)*(1.-smoothstep(18.,51.,z))*(.12+.752*k)*(.712+.354*night);
      gl_PointSize=clamp((.084+.058*k)*vh*seed.y/z,1.,42.);
      gl_Position=projectionMatrix*loc;
    }`,
   fragmentShader:`
    varying vec3 glow;varying float lum;
    void main(){
      vec2 p=gl_PointCoord-.5;float r=length(p);
      float a=exp(-r*r*33.)*.59+.872*exp(-r*r*247.)+.21*exp(-abs(p.x*p.y)*180.-r*6.);
      gl_FragColor=vec4(glow,lum*a);
      #include <colorspace_fragment>
    }`
 })
 const o=new T.Points(g,mat);o.frustumCulled=false;w.scene.add(o)
 w.actors.push(({vr})=>{mat.uniforms.vh.value=vr?1273:w.renderer.domElement.height})
}
export function atmosphere(w){
 vapour(w);lights(w)
}

