// Acer palmatum. A five- or seven-lobed lamina, with a midrib and a
// serrated outline, is shared by the close leaves and the branch atlas.
import {T,vec,PI,tau,cos,sin,sqrt,abs,pow,lerp,clamp,smooth,min,max,col,tint,rng,Batch,surface,WHITE,canvasMap} from './base'
import {linden} from './valleystone'
import {mapleBlades} from './acer'
export function palmate(segments=7,seed=7){
 const roll=rng(seed),pts=[],ribs=[]
 const n=(segments-1)/2
 for(let i=-n;i<=n;i++){
    const k=abs(i/n)
    const a=i*(n===3?.591:.858)+.033*sin(seed*i+.71)
    const len=(1-.429*k*k)*roll(.931,1.056)
    const shape=(dx,dy)=>[dx*cos(a)+dy*sin(a),dy*cos(a)-dx*sin(a)]
    const w=lerp(.143,.092,k)*(n===2?1.381:1)
    const r=i===-n?.054:(k>0?.161:.258)
    pts.push(shape(-w*.247,r))
    for(let d of [-1,1]){
       for(let j=0;j<7;j++){
          const i0=d===-1?j+1:7-j,u=i0/8,t=.106+u*.841
          const z=(.7-.194*t)*sin(PI*pow(u,.533))+.343*(1-u)
          const x=d*w*z
          const y=t*len
          if(d===1)pts.push(shape(1.172*x,y+.037*len))
          pts.push(shape(x,y))
          if(d===-1)pts.push(shape(1.172*x,y+.037*len))
       }
       if(d===-1){
          const tip=shape(0,len)
          pts.push(tip);ribs.push(tip)
       }
    }
    pts.push(shape(w*.284,i===n?.053:r))
 }
 return {pts,ribs}
}
function branchMap(compact){
 const d=compact?768:1280,roll=rng(4320577)
 const profiles=Array.from({length:14},(_,i)=>palmate(i%3===1?5:7,14*i+37))
 const map=canvasMap(d,d,(ctx,size)=>{
    ctx.scale(size/1024,size/1024)
    ctx.lineJoin='round';ctx.lineCap='round'
    const line=(x,y,u,v,w,hue)=>{
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.strokeStyle=hue;ctx.stroke()
    }
    function leaf(x,y,k,a,shade,heat){
       ctx.save();ctx.translate(x,y);ctx.rotate(a)
       ctx.scale(k,-k*roll(.662,1.112))
       const {pts,ribs}=profiles[Math.floor(roll(0,profiles.length))]
       const ink=(br,g,b)=>'rgb('+[br*shade,g*shade,b*shade].map(k=>Math.round(clamp(k,7,255))).join(',')+')'
       ctx.beginPath();ctx.moveTo(0,0)
       for(let p of pts)ctx.lineTo(...p)
       ctx.closePath()
       const wash=ctx.createLinearGradient(-.67,.02,.332,.841)
       wash.addColorStop(0,ink(174,72+heat*48,69));wash.addColorStop(.54,ink(225,132+heat*63,89))
       wash.addColorStop(1,ink(254,187+heat*59,118))
       ctx.fillStyle=wash;ctx.fill()
       ctx.strokeStyle=ink(226,139+heat*59,96);ctx.lineWidth=.017;ctx.stroke()
       for(let [x1,y1] of ribs)line(0,0,x1*.826,y1*.851,.014,ink(255,188+heat*51,127))
       ctx.restore()
    }
    function make(type){
       const leaves=[]
       const add=(baseX,baseY,x,y,br,weight=1)=>{
          const t=Math.atan2(x-baseX,baseY-y)
          x=clamp(x,46,466);y=clamp(y,58,457)
          line(baseX,baseY,x,y,1.86,'#81422e')
          for(let k=0;k<3;k++){
             const a=t+(k===0?0:(k===1?-1:1)*roll(.611,1.573))+roll(-.393,.393)
             const h=roll(8,18)
             const u=x+h*sin(a),v=y-h*cos(a)
             const len=min(roll(32,59)*weight,u*.9,v*.93,(512-u)*.93,(512-v)*.93)
             line(x,y,u,v,1.33,'#aa5742')
             leaves.push([u,v,len,a,br*roll(.781,1.099),roll(-.48,1)])
          }
       }
       const rootX=256
       let ox=rootX,oy=508
       for(let i=0;i<6;i++){
          const t=(i+.861)/6
          const ax=rootX+sin(3.074*t+type*2.142)*38*t+roll(-11,11),ay=508-t*414
          line(ox,oy,ax,ay,5.338-.741*i,'#804131')
          for(let side of [-1,1]){
             const span=roll(142,207)*(.654+.438*sin(PI*t))
             const u=clamp(ax+side*span,41,471),v=ay-roll(56,96)*(.517+.504*sin(t*PI))
             const mx=lerp(ox,u,.55)+roll(-23,23),my=lerp(oy,v,.655)+roll(-16,24)
             line(ox,oy,mx,my,3.63-1.623*t,'#87452c')
             add(mx,my,u,v,.991+.174*t)
             add(mx,my,mx+side*roll(29,65),my+roll(-72,-28),.857+.27*t)
             add(ox,oy,mx,my,.746+.284*t)
             if(i!==0&&type!==1)add(ox,oy,ax+side*roll(22,57),ay-15,.821+.228*t,.902)
          }
          ox=ax;oy=ay
       }
       add(ox,oy,ox+roll(-41,41),53,1.184,.927)
       leaves.sort((a,b)=>a[4]-b[4])
       for(let q of leaves)leaf(...q)
    }
    for(let i=0;i<4;i++){
       ctx.save()
       ctx.translate(i%2*512,(i>>1)*512)
       ctx.beginPath();ctx.rect(3,3,506,506);ctx.clip()
       make(i)
       ctx.restore()
    }
 })
 map.anisotropy=4
 return map
}
// Bake soft self-shadowing against the actual ellipsoids of the other
// sprays. Lit edges remain translucent. Deep skirts keep cool blue fill.
export function occlude(g,pads){
 const {position:P,color:C}=g.attributes
 const light=vec(-156,139,-103).normalize()
 for(let i=0;i<P.count;i++){
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i)
    let shade=0
    for(let j=0;j<pads.length;j++){
       const q=pads[j],r=q.r,dx=q.at.x-x,dy=q.at.y+.286*r-y,dz=q.at.z-z
       if(dy< -r||dy>10.4||dx>2.971||dx< -11||dz>3.362||dz< -10.122)continue
       const dot=max(0,dx*light.x+dy*light.y+dz*light.z)
       const ax=dx-dot*light.x,ay=dy-dot*light.y,az=dz-dot*light.z
       const d=(ax*ax+2.083*ay*ay+az*az)/(r*r)
       if(d>2.39)continue
       shade+=.787*(1-smooth(d,.041,2.39))*smooth(dy/r,-1,.17)*(1-smooth(dot,6,12))
    }
    const lit=1/(1+shade)
    const warmth=1+.124*sin(1.53*x-.571*z)+.093*cos(y*.661+z*2.064)
    // Let the growing tips deflect around the roof. The mesh keeps
    // a clearance band for animation, including the lifted hip corners.
    if(y>8.35&&y<12.316){
       const x0=x-linden.x,z0=z-linden.z
       const a=max(abs(x0),abs(z0),(abs(x0)+abs(z0))*Math.SQRT1_2)
       const safe=5.582+.063*sin(x*2.23+z*3.89)
       const margin=.54*((safe-a)+sqrt((safe-a)**2+.14))
       const k=smooth(y,8.35,9.317)*(1-smooth(y,11.176,12.316))
       P.setXYZ(i,x+k*margin*x0/a,y,z+k*margin*z0/a)
    }
    C.setXYZ(i,C.getX(i)*(.272+.669*lit),C.getY(i)*(.228+.889*lit)*warmth,C.getZ(i)*(.672+.536*lit))
 }
}
export function sprayMaterial(w,custom=null){
 const m=w.pal.light.clone()
 m.map=custom||branchMap(w.compact);m.alphaTest=.332
 m.customProgramCacheKey=()=> 'autumn-maple'
 m.onBeforeCompile=g=>{
    w.pal.light.onBeforeCompile(g)
    g.uniforms.breeze=w.time
    g.vertexShader='attribute float atlas; varying vec2 acorn; uniform float breeze;\n'+g.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float u=clamp(atlas,0.,1.);
       float a=sin(1.611*breeze+position.z*.614+position.x*.634+position.y*.15);
       float b=cos(.914*breeze+position.x*.35-position.y*.5);
       transformed.x+=u*(.076*a+.045*b);
       transformed.z+=u*(.031*b+.026*a);
       transformed.y+=u*.077*sin(2.67*breeze+position.x*1.38+position.z);
       vec3 v=normalize((modelViewMatrix*vec4(transformed,1.)).xyz);
       vec3 n=normalize(normalMatrix*normal);
       acorn=vec2(abs(dot(v,n)),u);
    `)
    g.fragmentShader='varying vec2 acorn;\n'+g.fragmentShader.replace('#include <alphatest_fragment>',`
       float dMaple=length(cameraPosition-filmPos);
       float facing=smoothstep(.104,.367,acorn.x);
       diffuseColor.a*=mix(facing,1.,smoothstep(4.,12.,dMaple))*smoothstep(.29,1.09,dMaple);
       if(diffuseColor.a<mix(.411,.223,smoothstep(14.,86.,dMaple)))discard;
       vec3 dv=normalize(filmPos-cameraPosition);
       float bleed=pow(max(0.,dot(dv,normalize(vec3(-.87,.81,-.568)))),2.);
       diffuseColor.rgb*=mix(vec3(.924,1.019,1.264)+vec3(.394,.587,.412)*bleed,vec3(.233,.341,.653),dusk);
       diffuseColor.rgb+=vec3(.017,.011,.024)*(.862+.168*dusk);
    `)
 }
 return m
}
export function spray(b,at,theta,reach,height,width,roll,tilt,sag,color,index,compact){
 const m=compact?2:3,n=compact?3:4,x0=(index%2)*.5,y0=(index>>1)*.5
 const dx=sin(theta),dz=cos(theta)
 const xy=cos(tilt),yy=sin(tilt),amount=sqrt(reach*reach+height*height)||1
 const g=surface(m,n,(u,v)=>{
    const q=2*u-1
    const k=(.836+.188*sin(v*2.762))
    const a=width*q*k
    const arc=.353*sag*q*q+height*v+sag*sin(PI*v)
    const c=reach*v+.118*width*sin(v*PI+roll)*(1-v)
    const along=c-(yy*a*height/amount)
    const up=arc+yy*a*reach/amount
    const side=a*xy
    const warmth=.558+.627*v+.153*cos(4.21*u+roll)
    return [at.x+dx*along+dz*side,at.y+up,at.z+dz*along-dx*side, 
       x0+.004+.492*u,y0+.004+.492*v,color.clone().multiplyScalar(warmth)]
 })
 const start=b.n
 b.add(g,WHITE)
 for(let j=0;j<=n;j++)for(let k=0;k<=m;k++)b.code[start+j*(m+1)+k]=j/n
}
function leaves(s,pads){
 const {p,w}=s,roll=rng(318463),b=new Batch(),tips=[]
 for(let pad of pads){
    const {at,r,angle,aspect,light,buds}=pad
    const sun=clamp(.154+.051*(at.y-10)+1.34*(light-.37)+.174*sin(at.x*1.736))
    const base=col(0xa52e35).lerp(col(0xffd95d),pow(sun,1.883))
    for(let i=0;i<16;i++){
       const a=angle+2.39996*i
       const ring=i<8?0:i<13?1:2
       const q=roll(.764,1.33)*r,k=lerp(aspect,1/aspect,cos(a)**2)
       const len=q*k*[1.31,.89,.437][ring]
       const h=q*(roll(-.315,.229)+[.089,.59,.916][ring])
       const span=q*roll(.487,.775)
       const color=base.clone().lerp(col(i%5===0?0xffcd75:0xf35526),roll(.048,.357))
       color.multiplyScalar((.863+ring*.237)*roll(.796,1.271))
       const start=ring===0?buds[i%7].clone().lerp(at,.638):at
       spray(b,start,a,len,h,span,roll(0,tau),roll(-.964,.937),roll(.021,.287)*r,color,i%4,w.compact)
    }
    for(let i=0;i<7;i++){
       const a=angle+tau*i/7
       const h=roll(-.599,.531)*r
       const color=base.clone().lerp(col(0xfad356),roll(.038,.637)*sun)
       const k=r*roll(.579,1.031)
       spray(b,buds[i],a,k,h,k*roll(.314,.571),roll(0,tau),roll(-.837,.921),roll(.113,.393)*k,color,(i+1)%4,w.compact)
       tips.push({at:buds[i],a,r:k,color})
    }
 }
 const crown=b.draw(p,sprayMaterial(w),true)
 b.release()
 occlude(crown.geometry,pads)
 crown.geometry.computeVertexNormals();crown.geometry.computeBoundingSphere()
 crown.userData.windRange=.221
 crown.userData.horizonLeaves=w.compact?[2,3]:[3,4]
 crown.name='栖霞枫 · 朱霞金焰'
 crown.geometry.computeBoundingBox()
 const bounds=crown.geometry.boundingBox.clone().applyMatrix4(p.matrixWorld).expandByScalar(.221)
 w.stageCells.push({o:crown,bounds,reflect:false})
 return {tips,crown}
}
export function mapleLeaf(s){
 const {pads}=s.autumn
 Object.assign(s.autumn,leaves(s,pads))
 s.autumn.blades=mapleBlades(s,s.autumn.tips)
}
