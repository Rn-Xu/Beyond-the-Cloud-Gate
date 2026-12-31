import {vec} from './base'
export const GATE={x:32,y:13,z:-91,r:10.75,depth:11.5,turn:-.265}
export const sites=[
 {id:0,zh:'听风台',en:'Wind Terrace',x:0,y:0,z:6,r:12,rz:12.16,spawn:[-.892,1.65,-2.032,.017,.034]},
 {id:1,zh:'天阙宫',en:'Cloud Palace',x:32,y:33,z:-91,r:18,rz:16,spawn:[29.574,34.65,-82.04,.265,.072]},
 {id:2,zh:'照花汀',en:'Peach Spring',x:-86,y:6,z:-54,r:15,spawn:[-86,8.080775,-43.8,0,0]},
 {id:3,zh:'摘星楼',en:'Star Pavilion',x:89,y:22,z:-30,r:15,spawn:[89,23.811,-20,0,.05]},
 {id:4,zh:'藏剑峰',en:'Sword Sanctuary',x:27,y:8,z:-176,r:14,spawn:[27,9.748,-165.7,0,.07]}
]
export function localToWorld(id,point){
 let {x,y,z}=sites[id],p=vec(...point)
 if(id===1)p.applyAxisAngle(vec(0,1,0),GATE.turn)
 return p.add(vec(x,y,z))
}
