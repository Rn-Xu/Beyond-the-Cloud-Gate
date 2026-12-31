// Preserve the finish boundaries and the two pivots in an external GLB.
// The interactive shader batches the six finishes by a vertex attribute.
// Split only the detached gallery copy so the game keeps three draws.
import {T,group,tau,sin,cos} from '../src/base'
export function courtLion(source){
   const layers=[['窑釉',.093,.389],['鎏金',.63,.314],['朱绦',.012,.812],['骨白',.036,.528],['明珠',.164,.204],['琉璃眼',.117,.149]]
   const finishes=new Map()
   const mats=layers.map(([label,metal,rough])=>{
      const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
      material.name=label
      finishes.set(material,[metal,rough])
      return material
   })
   const root=group()
   function art(o){
      const main=group(root)
      main.name=o.name
      main.position.copy(o.position)
      main.quaternion.copy(o.quaternion)
      main.scale.copy(o.scale)
      const g=o.geometry,index=g.index.array
      const {position,normal,atlas,color}=g.attributes
      const bands=mats.map(()=>({used:new Map(),list:[],p:[],n:[],c:[]}))
      for(let i=0;i<index.length;i+=3){
         const slot=atlas.getX(index[i])
         // 6 and 7 carry the handedness of the carved mane in the live
         // shader. Both pieces are the same fired glaze as the skull.
         const band=bands[slot===6||slot===7?0:slot]
         if(!band)throw Error('Unknown lion finish '+slot)
         const {used,list,p,n,c}=band
         for(let k=0;k<3;k++){
            const v=index[i+k]
            if(atlas.getX(v)!==slot)throw Error('Mixed finish in one triangle')
            if(!used.has(v)){
               used.set(v,used.size)
               p.push(position.getX(v),position.getY(v),position.getZ(v))
               n.push(normal.getX(v),normal.getY(v),normal.getZ(v))
               c.push(color.getX(v),color.getY(v),color.getZ(v))
            }
            list.push(used.get(v))
         }
      }
      for(const [i,{p,n,c,list}]of bands.entries())if(list.length){
         const part=new T.BufferGeometry()
         for(const [name,a]of [['position',p],['normal',n],['color',c]])part.setAttribute(name,new T.Float32BufferAttribute(a,3))
         part.setIndex(list)
         const piece=new T.Mesh(part,mats[i])
         piece.name=o.name+' · '+layers[i][0]
         main.add(piece)
      }
      return main
   }
   const {head,bell,frame}=source
   const brow=art(head),chime=art(bell)
   for(const o of frame.children)if(o!==head&&o!==bell)art(o)
   return {root,finishes,seconds:5,pose:u=>{
      const a=tau*u
      const nod=.072-.188*sin(2*a)
      brow.rotation.set(-nod,.418*sin(a),.033*cos(a))
      const t=.121+.879*(.5-.5*cos(2*a))**3
      chime.rotation.set(.127*t*sin(9*a-.51),0,.077*t*sin(8*a))
   }}
}
