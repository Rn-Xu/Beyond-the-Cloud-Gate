// The reef keeper is a complete articulated model. Pose accepts seconds,
// a local gaze target and the amount of the offering gesture.
import {T,vec,group,lit,WHITE,cos,sin,smooth} from './base'
import {palace} from './reefhouse'
import {spiral} from './murex'
import {pair} from './craft'
import {chela,steps} from './pincers'
import {crabFace} from './crustacean'

export function hermit(finish=null){
 const root=group(),body=group(root)
 root.name='驮灯螺君'
 const cuticle=finish||lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular:0x684744,shininess:39,emissive:0x391d11,emissiveIntensity:.069})
 const eyes=crabFace(body,cuticle),claws=pair.map(d=>chela(body,cuticle,d)),legs=steps(root,cuticle)
 const shell=spiral(body,cuticle),tower=palace(body,cuticle)
 const aim=vec()
 function pose(t,target=null,show=0,step=0,ground=null,carry=.762,cycle=t*4,flame=show){
    if(target)aim.copy(target)
    else aim.set(.31*sin(.943*t),.247,1.27)
    const h=.031*sin(1.718*t)+.056*show
    body.position.y=h
    eyes.pose(t,aim,show)
    for(let hand of claws)hand.pose(t,show,carry)
    legs.pose(t,cycle,step,ground,h)
    tower.pose(t,flame)
 }
 pose(0)
 return {root,pose,body,eyes,claws,legs,tower}
}
