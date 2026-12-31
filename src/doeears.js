import {T,PI,tau,abs,sqrt,hypot,sin,cos,min,max,exp,lerp,clamp,smooth,group,vec,col,surface,mesh,lit,Batch,WHITE,rng} from './base'
import {halo,stamp} from './anvilcraft'
import {ramp,pa,sweep,side,X,Y} from './carving'
import {pair,weld} from './craft'
import {snow,cream,biscuit,sandal,walnut,dark,ink,night,deep,fern,leaf,haze,frost,azure,iris,brass,gold,champagne,pale} from './doecoat'

// The forward and rear ear surfaces have different depth profiles. A
// scapha rolls into the hollow and a fluted outer lip turns back to it.
function wing(d,a,y,k){
 const span=pa([21,32,42,51,54,53,47,36,21,7,.1],y)
 const x=span*sin(a)
 const f=max(0,cos(a)),back=max(0,-cos(a))
 const hollow=smooth(y,.05,.5)*(1-smooth(y,.71,.976))
 const ridge=exp(-(((abs(x)/span-.868)*8.69)**2))
 const lip=22*f*(.78+.743*(1-y))+(ridge*8.33*f**.21-38*f**3.21)*hollow
 const base=14-28*y+4*sin(y*6.3)
 const z=base+lip-back*pa([30,36,32,25,16,.1],y)
 return [d*(x+sin(PI*y)*19+y**6*(-24)),y*229+4.6*sin(PI*y)*sin(a),z]
}
export function velvetEars(head,palette){
 const choices=[],bloom=col(0xdf8c73),pink=col(0xffc094),paleFur=col(snow),light=col(frost),darkFur=col(night)
 for(const d of pair){
    const root=group(head,d*77,44,-75),b=new Batch(),mist=new Batch()
    const g=surface(44,32,(u,v)=>{
        const a=tau*u,q=cos(a),h=smooth(v,.033,.436)*(1-smooth(v,.806,.978))
        const tone=paleFur.clone().lerp(light,smooth(v,.13,.59))
        if(q<0)tone.lerp(darkFur,smooth(v,.02,1)*.746)
        if(q>0)tone.lerp(pink,h*.914*smooth(q,.17,.65)).lerp(bloom,h*.798*smooth(q,.517,.769))
        tone.lerp(darkFur,smooth(v,.809,.957+sin(6*a)*.027))
        const p=wing(d,a,v)
        const end=smooth(v,.971,1)
        p[1]=lerp(p[1],227.94,end)
        p[2]=lerp(p[2],-13.6,end)
        return [...p,u,v,tone]
    },d<0)
    b.add(weld(g,44),WHITE)
    for(let j of [-1,1]){
       const path=Array.from({length:11},(_,i)=>wing(d,j*1.053,.117+.0847*i))
       sweep(b,path,[3.6,6.6,7.1,7.36,5.37,3.74,.04],[biscuit,snow,frost,snow,leaf,night],.917,8,22,X)
       const stem=[wing(d,j*.74,.154),wing(d,j*.74,.263),wing(d,j*.654,.387),wing(d,j*.58,.512),wing(d,j*.77,.689)]
       sweep(b,stem,[1.15,4.3,5.8,4.7,.1],[sandal,biscuit,cream,snow],.723,7,12,X)
       for(let k=0;k<6;k++){
          const y=.088+.041*k+Math.abs(j+d)*.047
          const p=wing(d,j*.788,y),r=wing(d,j*.94,y+.137)
          sweep(mist,[p,[p[0]*.846,p[1]+17,p[2]+6],[r[0]*.759,r[1],r[2]+14],[r[0]*.586,r[1]+19,r[2]+14+k*2]],
           [1.96,5.03-.32*k,2.21,.03],[biscuit,cream,frost],.412,6,8,X,.166*j,.64)
       }
    }
    stamp(root,b,palette.skin,'耳廓与内耳')
    stamp(root,mist,palette.fiber,'耳缘细绒')
    choices.push({d,root})
 }
 return function(t,focus,surprise,relax=0){
    for(let {d,root} of choices){
       const v=(t+2.791*d+18)%6.331
       const flick=.69*smooth(v,.041,.156)*(1-smooth(v,.17,.462))
       root.rotation.set(-.439+flick*.274+.071*sin(t*1.73+2*d)-.3*surprise,
         d*(.206+flick+.049*sin(t*.839+d)-.191*surprise)+focus*.39,
         -d*(1.024+.079*sin(t*1.27+d)+flick*.545-.216*surprise+.367*relax),'YXZ')
    }
 }
}
