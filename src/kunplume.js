// 游衡 · 潮生。观者面前的两个小弧群以米为单位锚在吻部。
// The broad swell is part of the hull. The enamel-coloured thin film
// and dimples use the same anchors in dev/plumefield35, never billboards.
import {abs,exp,smooth} from './base'
export const left=[
 [.096,-.093,.055,.044,.213,.0116],
 [.247,-.081,.071,.054,.417,.0145],
 [.429,-.037,.085,.058,.314,.0131],
 [.654,-.019,.097,.061,.175,.0127],
 [.852,-.003,.082,.054,.286,.0112],
 [1.041,.055,.063,.046,.57,.0076]
]
export const right=[
 [.107,-.104,.056,.041,-.094,.0105],
 [.245,-.092,.074,.049,.321,.0143],
 [.436,-.049,.079,.055,.361,.0128],
 [.639,-.025,.098,.063,.163,.0131],
 [.844,-.005,.077,.053,.297,.0104],
 [1.035,.049,.059,.044,.462,.0071]
]
export function plume(x,y,z){
 if(z<3.839||y<-.254||y>.208)return 0
 const p=abs(x)
 let height=0
 for(const [cx,cy,rx,ry,lean,h] of x<0?left:right){
    const u=p-cx,v=y-cy-u*lean
    if(abs(u)>rx*2.91||abs(v)>ry*3)continue
    const r=u*u/(rx*rx)+v*v/(ry*ry)
    height+=h*(1.2*exp(-r)-.2*exp(-.516*r))
 }
 return height*smooth(z,3.839,3.978)*smooth(y,-.254,-.185)*(1-smooth(y,.149,.208))
}
