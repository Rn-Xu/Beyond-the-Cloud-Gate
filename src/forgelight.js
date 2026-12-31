// Directional falloff for the fire and returning quench water. Attached
// only to the fixed surfaces of the forge. Other islands reuse their
// original programs, including the reflected and stereo variants.
const glow=`
 {
    vec3 local=filmPos-vec3(27.0,8.0,-200.0);
    float inside=(1.-smoothstep(10.84,12.13,length(local.xz*vec2(1.,.935))))
                *smoothstep(-.43,.05,local.y)*(1.-smoothstep(8.62,9.8,local.y));
    if(inside>.002){
       float heat=1.+.064*sin(airT*5.73)+.042*cos(9.71*airT);
       vec3 flame=vec3(.04,2.63,-3.541)-local;
       vec3 faceN=normalize((vec4(normal,0.)*viewMatrix).xyz);
       vec3 channel=vec3(6.097,.796,1.58)-local;
       vec3 torch=vec3(sign(local.x)*2.918,1.941,7.304)-local;
       float f=.12+.88*max(0.,dot(normalize(flame),faceN));
       float fire=9.86*heat*f/(4.36+dot(flame,flame));
       float sky=1.-smoothstep(1.714,4.861,length(local.xz-vec2(.15,-.076)*(10.-local.y)));
       float cool=(.22+.78*max(0.,dot(normalize(channel),faceN)))*5.47/(2.+dot(channel,channel));
       float close=(.21+.79*max(0.,dot(normalize(torch),faceN)))*2.83/(1.87+dot(torch,torch));
       vec3 bounce=diffuseColor.rgb+.067;
       vec3 old=outgoingLight;
       float ledge=1.-smoothstep(.42,1.56,local.y);
       float core=smoothstep(8.189,10.494,length(local.xz));
       outgoingLight*=.441+.427*sky-.177*ledge*core;
       outgoingLight+=bounce*(fire*vec3(1.72,.415,.077)+cool*vec3(.043,.659,.857));
       outgoingLight+=bounce*close*heat*vec3(1.26,.431,.129);
       outgoingLight+=bounce*sky*vec3(.127,.164,.204);
       if(local.x< -2.792){
          vec3 redStone=vec3(-5.39,1.702,3.85)-local;
          vec3 azure=vec3(-6.366,1.53,.214)-local;
          vec3 star=vec3(-5.55,1.79,-3.559)-local;
          vec3 ore=vec3(1.023,.211,.043)*(.36+.64*max(0.,dot(faceN,normalize(redStone))))/(.669+dot(redStone,redStone));
          ore+=vec3(.065,.733,.701)*(.36+.64*max(0.,dot(faceN,normalize(azure))))/(.731+dot(azure,azure));
          ore+=vec3(.501,.167,1.013)*(.36+.64*max(0.,dot(faceN,normalize(star))))/(.774+dot(star,star));
          outgoingLight+=bounce*ore*1.783*smoothstep(2.792,4.359,-local.x);
       }
       outgoingLight=mix(old,outgoingLight,inside);
    }
 }
 #include <opaque_fragment>
`
export function forgeIllumination(s){
 const {w,p}=s
 const bank=new Map()
 for(let parent of [w.pal.arch,w.pal.sculpt]){
    const m=parent.clone()
    m.customProgramCacheKey=()=>parent===w.pal.arch?'forge-hall':'forge-accessory'
    m.onBeforeCompile=q=>{
       parent.onBeforeCompile(q)
       q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',glow)
    }
    bank.set(parent,m)
 }
 p.traverse(node=>{if(bank.has(node.material))node.material=bank.get(node.material)})
}
