// Tracery in the form of two scallop valves. The opening of each valve
// lines up with the swimming shaft. The deeper lintels are a second pair
// of ribs springing from the stair stringers, with real space beneath.
import {T,PI,tau,half,cos,sin,min,max,abs,smooth,surface,WHITE,STONE,GLAZE,Batch,mesh,glow,lit,vec,tint,col,group} from './base'
import {wire,gilt,pair,turn,lotusBoss,flourish,leafRelief} from './craft'
import {pearlGateway} from './seaarch'
import {stairGem,tidalLight} from './tideglass'
import {entry,stepY,stepZ,sand,run,risers} from './seawell'
const patina=0x0b534d,dusk=0x15354b,green=0x228479,gold=0xc38139,rose=0xf58b69
export function nacre(w){
 if(w.nacre)return w.nacre
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular:0x83695e,shininess:49})
 m.onBeforeCompile=s=>{
   s.uniforms.refTime=w.time
   s.vertexShader='varying vec3 poolWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec4 xyzPool=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        xyzPool=instanceMatrix*xyzPool;
      #endif
      poolWorld=(modelMatrix*xyzPool).xyz;
      #include <project_vertex>`)
   s.fragmentShader='varying vec3 poolWorld;uniform float refTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float nightfall=smoothstep(1.2,5.89,22.-poolWorld.y);
      float grazing=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),2.8);
      vec3 rim=.5+.5*cos(vec3(1.43,2.65,4.45)+normal.y*2.46+dot(poolWorld,vec3(2.,.717,2.379)));
      vec2 q=poolWorld.xz+poolWorld.y*vec2(.84,.58);
      float t=refTime*.946;
      q+=.113*sin(q.yx*3.324+t);
      float shaft=sin(q.x*4.13+.67*t)+sin(q.y*7.18-t)+cos((q.x+q.y)*5.714+t*.692);
      vec3 light=vec3(.294,.826,.838)*exp(-abs(shaft)*6.)*nightfall;
      outgoingLight+=diffuseColor.rgb*(.093+.264*nightfall+.39*light);
      outgoingLight+=grazing*(vec3(.047,.205,.221)+.122*rim)*(.43+.57*nightfall);
      vec3 fogColor=vec3(.008,.069,.104);
      float lengthWet=length(vViewPosition)*nightfall;
      outgoingLight=mix(outgoingLight,fogColor,1.-exp(-.089*lengthWet));
      #include <opaque_fragment>`)
 }
 return w.nacre=m
}
function bracket(shape,b,x,k,outer){
 const z=stepZ(k),h=stepY(k),Y=h+.148,rise=k>20?1.046:0,apex=h+rise
 for(const f of pair){
    const a=x+.977*f,low=sand(a,z)
    if(outer){
       // Two pairs of columns bear the freestanding flights.
       turn(shape,a,low,z,[[-.15,.292,0x385867],[.164,.299,0x456f72],[.21,.23,wire],[.372,.18,patina],[Y-low-.398,.123,green],[Y-low-.236,.259,gold],[Y-low-.041,.295,patina]],10)
       for(let i=0;i<6;i++){
          const t=tau*i/6
          b.rod(gilt,[a+.175*sin(t),low+.312,z+.175*cos(t)],[a+.126*sin(t),Y-.414,z+.126*cos(t)],.015,.009,0,5)
       }
    }
    turn(b,a,h,z,[[.0,.097,patina],[.04,.104,green],[.076,.089,gilt],[.132,.071,dusk],[.292,.057,green],[.324,.081,gilt],[.366,.099,green]],10)
    for(let i=0;i<7;i++)b.frame(a,h+.344,z,tau*i/7,()=>{
       b.egg(i%2?green:wire,0,.046,.071,.042,.026,.097,0,6,-.592)
    })
    stairGem(b,a,h+.476,z,.084,k%3===0)
    if(!outer)continue
    const path=[[a,low+.48,z],[a+f*.256,h-.685,z],[a+f*.117,h+.644,z],[a+f*.167,apex+1.682,z],[a-f*.18,apex+2.222,z],[x+f*.245,apex+2.494,z],[x,apex+2.773,z]]
    const arc=path.slice(2)
    shape.tube(0x31616b,path,.113,26,8,.093)
    for(const m of pair)b.tube(wire,arc.map(([X,Q,Z])=>[X,Q,Z+m*.091]),.019,17,5,.013)
    for(let h of [.063,.196])b.tube(h<.08?gilt:green,arc.slice(1).map(([X,Q,Z],i)=>[X+f*h*(1-i/3),Q+i*h,Z]),.029,14,6,.011)
    b.tube(0xffdf99,[[a+f*.084,apex+1.638,z],[a-f*.049,apex+2.031,z],[a-f*.317,apex+2.038,z],[a-f*.224,apex+1.921,z]],.032,9,5,.008)
    // Solder alternating enamel ribs to the large and small arch.
    for(let i=1;i<=4;i++){
       const u=i/5,q=new T.CatmullRomCurve3(arc.slice(1).map(a=>vec(...a))).getPoint(u)
       const p=q.clone().add(vec(f*(1-u)*.196,u*.196,0))
       b.rod(i%2?green:gold,q,p,.035,.025,0,6)
       b.egg(0xfff7c2,q.x,q.y,z+.089,.029,.029,.029,GLAZE,7)
    }
    for(let i=0;i<4;i++)b.egg(0xffda96,a+f*.102,h+.651+(.296+.25*rise)*i,z,.094,.043,.121,0,7)
 }
 if(outer){
   stairGem(b,x,Y+rise+2.547,z,.161,1)
   for(const f of pair)lotusBoss(b,x,apex+2.741,z+.123*f,.232,f<0?PI:0)
 }
}
export function stonework(s,base){
 const {b,w}=s,carved=new Batch(),lit=new Batch()
 // Preserve each draw and all collision triangles in the water pass.
 // Current-view trims run only after that pass and are always unwound.
 const screen=o=>{
    o.updateWorldMatrix(true,false)
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.067)
    ;(w.stageCells??=[]).push({o,bounds,reflect:true})
    return o
 }
 const gate=new Batch();gate.compact=!!w.compact
 pearlGateway(gate,stepY(4))
 const geometry=gate.geo(),coating=tidalLight(w,nacre(w))
 carved.compact=!!w.compact
 for(const d of pair){
   const x=d*entry
   const arch=mesh(base,geometry,coating,x,0,stepZ(4))
   arch.name=d>0?'海月门 · 东':'海月门 · 西'
   // Include the carved frame itself in the body/sword/hand tests.
   w.masonry.push(arch)
   screen(arch)
   for(let j=0;j<risers;j++)for(const f of pair){
      const X=x+f*.768,y=stepY(j),Z=stepZ(j)
      lit.box(j%3?0xaeeadd:0xffd797,X,y-.074,Z-run*.5-.004,.213,.014,.008)
      carved.box(0x135258,X,y-.112,Z-run*.5-.003,.27,.144,.032,0,0,0,0)
      const angle=j%2?1:-1
      carved.egg(gilt,X+.106*f,y-.114,Z-run*.5-.031,.051,.027,.014,0,5,0,0,.524*angle)
   }
   for(const k of [2,6,10,14,18,22,27])bracket(b,carved,x,k,k===18||k===22)
   for(const f of pair){
     const a=x+f*.956
     for(const dw of [-.142,.106]){
       const A=[a,stepY(0)-.413+dw,stepZ(0)+run*.5],B=[a,stepY(risers-1)-.422+dw,stepZ(risers-1)-run*.5]
       b.rod(0x335868,A,B,.124,.124,STONE,8)
       carved.rod(dw>0?gilt:patina,A.map((q,k)=>k?q:q+.106*f),B.map((q,k)=>k?q:q+.106*f),.032,.024,0,8)
     }
   }
 }
 screen(carved.draw(base,coating)).name='海月门 · 石阶';lit.draw(base,w.pal.light)
}
