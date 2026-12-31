import {T,PI,tau,half,sin,cos,abs,exp,clamp,sqrt,pow,hypot,max,min,smooth,lerp,col,group,lit,vec,Batch,WHITE,surface} from './base'
import {volute} from './aovolute'
import {weld,pair,turn,leafRelief} from './craft'
import {ramp,pa,side,X,Y} from './carving'
import {guiFlower} from './harepin'

// Each handle, including the two gripping surfaces, is mounted to one
// pivot. The origin for contact is exactly the bottom of the striking face.
export const poll=.503,heel=.388,grip=.097
const shade=0x5d2c1b,dark=0x4d2316,worn=0xd17a34,wax=0xf1b768,grain=0xaf5123,
 burn=0x943e1a,bark=0x702612,ember=0x9e3820,brass=0xbb7440,gilt=0xe2a257,
 glaze=0x216660,jade=0x76c6a7,pearl=0xffdf9e
export function pearwood(w){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:29,specular:0x35211a})
 m.name='桂木 · 熟桐油';m.customProgramCacheKey=()=> 'osmanthus timber'
 m.onBeforeCompile=s=>{
    s.uniforms.rough={value:w.maps.lace}
    const vary='varying vec3 radial;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nradial=position;')
    s.fragmentShader=vary+'uniform sampler2D rough;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 q=radial-vec3(0.,0.,${poll});
       float end=1.-smoothstep(.149,.184,length(q.xz));
       vec3 h=mix(q.xzy,q,end);
       vec2 axis=(h.xz+vec2(.021,-.031));
       vec3 oil=texture2D(rough,h.xy*.96+axis*.39).rgb-.5;
       float r=length(axis+vec2(h.y*.012,.008*sin(h.y*7.38))+.0096*oil.gr);
       float ring=r*1168.+.314*sin(428.*r)+oil.b*2.1;
       float fine=1.-smoothstep(.663,4.651,fwidth(ring));
       float vein=sin(ring)+.471*sin(2.017*ring+.79)+.229*sin(3.157*ring-.497);
       float pores=texture2D(rough,vec2(h.x+.57*h.z,.157*h.y)*5.437).g-.49;
       float stain=pores*.356+oil.r*.318+oil.g*.233+fine*.055*vein;
       diffuseColor.rgb*=.935+stain;
       diffuseColor.rgb+=vec3(.021,.008,.002)*fine*max(0.,vein-.639);
    `)
 }
 return m
}
function headshape(b,s){
 const n=s?33:52
 const shape=[[-.33,.0002,0xcf7b36],[-.33,.075,0xf2bb74],[-.329,.109,0xe89d51],[-.327,.122,0xcf7d36],
 [-.322,.129,0xedaa5e],[-.312,.135,worn],[-.296,.137,0xe09249],[-.267,.138,worn],[-.247,.136,0xe19b57],
 [-.228,.134,0xcf7c3a],[-.201,.131,grain],[-.167,.127,0xad5825],[-.117,.123,0xb26130],[-.06,.122,grain],
 [.024,.125,worn],[.08,.129,wax],[.121,.135,worn],[.164,.139,worn],[.183,.138,worn],[.193,.133,0xec9b56],
 [.199,.121,0xf4be78],[.201,.102,worn],[.202,.057,0xe2974a],[.203,.0002,0xc47236]]
 for(let a of shape)a[0]-=(heel-.33)*(1-smooth(a[0],-.19,-.089))
 turn(b,0,0,poll,shape,n)
}
function haft(b,s){
 const profile=[[-.231,.0002,shade],[-.23,.035,worn],[-.224,.047,wax],[-.213,.05,bark],[-.202,.051,shade],
 [-.188,.047,dark],[-.14,.046,bark],[.107,.046,dark],[.166,.046,bark],[.201,.047,shade],
 [.218,.051,worn],[.227,.053,wax],[.294,.054,worn],[.347,.051,0xb55e25],[.398,.057,worn],[.458,.055,grain]]
 const n=s?18:32
 b.add(weld(surface(n,profile.length-1,(u,v,i,j)=>{
    const [z,r,c]=profile[j]
    return [r*cos(tau*u),r*sin(tau*u),z,u,v,c]
 }),n),WHITE)
}
export function mallet(w,root,kit){
 const s=w.compact,tool=group(root),wood=new Batch(),metal=new Batch(),rope=new Batch()
 tool.name='桂杵'
 headshape(wood,s);haft(wood,s)
 // The bindings are continuous helical tapes. The mitts close against the
 // actual convex crowns of the strips instead of following a guessed tip.
 const runs=19
 const mat=ramp([0x5c191a,0x963524,0xc74e2e,0xad3624,0x9d2d24,0x731923])
 const contact=(u,v)=>{
    const a=tau*runs*v
    const r=.0475+.0042*sin(PI*u)+.0012*sin(3*a+.487*u)
    return [cos(a)*r,sin(a)*r,-.192+.365*v+u*.0195]
 }
 rope.add(surface(s?4:7,s?235:398,(u,v)=>{
    const c=mat(u,.884+.13*sin(7*tau*v))
    return [...contact(u,v),u,v,c]
 },true),WHITE)
 for(const [z,r,e] of [[-.207,.052,.019],[.198,.052,.014],[.219,.054,.006],[.245,.058,.009],[.345,.053,.014],[.372,.055,.006]]){
    metal.rod(brass,[0,0,z-e*.52],[0,0,z+e*.52],r,r,0,s?16:24)
    metal.ring(gilt,0,0,z,r,.0021,0,0,0,s?20:29,6)
 }
 for(let [h,r] of [[-.226-(heel-.33),.135],[.119,.136]]){
    turn(metal,0,h,poll,[[-.028,r-.004,bark],[-.026,r+.004,brass],[-.022,r+.006,pearl],[-.017,r+.004,brass],
       [-.013,r+.001,glaze],[-.004,r+.003,0x36756a],[.011,r+.002,0x23635f],[.015,r+.004,shade],[.018,r+.005,gilt],
       [.023,r+.006,0xffdd94],[.027,r,brass],[.027,r-.009,dark]],s?32:48)
    for(let k=0;k<9;k++)metal.frame(0,h,poll,tau*k/9,()=>{
       // Small inlaid leaf pairs, matte brass on a green lacquer ring.
       for(let d of pair)leafRelief(metal,(x,y,k)=>[x,y,r+.003+k-.5*x*x/r],[0,-.008],[d*.022,.009],.0048,[brass,pearl,gilt],d*.004,4,.003)
    })
 }
 metal.ring(gilt,0,.202,poll,.091,.005,half,0,0,s?22:36,7)
 metal.egg(glaze,0,.201,poll,.082,.006,.082,0,s?15:24)
 metal.ring(brass,0,.206,poll,.067,.002,half,0,0,s?19:31,5)
 guiFlower(metal,0,.205,poll,.051,.41,-half,0,s)
 metal.egg(0x72351f,0,-.052,poll+.118,.068,.065,.011,0,18)
 metal.egg(0x296459,0,-.052,poll+.123,.059,.059,.009,0,16)
 metal.ring(gilt,0,-.052,poll+.126,.059,.005,0,0,0,s?21:32,7)
 guiFlower(metal,0,-.052,poll+.13,.047,.422,0,0,s)
 const core=wood.draw(tool,pearwood(w));core.name='桂杵 · 心材'
 const wrap=rope.draw(tool,kit.cloth);wrap.name='桂杵 · 盘绳'
 const ferrule=metal.draw(tool,kit.metal);ferrule.name='桂杵 · 铜箍'
 return {tool,core,wrap,ferrule}
}
