// The display copies the movable parts, without manipulating the user's
// progress or changing which LOD the real rig is currently displaying.
import {lampDyes} from '../src/aster'
import {locus} from '../src/loombraid'
import {T,group,mesh,lit,PI,tau,sin,cos,smooth} from '../src/base'
export function celestialPieces(w,key){
 if(key==='Zhaohua'){
    const root=group(),finishes=new Map()
    root.name='照花汀 · 暮合'
    const item=w.botanical.all.find(q=>q.k===1&&q.seed===0)
    const source=w.botanical.holders.get(item.tag).pieces[0]
    const split=source.userData.heart.calyx[0]
    const form=group(root),layers=[]
    form.scale.setScalar(item.r)
    for(let i=0;i<2;i++){
       const g=new T.BufferGeometry(),indices=source.index.array
       const section=i?indices.slice(split):indices.slice(0,split)
       const remap=new Map(),table=[]
       for(let v of section){
          if(!remap.has(v))remap.set(v,remap.size)
          table.push(remap.get(v))
       }
       const copy=attr=>{
          const target=new T.BufferAttribute(new Float32Array(remap.size*3),3)
          for(const [v,n]of remap)target.setXYZ(n,attr.getX(v),attr.getY(v),attr.getZ(v))
          return target
       }
       for(const name of ['position','color','normal'])g.setAttribute(name,copy(source.attributes[name]))
       for(const name of ['position','normal']){
          const end=copy(source.morphAttributes[name][0])
          end.name='Moonrise'
          g.morphAttributes[name]=[end]
       }
       g.morphTargetsRelative=false
       g.setIndex(table)
       const mat=lit(i?0xe2d8bb:0xe5d5d8,{vertexColors:true,side:T.DoubleSide})
       finishes.set(mat,[.027,i?.622:.493])
       const o=mesh(form,g,mat)
       o.name=i?'莲房与两重花丝':'花被六轮与双侧瓣脉'
       layers.push(o)
    }
    return {root,finishes,seconds:8,smoothAt:.999,pose:u=>{
       const tide=tau*u
       form.rotation.set(.031*cos(tide),.049*sin(tide),.028*cos(tide+.84))
       const k=.014+.917*smooth(-cos(tide),-.74,.86)
       for(const layer of layers)layer.morphTargetInfluences[0]=k
    }}
 }
 if(key==='Huaxin'){
    const root=group(),finishes=new Map()
    root.name='五曜花信'
    const forms=w.marketRite.lights.map(({jewel},i)=>{
       const src=jewel.geometry,ids=src.index.array,uv=src.attributes.uv
       const face=[[],[],[]]
       for(let j=0;j<ids.length;j+=3){
          const a=ids[j],b=ids[j+1],c=ids[j+2]
          const heat=uv.getY(a)+uv.getY(b)+uv.getY(c),gem=uv.getX(a)+uv.getX(b)+uv.getX(c)
          face[heat>2.74?2:gem>1.49?1:0].push(a,b,c)
       }
       const hue=new T.Color(lampDyes[i]),frame=group(root),casting=[]
       const emission=[0x1b0901,hue.clone().multiplyScalar(.137),hue.clone().multiplyScalar(.552).lerp(new T.Color(0xfff3be),.352)]
       const finish=[[.696,.325],[.146,.235],[.053,.262]]
       for(let k=0;k<3;k++){
          const g=new T.BufferGeometry(),map=new Map()
          g.setIndex(face[k].map(id=>{
             if(!map.has(id))map.set(id,map.size)
             return map.get(id)
          }))
          const pick=attr=>{
             const a=new T.BufferAttribute(new Float32Array(map.size*3),3)
             for(let [v,id] of map)a.setXYZ(id,attr.getX(v),attr.getY(v),attr.getZ(v))
             a.name=attr.name
             return a
          }
          for(let field of ['position','normal','color'])g.setAttribute(field,pick(src.attributes[field]))
          for(let field of ['position','normal'])g.morphAttributes[field]=src.morphAttributes[field].map(pick)
          const c=g.attributes.color
          for(let [srcId,id] of map){
             const light=uv.getY(srcId),dye=uv.getX(srcId),hr=new T.Color(0xffffff).lerp(hue,dye)
             const paint=new T.Color().fromBufferAttribute(c,id).multiply(hr)
             paint.multiplyScalar(.935+.177*light)
             c.setXYZ(id,paint.r,paint.g,paint.b)
          }
          const m=lit(0xffffff,{vertexColors:true,emissive:emission[k]})
          finishes.set(m,finish[k])
          const o=mesh(frame,g,m)
          o.name=['鎏金骨','五色珐琅','灯芯'][k]
          casting.push(o)
       }
       return {casting,frame}
    })
    return {root,finishes,seconds:5,smoothAt:.999,pose:u=>{
       forms.forEach(({frame,casting},i)=>{
          const a=i*tau*.4,t=tau*u-a*.5
          frame.position.set(.475*sin(a),.475*cos(a),.049*sin(t))
          frame.rotation.set(.121*sin(t),.178*cos(t),a+PI*.5+.221*sin(t))
          for(const o of casting)o.morphTargetInfluences[0]=smooth(-sin(t),-.349,.94)
       })
    }}
 }
 if(key==='Wuyao'){
    const {stars,sigil}=w.marketRite
    const root=group(),finishes=new Map(),g=stars.geometry
    root.name=sigil.name
    // Separate the one live batch into unbroken strips of real metal,
    // lacquer and cabochon. The portable model shares these vertices
    // exactly, even on the inner fillet and on the underside.
    const split=[[],[],[],[]],idx=g.index.array
    const A=g.attributes.atlas,uv=g.attributes.uv,C=g.attributes.color
    for(let i=0;i<idx.length;i+=3){
       const a=idx[i],b=idx[i+1],c=idx[i+2]
       const lit=(uv.getY(a)+uv.getY(b)+uv.getY(c))/3
       const gilt=C.getX(a)+C.getX(b)+C.getX(c)>1.457*(C.getZ(a)+C.getZ(b)+C.getZ(c))
       const key=A.getX(a)>10.5?lit>.49?3:gilt?0:1:lit>.224?2:gilt?0:1
       split[key].push(a,b,c)
    }
    const labels=['鎏金胎','蓝绿珐琅','五色宝相花','织光的银线']
    const surfaces=[[.65,.293],[.217,.346],[.14,.191],[.384,.271]]
    let faces=0
    for(let i=0;i<4;i++){
       const q=new T.BufferGeometry(),remap=new Map(),indices=[]
       for(let k of split[i]){
          if(!remap.has(k))remap.set(k,remap.size)
          indices.push(remap.get(k))
       }
       for(let field of ['position','color','normal']){
          const order=Array.from(remap.keys()),data=g.attributes[field],arr=new T.BufferAttribute(new Float32Array(order.length*3),3)
          for(let j=0;j<order.length;j++){
             const k=order[j]
             arr.setXYZ(j,data.getX(k),data.getY(k),data.getZ(k))
          }
          q.setAttribute(field,arr)
       }
       q.setIndex(indices)
       const m=lit(0xffffff,{vertexColors:true,emissive:[0x170900,0x021112,0x0e2724,0x7e6a47][i]})
       finishes.set(m,surfaces[i])
       mesh(root,q,m).name=labels[i]
       faces+=indices.length
    }
    if(faces!==idx.length)throw Error('Wuyao stream lost a face')
    const cursor=sigil.children.find(o=>o.isMesh&&o!==stars)
    const o=mesh(root,cursor.geometry,cursor.material)
    o.name='引星流珠'
    finishes.set(o.material,[.118,.148])
    return {root,finishes,seconds:5,smoothAt:.999,pose:u=>{
       const v=u*5,k=Math.floor(v)
       locus(k%5,v-k,o.position)
       o.position.z+=.027
    }}
 }
 if(key==='Tianshu'){
    const a=w.instrument
    const pick=(node,parent)=>{
       const high=a.sets.find(x=>x.node===node)?.detail||node.geometry
       const o=mesh(parent,high,node.material)
       o.position.copy(node.position);o.quaternion.copy(node.quaternion)
       o.name=node.name
       return o
    }
    const root=group()
    root.name=a.root.name
    pick(a.foot,root)
    const east=pick(a.east,root),pole=pick(a.pole,east),star=pick(a.star,pole)
    pick(a.eye.jewel,star).name='天心石'
    pick(a.eye.mount,star).name='七星座'
    pick(a.eye.stars,star).name='北斗连珠'
    const finishes=new Map([[a.foot.material,[.548,.39]],[a.eye.jewel.material,[.093,.217]],[a.eye.stars.material,[.443,.266]]])
    return {root,finishes,seconds:9,smoothAt:.999,pose:u=>{
        const t=tau*u
        east.rotation.x=.081+.184*sin(t)
        pole.rotation.y=-.466+.31*sin(t+.867)
        star.rotation.y=.183*sin(2*t-.471)-pole.rotation.y
    }}
 }
 if(key==='Yuepan'){
    const {cup,cakes}=w.marketRite
    const root=group()
    root.name=cup.anchor.name
    const metal=mesh(root,cup.vessel[0],cup.bronze.material)
    // The game computes moving contact in the fragment shader. For
    // portable glTF keep a soft baked penumbra centred on each seat.
    const glaze=cup.well[0].clone()
    const P=glaze.attributes.position,C=glaze.attributes.color
    for(let k=0;k<P.count;k++){
       const x=P.getX(k),z=P.getZ(k),rad=Math.hypot(x,z)
       let shade=.926-.344*smooth(rad,.314,.506)
       for(let f of cup.finish){
          const d=((x-f.x)/.113)**2+((z-f.z)/.132)**2
          shade*=1-.605*Math.exp(-1.72*d)-.231*Math.exp(-.573*d)
       }
       C.setXYZ(k,C.getX(k)*shade,C.getY(k)*shade,C.getZ(k)*shade)
    }
    const well=mesh(root,glaze,cup.ivory.material)
    metal.name=cup.bronze.name;well.name=cup.ivory.name
    const items=cakes.map(o=>{
       const shape=o.geometry.clone(),A=shape.attributes.position,B=shape.attributes.color
       for(let k=0;k<A.count;k++){
          const s=.687*(.442+.558*smooth(A.getY(k),.002,.052))
          B.setXYZ(k,B.getX(k)*s,B.getY(k)*s,B.getZ(k)*s)
       }
       const c=mesh(root,shape,o.material)
       c.name=o.name
       return c
    })
    const finishes=new Map([[metal.material,[.593,.367]],[well.material,[.05,.256]],[items[0].material,[.007,.774]]])
    return {root,finishes,seconds:4,smoothAt:.999,pose:u=>{
       // Same axis, scale and three staggered bounces as the live
       // contact with the light returning from the five stations.
       for(const [i,o] of items.entries()){
          const wake=sin(PI*smooth(u*4-.09*i-.73,.121,1))
          o.position.copy(cup.finish[i]);o.position.y+=.79+.064*wake
          o.scale.setScalar(1-.092*wake)
          o.rotation.y=[-.344,.344,0][i]
       }
    }}
 }
 return null
}
