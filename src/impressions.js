// One prototype per seal, shared between the painting, the desk and
// every copy a player places. Index-only reductions reuse all attributes.
import {T,PI,half,WHITE,vec,col,max,min,tint,Batch,flat,group,mesh} from './base'
import {turnedIndex,farIndex,registerRange} from './distance'
import {studioModel} from './sealbank'
import {sets} from './siteplan'
import {jewel,gilt,turn,lotusBoss} from './craft'

const sockets=[
 [1.109,1.034,2.085],[1.337,.949,1.491],[4.711,.713,1.139],[1.584,1.026,.255],
 [0,.525,.151],[0,.556,.876],[0,.937,.264],[0,.937,.264]
]
function addStamp(root,k,pal){
   const [x,y,z]=sockets[k],b=new Batch()
   b.frame(x,y,z,0,b=>{
      b.box(0x632416,0,0,0,.226,.284,.045)
      b.box(gilt,0,0,.027,.212,.269,.016)
      b.box(0xc02b16,0,0,.043,.194,.254,.018)
      b.box(0xfde89b,0,0,.055,.127,.127,.013,0,0,0,PI/4)
      b.box(0xbc321e,0,0,.071,.09,.09,.019,0,0,0,PI/4)
      jewel(b,0,0,.078,.036,0x4fe6c5)
      // Short backing strut on the trunk and on the curved basin.
      if(k>=5)b.rod(0x8b4323,[0,0,k>5?-.252:-.129],[0,0,-.008],.061,.054,0,7)
   })
   const o=b.draw(root,pal.arch)
   o.name='朱印 · '+sets[k].zh
}
function simplify(g,def){
   if(!g.partStarts||g.index.count<1812)return g
   const v=g.attributes.position,idx=g.index.array,starts=g.partStarts
   const mapping=turnedIndex(g,farIndex(g,.095),false)
   if(!mapping)return g
   const flower=def.id==='magnolia',tree=flower||def.id==='ginkgo'
   for(let j=0;j<starts.length;j++){
       const a=starts[j],z=starts[j+1]??v.count
       let x=v.getX(a),y=v.getY(a),w=v.getZ(a),d=0
       for(let i=a+1;i<z;i+=2){
          d=max(d,(x-v.getX(i))**2+(y-v.getY(i))**2+(w-v.getZ(i))**2)
          if(d>.068)break
       }
       // Keep a continuous silhouette for fine roof fibres. Preserve
       // complete stems, petals and fans as clusters on the two trees.
       if(tree&&d>.011&&z-a<=24){
           if(z-a===21){
              for(let r=0;r<=2;r++)for(let h=0;h<=6;h++){
                const n=a+7*r+h
                mapping[n]=r===0?a:a+14+(h<=1?0:h>=5?6:3)
              }
           }else if(z-a===12||z-a===18){
              for(let h=0;h<z-a;h++)mapping[a+h]=h<3?a:h>=z-a-3?z-2:a+3*Math.floor((z-a)/6)+(h%3===0?0:2)
           }
           continue
       }
       if(d<(tree?.009:.021))mapping.fill(a,a,z)
   }
   const scratch={}
   registerRange(scratch,{geometry:g},mapping,null,2,.97)
   return scratch.ranges?.[0].far??g
}
function rim(rx,rz){
   const b=new Batch()
   for(let g of [-1,1]){
     b.box(WHITE,0,.039,rz*g,rx*2+.057,.031,.04)
     b.box(WHITE,rx*g,.039,0,.04,.031,rz*2)
     for(let z of [-1,1]){
        b.box(WHITE,g*rx,.118,z*rz,.054,.251,.054)
        b.box(WHITE,g*rx,.268,z*rz,.073,.084,.076,0,0,0,PI/4)
     }
   }
   for(let g of [-1,1])b.rod(WHITE,[0,.067,rz+.356],[g*.269,.067,rz+.094],.029,.03,0,6)
   return b.geo()
}
export function workshop(w){
   const copies=[],pale=flat(0x79ffdc,{transparent:true,opacity:.317,depthWrite:true,side:T.FrontSide}),
    line=flat(0xb2ffe4,{transparent:true,opacity:.874,depthWrite:false,side:T.DoubleSide})
   function get(k){
      if(copies[k])return copies[k]
      const def=sets[k]
      const raw=studioModel(def,w.compact,w.pal).root
      addStamp(raw,k,w.pal)
      const small=raw.clone(),ghost=group()
      const border=mesh(ghost,rim(def.rx,def.rz),line)
      border.renderOrder=42
      for(let child of small.children){
         if(!child.isMesh||child.material.transparent){child.visible=false;continue}
         child.geometry=simplify(child.geometry,def)
         if(child.name.startsWith('朱印'))continue
         const o=mesh(ghost,child.geometry,pale)
         o.position.copy(child.position);o.rotation.copy(child.rotation)
         o.renderOrder=41
      }
      return copies[k]={raw,small,ghost}
   }
   function make(k,site){
      const {raw,small}=get(k)
      const root=raw.clone(),mini=small.clone()
      const distant=[]
      const physical=[]
      for(let i=0;i<root.children.length;i++){
         const c=root.children[i]
         if(c.userData.physical){
            if(c.userData.physical===2)c.userData.walkSite=site
            physical.push(c)
         }
         if(c.geometry!==mini.children[i].geometry)distant.push([c,c.geometry,mini.children[i].geometry])
      }
      return {root,mini,physical,socket:vec(...sockets[k]),lod:far=>{
         for(const [o,a,b] of distant)o.geometry=far?b:a
      }}
   }
   function colour(bad){
      pale.color.set(bad?0xff7251:0x49ebd7)
      line.color.set(bad?0xff9162:0xf5ed95)
   }
   return {get,make,colour}
}
