// Local, view-dependent response for aged bronze and for the rims of the
// pool. The light on submerged rocks is evaluated at their world position.
import {spring,hollow} from './valleystone'
const center='vec3('+(hollow.x+spring.x).toFixed(3)+','+hollow.y.toFixed(3)+','+(hollow.z+spring.z).toFixed(3)+')'
export const basinLight=`
float wetCell(vec2 v){
    float g=sin(v.x+v.y*.651)*sin(v.y*.78)+.541*cos(1.393*v.y+v.x*.391)+.42*sin(v.x*2.127-v.y);
    return pow(max(0.,1.-abs(g)*.788),5.);
}
float waterCorona(vec2 p){
    p*=5.817;
    vec2 a=p+vec2(.734,.982)*airT+cos(p.yx*.498+airT*.583)*1.971;
    vec2 b=p*.932+vec2(-.51,.718)*airT+sin(p.xy*.59-airT*1.182)*1.348;
    return wetCell(a)*wetCell(b)+.233*wetCell(b*.714+a*.369);
}
`
export const basinTone=`
vec3 pointLake=filmPos-`+center+`;
if((code>18.5&&code<20.5)||abs(code-26.)<.4){
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 eye=normalize(cameraPosition-filmPos);
    vec3 r=reflect(-eye,N);
    vec3 p=pointLake;
    vec2 uv=code>25.5?st*vec2(1.74,.417):vec2(p.x-.378*p.z,p.y+.667*p.z);
    vec3 haze=texture2D(vaporLace,uv*.562).rgb;
    vec3 fleck=atlasTex(groundMap,vec2(.5),vec2(.5),uv*1.518).rgb;
    vec3 tooth=atlasTex(groundMap,vec2(.5),vec2(.5),uv.yx*7.281).rgb;
    float dust=dot(fleck,vec3(.24,.54,.22));
    float grain=clamp(.471+.83*dust+.819*tooth.r+.237*haze.g,.434,1.41);
    float corr=smoothstep(.381,.612,.513*haze.r+.848*fleck.g+.524*tooth.r);
    float bronze=smoothstep(.027,.158,diffuseColor.r-diffuseColor.b);
    float shade=smoothstep(-.16,.53,r.y);
    float buff=smoothstep(.24,1.,N.y+.422*grain)*.588+.239;
    float rim=pow(1.-max(0.,dot(eye,N)),2.417);
    vec3 verdigris=vec3(.011,.086,.064)*(.81+.63*N.y);
    vec3 metal=mix(vec3(.385,.585,.469),vec3(1.,.617,.237),bronze);
    vec3 horizon=mix(vec3(.038,.086,.113),vec3(.659,.817,.938),shade);
    vec3 spark=normalize(vec3(.491,.687,.546));
    float glint=pow(max(0.,dot(r,spark)),67.-33.*corr);
    float secondary=pow(max(0.,dot(r,normalize(vec3(-.691,.328,.761)))),19.);
    float cell=exp2(-abs(r.y-.156-.173*r.z)*13.);
    float exposure=1.-dusk*.717;
    float cavity=(.847+.153*N.y)*(.63+.37*smoothstep(-4.32,-3.54,p.z));
    float ao=smoothstep(.0,.122,dot(diffuseColor.rgb,vec3(.27,.67,.06)));
    outgoingLight*=grain*cavity*(.682+.334*ao);
    outgoingLight=mix(outgoingLight,verdigris*exposure*(.654+.617*grain),corr*(.251+.246*bronze));
    outgoingLight+=metal*(.095*buff+.148*rim+.099*cell)*(1.-corr*.559)*exposure;
    outgoingLight+=metal*horizon*(.051+.504*glint+.172*secondary+.205*rim)*exposure*grain;
    outgoingLight+=vec3(.271,.476,.463)*(.081+.122*shade)*buff*(1.-bronze)*exposure;
    float drops=pow(max(0.,sin(dot(uv,vec2(151.,237.))+.367*haze.r)),12.);
    outgoingLight+=metal*glint*drops*.277*exposure;
    outgoingLight*=mix(.273,1.,smoothstep(.001,.143,dot(diffuseColor.rgb,vec3(.23,.69,.08))));
    outgoingLight+=diffuseColor.rgb*vec3(.12,.107,.053)*exposure;
}
if(abs(code-2.)<.35&&abs(pointLake.x)<6.481&&pointLake.z<3.562&&pointLake.z> -8.761&&pointLake.y> -1.814) {
    vec3 p=pointLake;
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec2 uv=vec2(p.x-.713*p.z,p.y+.481*p.z)*.663;
    vec3 pat=atlasTex(groundMap,vec2(.5),vec2(.5),uv).rgb;
    vec3 soft=atlasTex(groundMap,vec2(.0),vec2(.5),p.xz*.781+p.y*vec2(.66,.43)).rgb;
    vec3 haze=texture2D(vaporLace,uv*.32).rgb;
    float cracks=.171*sin((p.y+p.x*.117-p.z*.085)*65.73+pat.r*3.);
    float bedding=sin(23.217*p.y+cracks*2.39+.694*p.z+3.497*haze.g);
    float green=smoothstep(.317,.619,soft.g*1.003+.178*pat.r+.394*max(0.,N.y)+.182*haze.g);
    float wash=smoothstep(-.25,.447,p.y);
    float through=1.-smoothstep(.413,1.397,length((p.xz-vec2(-.094,-3.073))*vec2(1.27,.934)));
    vec3 mineral=outgoingLight*vec3(.821,.826,.729)+(.58*pat+.251*outgoingLight)*vec3(.169,.164,.184)*(1.-dusk*.817);
    mineral*=.819+.657*pat.g+.078*bedding+.116*cracks;
    vec3 moss=soft*vec3(.871,.831,.56)*(.611+.838*max(0.,N.y))*(1.-dusk*.737);
    outgoingLight=mix(mineral,.422*mineral+moss,green*.82);
    outgoingLight*=.774+.226*wash-.17*through;
    float rim=pow(1.-max(0.,dot(N,normalize(cameraPosition-filmPos))),3.);
    outgoingLight+=vec3(.051,.088,.114)*(through+.39*(1.-wash))*(.373+rim);
}
if(pointLake.y<.31&&pointLake.y> -1.911&&dot(pointLake.xz,pointLake.xz)<26.21){
    float sub=(1.-smoothstep(-.362,.086,pointLake.y))*(1.-smoothstep(19.,26.,dot(pointLake.xz,pointLake.xz)));
    float lens=waterCorona(pointLake.xz+pointLake.y*vec2(.36,.51))*(1.-.693*dusk);
    vec3 sand=atlasTex(groundMap,vec2(.5),vec2(.5),pointLake.xz*.516).rgb;
    vec3 tintLake=vec3(.109,.254,.247)*(.17+1.09*sand.r)*(.881-.681*dusk);
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(.566,.831,.91)+tintLake,sub);
    outgoingLight+=vec3(.187,.369,.341)*lens*sub;
}
`
