// World-space reflections are shared by the left and right eye, with
// a narrower reflected solar disc on the green glaze than the bronze.
import {teaFinish} from './teafinish'
import {firLight} from './firlight'
import {waxFinish} from './waxfinish'
export const glazedMetal=`
 #ifndef RIDGE_MIST
 if(code>13.5&&code<14.5){
    vec3 v=normalize(cameraPosition-filmPos);
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 r=reflect(-v,n);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float gold=smoothstep(.006,.131,diffuseColor.r-diffuseColor.g);
    float jade=1.-gold;
    float layer=smoothstep(-.139,.55,r.y);
    float x=st.x*6.2831853;
    float polish=.58+.16*cos(6.*x)+.144*sin(9.*st.y*3.14159+2.*sin(4.*x));
    float grain=st.y*322.+1.81*cos(x*9.);
    float trace=sin(grain)*(1.-smoothstep(.62,3.441,fwidth(grain)));
    vec3 colour=mix(vec3(.239,.68,.685),vec3(1.,.658,.256),gold);
    vec3 rim=vec3(.957,.764,.575)*(.819-.547*dusk);
    vec3 ref=mix(vec3(.029,.056,.106),vec3(.521,.769,.938),layer)*(1.-.546*dusk);
    float line=exp2(-abs(r.y-.22-.254*r.z)*16.);
    float key=clamp(dot(r,normalize(vec3(-.607,.563,-.527))),.0,1.);
    float second=clamp(dot(r,normalize(vec3(.523,.346,.733))),.0,1.);
    float soft=pow(key,11.4)+.319*pow(second,16.7);
    float hard=pow(key,mix(94.,57.,gold))+.652*pow(second,95.);
    outgoingLight*=.668+.211*polish+.072*trace*gold;
    outgoingLight+=diffuseColor.rgb*(.043+.182*layer);
    outgoingLight+=colour*(.107*soft+.118*edge+.126*line)*polish;
    outgoingLight+=ref*(.173*edge+.029*layer*jade+.059*soft);
    outgoingLight+=rim*(.136*line+.716*hard+.203*soft)*(.417+.776*polish);
    outgoingLight+=vec3(.028,.156,.147)*jade*(.217+.66*edge)*layer;
 }
 #endif
 ${waxFinish}
 ${firLight}
 ${teaFinish}
 #include <opaque_fragment>
`
