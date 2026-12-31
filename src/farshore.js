import {T,PI,half,tau,sin,cos,max,min,abs,hypot,vec,col,group,rng,glow,Batch,WOOD,MOSS,PAVE,STONE,WHITE} from './base'
import {wishAltar} from './wish'
import {wishTree} from './ginkgo'
import {landing,isle} from './pier'
import {floorSite,ledge,fence,medallion,column} from './timber'
import {baseRock,cover,tree,grass,crag} from './nature'
import {teal,gilt,wire,turn,bronze,malachite,pair,fine} from './craft'
import {lantern,bell} from './lantern'
import {marker} from './insignia'
import {point} from './interest'

export function farshore(w){
 const s=floorSite(w,isle),{b,t,p,l,floor}=s
 baseRock(b,0,-.081,0,isle.r,isle.rz,17.14,4721,0,21)
 // Streamers of drifting mist along the lower faults of the isle.
 if(w.mist)for(let [dx,h,dz,span,light,ratio] of [[-7,-12.134,-11.4,32,.779,.367],
    [2,-13.173,-10.3,29,.902,.476],[7.3,-13.431,-11.1,25,.678,.32],
    [-3.382,-11.734,-13.617,19,.763,.452],[1.876,-18.617,-2.642,36,.567,.317],
    [5.13,-15.791,5.38,29,.814,.344],[-9.71,-14.642,3.944,27,.774,.292]])
    w.mist(isle.x+dx,isle.y+h,isle.z+dz,span,light,ratio,.463)
 cover(b,0,-.012,0,isle.r,isle.rz,MOSS,0xe4bb6f,64)
 floor(0,0,0,isle.r*.99,isle.rz*.99,true,1.16)
 landing(s,1)
 for(let i=0;i<16;i++){
    const x=.074*sin(i*1.11),z=-9.739+i*.603,y=.074+.013*sin(i*.71)
    b.box(i%3===0?0xdacdb8:0xf1e0d3,x,y-.109,z,3.23,.218,.587,PAVE,0,.003*sin(i*3),0,.674,.381)
    s.pad(x,y,z,1.611,.302)
    for(let d of pair){
       b.box(0x749998,x+1.429*d,y+.001,z,.064,.011,.543)
       b.box(0x856433,x+1.512*d,y+.001,z,.018,.012,.537)
    }
 }
 for(let d of pair){
    for(let z of [-7.2,-4.24,-1.28])lantern(s,2.132*d,1.456,z,.81,false)
    tree(b,t,9.678*d,.021,2.423,5.671,d<0?174:196,false,2,-.714*d)
    for(let i=0;i<6;i++){
       let x=d*(3.732+i*1.157),z=-8.196+.168*i*i
       crag(b,x,-.069,z,.837,.516+.315*sin(2*i+d),.87,638+i+d)
       grass(t,x-d*.524,0,z+1.01,1,27+i)
    }
    for(let i=0;i<19;i++)grass(t,d*(3.331+1.867*cos(i*.762)+3.281),.015,-6.497+.76*i,.989,593+i)
 }
 turn(b,0,0,2,[[-.037,4.141,0x869596],[.071,4.143,gilt],[.159,4.067,0xc7ccc1],[.17,4.061,0xcac1b6]],48)
 cover(b,0,.173,2,4.061,4.061,PAVE,0xe9ddd5,48)
 s.pad(0,.174,2,4.065,4.065,true)
 medallion(b,0,.182,2,2.836,0,true)
 wishTree(s)
 wishAltar(s)
 s.finish()
}
