'use strict'
const fs=require('fs'),{Vector3,Color}=require('three')
const {max,min,round}=Math
function shade(colors){
  const paint=colors.map(c=>new Color(c))
  const n=paint.length-1
  return (v,d=1)=>{
     const x=max(0,min(1,v))*n,i=min(n-1,Math.floor(x))
     return paint[i].clone().lerp(paint[i+1],x-i).multiplyScalar(d)
  }
}
// Interleaved origin-relative positions, unlit pigment and two detail
// parameters. Little-endian and independent of the GLTF runtime.
function save(path,shape,color,uv,scale=4096){
   const {idx,pts,count}=shape
   if(count>65535||pts.length!==color.length||idx.length%3)throw Error('invalid sizes')
   const bytes=Buffer.alloc(16+count*12+2*idx.length)
   bytes.write('LFT3')
   bytes.writeUInt32LE(count,4);bytes.writeUInt32LE(idx.length,8);bytes.writeFloatLE(scale,12)
   const c=new Color(),p=new Vector3(),q=p.clone(),r=p.clone()
   const byte=u=>round(max(0,min(1,u))*255)
   let area=1e4,volume=0
   for(let i=0;i<count;i++){
      const j=16+i*12,k=3*i
      c.fromArray(color,k).convertLinearToSRGB()
      for(let t=0;t<3;t++){
         const value=round(pts[k+t]*scale)
         pts[k+t]=value/scale
         bytes.writeInt16LE(value,j+t*2)
      }
      bytes[j+6]=byte(c.r);bytes[j+7]=byte(c.g);bytes[j+8]=byte(c.b)
      bytes[j+9]=byte(uv?.[2*i]??0);bytes[j+10]=byte(uv?.[2*i+1]??0)
   }
   for(let i=0;i<idx.length;i+=3){
      p.fromArray(pts,idx[i]*3);q.fromArray(pts,idx[i+1]*3).sub(p);r.fromArray(pts,idx[i+2]*3).sub(p)
      q.cross(r)
      area=min(area,.5*q.length());volume+=p.dot(q)/6
      for(let t=0;t<3;t++)bytes.writeUInt16LE(idx[i+t],16+12*count+2*(i+t))
   }
   if(!(volume>0&&area>1e-11))throw Error('bad orientation or degenerate cell '+area+' '+volume)
   console.log(path,bytes.length,'bytes, min area',area,'volume',volume)
   fs.writeFileSync(path,bytes)
}
module.exports={save,shade}
