// Decodes the single ceramic shell cut by dev/lioncast.cjs. Both the
// plinth contacts and the lifted pad belong to this same surface.
import {T,col} from './base'
import {ramp} from './carving'
import casts from '../assets/shishi.skin'
export function lionClay(c,d,rich){
    const data=new DataView(casts.buffer,casts.byteOffset,casts.byteLength)
    let offset=rich?0:8+10*data.getUint32(0,true)+2*data.getUint32(4,true)
    const n=data.getUint32(offset,true),m=data.getUint32(offset+4,true)
    offset+=8
    const g=new T.BufferGeometry(),p=new Float32Array(n*3),pig=new Float32Array(n*3),uv=new Float32Array(n*2)
    const glaze=ramp([c.core,c.hair,c.mid,c.light,c.edge]),ochre=col(0xdf9d4f)
    for(let i=0;i<n;i++,offset+=10){
        const x=-d*data.getInt16(offset,true)/32000,y=data.getInt16(offset+2,true)/32000,z=data.getInt16(offset+4,true)/32000
        p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z
        const a=data.getUint8(offset+6)/255,h=data.getUint8(offset+7)/255,s=data.getUint8(offset+8)/255
        glaze(a).lerp(ochre,h).multiplyScalar(.172+.892*s).toArray(pig,i*3)
        uv[2*i]=data.getUint8(offset+9)/255;uv[2*i+1]=s
    }
    const idx=new Uint16Array(m)
    for(let i=0;i<m;i+=3,offset+=6){
       idx[i]=data.getUint16(offset,true)
       idx[i+1]=data.getUint16(offset+(d<0?2:4),true)
       idx[i+2]=data.getUint16(offset+(d<0?4:2),true)
    }
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('color',new T.BufferAttribute(pig,3))
    g.setAttribute('uv',new T.BufferAttribute(uv,2))
    g.setIndex(new T.BufferAttribute(idx,1))
    g.computeVertexNormals()
    return g
}
