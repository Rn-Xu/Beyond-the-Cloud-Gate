import {T,canvasMap,tau} from './base'

// One mirrored panel of the forearm. The red channel holds the gilding,
// green the weave and blue a second dye. Both hands share one small atlas.
let texture
function panel(){
 if(texture)return texture
 texture=canvasMap(384,1280,(c,w,h)=>{
    c.fillStyle='rgb(0,234,0)';c.fillRect(0,0,w,h)
    c.lineJoin='round';c.lineCap='round'
    const ink=(gold=0,base=245,dye=0)=>'rgb('+gold+','+base+','+dye+')'
    const stroke=(d,width,color)=>{
      const path=new Path2D(d)
      c.strokeStyle=color;c.lineWidth=width;c.stroke(path)
    }
    const line=(d,width,strength=255)=>{
       stroke(d,width+3.1,ink(0,102))
       stroke(d,width,ink(strength,245,0))
    }
    const jewel=(x,y,r)=>{
       for(const [s,color] of [[1,ink(0,99)],[.86,ink(255)],[.61,ink(0,77)],[.47,ink(6,252,223)]]){
          c.beginPath();c.arc(x,y,r*s,0,tau);c.fillStyle=color;c.fill()
       }
    }
    // A quiet diagonal jacquard, largely invisible outside the near field.
    for(let k=-40;k<160;k++){
       stroke('M0 '+(k*16)+'l384 -384',4,ink(0,199))
       stroke('M0 '+(k*16)+'l384 384',1.35,ink(0,252,69))
    }
    for(const y of [89,187,639,993]){
       for(const [offset,width] of [[-11,1.9],[0,6],[9,1.6]]){
           line('M-4 '+(y+offset)+'h392',width)
       }
    }
    for(let k=0;k<4;k++){
       const x=96*k
       c.save();c.translate(x,139)
       line('M-3 16H9L21 4V-8L32 -19H64L75 -8V5L86 16H99',3)
       line('M-3 -16H9L21 -4V8L32 19H64L75 8V-4L86 -16H99',3)
       line('M33 0L48 -12L63 0L48 12Z',4)
       c.restore()
    }
    for(const dir of [-1,1]){
      c.save();c.translate(192,202);c.scale(dir,1)
      // Lotus-and-wind crest, with a second pair of soldered tendrils.
      line('M0 167C60 124 67 71 0 20',4.7)
      line('M0 144Q58 98 0 48',1.8,163)
      line('M8 161C63 136 67 61 149 60C108 89 158 155 8 161Z',4)
      stroke('M35 150C86 128 69 103 118 80C99 113 114 132 35 150',5.8,ink(0,231,180))
      line('M25 177C101 155 119 186 167 126Q148 201 25 177Z',3,222)
      line('M-1 211C83 131 94 268 156 227C190 203 154 174 134 197C123 217 147 223 153 208',4.5)
      line('M22 228C67 179 96 274 167 241C98 298 56 193 22 228Z',2.4,181)
      line('M0 377Q-2 337 30 298T89 255Q17 308 0 377Z',2.8,154)
      line('M193 320C123 300 109 365 68 360C28 354 59 301 85 325C100 339 74 352 70 336',3,171)
      line('M193 342C149 324 123 371 87 372',1.7,113)
      jewel(165,32,8)
      // Drifting clouds on the outer cuff.
      c.translate(0,498)
      line('M-1 127C79 185 79 65 150 77C184 81 185 126 155 121C137 119 141 99 157 102',4,175)
      line('M-1 104C58 163 60 66 106 69Q68 52 53 84C40 117 6 77 36 65',3,192)
      line('M-2 157C80 208 116 108 121 140C124 179 85 174 94 157',2.8,153)
      line('M191 22C114 30 142 70 52 23Q111 85 191 22Z',3.5,173)
      c.restore()
    }
    jewel(192,296,14);jewel(192,380,20);jewel(192,468,9)
    // The untextured glove samples the bottom strip.
    c.fillStyle=ink(0,255);c.fillRect(0,h-24,w,24)
 })
 texture.colorSpace=T.NoColorSpace
 texture.anisotropy=4
 return texture
}

export function wovenSleeve(geo,sleeve,material,tips,sections,main){
 const uv=new Float32Array(geo.attributes.position.count*2)
 for(let j=0;j<=sleeve.rows;j++)for(let i=0;i<sleeve.n;i++){
   const index=2*(sleeve.base+j*sleeve.n+i)
   // Reflection rather than a wrap at the seam keeps the shared normal
   // on the last and first strip. No extra vertices during hand tracking.
   uv[index]=1-Math.abs((i*8/sleeve.n)%2-1)
   uv[index+1]=1-.966*j/sleeve.rows
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 material.map=panel()
 const shape=new Float32Array(4*geo.attributes.position.count)
 for(let k=0;k<tips.length;k++){
    const {base,n,rows,start}=tips[k]
    for(let i=0;i<n;i++){
       const a=i*tau/n
       for(let j=0;j<=rows;j++){
          const offset=4*(base+i+j*n)
          shape[offset]=Math.cos(a)
          shape[offset+1]=Math.sin(a)
          shape[offset+2]=sections[start+j]
          shape[offset+3]=k+1
       }
    }
 }
 const contact={value:0}
 geo.setAttribute('knit',new T.BufferAttribute(shape,4))
 material.customProgramCacheKey=()=> 'spirit-brocade'
 material.onBeforeCompile=shader=>{
   shader.uniforms.touch=contact
   shader.uniforms.enamel={value:new T.Color(main?0x21e6cf:0xff863b)}
   shader.vertexShader='attribute vec4 knit;varying vec4 glove;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglove=knit;')
   shader.fragmentShader='uniform vec3 enamel; uniform float touch; varying vec4 glove;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
     vec3 threadMask=texture2D(map,vMapUv).rgb;
     diffuseColor.rgb*=.28+.72*threadMask.g;
   `).replace('#include <color_fragment>',`
     #include <color_fragment>
     // Lay the couching on top of the dyed silk. Multiplying the gold by
     // the underlying vertex colour would turn it dark green at the folds.
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.119,.792,.745),.42*threadMask.b);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.914,.526,.148),.706*threadMask.r);
     // Continuous spun silk on a gloved finger, a pair of engraved bands
     // and a restrained light under the two pads as they approach contact.
     float band=0.,press=0.;
     if(glove.w>.92&&glove.z>.03){
        float y=glove.z;
        vec2 r=normalize(glove.xy+vec2(.00001));
        float u=atan(r.y,r.x);
        float c=cos(6.*u);
        float q=cos(9.*u+2.17*y+.46*c);
        float edge=1.-smoothstep(1.91,3.81,fwidth(y*199.));
        float fibre=cos(6.*u+67.*y)*cos(8.*u-49.*y);
        float thread=.92+.056*q+.037*c+.061*edge*fibre;
        float flap=exp(-2121.*pow(abs(y-1.058-.044*c),2.))+exp(-3097.*pow(abs(y-2.-.039*c),2.));
        float polished=1.-smoothstep(.011,.037,abs(y-2.574-.072*c));
        float dim=(1.-smoothstep(.071,.625,abs(y-2.752)));
        diffuseColor.rgb*=thread*(1.-.263*flap);
        diffuseColor.rgb+=enamel*(.054*polished+.072*dim*(.68+.32*q));
        if(abs(glove.w-2.)<.02||abs(glove.w-4.)<.02){
           band=1.-smoothstep(.078,.111,abs(y-.377));
           float inlay=1.-smoothstep(.009,.024,abs(y-.377-.034*cos(9.*u)));
           vec3 gilt=mix(vec3(1.,.67,.263),vec3(.532,.247,.049),smoothstep(.02,.078,abs(y-.377)));
           vec3 line=mix(vec3(.027,.094,.087),enamel,.34);
           diffuseColor.rgb=mix(diffuseColor.rgb,mix(gilt,line,inlay*.892),band);
        }
        press=(glove.w<2.1?1.:0.)*smoothstep(2.13,2.966,y)*touch;
     }

   `).replace('#include <specularmap_fragment>',`
     float specularStrength=.58+.42*threadMask.r+.609*band;
   `).replace('#include <opaque_fragment>',`
     float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.38);
     vec3 aura=mix(enamel,vec3(1.,.82,.423),band);
     outgoingLight*=.949;
     outgoingLight+=aura*(.158*rim+.348*press);
     outgoingLight+=vec3(1.,.821,.474)*band*.14;
     outgoingLight+=diffuseColor.rgb*.068;
     #include <opaque_fragment>`)
 }
 return contact
}
