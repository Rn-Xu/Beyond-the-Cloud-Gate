import {T,PI,tau,cos,sin,abs,max,min,smooth,clamp,vec,col,group,mesh,flat,lit,WHITE,Batch} from './base'
import {damascene} from './handcast'
import {chalice,liner} from './guicup'
import {bun,cookedRice} from './mooncakes'
const servings=[[-.232,-.087],[.232,-.087],[0,.143]]
function bowlFinish(w){
 const look=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:72,specular:0x584229})
 const portions=servings.map(()=>new T.Vector4(-1,-1,1,0))
 look.customProgramCacheKey=()=> 'qing-ci-ni'
 look.onBeforeCompile=s=>{
    s.uniforms.pots={value:portions}
    s.uniforms.blush={value:w.maps.lace}
    s.uniforms.vesper=w.dark
    s.vertexShader='varying vec3 vesselCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvesselCoord=position;')
    s.fragmentShader='varying vec3 vesselCoord;uniform vec4 pots[3];uniform sampler2D blush;uniform float vesper;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=vesselCoord.xz;
       float r=length(p),a=atan(p.y,p.x);
       vec3 crack=(texture2D(blush,p*1.733)+texture2D(blush,p*10.03)*.743).rgb-.804;
       float sand=.92+.164*crack.g+.107*crack.b;
       float inset=abs(r-.421+.004*cos(12.*a));
       float gold=1.-smoothstep(.0019,.0026+fwidth(inset),inset);
       float lip=1.-smoothstep(.0016,.0026+fwidth(r),abs(r-.393));
       float vein=sin(a*12.+.049*sin(r*320.));
       float edge=abs(r-.372+.027*vein);
       float garland=1.-smoothstep(.0012,.0022+fwidth(edge),edge);
       float h=length(vec2(r-.425,sin(24.*a)*.118));
       float nail=1.-smoothstep(.0035,.0047+fwidth(h),h);
       float eye=max(0.,dot(normal,normalize(vViewPosition)));
       float jade=pow(1.-eye,3.6);
       float foot=1.;
       for(int i=0;i<3;i++){
          vec4 o=pots[i];
          vec2 u=(p-o.xy)*vec2(1.04,.916);
          vec2 v=u+vec2(.018,.018)*o.z;
          float AO=exp(-76.*dot(v,v)/max(.01,o.z*o.z));
          float inner=exp(-209.*dot(u,u)/max(.01,o.z*o.z));
          foot*=1.-o.w*(.656*AO+.271*inner);
       }
       vec3 porcelain=outgoingLight*sand+diffuseColor.rgb*(.017+.042*jade+.183*vesper);
       porcelain=mix(porcelain,porcelain*vec3(.17,.463,.42),.72*max(garland,lip));
       vec3 pigment=vec3(.624,.308,.067)*(.893+crack.r*.434+pow(max(.0,cos(3.*a)),7.)*.529);
       porcelain=mix(porcelain,pigment,max(gold,nail));
       float hollow=1.-.291*smoothstep(.395,.496,r);
       outgoingLight=foot*hollow*porcelain;
       #include <opaque_fragment>
    `)
 }
 return {look,portions}
}
function warmRice(w){
 const m=cookedRice(w),lamp=m.userData.lamp={value:0}
 const apply=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'osmanthus-meal'
 m.onBeforeCompile=s=>{
    apply(s)
    s.uniforms.vesper=w.dark
    s.uniforms.tableHeat=lamp
    s.fragmentShader='uniform float vesper,tableHeat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float lamp=(.114+.331*smoothstep(.0,.156,mochi.y))*(.846+.291*mochi.z+.213*mochi.x);
       outgoingLight+=diffuseColor.rgb*vec3(1.243,.863,.536)*lamp*vesper*tableHeat*(.953+grain);
       outgoingLight*=mix(1.,.582+.418*smoothstep(-.001,.046,mochi.y),tableHeat);
       #include <opaque_fragment>
    `)
 }
 return m
}
export function offeredCakes(w,p){
 const material=warmRice(w)
 return servings.map(([a,c],i)=>{
    const b=new Batch()
    bun(b,1,i,w.compact)
    const g=b.geo(),P=g.attributes.position
    const woven=P.clone(),normal=g.attributes.normal.clone()
    woven.name=normal.name='竹叶承托'
    for(let j=0;j<P.count;j++){
       const y=P.getY(j)
       if(y<.054)P.setY(j,max(0,y-.009*(1-smooth(y,.011,.053))))
    }
    g.computeVertexNormals()
    // The steamer has soft, curved bamboo leaves. On a flat plate
    // the rice compresses by 9 mm. Morph only after clearing the bed.
    g.morphAttributes.position=[woven];g.morphAttributes.normal=[normal]
    g.computeBoundingSphere()
    const o=mesh(p,g,material)
    o.name=['小团 · 碧叶','小团 · 桂米','小团 · 胭脂'][i]
    return o
 })
}
export function offeringPlate(s,Z,H){
 const {p,w,b}=s,anchor=group(p,0,H,Z)
 anchor.name='五曜 · 桂月承露盘'
 // Only the solid foot and the two clefts of the handles occupy the
 // walkable area. The stone rings and the guardian's neck stay open.
 s.solid(0,H,Z,.566,.893,.566,true)
 for(let d of [-1,1])s.solid(.649*d,H+.581,Z,.121,.398,.052,true)
 b.contact(0,H+.049,Z,1.608,1.592,.88)
 const {look,portions}=bowlFinish(w)
 const shine={value:.157}
 const enamel=damascene(w,shine,.811)
 const vessel=[chalice(false),chalice(true)],well=[liner(false),liner(true)]
 vessel.push(vessel[0].medium)
 const bronze=mesh(anchor,vessel[0],enamel),ivory=mesh(anchor,well[0],look)
 bronze.name='十二瓣莲托';ivory.name='玉釉内胆'
 w.masonry.push(bronze,ivory)
 const center=p.localToWorld(vec(0,H+.732,Z))
 let current=0
 const finish=servings.map(([a,c])=>vec(a,0,c))
 function shadow(cakes){
    for(let [i,cake] of cakes.entries()){
       const {x,y,z}=cake.position
       portions[i].set(x,z,cake.scale.x,cake.visible?smooth(cake.scale.x,.15,.799)*(1-smooth(y,.005,.243)):0)
    }
 }
 function tick({pos}){
    const d=pos.distanceToSquared(center)
    anchor.visible=d<(w.compact?47:74)**2
    if(!anchor.visible)return
    const zoom=1+.719*(w.journey.zoom||0),reduced=w.compact||w.journey.vr
    const study=(current===0?1.97:1.728)*(reduced?1:1.475)
    const next=d<study*study*zoom?0:d<(reduced?21.66:41)*zoom?2:1
    if(current!==next){
       current=next;bronze.geometry=vessel[next];ivory.geometry=well[next===1?1:0]
    }
    const age=w.realm.elapsed('awaken')
    shine.value=.017+.236*w.dark.value+.753*smooth(age,.13,1.04)*(1-smooth(age,1.68,3.9))
 }
 w.actors.push(tick)
 return {finish,shadow,anchor,vessel,well,portions,bronze,ivory}
}
