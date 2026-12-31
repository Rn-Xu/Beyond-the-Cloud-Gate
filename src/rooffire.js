// Individual castings can be inspected and exported independently.
// Baked contact shadows are specific to each density of the relief.
import {Batch} from './base'
import {chiwen} from './chiwen'
import {patina} from './carvedshade'
import c0 from '../assets/crown0.skin'
import c1 from '../assets/crown1.skin'
import {xuanniao} from './xuanniao'
import c2 from '../assets/crown2.skin'
import c3 from '../assets/crown3.skin'
import c4 from '../assets/crown4.skin'
import {woodland,moonfox,ocean} from './roofkin'
const modes=[chiwen,xuanniao,woodland,moonfox,ocean]
const bake=[c0,c1,c2,c3,c4]
export function roofModel(kind,shaded=true){
 const levels=Array.from({length:4},(_,i)=>{
   const b=new Batch()
   modes[kind](b,i)
   return b
 })
 if(shaded)patina(bake[kind],levels.slice(0,3).map(b=>[b,0]),.985)
 return levels.map(b=>{
    const g=b.geo();g.computeBoundingBox()
    b.release()
    return g
 })
}
