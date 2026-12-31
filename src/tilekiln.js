// Pan and cover tile share a lap. The cap is split down the crown so
// adjacent moulds meet at the same point and span, even at a clipped hip.
import {T,PI,sin,cos,abs,min,max,lerp,tint,vec,surface,WHITE,lit} from './base'
const profile=[
   [0,.055,1.092],[.067,.053,1.041],[.136,.043,.95],[.186,.027,.822],[.205,.013,.727],
   [.221,.009,.437],[.249,.013,.673],[.349,.007,.924],[.5,.005,.958]
]
const collars=[
   [0,0,.42],[.0016,.014,.518],[.012,.018,1.063],[.051,.017,1.112],
   [.08,.012,.938],[.587,.005,.884],[1,0,.746]
]
const selections=[
   [[0,1,2,3,4,5,6,7,8],[0,1,2,3,4,5,6]],
   [[0,2,4,5,6,8],[0,2,4,6]],
   [[0,3,5,8],[0,3,6]],
   [[0,4,8],[3,6]]
]
const tints=[0x405a6d,0x424e61,0x365468,0x3c6474,0x425565,0x44576e]
export function mould(variant,level){
 const [columns,rows]=selections[level],N=(columns.length-1)*2
 const color=tints[variant]||tints[0]
 const g=surface(N,rows.length-1,(u,v,i,j)=>{
    const [x,y,r]=profile[columns[min(i,N-i)]],[s,h,light]=collars[rows[j]]
    const a=i>N/2?1-x:x
    // v=0 is the exposed return. The back edge meets the next tile's
    // underside. A low ledge still reads when looking along the slope.
    return [a,y+h,-s,a,s,tint(color,r*light)]
 })
 return g
}
function softShadow(s){
 s.fragmentShader='uniform sampler2D kilnNoise;varying vec3 ceramic;\n'+s.fragmentShader
 .replace('#include <opaque_fragment>',`
    {
    vec2 point=ceramic.xy;
    vec3 raw=texture2D(kilnNoise,point*vec2(.67,.88)+ceramic.z).rgb;
    vec3 wNormal=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 incident=normalize(cameraPosition-filmPos);
    vec3 reflected=reflect(-incident,wNormal);
    float vein=sin(point.y*282.+raw.g*6.42+point.x*1.2);
    vein*=1.-smoothstep(.226,1.731,fwidth(point.y)*164.);
    float ash=.853+.227*raw.r+.128*(raw.g-.413)+.031*vein;
    float glaze=.428+.373*raw.g+.19*ceramic.z;
    float horizon=pow(clamp(1.-dot(incident,wNormal),0.,1.),2.76);
    float sky=smoothstep(-.12,.61,reflected.y);
    float warm=clamp(dot(reflected,normalize(vec3(-.578,.494,-.647))),0.,1.);
    float glint=pow(warm,96.)*.406+pow(warm,12.)*.091;
    float cool=pow(clamp(dot(reflected,normalize(vec3(.442,.67,.486))),0.,1.),15.);
    float patina=mix(.811,1.243,ceramic.z);
    float lap=1.-.36*smoothstep(.709,1.,point.y);
    float light=1.-dusk*.812;
    outgoingLight*=ash*patina*lap*.617;
    outgoingLight+=vec3(.243,.529,.661)*(.079*cool+.113*horizon+.032*sky)*glaze*lap*(.361+.639*light);
    outgoingLight+=vec3(1.,.748,.566)*glint*light*glaze;
    }
    #include <opaque_fragment>`)
}
// One four-corner patch per real tile. instanceMatrix represents its two
// tangents and the vertical. The fourth corner adds xz and y curvature.
// Use the cofactor, not the usual rotation approximation for orthogonal
// instance transforms. The latter gives wrong highlights at a swept eve.
export function kilnMaterial(w){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x14202a})
 m.customProgramCacheKey=()=> 'eave-course'
 m.onBeforeCompile=s=>{
   w.pal.light.onBeforeCompile(s)
   s.uniforms.kilnNoise={value:w.maps.lace}
   s.vertexShader='attribute vec4 warpK; varying vec3 ceramic;\n'+s.vertexShader
    .replace('#include <begin_vertex>',`
       vec3 transformed=position-warpK.xyz*position.x*position.z;
       ceramic=vec3(uv,warpK.w);`)
    .replace('#include <defaultnormal_vertex>',`
       mat3 C=mat3(instanceMatrix);
       vec3 T=C*warpK.xyz;
       vec3 l=C[0]-position.z*T;
       vec3 up=C[1],v=C[2]-position.x*T;
       vec3 n=cross(up,v)*normal.x+cross(v,l)*normal.y+cross(l,up)*normal.z;
       vec3 transformedNormal=normalMatrix*(dot(n,n)<.0000000001?vec3(0.,1.,0.):normalize(n));`)
    .replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
   softShadow(s)
 }
 return m
}
export function warpedPosition(mesh,id,g,i,result=vec(),mat=new T.Matrix4()){
 const D=g.attributes.warpK
 const p=result.fromBufferAttribute(g.attributes.position,i)
 const k=-p.x*p.z
 p.x+=D.getX(id)*k;p.y+=D.getY(id)*k;p.z+=D.getZ(id)*k
 mesh.getMatrixAt(id,mat)
 return p.applyMatrix4(mat)
}
