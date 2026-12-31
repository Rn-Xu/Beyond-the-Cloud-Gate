// The four palace workshops face north. The machines are built after
// the ship, as the weaver uses the actual material of the large sail.
import {T,Batch,group,vec,PI,half,sin,cos,min,max,abs,clamp,smooth} from './base'
import {table,book,bookcase,carpet,scroll,teaSet,vessel} from './studio'
import {hanging} from './scrollwork'
import {pair,fine,gilt,teal,bronze,wire,flourish} from './craft'
import {plaque} from './insignia'
import {windInstrument} from './winddial'
import {sprouting} from './gardenpot'
import {kiteHouse} from './kiteshop'
import {loom} from './cloudloom'

const houses={
 highE:{label:'拂云斋',en:'Kite studio',theme:0x652536,booth:kiteHouse},
 highW:{label:'岁华圃',en:'Orchard',theme:0x383032,booth:sprouting},
 sideE:{label:'司风阁',en:'Wind hall',theme:0x0e3e5b,booth:windInstrument},
 sideW:{label:'织霞坊',en:'Loom',theme:0x87302c,booth:loom}
}
export function craftWing(s,x,y,z,W,D,key){
 const doc=houses[key]
 if(!doc)return false
 const {b,p,w}=s,H=.779,Z=z-D/2+.491
 const bench=group(p,x,y+H,Z)
 bench.name=doc.label
 const slot={s,p:bench,x,y,Z,W,D,name:key,doc}
 ;(w.desks??={})[key]=slot
 const span=W*.676
 b.frame(x,y,Z,0,()=>table(b,span,.679,H))
 // A tactile runner with a folded edge and a different family colour.
 fine(b,u=>u.frame(x,y+H,Z,0,()=>{
    const L=min(span-.156,3.916)
    u.box(doc.theme,0,.001,0,L,.003,.637)
    u.box(wire,0,.003,.299,L,.0029,.007)
    u.box(gilt,0,.003,-.297,L,.0029,.011)
    for(let d of pair)for(let i=0;i<=3;i++){
       u.box(i%2?teal:gilt,d*(L*.5-i*.008),.003,0,.006,.002,.632)
    }
 }))
 if(W>5){
    b.frame(x+W*.379,y,z+.27,-half,()=>bookcase(b,2.12,2.229,.535,331,0))
    b.frame(x-W*.37,y,z+.098,half,()=>bookcase(b,2.452,2.279,.496,713,1))
 }
 // The name faces the courtyard as well as the rider arriving upstairs.
 plaque(s,x,y+2.218,z+D*.5+.159,doc.label,1.175,.354)
 if(key==='sideW'){
    for(let d of pair)hanging(s,x+d*1.113,y+1.842,z-D*.5+.138,.554,0,d>0?'落霞入锦':'裁云作帆')
 }
 return true
}

export function fitStudios(w){
 for(let slot of Object.values(w.desks)){
    const {p,doc}=slot
    const obj=slot.machine=doc.booth(w,p,slot)
    const pos=p.getWorldPosition(vec())
    w.actors.push(({t,pos:eye})=>{
       p.visible=eye.distanceToSquared(pos)<(w.compact?14:22)**2
       if(p.visible)obj.play(t)
    })
 }
}
