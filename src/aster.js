// 五曜花信. Ten openwork leaves hinge on the same castellated drum.
// Every join between colour, ridge and glaze follows the relief itself.
import {T,PI,tau,sin,cos,smooth,col,tint,WHITE,vec,mesh,surface,Batch} from './base'
import {weld} from './craft'
import {damascene} from './handcast'
const rim=0xffdd8c,gold=0xcc7b2d,copper=0x7d4420,night=0x19323b
const pearl=0xfff0be,milk=0xfffcdf,root=.072
export const lampDyes=[0x24fff0,0xffaf26,0x90ed51,0xff5326,0xaf88ff]

// The raised five-point table can be seen from either side. The centre
// fans have one triangle per sector and smooth normals at their poles.
function drum(b,lite){
 const cap=[
    [0,.057,milk,0,1.84],[.013,.056,pearl,.15,1.71],
    [.023,.055,WHITE,.55,1.23],[.029,.053,WHITE,1,.88],
    [.032,.052,WHITE,1,.67],[.039,.044,0xa1b5b8,1,.28],
    [.042,.037,night,.44,.06],[.044,.042,gold,0,.15],
    [.048,.042,rim,0,.39],[.05,.033,gold,0,.08],
    [.053,.032,copper,0,0],[.058,.031,0x94a9b8,.78,.23],
    [.063,.026,night,.37,0],[.065,.026,rim,0,.37],
    [.069,.017,gold,0,.13],[.068,.007,copper,0,0]
 ]
 const back=cap.map(([r,h,...v])=>[r,-h,...v])
 const rows=[...back,[root,0,rim,0,.19],...cap.reverse()]
 const n=lite?20:40,m=rows.length-1
 const g=surface(n,m,(u,v,i,j)=>{
   const [r,h,base,dye,light]=rows[j],a=tau*(i%n)/n
   const raised=.5+.5*cos(5*a),edge=smooth(r,.013,.029)*(1-smooth(r,.031,.041))
   const R=r+edge*(raised-.5)*.0112
   const shine=.89+.157*raised+.074*cos(10*a+1.3)
   return [cos(a)*R,sin(a)*R,h,dye,light,tint(base,shine)]
 })
 const id=g.index.array
 const next=[]
 for(let i=0;i<id.length;i+=3){
   if(i<6*n&&i%6===0||i>=id.length-6*n&&i%6===3)continue
   next.push(id[i],id[i+1],id[i+2])
 }
 g.setIndex(next)
 for(let j=0;j<=n;j++){
    g.attributes.normal.setXYZ(j,0,0,-1)
    g.attributes.normal.setXYZ(m*(n+1)+j,0,0,1)
 }
 b.add(weld(g,n),WHITE,0)
}

// Each section traverses the outside bead, front enamel, folded lip,
// undercut and the return along the back of the leaf. There is a real
// opening between those folds, not an alpha cutout.
function leaf(b,which,small,lite,closed){
 const angle=which*tau/10,ca=cos(angle),sa=sin(angle)
 const axis=(small?-.648:.93)*closed,turn=cos(axis),up=sin(axis)
 const strip=[
    [1,0,copper,0,.07],[.968,.0064,rim,0,.51],
    [.878,.0097,gold,0,.28],[.829,.0073,night,.63,.064],
    [.707,.0091,WHITE,.87,.57],[.582,.0062,WHITE,.95,.94],
    [.491,.0077,rim,0,.43],[.421,.0002,gold,0,.21],
    [.498,-.0075,rim,0,.38],[.642,-.0087,WHITE,.92,.58],
    [.823,-.0068,night,.7,.072],[.947,-.0074,rim,0,.378],[1,0,copper,0,.07]
 ]
 const n=lite?(small?10:14):(small?16:26),m=strip.length-1
 const g=surface(n,m,(u,v,i,k)=>{
   const [span,z,hue,dye,emit]=strip[k],a=tau*(i%n)/n
   const along=.5+.5*cos(a)*span
   const x=along*(small?.069:.157)
   const side=sin(a)*span*(small?.0193:.0432)*(1.266-.693*along)
   const fold=sin(PI*along)
   const y=side+(small?-.0047:.0125)*fold+.048*side*fold
   // A thin neck clears the shoulder of the drum when folded.
   const neck=smooth(along,0,.184)
   const h=(small?-.0069:.0151)*fold*(.604+.396*neck)+z*(small?.674:1)*(.143+.857*neck)
   const d=root+x*turn-h*up
   const tip=.161*cos(a)+.18*fold
   return [ca*d-sa*y,sa*d+ca*y,h*turn+x*up,dye,emit*(.863+tip),tint(hue,.911+tip)]
 })
 weld(g,n)
 const normal=g.attributes.normal,first=vec(),last=vec()
 for(let j=0;j<=n;j++){
    const y=m*(n+1)+j
    first.fromBufferAttribute(normal,j).add(last.fromBufferAttribute(normal,y)).normalize()
    normal.setXYZ(j,first.x,first.y,first.z);normal.setXYZ(y,first.x,first.y,first.z)
 }
 b.add(g,WHITE,which+1)
}
export function starLamp(lite=false){
 const shape=closed=>{
    const b=new Batch()
    drum(b,lite)
    for(let k=0;k<10;k++)leaf(b,k,k%2===1,lite,closed)
    const g=b.geo()
    delete g.parametric
    return g
 }
 const g=shape(0),bud=shape(1)
 g.morphAttributes.position=[bud.attributes.position]
 g.morphAttributes.normal=[bud.attributes.normal]
 for(let group of Object.values(g.morphAttributes))group[0].name='敛瓣'
 g.computeBoundingSphere()
 return g
}
export function enamelLamp(w,parent,geometry,index){
 const power={value:.77},filter={value:col(lampDyes[index])}
 const m=damascene(w,{value:.08},1.433)
 const base=m.onBeforeCompile
 m.name='曜'+(index+1)+' · 火珐琅'
 m.customProgramCacheKey=()=>'aster-enamel-1'
 m.onBeforeCompile=s=>{
   base(s)
   s.uniforms.starDye=filter
   s.uniforms.heat=power
   s.vertexShader='varying vec2 flame;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflame=uv;')
   s.fragmentShader='varying vec2 flame;uniform vec3 starDye;uniform float heat;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
       #include <color_fragment>
       diffuseColor.rgb*=mix(vec3(1.),starDye,flame.x);
    `).replace('#include <opaque_fragment>',`
       vec3 wick=mix(vec3(1.,.687,.243),starDye,flame.x);
       float core=smoothstep(.77,1.7,flame.y);
       vec3 enamel=mix(wick,vec3(1.,.928,.709),core);
       outgoingLight+=heat*flame.y*enamel*(.642+core*1.024+rim*.36);
       #include <opaque_fragment>
    `)
 }
 const jewel=mesh(parent,geometry,m)
 jewel.name='花信 · 五瓣鎏金星灯'
 return {jewel,power}
}
