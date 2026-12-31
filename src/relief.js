import {T} from './base'
// Recover the pre-sculpted surface, not a proxy hull. Reversing the
// winding for the opposite side also keeps glTF front faces consistent.
export function relief(data,d=1){
 const view=new DataView(data.buffer,data.byteOffset,data.byteLength)
 if(view.getUint32(0)!==0x4c465433)throw Error('Unknown relief')
 const n=view.getUint32(4,true),L=view.getUint32(8,true),scale=1/view.getFloat32(12,true)
 const pos=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2)
 const idx=new Uint16Array(L),color=new T.Color(),g=new T.BufferGeometry()
 for(let i=0,j=16;i<n;i++,j+=12){
   pos[3*i]=d*view.getInt16(j,true)*scale
   pos[3*i+1]=view.getInt16(j+2,true)*scale
   pos[3*i+2]=view.getInt16(j+4,true)*scale
   color.setRGB(data[j+6]/255,data[j+7]/255,data[j+8]/255,T.SRGBColorSpace).toArray(col,3*i)
   uv[2*i]=data[j+9]/255;uv[2*i+1]=data[j+10]/255
 }
 for(let j=0,i=16+12*n;j<L;j+=3,i+=6){
   idx[j]=view.getUint16(i,true)
   idx[j+1]=view.getUint16(i+(d>0?2:4),true)
   idx[j+2]=view.getUint16(i+(d>0?4:2),true)
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals()
 return g
}
