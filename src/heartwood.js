// A hollow maple. The two doorways are open cuts through the trunk.
// The inner chamber, tunnel reveals, tapered stone thresholds and bark
// are actual meshes in the same collision grid as the bridge.
import {T,tau,PI,half,sin,cos,sqrt,abs,max,min,hypot,lerp,clamp,smooth,rng,col,tint,vec,mesh,surface,Batch,WHITE,WOOD,STONE,PAVE,MOSS} from './base'
import {weld,pair,wire,bronze,teal,turn,leafRelief} from './craft'
import {ramp,sweep,pa,side,Y,X} from './carving'
import {cliff} from './nature'
import {plaque} from './insignia'
import {lantern} from './lantern'
import {meadow,linden} from './valleystone'
const {x:X0,z:Z0}=linden
export const maroon=0x602e23,wood=0xad7044,sap=0xd78b51,heart=0x7c4027,red=0x983b25,river=0x295457,
   lime=0xb3a677,ember=0xe88441,iron=0x3b3030,clay=0xb36846,moss=0x797e46,edge=0xc68b50
export const landing=6.128,houseFoot=.204,ladder={a0:.954,a1:tau-1.028,n:36,r:4.617,H:landing}
export const ringPt=(a,y,r)=>[X0+r*sin(a),y,Z0+r*cos(a)]
export const treeLocal=([x,y,z])=>[x+X0,y,z+Z0]
export function addRadial(b,a,y,r,fn){return b.frame(X0+r*sin(a),y,Z0+r*cos(a),a,fn)}
// Weighted, wrinkled bark, broad at the roots, fed by climbing flutes.
export function radius(a,y,inside=false){
 if(inside)return 2.863+.041*sin(7*a+y*1.032)+.021*cos(14*a-y*.714)-.135*smooth(y,4.26,6.14)
 const u=a+.017*sin(y*2.29+a*5)+.027*y
 const lobe=.103*sin(u*8+.351*y)+.048*sin(21*u-.317*y)+.092*cos(5*u-.17*y)
 return 3.438+lobe+.129*cos(u*3+.522*y)+.14*smooth(y,3.97,5.81)+.213*(1-smooth(y,.04,1.42))
}
const gate=(y,rear)=> (rear?.378:.487)*sqrt(max(0,1-smooth(y,rear?1.778:2.112,rear?2.938:3.637)**1.818))
const sections=[-.207,.04,.19,.383,.671,.993,1.267,1.488,1.657,1.778,1.923,2.058,2.162,2.27,2.439,2.55,2.713,2.813,2.882,2.938,3.042,3.137,3.224,3.31,3.443,3.517,3.577,3.618,3.637,3.782,3.991,4.141,4.323,4.678,4.967,5.271,5.602,5.976,6.094]
function bore(b){
 const first=b.lod?.length||0
 for(const d of pair)for(let inner=0;inner<=1;inner++){
    const n=inner?42:76
    const g=surface(n,sections.length-1,(u,v,i,j)=>{
       const y=sections[j],a=d*lerp(gate(y,false),PI-gate(y,true),u)
       const h=radius(a,y,inner)
       const c=inner?tint(0x885032,.913+.143*cos(7*a-y*.992)):tint(0x755248,.774+.123*cos(9*a+y*.514)+.116*sin(a*36+y*.76))
       if(!inner)c.lerp(col(0x655e39),.484*(1-smooth(y,.17,1.82))*(1+sin(a*7)))
       return [...ringPt(a,y,h),2.1*a+.114*sin(y*.913+5*a),y*.352,c]
    },inner?d>0:d<0)
    b.add(g,WHITE)
 }
 for(let back of [false,true])for(let d of pair){
    let rows=sections.slice(0,sections.indexOf(back?2.938:3.637)+1)
    b.add(surface(6,rows.length-1,(u,v,i,j)=>{
       const y=rows[j],a=d*(back?PI-gate(y,true):gate(y,false))
       const r=lerp(radius(a,y,true),radius(a,y),u)+.016*sin(y*7.764+u*6.31)*sin(PI*u)
       return [...ringPt(a,y,r),u,y*.512,tint(0x925b35,.721+.248*sin(y*.931+u*3.22))]
    },back?d>0:d<0),WHITE)
 }
 // Retain matching edges on the jambs and both sides of the tunnel.
 if(b.lod)b.lod.length=first
}
export function barkFinish(s,b,name='千年枫 · 树心',collision=true){
 if(!b.n)return
 const {w,p}=s
 let mat=w.heartwood
 if(!mat){
    mat=w.pal.arch.clone()
    mat.specular.set(0x100d09);mat.shininess=9
    mat.customProgramCacheKey=()=> 'maple-rind'
    mat.onBeforeCompile=g=>{
       w.pal.arch.onBeforeCompile(g)
       g.fragmentShader=`
       float cellHash(vec2 uv){
          vec3 p=fract(uv.xyx*vec3(.32663,.26783,.21313));
          p+=dot(p,p.yzx+19.07);
          return fract(p.x*p.y+p.z);
       }
       float grainAt(vec2 uv){
          vec2 a=floor(uv),f=fract(uv); f=f*f*(3.-2.*f);
          return mix(mix(cellHash(a),cellHash(a+vec2(1.,0.)),f.x),
             mix(cellHash(a+vec2(0.,1.)),cellHash(a+1.),f.x),f.y);
       }
       `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 surfaceUV=st;
         float rootNoise=grainAt(surfaceUV*vec2(3.,5.));
         float wobble=grainAt(surfaceUV*vec2(11.31,4.197)+rootNoise*.7);
         float u=surfaceUV.x+.106*rootNoise+.034*wobble;
         float base=grainAt(vec2(6.15*u,5.26*st.y));
         float outer=grainAt(vec2(32.41*u,13.*st.y-.753*wobble));
         float flake=grainAt(vec2(51.*u+.819*base,49.*st.y-.933*outer));
         float ridge=grainAt(vec2(122.*u+.338*flake,34.*st.y+.983*outer));
         float grain=grainAt(vec2(331.*u,563.*st.y));
         float furrow=1.-smoothstep(.26,.513,outer+.125*base+.18*flake);
         float layer=1.-smoothstep(.31,.824,max(fwidth(u*27.),fwidth(st.y*7.)));
         float barkMicro=1.-smoothstep(.24,.913,fwidth(u*92.));
         float barkLight=.669+.598*base+layer*(.375*outer-.177-.343*furrow+.319*(flake-.44))+
            (.413*(ridge-.48)+.591*(grain-.5)*(1.-smoothstep(.22,.86,fwidth(u*233.))))*barkMicro;
         float lichens=smoothstep(.69,.86,rootNoise*wobble+.256*base+.247*(grain-.56))*layer;
         diffuseColor.rgb*=max(.277,barkLight);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.195,.247,.102)*(.56+flake),lichens*.56);
       `).replace('#include <normal_fragment_maps>',`
         #include <normal_fragment_maps>
         vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
         vec3 ux=cross(dy,normal),uy=cross(normal,dx);
         float det=dot(dx,ux);
         normal=normalize(normal-.006*sign(det)*(dFdx(barkLight)*ux+dFdy(barkLight)*uy)/max(.000001,abs(det)));
       `)
    }
    w.heartwood=mat
 }
 const o=b.draw(p,mat,true);b.release();o.name=name
 o.userData.horizonBark=true
 o.updateWorldMatrix(true,false);o.geometry.computeBoundingBox()
 if(collision)w.masonry.push(o)
 w.stageCells.push({o,bounds:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld),reflect:false})
 return o
}
function barkRolls(s,b){
 const rand=rng(1842)
 for(let i=0;i<46;i++){
    const u=(i+rand(-.407,.407))/46*tau,shift=.026*sin(13*u)
    const seed=rand(-1.41,1.25)
    const run=[]
    for(let j=0;j<=21;j++){
       const y=lerp(-.047,5.903,j/21)
       const a=u-.036*y+shift*cos(y*1.774+seed)
       const v=Math.acos(cos(a))
       if(v<gate(y,false)+.072||PI-v<gate(y,true)+.054)continue
       run.push(ringPt(a,y,radius(a,y)-.023))
    }
    if(run.length<3)continue
    const k=rand(.73,1.26)
    sweep(b,run,[.079*k,.111*k,.082*k,.147*k,.069*k,.099*k],
     i%4===0?[0x575735,0x5f402e,0x73543b]:[0x57412f,0x70472c,0x624039],.736,7,run.length, [cos(u),0,-sin(u)])
 }
 for(let d of pair){
    for(let j=0;j<4;j++){
       const foot=side([[1.67,.063,3.659],[1.93,.663,3.09],[1.944,1.708,2.918],
          [1.813,2.681,2.839],[1.16,3.531,3.196],[.481,4.181,3.47],[.687,5.158,3.364],[1.299,5.811,3.054]],d)
       const line=foot.map(([x,y,z],i)=>treeLocal([x+d*(.247*j+.11*sin(j*1.248+y*.92)),y,z-.063*j]))
       const k=.991-j*.123
       sweep(b,line,[.348*k,.327*k,.261*k,.171*k,.11*k,.194*k,.292*k],
          [0x504327,0x86533a,0x85553a,0x6a4437],.88,12,27,X,.39*d)
    }
    for(let j=0;j<3;j++){
       const p=side([[1.956,1.139,2.947],[2.112,.491,3.281],[2.183,.282,3.902],[2.396,.267,4.298],
        [2.662,.156,4.881],[3.171,-.071,5.35]],d).map(([x,y,z],i)=>treeLocal([x+.147*d*j,y+.05*j,z-.092*j]))
       sweep(b,p,[.176,.192,.169,.124,.085,.018],[0x8a5640,0x836044,0x616435],.91,11,19,X)
    }
 }
}
function arch(s,rear){
 const {b,p}=s,f=b.detail,y=rear?2.938:3.637
 const pos=(d,v,lift,wide=0)=>{
   const a=d*(rear?PI-(gate(v,true)+wide):gate(v,false)+wide)
   return ringPt(a,v,radius(a,v)+lift)
 }
 for(let d of pair){
    const list=sections.slice(1,sections.indexOf(y)+1)
    for(let [width,lift,R,c] of [[0,.013,.087,0x4d2820],[.014,.069,.046,0x955732],[.006,.099,.013,0xcf8b4c]]){
       const line=list.map(v=>pos(d,v,lift,width))
       sweep(b,line,[R,R,R],c,.97,8,line.length*2,[0,0,1])
    }
    for(let v of rear?[.241,1.041,1.861,2.219,2.444]:[.326,.576,1.891,2.094,2.649,3.027,3.3]){
       const q=pos(d,v,.119,.017)
       f.egg(0x9c5d31,...q,.032,.031,.041,0,6)
    }
 }
}
function doorstep(s){
 const {b,pad}=s,f=b.detail
 // Wood floor fans cut in radial sectors, with a slim rebate between.
 b.cyl(0x3e231f,X0,.099,Z0,2.928,.181,2.928,WOOD,48)
 pad(X0,houseFoot,Z0,2.916,2.916,true)
 for(let i=0;i<52;i++){
    const a=tau*i/52,r=i%3===0?0xc48756:i%3===1?0xac6944:0xb47747
    b.add(surface(1,1,(u,v)=>{
       const A=a+.001+(tau/52-.002)*u
       return [...ringPt(A,houseFoot,.431+2.536*v),u*.37,v*1.617,tint(r,1-.371*v)]
    },true),WHITE,WOOD)
    f.egg(bronze,...ringPt(a+.061,houseFoot,2.355),.017,.011,.017,0,6)
 }
 b.cyl(0x704129,X0,.18,Z0,.457,.052,.457,WOOD,36)
 for(let k of [.42,.478,1.944,2.004,2.407])f.ring(bronze,X0,houseFoot+.002,Z0,k,.0081,half,0,0,65,4)
 for(let d of pair){
    const r=d>0?1.382:1.061
    for(let i=0;i<6;i++){
       const h=houseFoot-.019*i
       const z=Z0+d*(2.596+i*.313)
       b.box(0x9d8c73,X0,h-.057,z,2*r,.111,.318,PAVE)
       b.box(0xead2a4,X0,h-.034,z,2*r-.037,.074,.304,PAVE,0,0,0,.883,.192)
       pad(X0,h,z,r,.161)
    }
 }
 for(let a of [-.614,.614]){
    const [x,y,z]=ringPt(a,2.89,3.711)
    const [tx,ty,tz]=ringPt(a,3.476,3.281)
    b.rod(heart,[tx,ty,tz],[x,ty,z],.044,.041,WOOD,9)
    lantern(s,x,y,z,.791,true,ty)
 }
 plaque(s,X0,4.263,Z0+3.978,'棲霞樹舍',2.863,.678)
 for(let d of pair){
    b.rod(iron,[X0+d*.821,4.52,Z0+3.97],[X0+d*.821,5.882,Z0+3.92],.027,.026,0,7)
    for(let y of [4.61,5.491])f.cyl(edge,X0+.821*d,y,Z0+3.962,.041,.092,.041,0,8)
 }
 b.shelter(X0,0,Z0,3.01,3.06)
}
export function hollowMaple(s){
 const bark=new Batch()
 bore(bark)
 barkRolls(s,bark)
 barkFinish(s,bark)
 arch(s,false);arch(s,true);doorstep(s)
}
