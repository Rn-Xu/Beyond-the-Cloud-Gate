// Build the indoor irradiance volume from the static manor. Coordinates
// are local metres. Each 2D slice spans x,z. All channels are linear data.
// Node >=22 with zlib.crc32. No external files, network or native modules.
const fs=require('node:fs'),zlib=require('node:zlib')
const {x:X,y:Y,z:Z,offset,step}=JSON.parse(fs.readFileSync('work/probe/hall-grid.json'))
const solid=fs.readFileSync('work/probe/hall-grid.bin')
const L=X*Z,N=L*Y,dim=[X,Y,Z],stride=[1,L,X]
if(solid.length!==N||X!==192||Y!==96||Z!==136)throw Error('Unexpected bake dimensions')
const floats=()=>new Float32Array(N)
const sky=floats(),occlusion=floats(),lamp=floats(),soft=floats(),beam=floats(),bounce=floats(),transmit=floats()
for(let i=0;i<N;i++)transmit[i]=1-solid[i]/255
const sq=x=>x*x,cap=x=>Math.min(1,Math.max(0,x))
const index=([x,y,z])=>Math.floor((x-offset[0])/step)+X*Math.floor((z-offset[2])/step)+L*Math.floor((y-offset[1])/step)
function ray(dir,jitter,weight,ao){
 let k=Math.abs(dir[0])>Math.abs(dir[1])?0:1
 if(Math.abs(dir[2])>Math.abs(dir[k]))k=2
 const u=k===0?2:0,v=3-u-k
 const K=dim[k],U=dim[u],V=dim[v],dk=dir[k]>0?1:-1
 const sk=stride[k]*dk,su=stride[u],sv=stride[v]
 const du=dir[u]/Math.abs(dir[k]),dv=dir[v]/Math.abs(dir[k])
 const regrow=Math.exp(-step*Math.sqrt(1+du*du+dv*dv)/.593)
 const alpha=(jitter*.4387932)%1,beta=(jitter*.672979)%1
 for(let l=0;l<K;l++){
    const m=dk>0?K-1-l:l
    const a=Math.round(l*du+alpha)-Math.round((l-1)*du+alpha)
    const b=Math.round(l*dv+beta)-Math.round((l-1)*dv+beta)
    const prev=sk+a*su+b*sv
    for(let y=0;y<V;y++){
       const ok=l>0&&y+b>=0&&y+b<V
       let id=m*stride[k]+y*sv
       for(let x=0;x<U;x++,id+=su){
          let light=1,ambient=1
          if(ok&&x+a>=0&&x+a<U){
             const p=id+prev,t=transmit[p]
             light=beam[p]*t
             ambient=1-(1-bounce[p]*t)*regrow
          }else if((!l&&k===1&&dk<0)||(v===1&&y+b<0))light=0
          bounce[id]=ambient
          beam[id]=light
          sky[id]+=weight*light
          occlusion[id]+=ao*ambient
       }
    }
 }
}
// Distributed daylight from the sky and oblique rays reaching under the
// eaves. The occlusion channel also gathers a quarter of a sphere below
// the horizon, so shelves and casts meet their support without black rims.
console.time('sky')
const samples=88,sun=11
for(let n=0;n<samples;n++){
   const y=(n+.5)*1.379/samples-.379,r=Math.sqrt(1-y*y),a=2.399963229728653*n
   const w=(y<0?.589:1.047)/samples
   ray([Math.sin(a)*r,y,Math.cos(a)*r],n,w,1/samples)
}
for(let n=0;n<sun;n++){
   const a=n*2.3999632,b=Math.sqrt((n+.5)/sun)*18
   ray([-156+b*Math.cos(a),139+b*Math.sin(a),-103+b*Math.sin(a+.938)],n+samples,.317/sun,0)
}
console.timeEnd('sky')
// Soft occlusion towards the actual six paper lanterns. A ring of four
// sample positions lies within each shade. Skip its shell for the first
// 32 cm. The fall-off is smooth, including the edge of the bake.
const sources=[]
for(let h of [.582,4.482]){
  const z=h<1?2.064:-1.764
  for(let x of [-3.43,2.015])sources.push([x,h+2.747,z,1])
  sources.push([-3.43,h+2.781,-z,.79])
}
console.time('lamps')
const point=j=>offset[j]+step*.5
const vx=point(0),vy=point(1),vz=point(2)
for(const [x0,y0,z0,e] of sources){
   const radius=4.38
   for(let y=1;y<Y-1;y++)for(let z=1;z<Z-1;z++){
      const dy=y*step+vy-y0,dz=z*step+vz-z0
      let yz=dy*dy+dz*dz
      if(yz>radius*radius)continue
      for(let x=1;x<X-1;x++){
          const dx=x*step+vx-x0,d2=yz+dx*dx
          if(d2>radius*radius)continue
          const id=(y*Z+z)*X+x
          const r=Math.sqrt(d2)
          let exposure=0
          const n=1+Math.floor(r/step)
          for(let j=0;j<4;j++){
             let light=1
             const stepx=(dx+(j&1?.103:-.103))/(n*step)
             const stepy=(dy+(j>1?.072:-.072))/(n*step)
             const stepz=(dz+(j===0||j===3?.114:-.114))/(n*step)
             let X0=x+.5-stepx*1.5,Y0=y+.5-stepy*1.5,Z0=z+.5-stepz*1.5
             for(let l=1;l<n-4;l++,X0-=stepx,Y0-=stepy,Z0-=stepz){
                const a=(Y0|0)*L+(Z0|0)*X+(X0|0)
                light*=transmit[a]
                if(light<.008)break
             }
             exposure+=.25*light
          }
          const fade=sq(1.-d2/(radius*radius))
          lamp[id]+=e*fade*(.138+.862*exposure)*(.984-.234*dy/(r+.147))/(1+.487*d2)
      }
   }
}
console.timeEnd('lamps')
// Expand colour from air into the solid cells, then integrate the
// footprint of a soft shadow. Use identical kernels on both storeys.
function filter(values,cycles){
 const neighbors=[1,-1,X,-X,L,-L]
 for(let step=0;step<4;step++){
    soft.set(values)
    for(let i=L+X;i<N-L-X;i++)if(solid[i]){
       let sum=0,weight=0
       for(let d=0;d<6;d++){
          const j=i+neighbors[d],s=transmit[j]+.063
          sum+=s*values[j];weight+=s
       }
       soft[i]=.094*values[i]+.906*sum/weight
    }
    values.set(soft)
 }
 for(let i=0;i<cycles;i++)for(let d of stride){
    soft.set(values)
    for(let j=L;j<N-L;j++)soft[j]=values[j]*.5+(values[j-d]+values[j+d])*.25
    values.set(soft)
 }
}
filter(sky,5);filter(lamp,4);filter(occlusion,1)
const bytes=x=>Math.round(cap(x)*255)
const W=X*8,H=Z*Y/8,bpp=3,pitch=bpp*W+1
const buffer=Buffer.alloc(pitch*H)
function rgb(k){return [Math.sqrt(cap(sky[k]*1.38)),Math.sqrt(cap(lamp[k]*.924)),cap(occlusion[k])]}
for(let y=0,k=0;y<Y;y++){
   const x0=y%8*X,z0=Math.floor(y/8)*Z
   for(let z=0;z<Z;z++){
      let p=(z0+z)*pitch+1+x0*bpp
      for(let x=0;x<X;x++,k++){
        const v=rgb(k)
        buffer[p++]=bytes(v[0]);buffer[p++]=bytes(v[1]);buffer[p++]=bytes(v[2])
      }
   }
}
console.table([[0,.582,0],[0,2.251,0],[0,2.54,-4.687],[0,.582,-4.432],[-3.43,.582,-2.064],[-3.43,1.28,-2.064],[-3.43,3.129,-2.064],[-3.43,2.282,-2.064],[-7.31,.582,.263],[-7.31,2.48,.263],[2.61,1.49,3.277],[4.72,.582,3.277],[5.17,3.131,.455],[0,4.482,0],[0,5.42,.883],[-2.27,5.423,-1.872],[-5.91,4.682,-3.86],[-3.43,7.197,1.764]].map(a=>{
    const k=index(a)
    return {p:a.join(' '),solid:solid[k],sky:+sky[k].toFixed(4),lamp:+lamp[k].toFixed(4),ao:+occlusion[k].toFixed(4)}
}))
function chunk(key,data=Buffer.alloc(0)){
 const b=Buffer.alloc(data.length+12)
 b.writeUInt32BE(data.length);b.write(key,4);data.copy(b,8)
 b.writeUInt32BE(zlib.crc32(b.subarray(4,b.length-4)),b.length-4)
 return b
}
// Lossless gradient coding. No embedded colour profile or alpha.
for(let z=H-1;z>=0;z--){
   const base=z*pitch;buffer[base]=4
   for(let i=base+pitch-1;i>base;i--){
      const a=i>base+bpp?buffer[i-bpp]:0,b=z?buffer[i-pitch]:0,c=z&&i>base+bpp?buffer[i-pitch-bpp]:0
      const x=a+b-c,da=Math.abs(x-a),db=Math.abs(x-b),dc=Math.abs(x-c)
      buffer[i]-=da<=db&&da<=dc?a:db<=dc?b:c
   }
}
const header=Buffer.alloc(13);header.writeUInt32BE(W);header.writeUInt32BE(H,4);header[8]=8;header[9]=2
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(buffer,{level:9})),chunk('IEND')])
fs.writeFileSync('assets/hall.png',png)
console.log('Irradiance',W,H,png.length)
