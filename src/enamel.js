import {T,lit,WHITE} from './base'
import {engrave} from './mineral'

const fired=`
   vec4 stone=veining(vStonePoint*.967,vStoneNormal);
   float isSkin=smoothstep(2.24,2.52,vEtch.z)*(1.-smoothstep(3.14,3.8,vEtch.z));
   float mouthRoll=smoothstep(4.72,4.83,vEtch.z)*(1.-smoothstep(4.9,4.99,vEtch.z));
   float finish=(.18*stone.r+.112*stone.g+.62*stone.b+.151*stone.a);
   normal=toolmarks(-vViewPosition,normal,finish,.001862*isSkin+.001047*mouthRoll+.00228*(1.-step(-.5,vEtch.z)));
`
const hewn=`
   vec4 stone=veining(vStonePoint*vec3(.637,.383,.716),vStoneNormal);
   float isHorn=smoothstep(3.41,3.43,vEtch.z)*(1.-smoothstep(3.45,3.46,vEtch.z));
   float finish=.427*stone.r+.347*stone.a+.26*stone.g;
   normal=toolmarks(-vViewPosition,normal,finish,.00294*isHorn);
`

// The same materials are used in the world, stereo views and the turntable.
// All grain lives in the UV frame. Neither eye sees a screen-space noise layer.
const pearl=`
   float gilt=smoothstep(.021,.26,albedo.r-albedo.g);
   float jade=smoothstep(.008,.116,albedo.g-albedo.r);
   float wax=smoothstep(.017,.42,albedo.g);
   float pores=uv.x*528.+sin(uv.y*27.)*1.867;
   float micro=periodic(pores)*periodic(uv.y*139.+.134*cos(pores*.31));
   outgoingLight*=.929+.044*micro;
   outgoingLight+=albedo*(.073+.105*sky);
   outgoingLight+=vec3(.042,.211,.234)*(.53*rim+.164*veil)*jade;
   outgoingLight+=keyLight*((.023+.053*jade)*broad+.184*sunset*(wax+gilt)+gilt*.123*veil);
   outgoingLight+=cool*.064*rim*(1.-gilt);
   if(isSkin>.5){
      // Stone-grain impurities stay under the translucent outer glaze.
      // Around the muzzle the surface is rougher than the raised lip.
      float fleck=stone.r-.48, layer=stone.b-.488;
      float crack=(1.-smoothstep(.08,.268,stone.g))*smoothstep(.414,.701,stone.r);
      float point=stone.a-.479;
      float snout=smoothstep(3.142,4.026,-vStonePoint.z);
      float pore=layer*(.276+.173*snout)+.128*point;
      float oil=smoothstep(.378,.889,stone.g+.216*layer);
      outgoingLight*=.969+.294*fleck+.131*(stone.g-.48)+pore;
      outgoingLight+=albedo*vec3(.51,.692,.82)*(.156*abs(fleck)+.33*crack);
      outgoingLight+=vec3(.417,.892,.724)*jade*oil*(.052*veil+.098*ribbon+.129*sunset);
      outgoingLight+=keyLight*oil*(.026*sky+.051*sunset+.061*ribbon)*snout;
   }
   if(patina<-.5){
      float scaleCell=stone.b-.489;
      float spots=stone.r-.502;
      outgoingLight*=.913+.312*spots+.338*scaleCell;
      outgoingLight+=vec3(.034,.287,.244)*jade*(.166*sky+.231*rim)*(.475+stone.g);
   }
   if(patina<-1.5){
      // Articulated digital pads. Contours follow the true transverse
      // folds below each knuckle and die down into the nail sockets.
      float q=uv.y*10.;
      float u=6.283185*uv.x;
      float f=q-.159*cos(3.*u+.148*q)-.07*sin(u);
      float bump=.5+.5*cos(6.283185*f);
      float tip=smoothstep(4.16,4.85,q);
      float thread=periodic(2.*u+.29*cos(9.4*q));
      float line=periodic(38.*q+.711*cos(u*4.));
      outgoingLight*=.977+.061*thread+.05*line-.228*bump;
      outgoingLight+=mix(vec3(.067,.311,.281),vec3(.867,.429,.17),tip)*
         (.119+.173*rim+.155*sky)*smoothstep(.828,1.,bump)*smoothstep(.91,1.52,q);
   }
   if(patina> -1.5&&patina<-.5){
      float travel=uv.y*10.;
      float angle=6.2831853*uv.x;
      float roundel=smoothstep(7.216,7.801,travel);
      float tier=travel*1.8195;
      float course=floor(tier+.5);
      float phase=angle*5.+3.14159265*course;
      float edge=tier-course-.154*cos(phase);
      float strength=1.-smoothstep(.22,.57,fwidth(tier));
      float banding=periodic(tier*16.7+.869*cos(angle*5.));
      float fold=periodic(tier*36.84+.917*cos(angle*7.));
      float scutes=1.-smoothstep(5.14,5.62,travel);
      float line=.73+.27*cos(phase);
      float shadow=exp(-116.*(edge-.031)*(edge-.031));
      float rimlit=exp(-240.*(edge+.089)*(edge+.089))*line;
      float arc=exp(-353.*(edge+.221)*(edge+.221))*pow(line,5.);
      vec3 foil=mix(vec3(.055,.311,.258),vec3(.861,.513,.216),
           (.21+.183*cos(angle*2.))*smoothstep(.66,.952,cos(phase+.37*course)));
      outgoingLight*=.996+.047*banding+.041*fold-.414*shadow*scutes*strength;
      outgoingLight+=foil*strength*scutes*(.477*rimlit+.249*arc);
      float knuckle=pow(max(0.,cos(angle*7.+.21*travel)),6.);
      outgoingLight+=vec3(.119,.394,.369)*(.153*roundel*knuckle);
      // A double meander in gold and cloisonne on the raised wrist cuff.
      // Coordinates match the casting and stay registered during flight.
      float q=uv.y*10.;
      float u=uv.x*6.2831853;
      float z=(q-(q<6.443?5.916:6.968))/.313;
      float fw=max(.006,fwidth(z)*.67);
      float activeBand=1.-smoothstep(.41,.53+fw,abs(z));
      float a=4.*u;
      float cut=abs(cos(a))*.075+.128;
      float path=abs(abs(z-.087*sin(3.*a))-cut);
      float mark=1.-smoothstep(.018,.046+fw,path);
      float cell=2.*abs(fract(uv.x*4.+.5)-.5);
      float rhomb=.94*cell+.544*abs(z);
      float inset=1.-smoothstep(.193,.203+fw,rhomb);
      float emboss=1.-smoothstep(.229,.277+fw,rhomb);
      vec3 inlay=vec3(.014,.143,.134)*(.81+.42*sky+.316*cos(a*8.))
                  +vec3(.026,.341,.324)*max(0.,.08-z)*2.12;
      vec3 wire=vec3(1.,.562,.157)*(.414+.263*sky+.13*sin(3.*a));
      float decorated=max(mark,emboss);
      vec3 pattern=mix(outgoingLight*.867,wire,decorated);
      pattern=mix(pattern,inlay,inset);
      pattern+=vec3(1.,.763,.477)*(.053+.34*ribbon+.302*sunset)*decorated;
      outgoingLight=mix(outgoingLight,pattern,activeBand*(1.-smoothstep(.32,.92,fw)));

   }
   if(patina>4.0){
      // Distinguish translucent enamel, the soft tongue, and a gilt lip.
      // UV grain is filtered independently in each eye.
      if(patina>5.){
         outgoingLight=albedo*(.747+.105*sky+.076*rim);
      }else if(patina<4.25){
         float ring=periodic(uv.x*75.398+1.04*cos(uv.y*4.612));
         outgoingLight*=.866+.123*uv.y+.043*ring;
         outgoingLight+=vec3(.284,.178,.093)*(.131*rim+.273*sunset+.416*ribbon);
      }else if(patina<4.7){
         float fibres=periodic(uv.x*169.646+.261*cos(uv.y*67.1));
         outgoingLight*=.716+.031*fibres;
         outgoingLight+=vec3(.103,.041,.038)*(.471*sky+.713*ribbon+.463*rim);
      }else{
         float chevrons=periodic(uv.y*477.52+1.61*cos(uv.x*12.5664));
         float cupid=periodic(uv.y*282.743+1.71*sin(uv.x*6.2832));
         outgoingLight*=.871+.117*chevrons+.061*cupid+.332*(stone.r-.52)+.196*(stone.b-.49);
         outgoingLight+=albedo*(.291+.234*sky)*max(.332,stone.g);
         outgoingLight+=mix(vec3(.012,.074,.063),vec3(.174,.082,.028),gilt)*(.361*sky+.627*veil+.886*sunset);
      }
   }
`
const gold=`
   if(isHorn>.5){
      // Etched bronze at the sockets. The high tines read as a warm
      // striated horn, with a soft ivory tip and a broad wax reflection.
      vec3 Q=vec3(abs(vStonePoint.x),vStonePoint.yz)-vec3(.856,1.565,-.096);
      vec3 up=normalize(vec3(.276,.841,.467));
      vec3 U=normalize(cross(up,vec3(0.,0.,1.))),V=cross(U,up);
      float q=dot(Q,up),a=atan(dot(Q,V),dot(Q,U));
      float u=uv.x,v=uv.y;
      float polish=mix(.421,.896,v)+.294*(stone.a-.447);
      float channel=.36*stone.g+.642*stone.r-.483;
      float grooved=1.-.252*(1.-u)*(1.-v);
      vec3 body=outgoingLight*grooved*(.663+.329*channel+.143*(stone.a-.469));
      body+=albedo*(.173+.082*sky+.099*u);
      body+=mix(vec3(.75,.372,.148),vec3(1.,.914,.707),v)*
           ((.211+.241*u)*broad+.158*sunset+.094*veil+.081*ribbon+.149*rim)*polish;
      float w=max(.00156,length(fwidth(Q))*.82);
      float cuff=1.-smoothstep(.169,.191+w,abs(q));
      float wind=q-.053*cos(a*8.);
      float inlay=1.-smoothstep(.116,.121+w,abs(q));
      float vein=1.-smoothstep(.008,.016+w,abs(wind));
      float border=1.-smoothstep(.003,.012+w,abs(abs(q)-.148));
      float pearl=length(vec2(.056*cos(8.*a+.817),q+.057*cos(8.*a)));
      float studs=1.-smoothstep(.018,.022+w,pearl);
      vec3 metal=vec3(1.,.629,.193)*(.265+.243*sky+.093*sin(a*6.)+.26*stone.r);
      metal+=vec3(.943,.843,.486)*(.334*veil+.528*sunset+.214*broad+.232*rim+.241*ribbon);
      vec3 blue=vec3(.005,.076,.104)*(.417+.654*sky+.366*u+channel)+vec3(.012,.242,.191)*(.252*rim+.341*broad);
      vec3 trim=mix(metal*(1.-.5*border),blue,inlay);
      trim=mix(trim,metal, max(studs,vein)*(1.-smoothstep(.014,.068,w)));
      outgoingLight=mix(body*(1.-.242*(1.-smoothstep(.18,.242,abs(q)))),trim,cuff);
   }else{
   float ang=6.283185*uv.x;
   float polish=.536+.253*sin(ang*3.+uv.y*1.74)+.146*cos(ang*5.-uv.y*1.654);
   float flute=periodic(ang*12.+.65*sin(uv.y*6.283));
   float grain=periodic(uv.y*199.+1.379*sin(ang*4.+uv.y*7.5));
   float catchLight=smoothstep(.051,.425,albedo.r)*(.643+.417*stone.g);
   float pitting=stone.r-.45;
   float white=smoothstep(.249,.883,albedo.b);
   vec3 metal=mix(vec3(1.,.61,.19),vec3(.931,.798,.526),white);
   float fresnel=.07+.677*rim;
   vec3 skyGold=mix(vec3(.139,.052,.026),vec3(1.,.681,.338),sky);
   vec3 fire=mix(metal,vec3(1.,.906,.685),.36);
   outgoingLight*=.689+.073*flute+.051*grain+.193*polish+.157*pitting;
   outgoingLight+=albedo*(.092+.206*sky)+skyGold*(.023+.182*fresnel)*(.334+catchLight);
   outgoingLight+=metal*(.253*veil+.137*broad)*(.476+polish)*(.418+.648*catchLight);
   outgoingLight+=fire*((.443+.38*polish)*sunset+.306*ribbon+.174*rim)*(.317+.736*catchLight);
   outgoingLight+=cool*(.023+.095*white)*sky;
   if(patina>3.12){
      float bed=1.-smoothstep(.50,.609,uv.y);
      float ring=periodic(461.*uv.y+.316*cos(ang*6.));
      float rill=periodic(ang*17.+1.62*cos(4.82*uv.y));
      outgoingLight*=.872+.059*rill+.039*ring-.313*bed+.269*pitting;
      outgoingLight+=vec3(.936,.673,.42)*smoothstep(.68,.94,uv.y)*(.171*sky+.098*veil);
   }
   }
`
const silk=`
   // Unwrapped around each closed lock. sin/cos with an integer harmonic
   // count keep the two ends of the UV seam identical under animation.
   float a=uv.x*6.2831853;
   float r=cos(a),v=uv.y;
   float strand=r*12.137+1.34*sin(v*5.2+patina)+.32*cos(a*3.-v*1.86);
   float grain=periodic(strand*3.373)+.684*periodic(strand*6.767+.78*cos(a*3.+v*6.8));
   float bed=periodic(strand*1.17)+.564*periodic(strand*1.976+v*5.13);
   float fold=pow(.5+.5*sin(a*2.+1.413*sin(v*4.2)+patina),3.);
   float veilLight=clamp(.641+.286*fold+.407*sky,0.,1.);
   float gilt=smoothstep(.012,.118,albedo.r-albedo.g);
   vec3 silkTint=mix(vec3(.245,.864,.814),vec3(1.,.729,.28),gilt);
   vec3 silkLight=mix(silkTint,vec3(1.,.957,.739),.21);
   float needle=periodic(a*54.+5.2*strand+.992*patina+2.769*cos(5.*v+.492*patina));
   float trace=periodic(a*91.-2.73*strand+4.63*sin(3.33*v+.919*patina));
   float shadow=.791+.209*smoothstep(.01,.34,v);
   float fibre=(.923+.113*grain+.138*bed+.074*needle+.043*trace)*shadow;
   outgoingLight*=fibre*(.934+.218*veilLight);
   outgoingLight+=albedo*(.071+.148*sky+.117*fold)*fibre;
   outgoingLight+=silkTint*(.019+.089*rim+.018*veil)*fibre*(.441+.559*smoothstep(0.,.4,v));
   outgoingLight+=silkLight*(fold+.527)*(.049*broad+.125*ribbon+.089*sunset+.021*veil)*max(.037,fibre);
`
const scales=`
   float x=uv.x*2.-1.,v=uv.y;
   float plate=step(.001,patina)*(1.-step(1.01,patina));
   float oldGold=smoothstep(.037,.287,albedo.r-albedo.g);
   float seed=fract(patina);
   float phase=2.47*seed+v;
   float arch=v+.187*x*x;
   float line=arch*66.+.528*sin(11.*x+phase)+seed*8.;
   float ornament=smoothstep(.58,.731,v)*(1.-smoothstep(.836,.917,v));
   float border=1.-smoothstep(.004,.011+.61*fwidth(v),abs(v-.899+.041*x*x));
   float scute=periodic(arch*139.+1.73*sin(x*5.7+seed*6.17));
   float taper=(1.-smoothstep(.003,.54,abs(x)))*smoothstep(.185,.614,v)*(1.-smoothstep(.752,.914,v));
   float ridges=(periodic(line)+.483*periodic(line*1.77+8.*seed))*plate;
   float keel=(1.-smoothstep(.0,.149,abs(x)))*plate;
   float heel=smoothstep(.716,.981,v)*plate;
   float polish=min(.981,.078+.513*seed+.193*keel+.204*heel+.11*scute*plate);
   float reflection=mix(broad,sunset,polish);
   vec3 enamel=mix(vec3(.06,.399,.394),vec3(1.,.563,.219),oldGold);
   outgoingLight*=.901+.143*seed+.097*ridges-.192*(1.-v)*plate;
   outgoingLight*=1.+.047*scute-.085*ornament*plate;
   outgoingLight+=enamel*plate*(.229*border*seed+.132*taper*(1.+.516*scute));
   outgoingLight+=albedo*(.078+.137*sky+.093*keel);
   outgoingLight+=enamel*(.051*veil+.117*rim+.098*reflection)*(.751+.47*seed);
   outgoingLight+=mix(cool,keyLight,oldGold)*(.134*ribbon+.216*sunset+.034*veil)*(.071+polish);
   outgoingLight+=keyLight*(.019+.188*heel)*reflection;
`
export function dragonGlaze(w,kind=0){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,fog:true,
   shininess:[56,96,47,42,0,0,89][kind],
   specular:[0x334447,0xc98e3a,0x536465,0x34404a,0,0,0x538287][kind]})
 const finish=kind===6?scales:kind===1?gold:kind===3?silk:pearl
 m.customProgramCacheKey=()=> 'sovereign'+kind
 m.onBeforeCompile=s=>{
   s.uniforms.night=w.dark
   s.vertexShader=`
      varying vec3 vEtch;
      attribute float atlas;
   `+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEtch=vec3(uv,atlas);')
   s.fragmentShader=`
      varying vec3 vEtch;
      uniform float night;
      float periodic(float phase){
         return cos(phase)*(1.-smoothstep(.461,2.83,fwidth(phase)));
      }
   `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv=vEtch.xy;
      float patina=vEtch.z;
      vec3 albedo=diffuseColor.rgb;
      vec3 viewDir=normalize(vViewPosition);
      float rim=pow(clamp(1.-abs(dot(normal,viewDir)),0.,1.),2.38);
      vec3 R=normalize((vec4(reflect(-viewDir,normal),0.)*viewMatrix).xyz);
      float sky=smoothstep(-.231,.714,R.y);
      float veil=exp(-9.32*abs(R.y-.144));
      float grad=max(dot(R,normalize(vec3(-.476,.312,-.884))),0.);
      float broad=pow(grad,7.36);
      float sunset=pow(grad,69.);
      float ribbon=pow(max(0.,dot(R,normalize(vec3(.714,.532,.326)))),24.);
      vec3 keyLight=mix(vec3(.982,.741,.403),vec3(.293,.597,.893),night);
      vec3 cool=mix(vec3(.412,.793,.897),vec3(.22,.442,.78),night);
      outgoingLight*=.831;
      outgoingLight+=albedo*(.192+night*.194);
      ${finish}
      // Preserve the hue of the warm specular lobe in the forward XR pass.
      float high=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
      float cap=max(0.,high-.724);
      outgoingLight*=((high-cap)+cap/(1.+2.398*cap))/max(.000001,high);
      #include <opaque_fragment>
   `)
   if(kind===0||kind===1||kind===2)engrave(s,kind===1?hewn:fired)
 }
 return m
}
