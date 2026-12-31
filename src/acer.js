// A maple blade with a raised primary vein and folded pinnate veins.
// Local +Z runs from the stalk to the central tip. The root belongs
// to the twig and never moves; wind acts more strongly on the lobes.
import {T,vec,PI,tau,cos,sin,abs,pow,lerp,clamp,smooth,min,max,col,tint,rng,Batch,surface,lit,shader,WHITE} from './base'
import {sweep} from './carving'
export function blade(compact=false,ground=false){
 const b=new Batch(),quarters=compact?2:4,n=compact?9:13
 const stalk=ground?.032:.244
 const spine=0xffec9a,yellow=0xffdb77
 const bend=(x,z)=>ground?.099*x*x+.088*z*z+.036*sin(5.14*x+3.8*z)+.017*z:.063*x*x+.059*z*z+.027*sin(5.14*x+3.8*z)-.017*z
 const pos=(x,y,z)=>[x,bend(x,z)+y,z+stalk]
 const roll=rng(53629)
 b.rod(0xce7c3c,[0,0,0],[0,.014,stalk+.042],.009,.012,0,5)
 for(let d=-3;d<=3;d++){
    const k=abs(d/3),a=d*.613+roll(-.046,.039)
    const len=(.948-.451*k*k)*roll(.938,1.083)
    const wide=.156*(1-.337*k)*roll(.94,1.091)
    const curl=roll(-.117,.077),tw=roll(-.217,.119)
    const pale=roll(.715,1.078)
    const along=(x,y,t)=>pos(x*cos(a)+t*sin(a),y+tw*x+curl*pow(t/len,3),t*cos(a)-x*sin(a))
    const g=surface(quarters,n,(u,v,i,j)=>{
       const tip=smooth(v,.674,1)
       const edge=abs(2*u-1)
       const teeth=i===0||i===quarters?j%2===1&&j<n?.144:0:0
       const w=.051+.68*sin(PI*pow(v,.748))+.333*(1-v)*(1-smooth(v,.19,.667))
       const x=(2*u-1)*wide*(w+teeth)
       const t=v*len+.038*teeth+.034*edge*(1-v)
       const h=(1-edge)*.021*w+.009*sin(v*PI*6+edge*2.06)*w-.027*x*x
       const c=col(edge<.01?0xffebaf:0xffc96e)
       c.lerp(col(0xffdf91),tip*.762).multiplyScalar(pale*(.679+.42*v+.067*edge))
       return [...along(x,h,t),u,v,c]
    },true)
    b.add(g,WHITE)
    if(!compact){
       const line=[]
       for(let k=0;k<=8;k++){
          const t=.842*k/8
          line.push(along(0,.019*(.051+.68*sin(PI*pow(t,.748))+.333*(1-t))+.006,t*len))
       }
       sweep(b,line,[.0091,.004,.0011],[0xffc970,0xffea91,spine],.598,4,9)
    }
 }
 const g=b.geo();b.release();g.computeBoundingSphere()
 return g
}
export function varnish(w,staticLeaf){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,specular:0x241615,shininess:19})
 m.customProgramCacheKey=()=>staticLeaf?'maple-bed':'maple-close'
 m.onBeforeCompile=g=>{
    w.pal.light.onBeforeCompile(g)
    g.uniforms.zephyr=w.time
    g.vertexShader='varying vec2 mapleUv; uniform float zephyr;\n'+g.vertexShader
     .replace('#include <begin_vertex>',`
       #include <begin_vertex>
       mapleUv=uv;
       ${staticLeaf?'':`
       float z0=position.z;
       float phase=instanceMatrix[3].x*.685+instanceMatrix[3].z*1.54;
       float noise=sin(zephyr*2.49+phase*2.15);
       float arc=sin(zephyr*1.71+phase)+.26*noise;
       transformed.y+=z0*(.117*arc+.16*position.x*noise);
       transformed.x+=z0*.091*sin(zephyr*.943+phase);
       `}
     `).replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;','filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
    g.fragmentShader='varying vec2 mapleUv;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
       float side=abs(mapleUv.x*2.-1.);
       float v0=mapleUv.y*39.31-.47*sin(3.21*mapleUv.y)-2.28*side;
       float mask=(1.-smoothstep(.62,1.42,fwidth(v0)))*smoothstep(.11,.19,mapleUv.y)*(1.-smoothstep(.78,.96,mapleUv.y));
       float ribs=(pow(max(0.,sin(v0)),11.)*.21+.039*sin(v0*9.13))*mask;
       float mainVein=exp(-side*19.)*.19;
       outgoingLight=outgoingLight*(.798+ribs+mainVein)+diffuseColor.rgb*mix(vec3(.156,.131,.096),vec3(.082,.111,.22),dusk);
       outgoingLight+=vec3(.132,.052,.009)*(1.-dusk)*(.411+.589*(gl_FrontFacing?.0:1.))*(1.-side);
       ${staticLeaf?`
       float age=smoothstep(.741,.982,side+.071*sin(v0));
       float dry=.841+.194*sin(mapleUv.y*4.7-.544)+.141*sin(v0*.416+.578*mapleUv.x)*mask;
       float spot=smoothstep(.172,.467,sin(5.471*mapleUv.y)*cos(7.136*mapleUv.x+1.366));
       outgoingLight*=vec3(.681,.888,1.497)*dry*(1.-.216*age-.129*spot);
       outgoingLight+=vec3(.058,.031,.022)*(.919-.737*dusk);
       `:''}
       #include <opaque_fragment>
    `)
 }
 return m
}
function contact(s,o,n){
 const g=surface(1,1,(u,v)=>[(u-.5)*1.733,-.014,1.529*v-.432,u,v],true)
 const m=shader({transparent:true,depthWrite:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-.336,polygonOffsetUnits:-.094,
    vertexShader:`
       varying vec2 place;
       void main(){
          place=uv;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }
    `,fragmentShader:`
       varying vec2 place;
       void main(){
          vec2 p=place-.5;
          float a=atan(p.x,p.y),r=length(p);
          float k=cos(10.2*a+.5)*.036+.349-.093*smoothstep(1.717,3.106,abs(a));
          float m=.317*(1.-smoothstep(.061,k+.061,r))+.282*exp(-r*r*18.);
          gl_FragColor=vec4(.039,.019,.016,m);
       }
    `})
 const shade=new T.InstancedMesh(g,m,n)
 shade.instanceMatrix=o.instanceMatrix
 shade.name='拾秋 · 叶影';shade.frustumCulled=false;shade.visible=false;shade.renderOrder=-4
 s.p.add(shade)
 return shade
}
export function mapleBlades(s,nearby,staticLeaf=false){
 if(!nearby?.length)return
 const {w,p}=s,limit=staticLeaf?(w.compact?4.7:6.25):(w.compact?5.83:8.632)
 const roll=rng(2141424+(staticLeaf?1:0)),bunches=[],box=new T.Box3()
 const room=new T.Sphere(),Y=vec(),Q=new T.Quaternion(),A=new T.Euler(0,0,0,'YXZ')
 const template=new T.Matrix4(),transform=new T.Matrix4(),scale=vec()
 const g=blade(w.compact||staticLeaf,staticLeaf)
 let slots=0
 for(let {at,a,r,color,bare,pose} of nearby){
    const world=at.clone().applyMatrix4(p.matrixWorld)
    box.expandByPoint(world)
    const leaves=[]
    const count=staticLeaf||bare?1:r>.947?5:4
    for(let i=0;i<count;i++){
       const theta=i%2?1:-1
       const beta=a+theta*roll(.04,.396)+i*2.3929
       const length=staticLeaf?r:(bare?r:roll(.111,.211)*clamp(r,.677,1.253))
       if(pose)Q.copy(pose)
       else Q.setFromEuler(A.set(roll(-.691,.278)+.227*theta,beta,roll(-.923,.796)))
       scale.set(length*roll(.789,1.171),length*roll(.751,1.214),length)
       template.compose(at,Q,scale)
       const c=color.clone().multiplyScalar(roll(.841,1.171))
       if(!staticLeaf&&i%4===2)c.lerp(col(0xfdce66),roll(.145,.518))
       leaves.push({base:template.clone(),c})
       slots++
    }
    bunches.push({world,leaves})
 }
 const o=new T.InstancedMesh(g,varnish(w,staticLeaf),slots)
 o.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 o.name=staticLeaf?'拾秋 · 叶脉':'枫华 · 七裂叶'
 o.frustumCulled=false;o.count=0;o.visible=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 p.add(o);box.expandByScalar(.372)
 const shadow=staticLeaf?contact(s,o,slots):null
 ;(w.closeSprays??=[]).push(view=>{
    let active=0
    if(box.distanceToPoint(view.center)<limit&&view.box(box)){
       for(let {world,leaves} of bunches){
          const d=view.center.distanceToSquared(world)
          if(d>limit*limit||!view.sphere(room.set(world,.381)))continue
          const k=1-smooth(d,limit*limit*.486,limit*limit)
          if(k<.018)continue
          for(let {base,c} of leaves){
             transform.copy(base).scale(scale.setScalar(k))
             o.setMatrixAt(active,transform);o.setColorAt(active,c);active++
          }
       }
    }
    o.count=active;o.visible=active!==0
    if(shadow){shadow.count=active;shadow.visible=o.visible}
    if(active){
       o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,active*16);o.instanceMatrix.needsUpdate=true
       o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,active*3);o.instanceColor.needsUpdate=true
    }
 })
 return o
}
