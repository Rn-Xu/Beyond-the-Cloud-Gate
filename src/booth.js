import {group,sin,cos} from './base'
import {point} from './interest'
import {table} from './studio'
// Shop coordinates face the street. Use the same transform for static meshes,
// dynamic figures, line-of-sight samples and solid footprints.
export function booth(s,plot){
 const {x,y,z,yaw,side}=plot,{w,b}=s,root=group(s.p,x,y,z)
 root.rotation.y=yaw
 const fixed=(fn)=>b.frame(x,y,z,yaw,fn)
 const detail=(fn)=>b.detail.frame(x,y,z,yaw,fn)
 const solid=(u,h,v,rx,H,rz=rx,circle=false)=>s.solid(x-side*v,y+h,z+side*u,rz,H,rx,circle)
 const furniture=(u,v,W,D,H=0.826,design=0)=>{
    fixed(()=>b.frame(u,0,v,0,()=>table(b,W,D,H,design)))
    solid(u,0,v,W*.49,H,D*.49)
 }
 const action=(key,at,zh,en,use,opts={})=>point(s,key,at,zh,en,use,{parent:root,...opts})
 return {s,plot,w,b,p:root,fixed,detail,solid,furniture,action}
}
