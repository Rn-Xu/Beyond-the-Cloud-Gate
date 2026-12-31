// The baker contracts entire edges. This table is local to one
// component. All levels use precisely the same bind mesh and rig.
export function mapped(data,level,destination,start=0){
 const h=new DataView(data.buffer,data.byteOffset,data.byteLength)
 const count=h.getUint32(0,true),n=h.getUint32(4,true)
 if(level<0||level>=n||data.byteLength!==8+2*n*count||start+count>destination.length)
    throw Error('Mismatched simplification table')
 const b=8+level*count*2
 for(let i=0;i<count;i++)destination[start+i]=start+h.getUint16(b+i*2,true)
 return destination
}
