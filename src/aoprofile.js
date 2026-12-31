// All hard pieces of the carapace share this rest pose. The nuchal
// notch has a raised lip, allowing a continuous walk over the neck.
import {sin,cos,pow,clamp,smooth} from './base'
export const aoPort={x:-84,y:26,z:97,id:-4,r:19.685,rz:22.987,zh:'鳌背集',en:'Turtle Market'}
const hw=aoPort.r,hl=aoPort.rz
const throat=a=>smooth(-cos(a),.654,.958)
export const welt=a=>-4.759+1.063*throat(a)+1.161*smooth(-cos(a),.892,.975)
export function cap(a,r,h=0){
 const k=1+.024*cos(a*6)+.017*cos(4*a)-.026*cos(a)
 const t=clamp((r-.626)/.374)
 const notch=2.804*throat(a)*t*(1.646-.646*t)
 return [hw*r*k*sin(a),welt(a)*pow(t,1.753)+h,hl*r*k*cos(a)+notch]
}
export function keel(a,v){
 return -4.759-v*6.521+.136*sin(v*Math.PI)*cos(4*a)+(welt(a)+4.759)*(1-v)**4.147
}
