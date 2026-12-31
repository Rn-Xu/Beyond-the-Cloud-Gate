import {T,PI,tau,half,sin,cos,abs,exp,lerp,smooth,clamp,sqrt,max,min,pow,col,tint,vec,group,Batch,WHITE,surface,lit} from './base'
import {weld,pair} from './craft'
import {pa,ramp,X,Y} from './carving'
import {volute} from './aovolute'
import {guiFlower} from './harepin'
import {G} from './hareface'
import {H,M,Z,S,B} from './kilnware'

// The same three confections are carried from the basket to the star altar.
const colours=[0xadc96e,0xffd896,0xf19388],lines=[0x668344,0xdf7330,0xc15353]
export function bun(b,size=1,k=0,small=true){
 const c=col(colours[k%3]),rice=c.clone().lerp(col(0xfff4d9),.165)
 const n=small?32:56,m=small?20:36
 function skin(a,v,h=0){
    const b=PI*(v-.5),q=sin(b),r=cos(b)**.837
    const cheek=G(q+.19,.316),s=cos(a)
    const w=1+.141*cheek-.057*q
    return [(.121*r*w+h)*sin(a),.105+.105*q,(.139*r+h)*s-.005*q+.005*cheek]
 }
 b.add(weld(surface(n,m,(u,v)=>{
    const a=tau*u,t=sin(PI*(v-.5)),f=abs(a-PI)
    const tint=rice.clone().lerp(col(0xfff2c7),.423*G(f-PI,.974)*G(t,.561))
    tint.lerp(col(0xff7a65),.794*G(f-PI+.576,.154)*G(t+.051,.158))
    tint.multiplyScalar(.731+.238*smooth(v,.078,.524)+.074*cos(11*a+v)*G(t+.582,.397))
    return [...skin(a,v),u,v,tint]
 }),n),WHITE)
 const roast=col(lines[k%3])
 for(let d of pair){
    const nx=small?14:23,ny=small?14:25
    // Fold a flap up and back, and pinch a shallow groove in the top.
    b.add(weld(surface(nx,ny,(u,v)=>{
       const a=tau*u,t=(v-.5)*PI,s=sin(t),r=cos(t)**.823
       const z=-.059-.079*s+.007*d
       const x=d*(.047+.021*s+.015*max(0,s)**2)+.0345*sin(a)*r
       const fold=G(s,.636)*max(0,cos(a))**8
       const y=.216+.017*s-.039*s*s+r*.039*cos(a)-.015*fold
       const c=rice.clone().lerp(roast,.874*fold).lerp(col(0xffefd1),.217*max(0,s))
       return [x,y,z,u,v,c]
    }),nx),WHITE)
    const [x,y,z]=skin(d*.402,.552,.0005)
    b.egg(0x40201a,x,y,z,.01,.014,.006,0,small?9:14,-.116,d*.439)
    b.egg(0xffdfa2,x+.003*d,y+.004,z+.0058,.0024,.0027,.0025,0,7)
    for(let j=0;j<2;j++)b.egg(0xf39872,...skin((.522+j*.054)*d,.49,.001),.0025,.0041,.0017,0,6,0,d*.537,-.41)
    const line=[skin(0,.485,.002),skin(.059*d,.46,.0015),skin(.091*d,.465,.002),skin(.134*d,.477,.001)]
    b.tube(0x713323,line,.00158,11,6,.0008)
 }
 b.egg(0xb5533d,...skin(0,.498,.001),.0071,.0042,.0037,0,9)
 b.egg(0xffedc5,.007,.086,-.132,.029,.031,.028,0,small?11:17)
 for(let i=0;i<3;i++)b.egg(roast,...skin(.052*sin(i*4),.731+.042*i,.001),.005,.008,.002,0,7,-.762,0,.341*cos(i*2))
 guiFlower(b,...skin(.813,.704,.0012),.0243,.82,-.568,.76,small)
}
export function cookedRice(w){
 const mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:27,specular:0x463632})
 mat.name='桂月 · 糯米粉'
 mat.customProgramCacheKey=()=> 'glutinous-rice'
 mat.onBeforeCompile=s=>{
    s.uniforms.riceRough={value:w.maps.lace}
    s.vertexShader='varying vec3 mochi;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmochi=position;')
    s.fragmentShader='varying vec3 mochi;uniform sampler2D riceRough;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 spot=mochi.xy+.613*vec2(1.,.715)*mochi.z;
       vec3 flour=texture2D(riceRough,spot*3.69).rgb-.5;
       vec3 wheat=texture2D(riceRough,spot*8.77).rgb-.5;
       float softness=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
       float cake=smoothstep(.068,.393,dot(diffuseColor.rgb,vec3(.212,.716,.072)));
       float grain=.181*flour.g+.247*wheat.r+.107*flour.b;
       outgoingLight=outgoingLight*(.884+grain)+diffuseColor.rgb*.087+vec3(.076,.064,.046)*cake*(softness+.26+grain);
       #include <opaque_fragment>
    `)
 }
 return mat
}
// Both end poses touch the bowl with the same flat sole. At the strike,
// the very top becomes a flat disk, edged with a compressed annulus.
// This keeps the contact height in agreement with the measured tool.
function pressing(q,small){
 const b=new Batch(),n=small?47:76,m=small?24:36
 const side=[.001,.157,.21,.223,.214,.188,.147,.093,.0001]
 const low=[.001,.145,.19,.222,.239,.222,.183,.123,.0001]
 const path=[.125,.133,.162,.223,.286,.339,.37,.387,.392]
 const flat=[.125,.138,.159,.193,.229,.255,.26181,.26181,.26181]
 const grades=ramp([0x365124,0x719641,0x88a75d,0x9eb963,0xc6d27e,0xd2dd8d])
 const grain=(a,v)=>{
    const r=lerp(pa(side,v),pa(low,v),q),k=(1-.998*q*smooth(v,.487,.739))*sin(PI*v)
    let w=r*(1+k*(.038*sin(5*a-2.21*v)+.037*cos(7*a+.314*v)+.016*cos(25*a-v)))
    const t=lerp(pa(path,v),v>.747?.26181:pa(flat,v),q)
    const y=t+.0061*k*sin(13*a-v*8.723)*sin(16.42*v+3*a)
    return [sin(a)*w,y,cos(a)*w]
 }
 b.add(weld(surface(n,m,(u,v)=>{
    const a=tau*u
    return [...grain(a,v),u,v,grades(v,.931+.074*sin(6*a+6*v)+.072*cos(17*a-3.11*v))]
 }),n),WHITE)
 for(let j=0;j<(small?32:74);j++){
    const a=j*2.398,v=.352+.265*(sin(j*4.512)*.5+.5)
    const [x,y,z]=grain(a,v)
    b.egg(j%5===2?0xe9aa48:0xc5da83,x,y,z,.006,.004,.009,0,6,.51,a,-.392)
 }
 return b.geo()
}
// Centre and measured leaf bearing for the three slots. The woven
// overlap is lower on the far side than at the front corner.
export const places=[[-.168,-.103,.34958],[.142,-.127,.34593],[.013,.17,.34708]]
export function riceBatch(w,p){
 const litFood=cookedRice(w),small=w.compact
 const g=pressing(0,small),pound=pressing(1,small)
 for(let k of ['position','normal']){
    pound.attributes[k].name='落杵'
    g.morphAttributes[k]=[pound.attributes[k]]
 }
 const glutinous=new T.Mesh(g,litFood)
 glutinous.name='桂月 · 青团'
 p.add(glutinous)
 const items=places.map((_,i)=>{
    const b=new Batch()
    bun(b,1,i,small)
    const mesh=b.draw(p,litFood)
    mesh.name=['艾草团','桂花团','桃花团'][i]
    return mesh
 })
 const order=[1,0,2]
 function bake(phase,done,take,bearing){
    // This is driven by the lower support of the tool, not by a
    // second animation clock. The last 0.19 mm avoids coplanar faces.
    const hit=clamp((H+.392-bearing)/.13)
    // One continuous transform now takes the cakes from here to the dish.
    // Hand-off happens at the next nonzero timestamp after pickup.
    const inBasket=take<=0
    glutinous.visible=done<1.711
    const r=max(.001,1-smooth(done,.856,1.664))
    glutinous.position.set(M,H+.125*(1-r),Z)
    glutinous.scale.setScalar(r);glutinous.morphTargetInfluences[0]=hit
    for(let i=0;i<3;i++){
       const start=.796+.26*order[i],a=smooth(done,start,start+.912)
       const o=items[i],d=places[i]
       const loft=sin(a*PI),k=smooth(a,.001,.254)
       o.visible=k>.003&&inBasket
       o.position.set(lerp(M,S+d[0],a),H+lerp(.223,d[2],a)+(.756+.044*i)*loft,
          lerp(Z,B+d[1],a)+(.096+i*.083)*loft)
       o.scale.setScalar(max(.001,k))
       o.rotation.y=.978*loft+d[0]*1.29
       o.rotation.z=.183*sin(a*tau)
    }
 }
 return {glutinous,items,bake}
}
