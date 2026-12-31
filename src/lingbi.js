// 灵璧石 · the curved, pierced outline the player sees is the sole
// collision surface. A terrain probe can rest on the actual top faces.
import {T,PI,tau,cos,sin,abs,max,min,smooth,lerp,vec,col,tint,mesh,group,WHITE,STONE} from './base'
import data from '../assets/lingbi.skin'

const shapes=[]
export function gardenStone(id){
 if(shapes[id])return shapes[id]
 const stream=new DataView(data.buffer,data.byteOffset,data.byteLength)
 let p=0
 for(let i=0;i<id;i++)p+=8+stream.getUint32(p,true)*8+stream.getUint32(p+4,true)*2
 const n=stream.getUint32(p,true),count=stream.getUint32(p+4,true);p+=8
 const pos=new Float32Array(n*3),pig=new Float32Array(n*3),st=new Float32Array(n*2)
 const cold=col(id===0?0x6e8287:id===1?0x797c78:0x5e6a6b)
 const pale=col(id===0?0xd3d6c7:id===1?0xe0cba7:0xc1bf9e),herb=col(0x82904a)
 for(let k=0;k<n;k++,p+=8){
    const x=stream.getInt16(p,true)/13333,y=stream.getInt16(p+2,true)/13333,z=stream.getInt16(p+4,true)/13333
    const ao=stream.getUint8(p+6)/214,moss=stream.getUint8(p+7)/255
    pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z
    st[k*2]=moss;st[k*2+1]=ao
    const t=.49+.183*sin(x*6.77+y*11.311+z*8.48)+.156*cos(y*18.45-4.47*x+5.37*z)+.152*sin(y*6.3-x*13.446+z*14)
    cold.clone().lerp(pale,t).lerp(herb,.431*moss).multiplyScalar(ao).toArray(pig,k*3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('color',new T.BufferAttribute(pig,3))
 g.setAttribute('uv',new T.BufferAttribute(st,2))
 g.setAttribute('atlas',new T.Uint8BufferAttribute(new Uint8Array(n).fill(STONE),1))
 const idx=new Uint16Array(count)
 for(let i=0;i<count;i++)idx[i]=stream.getUint16(p+2*i,true)
 g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();g.computeBoundingSphere()
 shapes[id]=g
 return g
}

export const stones=[
 [0,5.806,-9.644,-.318,1,1,1,'叠岫 · 朝雨'],
 [1,-5.627,-9.693,.674,1.044,1,1,'叠岫 · 云根'],
 [2,4.482,10.276,2.283,1.093,.902,1.184,'叠岫 · 汀石'],
 [2,-4.494,10.333,-.719,.899,1.176,1,'叠岫 · 墨苔']
]
export function scholars(s){
 const {w,p,b}=s,view=w.pal.arch.clone()
 view.customProgramCacheKey=()=> 'ling-bi-shi'
 view.specular=col(0x0f1114);view.shininess=13
 view.onBeforeCompile=shader=>{
    w.pal.arch.onBeforeCompile(shader)
    shader.fragmentShader='#define GARDEN_STONE\n'+shader.fragmentShader
 }
 for(let [id,x,z,yaw,sx,sy,sz,name] of stones){
    const o=mesh(p,gardenStone(id),view,x,-.036,z)
    o.scale.set(sx,sy,sz);o.rotation.y=yaw
    o.name=name;o.receiveShadow=true
    o.userData.walkSite=s.data.id
    o.userData.gardenStone=id
    w.masonry.push(o)
    const anchor=p.localToWorld(vec(x,.477,z))
    w.actors.push(({pos})=>{o.visible=anchor.distanceToSquared(pos)<(w.compact?59:82)**2})
    b.contact(x,-.032,z,2.426*sx,1.464*sz,.699,false,yaw)
    b.contact(x,-.032,z,1.634*sx,1.136*sz,.741,false,yaw)
    ;(w.lakeStones??=[]).push(o)
 }
}
