// A line integral of small radial densities along four rising paths.
// Path samples live in the coordinates of the original casting. Their
// projected extent is just a coverage bound. Each eye integrates along
// its own ray through the same three-dimensional density distribution.
import {T,vec,cos,sin,tau,mesh,shader} from './base'
import {wick} from './readlight'

export function vents(size=.411){
 const paths=[[0,size*.99-.008,0,.779]]
 const t=.492,R=size*(.386-.208*t+.017*t*(1-t)),h=size*(.636+.217*t-.048*t*t)
 for(let k of [9,2,5]){
    const a=(k+.5)*tau*.1
    paths.push([sin(a)*(R-.003),h-.004,cos(a)*(R-.003),[.413,.478,.353][paths.length-1]])
 }
 return paths
}

const vertex=`
uniform float clock,flare,night;
attribute vec4 chimney;
attribute vec4 trace;
varying vec4 spot;
varying vec3 pathToEye,lightColour;
varying float mass;
void main(){
 float f=trace.x,stepLength=trace.y,M=trace.z,side=step(.5,M);
 float edge=trace.w;
 float base=clock-f*(side>.5?2.63:4.17);
 float seed=M*4.263,phase=base*2.09+seed;
 // A laminar base forms just inside each opening. As the air warms it
 // begins to curl and separate. Feed the same advected phase to the two
 // filaments that start in the hollow finial.
 float wav=sin(phase*1.334+f*4.1)+.48*cos(clock*1.63+seed);
 float bend=sin(phase*1.726+.55*wav-4.7*f);
 float circle=1.59*phase-4.71*f+sin(3.3*f-base)*.46;
 float grow=smoothstep(.009,.455,f);
 float a=(.0039*f+.052*grow*(.34+1.07*f))*(1.-side*.424);
 float open=sin(5.314*f-.51*clock+seed);
 vec3 c=chimney.xyz;
 c.y+=f*chimney.w;
 c.x+=a*(sin(phase+.55*open)+.631*bend);
 c.z+=a*(.581*cos(circle)+.623*cos(.889*phase-1.287));
 c.y+=a*(.618*cos(phase-.77)+.248*sin(circle));
 float book=smoothstep(.089,1.037,max(0.,flare));
 c.x-=f*f*(.145+.057*cos(.727*clock)+.172*book)*(1.-side*.746);
 c.z+=f*f*(.011+.096*sin(1.137*clock-3.834*f));
 if(side>.5){
    // The side jets initially follow the outward-facing vents.
    vec2 radial=normalize(chimney.xz);
    c.xz+=radial*(.039*smoothstep(0.,.346,f)-.122*smoothstep(.364,1.,f));
 }else{
    float eddy=1.15*circle+1.178*base;
    float loop=.0124*grow+.039*f*f;
    c.xz+=vec2(cos(eddy),sin(eddy))*edge*loop;
    c.y+=sin(eddy-1.)*edge*loop*.734;
 }
 float radius=(.0095+.0091*f+.038*f*f+.0091*grow)*(.97+.125*wav)*mix(1.,.821,side);
 radius*=1.-.26*edge*grow;
 // A strand thickens and thins as the heated column stretches.
 float body=(1.-smoothstep(.212,1.,f))*(.89+.13*cos(3.947*base+seed)+.08*cos(clock*3.555-f*27.));
 float density=mix(.353,.192,side)*body*mix(1.,.568*grow,edge);
 density*=smoothstep(.0,.043,f)*mix(1.,.856,night);
 vec4 eye=modelViewMatrix*vec4(c,1.);
 float distance=length(eye.xyz);
 float limit=smoothstep(.047,.197,distance)*(1.-smoothstep(8.,18.,distance));
 mass=density*stepLength/max(radius,.004)*1.344*limit;
 vec2 sun=vec2(sin(phase),open);
 float warm=(.23+.68*night+.32*book)*(1.-f)*(.86+.077*sun.x+.064*sun.y);
 lightColour=mix(vec3(.618,.756,.835),vec3(.968,.696,.458),warm);
 spot=vec4(eye.xyz,radius);
 eye.xy+=position.xy*radius*min(2.62,1.13+length(eye.xy)/max(.15,-eye.z));
 pathToEye=eye.xyz;
 gl_Position=projectionMatrix*eye;
}`
const fragment=`
varying vec4 spot;
varying vec3 pathToEye,lightColour;
varying float mass;
void main(){
 vec3 ray=normalize(pathToEye);
 vec3 closest=spot.xyz-dot(spot.xyz,ray)*ray;
 float r2=dot(closest,closest)/(spot.w*spot.w);
 float value=max(0.,exp2(-8.73*r2)-.00236);
 gl_FragColor=vec4(lightColour,min(.32,mass*value));
 #include <colorspace_fragment>
}`
export function draught({w,p},x,y,z){
 const paths=vents(),n=w.compact?168:266
 const g=new T.BufferGeometry(),point=[],sources=[],texture=[],index=[]
 for(const k of [0,1,2,3,4]){
    const rim=k===4,m=rim?0:k,pipe=paths[m]
    const count=Math.ceil(n*pipe[3]/paths[0][3])
    for(let j=0;j<count;j++){
       const f=(j+.5)/count,start=point.length/3
       for(let a of [[-1,-1],[1,-1],[1,1],[-1,1]]){
           point.push(a[0],a[1],0)
           sources.push(...pipe)
           texture.push(f,pipe[3]/count,m,+rim)
       }
       index.push(start,start+1,start+2,start,start+2,start+3)
    }
 }
 const put=(k,a,size)=>g.setAttribute(k,new T.Float32BufferAttribute(a,size))
 put('position',point,3);put('chimney',sources,4);put('trace',texture,4);g.setIndex(index)
 g.boundingBox=new T.Box3(vec(-.831,.241,-.481),vec(.461,1.564,.481))
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 const m=shader({uniforms:{clock:w.time,flare:wick,night:w.dark},side:T.FrontSide,
          depthWrite:false,transparent:true,vertexShader:vertex,fragmentShader:fragment})
 const o=mesh(p,g,m,x,y,z)
 o.name='洞天 · 篆烟'
 const anchor=p.localToWorld(vec(x,y+.67,z))
 w.actors.push(({pos})=>{o.visible=pos.distanceToSquared(anchor)<20*20})
 if(__DEBUG__)w.burnerSmoke={o,anchor,paths}
 return o
}
