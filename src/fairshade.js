import {aoPort as bay} from './aoprofile'
import {max,abs} from './base'

// Horizontal sections inside the closed carrier. The lip near the neck
// is asymmetric. Stay inside both polygonal shells (see shellscreen35).
export const slates=[
 [bay.y-.052,11.91,13.98],
 [bay.y-1.07,14.84,16.66],
 [bay.y-2.29,16.53,18.44]
]
export function undershell(w,view){
 let on=false,hits=0
 function update(){
    hits=0;on=false
    const p=view.center,boat=w.ao
    if((__DEBUG__&&w.disableFairScreen)||!boat?.parent.visible||!boat.base.visible||
       !view.count||view.count>2||p.y>bay.y+12||
       abs(p.x-bay.x)>21||abs(p.z-bay.z)>25)return
    for(let i=0;i<view.count;i++)if(view.positions[i].y<bay.y+.173)return
    on=true
 }
 function hidden(box){
    const lo=box.min,hi=box.max
    if(!on||hi.y>=slates[0][0]-.037)return false
    // Project each horizontal face. The maxima of x and z occur together
    // at a corner. Convexity covers all intermediate sections. Do not
    // share an eye's result in stereo.
    for(let k=0;k<slates.length;k++){
       const plate=slates[k],h=plate[0]
       if(hi.y>=h-.037)break
       let whole=true
       for(let i=0;i<view.count&&whole;i++){
          const p=view.positions[i],sx=p.x-bay.x,sz=p.z-bay.z
          for(let q=0;q<2;q++){
             const t=(p.y-h)/(p.y-(q?hi.y:lo.y))
             const x=max(abs(sx+(hi.x-p.x)*t),abs(sx+(lo.x-p.x)*t))/plate[1]
             const z=max(abs(sz+(hi.z-p.z)*t),abs(sz+(lo.z-p.z)*t))/plate[2]
             if(x*x+z*z>=.999){whole=false;break}
          }
       }
       if(whole){hits++;return true}
    }
    return false
 }
 const sample={update,hidden,get active(){return on},get hits(){return hits}}
 if(__DEBUG__)w.marketScreen=sample
 return sample
}
