// A freehand mountain range. Build the high envelope of the actual
// stroke when it doubles back. Very vertical strokes use arclength as
// horizontal distance. Both the model and its walkable mountain use the
// same mesh, down to each diagonal of the waterline.
import {PI,tau,abs,cos,sin,min,max,clamp,lerp,sqrt,smooth,exp,hypot,col,tint,surface,vec,mesh,WHITE,T} from './base'
const W=17.815,D=12.069,base=.846
const midx=15.486
function outline(mark){
 const xs=mark.map(p=>p[0]),ys=mark.map(p=>p[1])
 const x=min(...xs),y=max(...ys),w=max(...xs)-x,h=y-min(...ys)
 const nodes=mark.map(([a,b],k)=>[(w<49?k/48:(a-x)/w)*2-1,(y-b)/max(1,h)])
 const gain=1.437+8.721*smooth(h,19,145),low=2.61+1.167*(1-smooth(h,11,103))
 const grain=nodes.reduce((s,[u,v],k)=>s+v*cos(k*11.411)+u*sin(k*5.462),.76)
 function aim(t){
    let top=-2
    for(let i=0;i<48;i++){
       const [a,b]=nodes[i],[c,d]=nodes[i+1]
       const u=abs(a-c)<.0001?(b>d?0:1):clamp((t-a)/(c-a))
       const dx=abs(t-lerp(a,c,u))
       top=max(top,lerp(b,d,u)-dx*4.749)
    }
    return max(0,top)
 }
 const ns=140,q=[]
 for(let i=0;i<=ns;i++){
   let v=i/ns*2-1
   q.push(.45*aim(v)+.202*(aim(v-.021)+aim(v+.021))+.073*(aim(v+.043)+aim(v-.043)))
 }
 const ridge=X=>{
   let u=clamp(.5+.5*X/midx,.00001,.99999)*ns,j=Math.floor(u)
   const wave=.286*sin(3.047*X+grain)+.187*sin(X*6.117+grain)+.37*sin(X*1.331)
   const a=lerp(q[j],q[j+1],u-j)
   return (low+gain*a+wave+.261*cos(X*.797))*(1-smooth(abs(X),15.228,17.426))
 }
 const samples=[]
 for(let j=-76;j<=76;j++)samples.push([j*.2,ridge(j*.2)])
 const high=samples.reduce((a,b)=>a[1]>b[1]?a:b)
 return {ridge,grain,high,nodes}
}
export function country(mark,compact=false){
 const {ridge,high,grain,nodes}=outline(mark)
 const top=x=>-8.416+.491*sin(x*.814+grain*.332)+.226*cos(x*.374)
 const shape=(x,z)=>{
   const cape=top(x),front=z>cape
   const d=clamp((z-cape)/(front?-2.768-cape:-11.957-cape))
   const ledge=1-smooth(d,.037,.988)
   const key=grain*.728+x+sin(z*2.7)*.175
   const fault=.051*sin(2.21*key+z*.726)+.095*cos(key*3.872+sin(.52*z))+.031*sin(key*12.48)
   const scar=.0521*sin(21*d+sin(x*.617))+.017*sin(43*d+x*.347)
   const lift=Math.sin(d*PI)*(fault+scar)
   return clamp(ledge+lift,0,1)
 }
 const spine=(z)=>-1.223*sin((z+3.617)*.427)+.576*sin(z*.791+.821)*smooth(z,-5,4)
 const basin=(x,z)=>{
   const u=spine(z),dist=abs(x-u)
   const route=smooth(z,-6,-4.861)*(1-smooth(z,6.919,9.467))
   const river=(1-smooth(dist,1.036,3.292))*route
   const pool=1-smooth(hypot((x+.47)*.893,(z-.878)*1.241),2.417,4.631)
   return max(river,pool)
 }
 const source=top(0)+.072,foot=-2.738,drop=max(2.023,.859*ridge(0))
 const flow=z=>{
   const t=clamp((z-source)/(foot-source))
   const loss=.404*smooth(t,.043,.338)+.403*smooth(t,.425,.643)+.193*smooth(t,.696,.962)
   const c=.133*sin(t*8.31)-.204*smooth(t,.574,.933)
   const width=.566+.127*cos(5.117*t)+.256*smooth(t,.766,1)
   return {t,x:c,width,h:.597+(1-loss)*drop}
 }
 const bed=(x,z)=>{
   const cut=basin(x,z),v=shape(x,z),r=ridge(x)
   const roll=.066*cos(.636*x-.41*z)+.046*sin(.83*z+sin(x*1.213))
   const bank=(base+.051*sin(x*.38+z*.57)+roll)*(1-.811*cut)
   const turn=smooth(min(W-abs(x),D-abs(z)),0,1.832)
   const a=(bank+r*v)*turn+.043
   if(abs(x)>1.941||z<source-.418||z>foot+.412)return a
   const q=flow(z),distance=abs(x-q.x)
   const trough=q.h-.184-.259*smooth(q.t,.832,1)+.214*smooth(distance,q.width*.453,q.width*1.173)
   const near=(1-smooth(distance,q.width*.979,q.width*1.918))*smooth(z,source-.416,source+.074)*(1-smooth(z,foot-.134,foot+.412))
   return lerp(a,trough,near)
 }
 // A grid with twice the sampling density around the cliffs. World
 // placement reads the barycentric surface, not a smooth approximation.
 const cols=compact?136:176,rows=compact?91:124,cliff=compact?52:71
 const split=-3.167,height=new Float32Array((cols+1)*(rows+1))
 const g=surface(cols,rows,(u,v,i,j)=>{
   const x=W*(u*2-1),z=j<cliff?lerp(-D,split,j/cliff):lerp(split,D,(j-cliff)/(rows-cliff))
   const y=bed(x,z),ink=smooth(y,.65,3.224)
   height[j*(cols+1)+i]=y
   const ground=col(0xc4a575).lerp(col(0x83aa6e),smooth(y,.524,.823))
   const wash=smooth(1+sin(x*.67+z*.57)+.287*cos(x*1.49-z*.846),.317,2.17)
   ground.lerp(col(0xb4bc72),.517*wash)
   const c=col(0x374c56).lerp(col(0x436c86),smooth(y,1.633,9.13))
   const cliffHue=.416+.132*cos(x*3.746+z*.422)+.283*sin(x*.827+z*.53)+.191*sin(y*1.73-x*.28)
   c.lerp(col(0x3b8576),.417*cliffHue+.351*shape(x,z))
   c.lerp(col(0x6db8a1),smooth(y,6.51,13.174)*.461)
   const h=shape(x,z)
   c.lerp(col(0x9cc275),smooth(h,.923,1)*.611)
   const shade=ground.lerp(c,ink)
   const bank=basin(x,z)
   if(y<.761)shade.lerp(col(0xe4ce81),.62*smooth(bank,0,.315)).lerp(col(0x3f9286),.852*smooth(bank,.312,.971))
   const edge=smooth(min(W-abs(x),D-abs(z)),0,.568)
   shade.lerp(col(0xdbbe7a),.827*(1-edge))
   return [x,y,z,x,z,shade.multiplyScalar(.97+.076*sin(.791*x-1.27*z)+.066*cos(4.971*x+.643*y))]
 },true)
 function at(x,z){
   if(abs(x)>W||abs(z)>D)return 0
   const u=clamp(.5+x/(W*2),0,.9999999)*cols,v=clamp(z<split?cliff*(z+D)/(split+D):cliff+(rows-cliff)*(z-split)/(D-split),0,rows-.00001)
   const i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j,k=j*(cols+1)+i
   const a=height[k],b=height[k+1],c=height[k+cols+1],d=height[k+cols+2]
   return p+q<=1?a+(b-a)*p+(c-a)*q:d+(b-d)*(1-q)+(c-d)*(1-p)
 }
 g.setAttribute('atlas',new T.BufferAttribute(new Float32Array(height.length),1))
 g.computeBoundingSphere();g.computeBoundingBox()
 return {at,g,top,high,grain,ridge,basin,spine,nodes,cols,rows,W,D,source,foot,drop,flow}
}
export function pigment(w){
 // Azurite and malachite washes on the ridges. A fine cut following
 // the contour catches the gold; the broad plain has a finer fibre.
 const m=w.pal.arch.clone()
 m.customProgramCacheKey=()=> 'mineral-silk'
 m.onBeforeCompile=s=>{
   w.pal.arch.onBeforeCompile(s)
   s.vertexShader='varying vec3 paintingPos;\n'+s.vertexShader.replace('code=atlas;','paintingPos=position;code=atlas;')
   s.uniforms.inkMonth=w.dream.weather
   s.fragmentShader='varying vec3 paintingPos;uniform vec3 inkMonth;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     {
     vec3 Q=paintingPos;
     vec3 nn=abs(cross(dFdx(Q),dFdy(Q)));
     nn/=max(.000000001,max(nn.x,max(nn.y,nn.z)));
     nn*=nn;nn*=nn;
     nn/=max(.0001,dot(nn,vec3(1.)));
     vec3 axes=Q*vec3(.296,.19,.296);
     vec3 dx=dFdx(axes)*.482,dy=dFdy(axes)*.482;
     vec3 R=.509+.482*fract(axes);
     vec4 silk=vec4(0.);
     if(nn.x>.002)silk+=nn.x*textureGrad(groundMap,R.zy,dx.zy,dy.zy);
     if(nn.y>.002)silk+=nn.y*textureGrad(groundMap,R.xz,dx.xz,dy.xz);
     if(nn.z>.002)silk+=nn.z*textureGrad(groundMap,R.xy,dx.xy,dy.xy);
     vec4 turf=atlasTex(groundMap,vec2(0.),vec2(.5),Q.xz*.194+vec2(.092,.131)*Q.y);
     float shelf=smoothstep(.96,2.591,Q.y);
     float fibre=smoothstep(.118,.359,silk.g);
     float band=Q.y*.416+sin(.932*Q.x+Q.z*.619)*.173+Q.z*.216+silk.g*.739;
     float wash=sin(3.17*band+.86*sin(4.781*Q.x+Q.y*.861));
     float strokes=smoothstep(.693,.965,wash)*smoothstep(.057,.25,silk.r)*shelf;
     diffuseColor.rgb*=mix(.69+.516*min(.944,turf.g*4.23),.721+.538*fibre+.099*wash,shelf);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.807,.46,.141),.099*strokes);
     float upright=nn.y;
     float foliage=max(.04,1.-shelf*.79)*smoothstep(.446,1.007,Q.y);
     vec3 earth=diffuseColor.rgb;
     float rain=inkMonth.x;
     float ginkgo=inkMonth.y*smoothstep(.15,.985,foliage+.716*silk.r+.312*upright);
     float snowfall=smoothstep(.006,1.,inkMonth.z*(1.15+.123*Q.y));
     float frost=snowfall*smoothstep(.313,.716,Q.y)*smoothstep(.074,.851,.927*upright+.373*fibre+.044*Q.y);
     earth*=1.-rain*vec3(.384,.23,.041);
     earth=mix(earth,earth*vec3(1.54,.513,.342)+vec3(.157,.018,.003),ginkgo);
     diffuseColor.rgb=mix(earth,vec3(.823,.914,1.)*(.799+.18*fibre+.162*turf.g),frost);
     }
   `)
 }
 return m
}
