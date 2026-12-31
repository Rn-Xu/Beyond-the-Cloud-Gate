import {T,PI,tau,half,cos,sin,hypot,sqrt,abs,clamp,min,max,lerp,smooth,rng,col,vec,surface,group,Batch,mesh,glow,tint,WHITE,PAVE,WOOD,STONE,MOSS} from './base'
import {pair,wire,gilt,turn,teal,bronze,malachite} from './craft'
import {floorSite,ledge} from './timber'
import {baseRock,cliff,tree,grass,crag} from './nature'
import {stoneShell,caveMouth} from './ironvault'
import {forgeIllumination} from './forgelight'
import {sunRoad} from './sunroad'
import {guildhall} from './hallbeams'
import {forgeCradle} from './starforging'
import {mines} from './starore'
import {quench} from './quench'
import {bronzeKiln} from './bronzekiln'
import {bladeside} from './strike'
import {penumbra} from './penumbra'
export const oreSite={x:27,y:8,z:-200,id:4,zh:'熔星剑庐',en:'Starfire Forge',r:13.65}
function opening(s){
 const {w,p,b,pad}=s
 const D=1.79
 b.cyl(0x73665d,0,.082,D,2.274,.054,2.25,PAVE,48)
 b.cyl(0x7e5844,0,.107,D,2.226,.014,2.228,0,48)
 b.cyl(0x84655a,0,.116,D,2.17,.024,2.16,PAVE,48)
 pad(0,.128,D,2.221,2.221,true)
 const ao=penumbra(p)
 for(let d of pair)ao.at(d*.239,.132,1.46+d*.098,.34,.526,.796,false,-.331*d)
 ao.at(0,.132,2.143,1.985,1.069,.834,true);ao.at(0,.133,1.618,3.61,2.294,.472)
 ao.at(0,.131,2.151,1.316,.651,.94,true)
 ao.finish()
 w.smith=bladeside(s)
}
export function ironHall(w){
 const s=floorSite(w,oreSite)
 stoneShell(s)
 caveMouth(s)
 guildhall(s)
 opening(s)
 w.smith.furnace=bronzeKiln(s)
 w.smith.wheel=quench(s)
 w.smith.veins=mines(s)
 forgeCradle(s)
 sunRoad(s)
 s.finish()
 forgeIllumination(s)
}
