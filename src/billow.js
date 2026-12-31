import {T,PI,tau,sqrt,max,min,sin,cos,smooth,clamp,rng} from './base'

// A periodic 296 m field of nested cloud domes. Store the height, a
// directional shadow, the lit curl of the rim, and high-altitude coverage.
// A single texture is shared by both eyes, the rocks and the far sky.
let encoded
export function cloudMap(){
 if(encoded)return encoded
 const size=512,mask=size-1,R=rng(278211)
 const surface=new Float32Array(size*size).fill(-58)
 const key=(x,y)=>(x&mask)+((y&mask)*size)
 function puff(x,y,r,s,h,deep,k){
    const low=Math.floor(x-r),high=Math.ceil(x+r),front=Math.floor(y-s),back=Math.ceil(y+s)
    for(let j=front;j<=back;j++){
       const q=1-((j-y)/s)**2
       if(q<=0)continue
       for(let i=low;i<=high;i++){
         const f=q-((i-x)/r)**2
         if(f<=0)continue
         const z=h-deep*(1-sqrt(f)),p=key(i,j),old=surface[p]
         const u=max(k-Math.abs(z-old),0)
         surface[p]=max(z,old)+u*u/(4*k)
       }
    }
 }
 // Distributed mother banks with bright, soft, cauliflower-like tops.
 for(let i=0;i<54;i++){
    const x=R(0,size),y=R(0,size),r=R(41,94),s=r*R(.527,1.08)
    const high=R(-33,-12)+(i%9===0?10:0)
    puff(x,y,r,s,high-2,r*.381,4.1)
    const n=R(14,33)
    for(let j=0;j<n;j++){
       const a=R(0,tau),t=R(.126,1.05),k=r*R(.118,.482)
       const u=x+t*r*sin(a),v=y+t*s*cos(a),h=high-t*t*r*.176+R(-1,4.4)
       puff(u,v,k,k*R(.731,1.134),h,k*.639,2.871)
       if(k>9)for(let l=0;l<8;l++){
          const r0=R(2,.489*k),f=R(0,tau),d=R(.091,.916)
          puff(u+d*k*cos(f),v+d*k*sin(f),r0,r0*R(.647,1.132),h-3.81*d*d+R(-1.21,1.16),r0*.579,1.227)
       }
    }
 }
 const data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=key(x,y),z=surface[i]
    const slope=(k)=>surface[key(x+k,y+2*k)]-surface[key(x-k,y-2*k)]
    const face=.72*slope(1)+.263*slope(2)+.126*slope(4)
    let shade=0
    for(const j of [3,7,13,23,39,52]){
       shade+=smooth(surface[key(x-j,y-2*j)]-z-.27*j,-2.1,5.14)
    }
    data[4*i]=Math.round(clamp((z+58)/66)*255)
    data[4*i+1]=Math.round(clamp(1-shade/5.71)*255)
    data[4*i+2]=Math.round(smooth(face,-3.81,4.7)*255)
    data[4*i+3]=Math.round(smooth(z,-38,-6)*255)
 }
 const map=new T.DataTexture(data,size,size,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 encoded=map
 return map
}

// An identical grid along the *whole ray* is used when hitting a peak or
// looking into the sky. Limit the final interval to the opaque surface so
// a mountain can sit inside the cloud, without a straight cut on its flank.
// The time offset advects the entire field. No screen-space jitter in VR.
export const cloudRay=`
uniform sampler2D cloudLobes;
vec4 bankAlong(vec3 origin,vec3 dir,float dist,float timeAt,float dark){
 // Keep the quadrature fixed when a grazing ray passes through the
 // horizon. Dividing the *remaining* height by dy made all six samples
 // slide hundreds of metres across the field on a tiny head movement.
 if(dist<=8.5||min(origin.y,origin.y+dir.y*dist)>=9.)return vec4(0.);
 float dy=max(.00002,abs(dir.y));
 float span=min(69.5,10.5/dy);
 float entry=(dir.y<0.?origin.y-9.:-54.-origin.y)/dy;
 float h0=clamp(entry,0.,max(0.,417.-6.*span));
 if(h0>=dist)return vec4(0.);
 float contact=smoothstep(8.5,19.,dist);
 float lit=0.,glow=0.,trans=1.;
 // Integrate the visible interval with six cell centres. A steep cliff
 // cuts the march short: six shorter cells reach the wall instead of
 // replaying the same slice of cloud on six different ledges. Beyond
 // the bank all centres coincide with the sky, also at a grazing angle.
 float stepRay=min(span,(dist-h0)/6.);
 vec2 wind=vec2(timeAt*.000634,-timeAt*.000284);
 // Widen the texture footprint on grazing rays. At sixty metres between
 // samples a tiny isolated dome must not occlude a sixty-metre column.
 float footprint=max(0.,span-12.);
 float level=min(4.11,log2(1.+.252*footprint)+.147);
 float feather=.151*footprint;
 for(int j=0;j<6;j++){
    float t=h0+(float(j)+.5)*stepRay;
    vec3 P=origin+dir*t;
    if((P.y>=9.&&dir.y>=0.)||(P.y<=-54.&&dir.y<0.))break;
    // Soften the upper envelope over the larger footprint at distance.
    float ceiling=1.-smoothstep(1.25-5.2*smoothstep(48.,276.,t),9.,P.y);
    float altitude=ceiling*smoothstep(-54.,-43.,P.y);
    vec2 uv=P.xz*(1./296.)+wind;
    vec4 shape=textureLod(cloudLobes,uv,level);
    float below=shape.r*66.-58.-P.y;
    float rim=smoothstep(-5.56-feather,6.11+feather,below);
    float floorHaze=1.-smoothstep(-36.,-8.,P.y);
    rim=mix(rim,.143+.497*rim,.54*floorHaze);
    float nearFade=smoothstep(.7,23.6,t);
    float farFade=1.-smoothstep(267.,419.,t);
    float density=contact*altitude*rim*nearFade*farFade*(.044+.021*shape.a)/(1.+.0164*footprint);
    float extinction=(density*stepRay)/(1.+density*.5*(stepRay+span));
    float absorbed=trans*extinction;
    float depth=1.-smoothstep(-1.27,22.8,below);
    float light=(.439*shape.g+.246*shape.b+.196*shape.a+.119)*(.238+.732*depth);
    lit+=absorbed*light;
    glow+=absorbed*depth*shape.b*shape.g;
    trans*=1.-extinction;
 }
 // Far below the flight envelope the hanging cloud islands merge into
 // a denser bed. Look up a single world-anchored patch under the head,
 // fading the ray by depth instead of drawing a horizontal cloud card.
 float floorY=origin.y+dir.y*min(417.,dist);
 if(dir.y<0.&&floorY< -12.){
    float bedT=clamp((origin.y+34.)/dy,0.,417.);
    vec4 bed=textureLod(cloudLobes,(origin.xz+dir.xz*bedT)*(1./296.)+wind,level+.55);
    float weight=1.-smoothstep(-53.,-17.,floorY-9.*(bed.r-.5));
    // Taper the deep bank before grazing rays reach the horizontal
    // visibility limit. A narrow distance fade becomes a line near dy=0.
    float floorFade=smoothstep(.112,.249,dy)*(1.-smoothstep(212.,417.,bedT));
    float fill=trans*contact*weight*floorFade;
    lit+=fill*(.169+.231*bed.g+.151*bed.b+.101*bed.a);
    glow+=fill*.157*bed.b*bed.g;
    trans-=fill;
 }
 if(trans==1.)return vec4(0.);
 float facing=max(0.,dot(dir,normalize(vec3(-.457,.084,-.89))));
 float golden=.117+.758*pow(facing,4.);
 vec3 base=mix(vec3(.298,.421,.666),vec3(.55,.447,.631),golden);
 vec3 white=mix(vec3(.937,1.014,1.087),vec3(1.264,1.028,.879),golden);
 vec3 sun=mix(vec3(.117,.071,.023),vec3(.214,.126,.027),golden);
 vec3 day=base*(1.-trans)+(white-base)*lit+sun*glow;
 vec3 moon=vec3(.016,.042,.111)*(1.-trans)+vec3(.122,.195,.358)*lit+vec3(.07,.078,.173)*glow;
 return vec4(mix(day,moon,dark),1.-trans);
}
`
