// Shared profile used at build time for the ceramic cast and in the game
// for the raised neck band. Keep the cloth against both sizes of the body.
import {cos,sin,smooth,clamp,max} from './base'
import {pa} from './carving'
const Xr=[.153,.311,.34,.358,.369,.352,.327,.306,.264,.226,.193,.178,.061]
const front=[.052,.187,.25,.281,.304,.318,.322,.319,.304,.281,.258,.242,.171]
const rear=[-.305,-.449,-.484,-.513,-.496,-.46,-.416,-.354,-.299,-.231,-.123,-.054,.047]
export function nape(y){
   const u=clamp(y/.955)
   const nose=pa(front,u),back=pa(rear,u)
   return [pa(Xr,u),.5*(nose-back),.5*(nose+back)]
}
export function hull(a,y,r=0){
   const [X,Z,center]=nape(y),s=sin(a),k=cos(a)
   const h=smooth(y,.13,.27)*(1-smooth(y,.461,.583))
   const w=h*(.006*cos(12*a)*max(0,k)+.01*sin(9*a+.37*cos(y*24))*max(0,-k))
   const x=s*(X+r+w),z=center+k*(Z+r+w)
   return [x,y,z]
}
