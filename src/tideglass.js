// A pearl is a single closed surface. The colours inside are calculated
// in the stone's tangent space, using a refracted ray for each eye.
// No second emissive sphere, face-on quad or overlapping transparent mesh.
import {PI,tau,half,sin,cos,abs,sqrt,max,smooth,col,surface,WHITE,vec} from './base'
import {pair,turn,weld} from './craft'
import {closedWheel,spun} from './springclay'
const best=85,amber=86,petal=87,fillet=88
const salt=0xe4d5a7,azurite=0x167574,inside=0x093f45,sepia=0x87441c,
 brass=0xca8b38,wire=0xedbf6d,light=0xfde8a3,china=0x277e79,core=0x74dfcb
export function roundPearl(b,fire,hero=false){
 const N=hero?(b.compact?28:44):b.compact?10:14,M=hero?(b.compact?21:32):b.compact?7:10
 const top=hero?1:1.108
 const P=Array.from({length:M+1},(_,i)=>{
    const u=PI*i/M
    return [-cos(u)*top,i===0||i===M?0:sin(u)]
 })
 const g=surface(N,M,(u,v,i,j)=>{
    const a=tau*u,[y,r]=P[j]
    const shade=col(fire?0xaa4214:0x064752).lerp(col(fire?0xffdd82:0x77e8dc),.279+.372*v+.306*r)
    return [r*sin(a),y,r*cos(a),u,v,shade]
 })
 // Analytic normals meet at both poles.
 const p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
    const q=vec(p.getX(i),p.getY(i)/(top*top),p.getZ(i)).normalize()
    n.setXYZ(i,q.x,q.y,q.z)
 }
 closedWheel(b,g,N,P,fire?amber:best)
}
// A pair of hollow, scalloped cups. Five small claws grow out of the
// foot ring. The centre of the stone remains clear.
export function stairGem(b,x,y,z,r,fire){
 b.frame(x,y,z,0,()=>{
    roundPearl(b,fire)
    const n=b.compact?10:16
    for(let side of pair){
       const P=[[.796,.69,sepia],[.833,.726,brass],[.886,.721,wire],[.896,.657,china],[1.08,.436,inside],[1.139,.297,brass],[1.22,.237,wire],[1.228,0,light]]
       P.forEach(v=>v[0]*=side)
       spun(b,side===1?P:P.reverse(),n,null,fillet)
       for(let i=0;i<5;i++){
          const a=tau*(i+.137*side)/5
          const claw=surface(2,b.compact?3:5,(u,v)=>{
             const H=.525+v*.336
             const t=a+(2*u-1)*(.016+.163*sin(PI*v*.666)),mid=1.-abs(2*u-1)
             const R=sqrt(max(.03,1-(H/1.108)**2))+.012+.063*mid*sin(PI*v)
             return [sin(t)*R,H*side,cos(t)*R,u,v,mid?light:u<.5?sepia:brass]
          },side<0)
          b.add(claw,WHITE,fillet)
       }
    }
 },r)
}

// The seal is visible from the water and the raised bridge. Both faces
// have a rolled rim, with a continuous cast lip through the middle.
function cuff(b,n,profile){
 const g=surface(n,profile.length-1,(u,v,i,j)=>{
    const a=(i%n)*tau/n,[z,r,c]=profile[j]
    return [r*sin(a),r*cos(a),z,u,v,c]
 },true)
 // z is axial here. Unite both angular and radial ends of the section.
 const N=g.attributes.normal,rows=profile.length-1
 for(let i=0;i<=n;i++){
    const j=i+(n+1)*rows
    const p=vec().fromBufferAttribute(N,i).add(vec().fromBufferAttribute(N,j)).normalize()
    N.setXYZ(i,p.x,p.y,p.z);N.setXYZ(j,p.x,p.y,p.z)
 }
 b.add(weld(g,n),WHITE,fillet)
}
export function tideCrown(b,x,y,z){
 const R=.137
 const full=!b.compact,N=full?56:36
 b.frame(x,y,z,0,()=>{
    b.frame(0,0,0,0,()=>roundPearl(b,false,true),R)
    const back=[[-.044,.132,sepia],[-.053,.137,brass],[-.057,.142,light],[-.055,.147,wire],
          [-.036,.152,inside],[-.041,.157,azurite],[-.049,.163,china],[-.041,.167,brass],
          [-.039,.173,wire],[-.023,.178,sepia],[0,.178,inside]]
    const other=back.slice(0,-1).reverse().map(([h,r,c])=>[-h,r,c])
    cuff(b,N,[...back,...other,[0,.14,inside],back[0]])
    // Pin-set grains of gold on each lip. The thin tips rest on the pearl.
    for(let d of pair){
       for(let i=0;i<10;i++){
          const a=tau*i/10
          const face=(a,t,q)=>[sin(a)*t,cos(a)*t,d*q]
          b.egg(i%2?salt:light,...face(a+.27,.166,.046),.0063,.0063,.0062,fillet,full?8:6)
          const claw=surface(4,full?9:6,(u,v)=>{
             const p=u*2-1,h=sin(PI*v)
             const angle=a+.116*p*(.08+.92*Math.pow(h,.64))
             const Z=.043+.045*v
             const rim=sqrt(R*R-Z*Z)
             const radius=rim+.035*(1-v)**2+.0073*h*(1-p*p)-.0007
             return [...face(angle,radius,Z),u,v,col(sepia).lerp(col(wire),.217+.731*(1-abs(p))+.053*v)]
          },d>0)
          b.add(claw,WHITE,fillet)
       }
    }
    // Pierced crest, two staggered courses. The field between the ribs
    // is thinner than the red-gold rim. Avoid a centre seam on the back.
    for(let layer=0;layer<2;layer++){
       const count=layer?5:6
       for(let i=0;i<count;i++){
          const ang=(i-(count-1)*.5)*.453,sgn=Math.sign(ang)
          const scale=1-.347*(abs(ang)/1.3)**1.33
          const point=(u,v,w=0)=>{
             const p=2*u-1,l=sin(PI*v),v1=sin(PI*(.083+.814*v))
             const a=ang+.133*sgn*v*v+.181*p*(.036+.957*Math.pow(l,.653))
             const radius=.166+scale*(layer?.134:.219)*(v+.021*v1*(1.-p*p))
             const z=(layer?.014:-.039)+.027*(1-p*p)*l+.028*v+.013*v*v+
                 .0024*cos(3*PI*p)*v1+w
             return [sin(a)*radius,cos(a)*radius,z]
          }
          const shell=surface(full?12:8,full?17:9,(u,v)=>{
             const p=abs(2*u-1)
             const hue=col(layer?inside:0x135358).lerp(col(layer?0x1e8071:0x49b9ac),smooth(v,.08,.878))
             hue.lerp(col(layer?light:0xf1ddb3),.74*smooth(v,.72,1.)+.46*p**4)
             hue.multiplyScalar(.937+.128*cos(p*PI*3))
             return [...point(u,v),u,v,hue]
          },true)
          b.add(shell,WHITE,petal)
          for(let u of [0,.5,1]){
             const points=Array.from({length:12},(_,j)=>point(u,j/11,.0005))
             b.tube(u===.5?wire:brass,points,u===.5?.0041:.0031,full?16:9,full?5:4,.001,fillet)
          }
          const p=point(.5,.64,.0032)
          b.egg(layer?light:core,...p,.009,.019,.006,fillet,full?8:6,0,0,-ang)
       }
    }
    // A single drop of carved material tethered below the opening.
    turn(b,0,-.471,0,[[.005,.003,light],[.048,.036,china],[.094,.041,core],
      [.137,.025,azurite],[.149,.026,brass],[.158,.028,wire],[.169,.019,inside],[.181,.011,brass]],full?20:12)
    b.ring(brass,0,-.258,0,.041,.0076,0,0,0,full?24:14,6)
    b.ring(wire,0,-.21,0,.041,.0061,0,half,0,full?24:14,6)
    const pearlAt=(a,u)=>[sin(a)*.041,-.258+cos(a)*.041,u]
    for(let j=0;j<2;j++)b.egg(j?wire:light,...pearlAt((j-.5)*PI,0),.011,.017,.011,fillet,8)
 })
}

// A sphere of radius one in the local frame. Mixing thin-film colour and
// the return ray from the other side gives parallax without refraction
// of background objects. Wet attenuation follows the rest of the reef.
export function tidalLight(w,nacre){
 const m=nacre.clone()
 m.customProgramCacheKey=()=>'tideglass35'
 m.onBeforeCompile=s=>{
    nacre.onBeforeCompile(s)
    s.uniforms.crownNight=w.dark||{value:0}
    s.vertexShader='attribute float atlas; varying vec4 pearlAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float mer=uv.x*6.28318530718;
       float elevation=uv.y*3.14159265359;
       pearlAt=vec4(sin(elevation)*sin(mer),-cos(elevation),sin(elevation)*cos(mer),atlas);`)
    s.fragmentShader='varying vec4 pearlAt; uniform float crownNight;\n'+s.fragmentShader.replace('vec3 fogColor=vec3(.008,.069,.104);',`
       if(pearlAt.w>84.5){
          vec3 V=normalize(cameraPosition-poolWorld);
          vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
          vec3 R=reflect(-V,N);
          float edge=1.-max(.0,dot(V,N));
          float sun=max(.0,dot(R,normalize(vec3(-.473,.764,.316))));
          float port=max(.0,dot(R,normalize(vec3(.588,.319,-.836))));
          float spec=pow(sun,71.)+.48*pow(port,138.);
          float sky=smoothstep(.14,.39,R.y-.14*R.z);
          float window=exp2(-17.*abs(R.y+.221*R.x-.12));
          float night=mix(.94,.524,crownNight);
          if(pearlAt.w<86.5){
             float spice=step(85.5,pearlAt.w);
             vec3 P=normalize(pearlAt.xyz);
             vec3 T=refract(-V,P,.687);
             vec3 back=P-1.877*min(-.05,dot(P,T))*T;
             float beam=dot(back,normalize(vec3(.46,.811,-.39)));
             float thread=1.64*sin(5.*back.x+.118*refTime)+.741*cos(7.*back.z-.279*refTime)+.823*sin(8.*P.z+5.661*back.y);
             float layers=sin(14.2*beam+thread+1.141*cos(11.*beam+2.214*back.z));
             float rind=smoothstep(.927,1.,layers);
             float glow=pow(max(.0,1.-edge),4.);
             float flash=pow(max(.0,-beam),3.);
             float milk=.47+.21*layers+.083*sin(24.*back.z+thread)+.191*beam;
             vec3 sea=mix(vec3(.014,.126,.137),vec3(.044,.556,.511),milk);
             vec3 fire=mix(vec3(.34,.061,.014),vec3(.97,.491,.119),milk);
             vec3 pale=mix(vec3(.196,.891,.786),vec3(1.,.708,.182),spice);
             vec3 bed=mix(sea,fire,spice);
             vec3 water=bed*(.619+.291*N.y)+pale*(.127*rind+.444*glow+.315*flash);
             vec3 catchlight=vec3(.83,.951,1.)*night*(.106*sky+.138*window+1.833*spec);
             vec3 rainbow=.5+.5*cos(5.93*edge+2.411*beam+vec3(.4,1.2,2.4));
             vec3 film=mix(pale,rainbow,.38)*(.458*edge*edge+.093*beam*beam);
             outgoingLight=.162*outgoingLight+water+film+catchlight;
          }else{
             float gold=step(87.5,pearlAt.w);
             float flint=pow(port,27.)+.91*pow(sun,14.);
             vec3 sheen=mix(vec3(.448,.794,.733),vec3(1.,.659,.294),gold);
             outgoingLight*=.713+.187*sky;
             outgoingLight+=sheen*(.069*edge*edge+night*(.091*flint+.318*spec+.077*window)*(.26+.74*gold));
             outgoingLight+=diffuseColor.rgb*(.086+.109*sky+.115*edge);
          }
       }
       vec3 fogColor=vec3(.008,.069,.104);`)
 }
 return m
}
