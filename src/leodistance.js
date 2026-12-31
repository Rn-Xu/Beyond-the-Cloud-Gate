// Cut against the stations of each original fired piece. Keep the
// coils, gilt creases, bell, paw contact and actual response channels.
// Draws close to either lion and all exported models keep every vertex.
import {grid,registerRange} from './distance'
import {mapped} from './reduction'
import casting from '../assets/shishi35.skin'
export function lionIndex(g,body,level){
 const low=level===1,nv=g.attributes.position.count
 const map=Uint32Array.from({length:nv},(_,i)=>i)
 if(body)mapped(casting,level,map)
 for(const [a,n,m,kind] of g.parametric){
    if(kind!=='sheet')continue
    if(n===32&&m===32){
       const rows=low?[0,3,6,9,11,13,15,17,19,21,23,25,27,29,30,32]:
          [0,2,4,6,8,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]
       grid(map,a,n,m,low?16:20,rows)
       const cap=a+(n+1)*m
       for(let k=a;k<cap+n+1;k++)if(map[k]<a+n+1||map[k]>=cap)map[k]=map[k]>=cap?cap:a
    }else if(!body&&n===88&&(m===29||m===14)){
       grid(map,a,n,m,low?32:48,m===14?m:low?11:18)
    }else if(!body&&n===128&&m===70){
       // The enamel dots at the whisker roots sit on exact face
       // triangles. Keep the entire lip, smile and muzzle unmodified.
       const keep=Array.from({length:21},(_,j)=>j)
       for(let j=low?23:22;j<70;j+=low?3:2)keep.push(j)
       keep.push(m)
       grid(map,a,n,m,n,keep)
    }else if(!body&&n===72){
       grid(map,a,n,m,low?32:48,m===19?m:low?18:24)
    }else if(!body&&n===47&&m===18){
       grid(map,a,n,m,low?22:32,low?10:14)
    }else if(body&&n===48){
       grid(map,a,n,m,low?24:32,m)
    }
 }
 return map
}
export function watchGate(w,hi,world){
 const margins=[3.74,7.28]
 const band={distance:eye=>{
   if(!hi.frame.visible||__DEBUG__&&w.disableGateLod)return -1
   // Preserve the same near-field coverage on mobile and while zoomed.
   return eye.distanceTo(world)/((1+.748*(w.journey?.zoom||0))*(w.compact?1/.835:1))
 }}
 for(const o of [hi.frame.children[0],hi.head]){
   for(let i=0;i<2;i++){
     const entry=registerRange(w,o,lionIndex(o.geometry,o!==hi.head,i),band,margins[i])
     if(__DEBUG__&&entry)entry.lion=i+1
   }
 }
}
