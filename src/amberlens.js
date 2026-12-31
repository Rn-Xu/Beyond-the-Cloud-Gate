// A single almond-shaped lens, from the pupil centre to the folded rim.
// Radial rings run through the iris and fan out to the individual vertices
// of the waterline. No coplanar coloured discs or floating highlight beads.
import {T,PI,tau,sin,cos,abs,max,min,pow,vec,smooth,clamp,lerp,col,tint,WHITE,surface} from './base'
import {ramp} from './carving'
import {weld} from './craft'
import {fitEye,cornea} from './lids'

const xp=-.098
const pigment=ramp([0x200d16,0x772309,0xe67513,0xfdb947,0xe47b16,0xbe4618,0x7e2015,0x351421,0x23121d])
const water=ramp([0x371925,0x912818,0xed7c23,0xffc15a,0xf2a03e,0xac4223,0x521d1f,0x210f1d])
const sat=(x,d)=>Math.exp(-x*x/(d*d))
export function goldenEye(l,xyz,d,small,seg){
 const rows=small?20:32,ink=small?4:6,edge=small?13:21
 const lens=surface(seg,rows,(u,v,i,j)=>{
    const a=tau*(i%seg)/seg,t=cos(a),k=sin(a)
    const corner=.568*t,cap=fitEye(.568,.201,corner)*(Math.sign(k)-.056*t)
    const slit=.0446*t*(.603+.397*abs(t)),pupil=.154*k
    const lipx=.198*t,lipy=.163*k
    let x,y,hue
    if(j<=ink){
       const r=j/ink
       x=xp+slit*r;y=pupil*r
       const bottom=1-smooth(y,-.113,.042)
       hue=col(0x080c19).lerp(col(0x240e1c),.649*r+.17*bottom)
       hue.lerp(col(0x401827),sat(r-.906,.094)*.77)
    }else if(j<=edge){
       const b=(j-ink)/(edge-ink)
       const r=smooth(b,0,1)*.388+.612*b
       x=xp+lerp(slit,lipx,r);y=lerp(pupil,lipy,r)
       const wisps=.172*cos(27*a+.9*sin(6*r))+.147*cos(19*a-r*2.47)+.111*sin(49*a+4.132*r)
       const rays=.111*sin(11*a-.893*r)+.071*cos(7*a+.547*r)
       const light=.803+.384*smooth(-y,-.028,.137)-.537*smooth(y,.012,.141)
       const strength=1.+wisps+rays
       hue=pigment(.022+.961*r,light*strength)
       hue.lerp(col(0xffcb54),.41*sat(r-.459,.137)*sat(k+.239,.703))
       hue.lerp(col(0xffedb1),clamp(.119+.411*strength)*sat(r-.179,.069))
       hue.lerp(col(0xa54819),.431*sat(r-.821,.072))
    }else{
       const r=(j-edge)/(rows-edge)
       x=lerp(xp+lipx,corner,r);y=lerp(lipy,cap,r)
       const aperture=max(.000001,fitEye(.568,.201,x))
       const b=clamp(.5*(1+y/aperture+.056*x/.568))
       const iris=smooth(r,.0,.109)
       const warm=water(.94*b+.029,.894-.746*pow(abs(x/.568),2)-.101*b)
       const fleck=sin(34*a+3.17*r+1.028*cos(17*a))*.046+.031*cos(77*a+.772*r)
       hue=col(0x271522).lerp(warm,iris).multiplyScalar(.956+fleck)
       hue.lerp(col(0xffde83),.207*sat(b-.32,.138)*sat(r-.219,.548))
       hue.lerp(col(0x491729),.817*smooth(abs(x),.416,.556))
    }
    // Align the outermost ring bit-for-bit including both canthi.
    if(j===rows){x=corner;y=cap}
    const radius=((x-xp)/.198)**2+(y/.163)**2
    const z=j===rows?.223:cornea(x,y)+.039*pow(max(0,1-radius),1.373)
    // Portable highlights for vertex-colour glTF readers.
    const shine=sat(x+.157,.022)*sat(y-.059,.016)+.81*sat(x+.109,.009)*sat(y-.084,.012)
    hue.lerp(col(0xfffbdf),clamp(1.49*shine))
    return [...xyz(x,y,z),x,y,hue]
 },d<0)
 const raw=lens.index.array,indices=new raw.constructor(raw.length-seg*3)
 let p=0
 for(let j=0;j<raw.length;j+=3){
    if(j<seg*6&&j%6===0)continue
    indices[p++]=raw[j];indices[p++]=raw[j+1];indices[p++]=raw[j+2]
 }
 lens.setIndex(new T.BufferAttribute(indices,1))
 const N=lens.attributes.normal,V=vec(),q=vec()
 for(let i=0;i<seg;i++)V.add(q.fromBufferAttribute(N,i+seg+1))
 V.normalize()
 for(let i=0;i<=seg;i++)N.setXYZ(i,V.x,V.y,V.z)
 l.add(weld(lens,seg),WHITE,d>0?1:2)
}

// Both the angular sun image and a narrow reflection of the horizon turn
// with the viewer. No screen-space noise, no billboards sliding over the lid.
export function amberSurface(w,shine){
 const m=shine.clone()
 m.customProgramCacheKey=()=> 'golden-cornea'
 m.onBeforeCompile=s=>{
    s.uniforms.lunar=w.dark
    s.vertexShader='varying vec3 glassUv,glassView,glassNormal; attribute float atlas;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      glassUv=vec3(uv,atlas);
      glassNormal=normalMatrix*normal;
      glassView=-mvPosition.xyz;
    `)
    s.fragmentShader='varying vec3 glassUv,glassView,glassNormal; uniform float lunar;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(glassUv.z>.5){
         vec2 p=glassUv.xy,st=(p+vec2(.098,0.))/vec2(.198,.163);
         vec3 V=normalize(glassView),N=normalize(glassNormal);
         vec3 R=normalize((vec4(reflect(-V,N),0.)*viewMatrix).xyz);
         float d=length(st),a=atan(st.y,st.x);
         float oval=length(vec2(st.x*4.571,st.y*1.071));
         float iris=smoothstep(.981,1.158,oval)*(1.-smoothstep(.822,.98,d));
         float phase=a*84.+sin(14.23*d)+1.47*sin(a*11.);
         float fibre=(.194*sin(phase)+.139*sin(1.67*phase+d*15.7)+.093*cos(phase*2.168))*(1.-smoothstep(1.,3.14,fwidth(phase)));
         float jolt=pow(max(0.,cos(31.*a+.629*cos(4.*d))),6.)*pow(max(0.,cos(29.*d+sin(15.*a))),8.);
         vec2 point=p-vec2(-.162,.059);
         float dot1=1.-smoothstep(.016,.021,length(point*vec2(.873,1.08)));
         float dot2=1.-smoothstep(.006,.009,length(p-vec2(-.114,.082)));
         float dot3=1.-smoothstep(.005,.008,length(p-vec2(.016,-.086)));
         float edge=1.-smoothstep(.003,.011,abs(d-.897));
         float arch=edge*smoothstep(.503,.876,st.y)*(1.-smoothstep(-.51,.28,st.x));
         float sunlight=pow(max(0.,dot(R,normalize(vec3(-.63,.416,-.529)))),125.);
         float sky=smoothstep(.06,.325,R.y);
         float cloud=exp(-abs(R.y-.361-.142*R.x)*6.37)*(.395+.316*cos(7.*R.x+3.11*R.z));
         float cold=.029+.187*pow(max(0.,1.-abs(dot(N,V))),3.16);
         float wet=1.-smoothstep(.126,.189,abs(p.y));
         outgoingLight*=.959+fibre*iris;
         outgoingLight+=vec3(.891,.376,.071)*.487*jolt*iris;
         outgoingLight+=wet*(vec3(.65,.82,1.)*cold*(.5*sky+cloud)+vec3(.96,.822,.61)*.223*sunlight);
         outgoingLight=mix(outgoingLight,vec3(1.,.961,.841),max(max(dot1,dot2),.867*dot3));
         outgoingLight+=vec3(.371,.264,.114)*arch;
         float pupil=1.-smoothstep(.036,.049,abs(p.x+.098)+.021*pow(abs(st.y),1.97));
         pupil*=1.-smoothstep(.782,.976,abs(st.y));
         outgoingLight*=1.-.341*pupil*(1.-max(dot1,dot2));
      }
      #include <opaque_fragment>
    `)
 }
 return m
}
