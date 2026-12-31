import {T,PI,half,tau,sin,cos,abs,hypot,exp,lerp,smooth,clamp,sqrt,max,min,pow,col,tint,vec,group,Batch,WHITE,surface,lit} from './base'
import {weld,pair,turn} from './craft'
import {pa,ramp,X,Y} from './carving'
import {volute} from './aovolute'
import {guiFlower} from './harepin'
import {G} from './hareface'
import {damascene} from './handcast'

export const H=.826,M=-.496,Z=1.159,S=1.146,B=1.421
export const tibia=.49,axis=-.844,seat=.527
const earth=0x53271c,clay=0x943e22,ember=0xfb8f29,iron=0x251d21,
 dark=0x491e11,cane=0xa95424,gold=0xcd8943,wire=0xf0c177,shadow=0x84321e,bronze=0x83421c,grain=0xe0a35b
// Subtle split fibres in split bamboo, mineral flecks in the foot,
// pores and crazing in the pooled glaze. The same field is visible
// inside the raised lid and on the binding at the rim of the basket.
import {glazePool} from './slipware'
export function kiln(w,cane=false,etched=false){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:cane?14:51,specular:cane?0x281a12:0x554c42})
 m.name=cane?'桂月 · 竹篾':'桂月 · 梅子青'
 m.customProgramCacheKey=()=> 'pastry-kiln-'+cane+'-'+etched
 m.onBeforeCompile=s=>{
    s.uniforms.stoneGrain={value:w.maps.lace}
    const v='varying vec3 fir; varying vec2 slat;\n'
    s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfir=position;slat=uv;')
    s.fragmentShader=v+'uniform sampler2D stoneGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=fir;
       vec2 facet=p.xy+vec2(.731,.617)*p.z;
       vec3 kiln=texture2D(stoneGrain,facet*1.28).rgb-.5;
       vec3 ash=texture2D(stoneGrain,facet*.576+kiln.rg*.083).rgb-.5;
       vec3 nib=texture2D(stoneGrain,facet*4.982).rgb-.5;
       ${cane?`
       vec2 st=slat*vec2(1.142,.247)+.01*ash.bg;
       vec3 wicker=texture2D(stoneGrain,st).rgb-.5;
       float straw=.211*kiln.r+.141*ash.g+.242*nib.b+.276*wicker.r;
       float vein=slat.x*167.42+wicker.b*.694;
       float glint=sin(vein)*(1.-smoothstep(.4,2.89,fwidth(vein)));
       diffuseColor.rgb*=.967+straw+.052*glint;
       `:`
       float fired=(.325*ash.r+.234*kiln.r+.199*nib.r);
       float haze=smoothstep(.013,.219,ash.r+kiln.g*.26);
       float fleck=smoothstep(.211,.259,nib.r+.24*kiln.r);
       float slip=sin(956.*p.y+2.76*kiln.b)*(1.-smoothstep(.8,3.08,fwidth(956.*p.y)));
       float iron=smoothstep(.019,.119,diffuseColor.g-diffuseColor.r);
       diffuseColor.rgb*=.946+fired+.036*slip-.32*fleck;
       diffuseColor.rgb+=iron*haze*vec3(.034,.061,.071);
       `}
    `)
    if(etched)glazePool(s,w)
 }
 return m
}
import {mortarShell} from './millstone'
export function poundBowl(p,w){
 const small=w.compact,b=new Batch(),m=new Batch(),base=group(p,M,H,Z)
 base.name='桂月 · 莲瓣臼'
 mortarShell(b,m,small)
 // Two rolled lugs are tucked below the sweep of the mallet.
 for(let d of pair){
    const loop=[[.343,.232,-.096],[.415,.244,-.098],[.458,.259,-.056],[.469,.261,0],[.451,.259,.071],[.409,.246,.099],[.34,.22,.094]]
    volute(b,loop.map(([x,y,z])=>[d*x,y,z]),[.021,.028,.021,.022,.021,.029,.022],[0x234233,0x689075,0xb5c599,0x769a79,0x31564c],{guide:Y,n:small?10:15,m:24,flute:.037,crush:.87})
 }
 const stone=b.draw(base,kiln(w,false,true));stone.name='莲瓣臼 · 胎'
 const gilt=m.draw(base,damascene(w,{value:0},1.11));gilt.name='莲瓣臼 · 口沿'
 return {base,stone,gilt}
}

const caneWall=ramp([0x713316,0x99411c,0xcc7330,0xea9f44,0xf7c77b,0xf9c679,0xcb8c48,0x964920,0x672813])
import {twill} from './basketwork'
import {grille,charcoal,brazier} from './cinder'
export function steamer(p,w){
 const small=w.compact,n=small?48:72
 const base=group(p,S,H,B),stand=new Batch(),slats=new Batch(),metal=new Batch(),box=new Batch(),band=new Batch()
 base.name='桂月 · 云篾笼'
 base.rotation.y=axis
 grille(stand,small)
 charcoal(stand,small)
 for(let i=0;i<2;i++){
    metal.ring(i?0xae6b36:0x9b4623,0,i?.211:.045,0,i?.439:.4,.007,half,0,0,n,6)
 }
 const R=.461
 turn(slats,0,.269,0,[[0,0,cane],[.002,R-.024,shadow],[.015,R-.005,cane],[.028,R,grain],
   [.042,R,grain],[.048,R-.004,bronze],[.081,R-.004,grain],[.221,R-.004,0xf1be71],[.231,R,cane],[.242,R,cane],
   [.249,R-.003,0xfbc270],[.252,R-.008,0xfedb9b],[.252,.434,0xffcd81],[.249,.424,0xe29e51],[.237,.421,grain],
   [.186,.421,0xc7823e],[.033,.421,0x8f3f18],[.024,.399,shadow],[.024,0,cane]],n)
 for(let k=0;k<12;k++){
    const a=tau*k/12
    slats.frame(0,.269,0,a,()=>{
       slats.box(0xa15a23,0,.13,R-.003,.049,.174,.011)
       slats.box(0xe9ae63,0,.129,R+.003,.038,.174,.008)
       for(let h of [.079,.179]){
          slats.egg(0x722417,0,h,R+.007,.008,.008,.005,0,6)
          slats.rod(0xd57d35,[-.016,h+.013,R+.001],[.016,h-.012,R+.008],.0028,.0028,0,5)
       }
    })
 }
 for(let y of [.295,.318,.46,.477,.496])slats.ring(y>.48?0xc27932:0xa55420,0,y,0,R,.0056,half,0,0,n,6)
 // A shallow bed of individual overlapping bamboo leaves with a
 // separate midrib and dark edges where the next blade overlaps.
 for(let i=-8;i<=8;i++){
    const u=i*.048,r=sqrt(.418*.418-u*u)
    slats.box(i%2?0xa95125:0xbb6b36,u,.316,0,.045,.019,2*r)
 }
 for(let i=0;i<11;i++){
    const a=tau*i/11+.014*sin(91*i)
    const at=(u,v,t=0)=>{
       const q=(2*u-1),r=.407*v
       let w=q*(.067+.081*v)*max(0,sin(PI*v))**.388
       return [r*sin(a)+w*cos(a),.332+.009*sin(PI*v)+.006*u+.009*G(q,.174)*v-.003*v*v+t,r*cos(a)-w*sin(a)]
    }
    slats.add(surface(9,small?8:16,(u,v)=>{
       const c=col(i%2?0x476b31:0x56763b).lerp(col(0x99b95c),.733*G(u-.5,.233))
       c.multiplyScalar(.88+.129*cos(v*59+abs(u-.5)*8.411))
       return [...at(u,v),u,v,c]
    },true),WHITE)
    slats.tube(0xaab95a,Array.from({length:9},(_,j)=>at(.5,j/8,.001)),.0031,9,5,.00062)
 }
 // Bronze hinge. Three knuckles stay with the basket. Two turn with
 // the lid on a common pin, with clearance for the rim throughout.
 const fixed=[[0,.066],[-.165,.061],[.165,.061]]
 for(const [x,u]of fixed){
    metal.rod(0xb57035,[x-u/2,seat,-tibia],[x+u/2,seat,-tibia],.018,.018,0,15)
    const z=-sqrt(R*R-x*x)
    metal.rod(0x996734,[x,seat-.002,-tibia],[x,.458,z],.016,.019,0,11)
    metal.egg(0xd69d54,x,.461,z,.033,.037,.009,0,9,0,-x/R)
 }
 metal.rod(0x523a24,[-.217,seat,-tibia],[.217,seat,-tibia],.008,.008,0,14)
 for(let d of pair)metal.egg(0xf3b55a,.217*d,seat,-tibia,.011,.014,.014,0,9)
 const pivot=group(base,0,seat,-tibia)
 pivot.name='蒸笼 · 轴'
 // Separate hand-bent faces meet inside the rolled retaining band.
 turn(box,0,0,0,[[.023,.001,cane],[.023,.418,0xcb7831],[.021,.423,cane],[.008,.429,grain],[.002,.435,0xf3b966],
    [.001,.451,grain],[.008,.463,0xad5828],[.019,.466,0xcc7234],[.055,.466,grain],[.068,.461,0xeeb865],
    [.077,.454,0xf0bd65],[.078,.437,0xffd08a],[.074,.427,0xb9622c],[.057,.423,0xb8682c],[.036,.41,grain],[.036,.001,grain]],n)
 twill(box,small)
 box.ring(0xc4702c,0,.062,0,.466,.004,half,0,0,n,5)
 box.ring(0x80401c,0,.013,0,.466,.004,half,0,0,n,5)
 // Bent laminated bamboo handle and two bound feet.
 const handle=[[-.164,.067,0],[-.144,.094,0],[-.126,.162,0],[-.071,.191,0],[0,.193,0],[.071,.191,0],[.126,.162,0],[.144,.094,0],[.164,.067,0]]
 volute(box,handle,[.014,.023,.026,.021,.021,.021,.026,.023,.014],[0x733119,0xd58c3e,0xf4c175,0xda8d46,0x9f5025],
    {guide:[0,0,1],n:13,m:45,crush:.52,flute:.049})
 for(let d of pair){
    for(let k=0;k<4;k++){
       const x=d*(.107+.007*k),y=.181-.007*k
       box.ring(k%2?0x9b4019:0x96371a,x,y,0,.0231,.004,0,half,0,16,5)
    }
    band.rod(0xc48242,[d*.039,0,-tibia],[d*.128,0,-tibia],.016,.016,0,15)
    band.rod(0xb47339,[d*.087,.001,-tibia],[d*.087,.044,-.447],.011,.019,0,11)
    band.egg(0xffc369,d*.087,.053,-.456,.024,.021,.011,0,10,0,-d*.21)
 }
 const weave=kiln(w,true),gilt=damascene(w,{value:0},1.353)
 const fire=stand.draw(base,brazier(kiln(w),w)),basket=slats.draw(base,weave),pin=metal.draw(base,gilt)
 const lid=box.draw(pivot,weave),brass=band.draw(pivot,gilt)
 lid.position.z=brass.position.z=tibia
 fire.name='蒸笼 · 炭炉';basket.name='蒸笼 · 底屉';pin.name='蒸笼 · 铜销'
 lid.name='蒸笼 · 竹编';brass.name='蒸笼 · 活页'
 function open(t){
    const a=smooth(t,.531,1.293),d=max(0,t-1.217)
    const residual=d>.973?0:.048*sin(d*19.712)*exp(-d*4.212)*(1-smooth(d,.837,.973))
    pivot.rotation.x=-1.802*a-residual
 }
 return {lid,pivot,pin,basket,brass,fire,base,open}
}
