// 回星 · 岁珠。Small enamel settings on the five outer turns. Their
// pigments repeat the five stones in the guard of the sword. The gold
// flashes sit on the actual metal shoulders as the stroke passes.
import {polishWire} from './foilwire'
import {T,PI,tau,cos,sin,smooth,vec,col,flat,WHITE} from './base'

export const guardStones=[0x89decd,0xffc666,0xa0ca76,0xff8151,0xb6a6f6]
// Topologically closed ring and bi-convex insert. Pole vertices are
// shared, as are both periodic seams. Two 40-point contact rows rather
// than an intersecting octahedron hold the jewel inside the silver lip.
export function starJewellery(stone=false){
 const ring=stone?[0,.241,.391,.436,.44,.442,.449,.431,.391,.299,.164,0]
    :[.44,.58,.73,.873,.952,1,.976,.874,.691,.564,.499,.449]
 const z=stone?[-.229,-.201,-.179,-.142,-.117,.003,.117,.185,.269,.386,.444,.463]
    :[-.117,-.264,-.231,-.214,-.146,-.032,.074,.123,.106,.214,.198,.117]
 const color=(stone?[0x501f17,0x6c4f43,0x966f55,0x7f6557,0xab8262,0x815647,0x8f6251,0xbeb5b1,0xf3eedb,0xffffff,0xfffffa,0xfffcff]:
    [0x291630,0x76331e,0xc69755,0x423239,0x673015,0xad692f,0xffcc69,0xc17e3f,0x46231d,0xffe1a1,0xebb875,0x744824]).map(x=>col(x))
 const n=40,pos=[],rgb=[],index=[],rows=[]
 for(let j=0;j<ring.length;j++){
    const r=ring[j]
    rows.push(pos.length/3)
    for(let i=0;i<(r?n:1);i++){
       const a=i*tau/n,blade=.22*cos(4*a)+.067*cos(8*a)
       const R=r*(1+blade*smooth(r,.564,.941))
       const relief=.019*cos(8*a)*smooth(r,.52,.9)
       const l=stone?.93+r*(.471*sin(a+.457)+.293*cos(5*a+.13)+.226*sin(10*a)):.953+.193*cos(5*a+.43)+.083*sin(12*a)
       pos.push(sin(a)*R,cos(a)*R,z[j]+relief)
       const c=color[j]
       rgb.push(c.r*l,c.g*l,c.b*l)
    }
 }
 const at=(i,j)=>rows[j]+(ring[j]?i%n:0)
 for(let j=0;j<(stone?ring.length-1:ring.length);j++)for(let i=0;i<n;i++){
    const s=(j+1)%ring.length
    const a=at(i,j),b=at(i+1,j),c=at(i,s),d=at(i+1,s)
    if(a!==b)index.push(a,c,b)
    if(c!==d)index.push(b,c,d)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 if(__DEBUG__)g.userData.seat=(stone?[4,6]:[0,11]).map(i=>rows[i])
 return g
}
export function jewelPoints(w){
 const bronze=new T.InstancedMesh(starJewellery(false),flat(WHITE,{vertexColors:true}),5)
 const stone=new T.InstancedMesh(starJewellery(true),flat(WHITE,{vertexColors:true}),5)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffefd6),10)
 bronze.name='游衡 · 双拱海棠托';stone.name='游衡 · 五曜岁珠';sparks.name='游衡 · 星芒'
 const pieces=[bronze,stone,sparks]
 for(let p of pieces){
    p.frustumCulled=p.visible=false
    p.instanceMatrix.setUsage(T.DynamicDrawUsage)
    w.scene.add(p)
 }
 const d=new T.Object3D(),q=vec(),ruby=col(),foam=col(0xfff5bb)
 const pigments=guardStones.map(h=>col(h))
 function place(a,tips,open,progress,t,dir){
    let i=0
    const lift=smooth(open,.192,.752)
    if(lift<.001)return
    for(let h of tips){
       const heat=smooth(progress-h,-8,2)*(1-smooth(progress-h,1,22))
       const seen=smooth(progress-h,-10,0)
       const swell=(.91+.239*heat+.041*cos(h*2.71+4.27*t))*lift
       const r=.0311*swell
       d.position.set(0,0,0)
       for(let k=0;k<7;k++)d.position.addScaledVector(q.fromBufferAttribute(a,h*8+k),1/7)
       d.position.z-=dir*r*.407
       d.rotation.set(.061*sin(.761*t+h),dir>0?PI:0,.03+.14*sin(1.67*t+.217*h),'YXZ')
       d.scale.setScalar(r)
       d.updateMatrix();bronze.setMatrixAt(i,d.matrix)
       stone.setMatrixAt(i,d.matrix)
       ruby.copy(pigments[i]).lerp(foam,.56*heat).multiplyScalar(.351+.438*seen+1.89*heat)
       stone.setColorAt(i,ruby)
       const star=lift*(.097+.161*seen+.819*heat)
       d.position.z-=dir*r*.486
       d.rotateZ(.481+.51*sin(1.7*t+3.09*h))
       d.scale.set(.013,.078,.009).multiplyScalar(star)
       d.updateMatrix();sparks.setMatrixAt(2*i,d.matrix)
       d.rotateZ(PI*.5)
       d.scale.set(.011,.062,.009).multiplyScalar(star)
       d.updateMatrix();sparks.setMatrixAt(2*i+1,d.matrix)
       i++
    }
    for(let p of pieces){
       p.visible=i>0
       p.count=i*(p===sparks?2:1)
       p.instanceMatrix.needsUpdate=true
    }
    if(stone.instanceColor)stone.instanceColor.needsUpdate=true
 }
 return {group:sparks,bronze,stone,place,hide(){for(let p of pieces)p.visible=false}}
}
// This is a real wire; its dark lip is based on the surface normal in
// each eye, independent of the background or any post process.
export function wireMetal(w,g){
 const material=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 const open={value:0},tint={value:col(0x8f4a1e)}
 material.name='游衡 · 掐丝点翠'
 material.customProgramCacheKey=()=>'reply-wire'
 material.onBeforeCompile=s=>{
    const vary='centroid varying vec3 wireNormal;centroid varying vec3 wireRay;\n'
    s.uniforms.unfold=open;s.uniforms.wireShade=tint;s.uniforms.nightInk=w.dark
    s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       wireNormal=normalMatrix*normal;
       wireRay=-mvPosition.xyz;
    `)
    s.fragmentShader=vary+'uniform vec3 wireShade;uniform float unfold,nightInk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 side=normalize(wireNormal+vec3(1.e-7,0.,1.e-7));
       vec3 eye=normalize(wireRay);
       float facing=abs(dot(side,eye));
       float core=smoothstep(.807-.184*nightInk,.985,facing);
       float bevel=smoothstep(.284,.61,facing);
       vec3 bronze=mix(vec3(.019,.015,.027),wireShade,.138+.212*bevel);
       float fire=.47+.73*nightInk;
       vec3 glaze=mix(bronze,outgoingLight*(fire+.36*core),core);
       float flash=pow(max(0.,dot(reflect(-eye,side),normalize(vec3(-.121,.349,.91)))),42.);
       outgoingLight=mix(outgoingLight,glaze+vec3(1.,.91,.68)*flash*.52,unfold*(.97-.394*nightInk));
       // A glancing rim turns to amber against direct moonlight. Test the
       // direction in each eye, in the same space as the view-space metal.
       vec3 luna=normalize(mat3(viewMatrix)*vec3(-.278,.241,-.925));
       float eclipse=(1.-smoothstep(.056,.102,length(eye+luna)))*nightInk*unfold;
       vec3 gilt=mix(vec3(.019,.008,.007)+.066*wireShade,min(outgoingLight,vec3(.62,.34,.121)),smoothstep(.76,.995,facing));
       outgoingLight=mix(outgoingLight,gilt,.892*eclipse);
       #include <opaque_fragment>
    `)
 }
 const n=g.attributes.normal
 n.setUsage(T.DynamicDrawUsage)
 const a=vec(),b=vec()
 function polish(t){
    open.value=smooth(t,.043,.527)
    polishWire(g,7,a,b)
 }
 return {material,polish,shade:tint.value}
}
