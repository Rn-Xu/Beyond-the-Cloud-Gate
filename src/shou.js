import {carvePull} from './taotie'
import {patina} from './carvedshade'
import cast from '../assets/knocker.skin'
import small from '../assets/knockerLite.skin'

export function beastPull(b,x,y,side,compact){
 const n=b.n
 const arcs=carvePull(b,x,y,side,compact)
 patina(compact?small:cast,[[b,n]],1.128)
 return arcs
}
