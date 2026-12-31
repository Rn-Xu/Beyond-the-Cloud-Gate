import {T,PI,tau,cos,sin,abs,lerp,max,min,smooth,rng,group,Batch,vec,col,WHITE} from './base'
import {stamp} from './anvilcraft'
import {sweep,ramp,pa,plume,side,X,Y} from './carving'
import {pair} from './craft'
import {snow,cream,biscuit,sandal,walnut,dark,ink,night,deep,fern,leaf,haze,frost,azure,iris,brass,gold,champagne,pale} from './doecoat'
const paleLocks=[0x8ab9ad,haze,frost,snow,cream]
const tips=[0x38897e,leaf,0xaff3d5,cream,champagne]
const tealLocks=[night,deep,fern,leaf,frost]
function plumeTail(rig,palette){
 const root=group(rig.hip,0,137,-217),b=new Batch()
 root.name='霜尾'
 for(let i=-3;i<=3;i++){
    const f=i/3
    const path=[[24*f,3,-4],[58*f,31,-91],[65*f,11,-182+41*f*f],[56*f,-69+37*f*f,-261+66*f*f],
       [21*f,-146+52*f*f,-325+83*f*f],[16*f,-163+19*f,-411+143*f*f]]
    plume(b,path,42,abs(f)<.6?tips:paleLocks,X,f*.33,21,1.07,9)
    const lower=path.map(([x,y,z],j)=>[x,y-9-58*sin(PI*j/5),z*.87])
    plume(b,lower,46,abs(f)<.5?[haze,snow,frost,snow]:paleLocks,X,f*.229,18,.931,9)
 }
 for(let d of pair){
    for(let i=0;i<3;i++){
       const q=i/2
       const stem=side([[34,24,-18],[68+14*q,32+14*q,-81],[97+5*q,-7+38*q,-152+12*q],
         [81,-62+46*q,-235],[54,-116+72*q,-269],[25,-117+21*q,-361]],d)
       plume(b,stem,23.1,i%2===0?paleLocks:tealLocks,Y,q*.81,17,.52,8)
    }
 }
 stamp(root,b,palette.fiber,'尾绒')
 return root
}
export function flow(rig,palette){
 const tail=plumeTail(rig,palette)
 const veil=new Batch()
 const rnd=rng(76245)
 const anchors=[]
 // Distribute ends unevenly. A guard lock peels off each ribbon at
 // mid length. Both share an anchor so no filament can drift free.
 const dew=[0xb1c9ad,0xc1d8b9,0xd3ebcd,0xffedbd,0xffe6a0]
 const under=[0xa1b392,0xb1ccac,0xbde2c6,0xeaf6d5,0xffefcf]
 const sea=[0x2c7272,0x61ac94,0xa0d2b8,0xffedad,0xffe6a5]
 const high=[0x224252,0x16646b,0x2a9c8d,0x8dd7b3,0xf5f2cd]
 const mist=[0x3a8984,0x7dbaa5,0xaff0c9,0xb2e5c6,0xf6f4db]
 const winter=[0xc4cfa6,0xdbd4b2,0xece9bb,0xf9eabf,0xffefcc]
 function lock(path,w,hue,axis,twist,thickness,kind,sign,id){
    const base=vec(...path[0]),bone=new T.Bone()
    bone.position.copy(base)
    bone.name='鬃束 '+anchors.length
    rig.skin.parent.add(bone)
    const ids=new Uint16Array(4),weights=new Float32Array(4)
    rig.insert(base.x,base.y,base.z,ids,weights,0)
    const tip=new T.Bone()
    tip.name='鬃梢 '+anchors.length
    const span=new T.CatmullRomCurve3(path.map(a=>vec(...a)),false,'catmullrom',.49)
    tip.position.copy(span.getPoint(.391)).sub(base)
    bone.add(tip)
    anchors.push({bone,tip,base,ids,weights,phase:rnd(-.584,.667),kind})
    const geom=(batch,fn)=>{
       const start=batch.n
       fn(batch)
       ;(batch.cluster??=[]).push([start,batch.n,anchors.length-1])
    }
    const gilded=(kind===1&&id%11===6)||(kind===0&&id===4)
    const ramp0=ramp(gilded?[0x348674,0x8cb187,0xe7d091,0xf6d890,0xfff5c7]:hue)
    const a=rnd(0,6.28),spread=rnd(.766,1.027)
    geom(veil,b=>{
       const widths=[.162,.714,1.0,spread,.573,.346,.111,.0001].map(t=>t*w)
       sweep(b,path,widths,(t,x,y)=>ramp0(t,(.846+.174*t)*(.945+.087*x+.062*sin(12*x+t*1.47+a))),thickness,10,20,axis,twist,.44)
       // Narrow, tapering wisps overlap at different offsets and curl
       // away at the tip. No wide parallel forks along the silhouette.
       const L=path.length-1
       for(let i=0;i<(kind===2?1:2);i++){
          const edge=i?-1:1
          const k=.768+rnd(-.16,.061),q=rnd(-.238,.217),arc=rnd(.324,.708)
          const tuft=path.map(([x,y,z],j)=>{
             const t=j/L,h=sin(PI*t),sm=smooth(t,.439,1)
             const width=(h*k+sm*arc)*edge*w
             const rudder=h*(.724+.34*sin(t*4.317+a))+.26*sm
             const X=(kind===0?width:.65*thickness*w*rudder*sign+q*width)
             const Y=(kind===0?(.55*h+sm*.27)*w:width*.886)
             return [x+X,y+Y,z+(kind===2?-.24:-.43)*width-12.4*sm*edge]
          })
          const c=(t,x,y)=>ramp0(Math.min(1,t*(1.044+.048*edge)),(.956+.182*t)*(.961+.073*x))
          sweep(b,tuft,[.12,.18,.244,.321,.153,.066,.0001].map(t=>t*w),c,rnd(.487,.776),6,14,axis,twist*.782,.23)
       }
    })

 }
 const baseY=[1881,1830,1772,1709,1645,1578,1513,1461,1413]
 const baseZ=[786,738,678,621,577,533,504,462,411]
 const branch=(k,y=0,z=0)=>[pa(baseY,k)+y,pa(baseZ,k)+z]
 function seat(x,y,z){
    // Make the high roots terminate *inside* the occiput. It swings
    // further than the first cervical joint when the neck is lowered.
    if(y>1780)return [x*.741,y,Math.max(z,895-18*smooth(y,1810,1883))]
    return [x*.821,y,Math.max(z,pa([456,537,569,642,716,769],(y-1422)/358))]
 }
 for(let i=0;i<10;i++){
    const g=[0,.092,.197,.299,.378,.51,.627,.743,.858,.956][i]
    const H=(.916+.362*sin(PI*g))*[.936,1.107,.934,1.122,1.056,.827,1.141,1.00,.914,.86][i]
    const rise=cos(7.72*g+.931)*22,drift=26.131*sin(6.26*g+.831)
    const path=[
       seat(0,...branch(g,-21,25)),[-drift*.331,...branch(g,4,-34)],
       [drift*.177,...branch(g,13+rise*.42,-98*H)],
       [drift*.736,...branch(g,-4+rise,-177*H)],
       [drift*.958,...branch(g,-36+.86*rise,-231*H)],
       [drift*.708,...branch(g,-44+.41*rise,-292*H)],
       [drift*.381,...branch(g,-18+rise*.632+rnd(-16,16),-316*H)]
    ]
    lock(path,rnd(38,52)*H,[mist,high,sea,mist,sea,high,high,mist,high,sea][i],X,rnd(-.261,.297),rnd(.659,.86),0,0,i)
 }
 for(let d of pair){
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){
       const g=(i+.48*j+rnd(-.118,.121))/9.022
       const H=(.881+.214*sin(g*PI))*(j?.844:1.091)*rnd(.851,1.127)
       const x=pa([48,64,81,108,105],g)
       const span=12+j*35,drop=rnd(-21,35)+22*sin(g*9.793+d*.41),curl=rnd(-18,28)
       const bias=i%3===2?.831:1
       const path=side([seat(x-21,...branch(g,-15,65+span)),
         [x+2,...branch(g,11,31+span)],
         [x+21,...branch(g,9+drop*.42,-36*H+span)],
         [x+28,...branch(g,-4+drop*.664,-110*H+span)],
         [x+18+curl*.419,...branch(g,-50+drop,-184*H+span)],
         [x-4+curl*.816,...branch(g,-87+drop*.811,-246*H+span)],
         [max(28,x-29+curl),...branch(g,-89+drop*.873+rnd(-15,24),-295*H+span)]],d)
       const hue=j?(i===0||i===4||i===5?under:dew):[under,dew,mist,sea,dew,under,mist,sea,under][i]
       lock(path,(j?rnd(31,48):rnd(29,45))*bias,hue,Y,-d*rnd(.21,.789),rnd(.444,.695),1,d,i+9*j)
    }
    for(let i=0;i<6;i++){
       const q=i/5,y=1858-49*i+rnd(-9,11)
       const a=65+61*q,z=844-148*q,t=rnd(.82,1.224)
       const p=side([seat(a*.723,y,z+25),[a+9,y-18,z-47],[a+17,y-47,z-97*t],
          [a+21,y-92,z-151*t],[a+7,y-133+15*q,z-202*t],[a-11,y-137+17*q+rnd(-16,20),z-227*t-31*q]],d)
       lock(p,rnd(17,28)+9*q,[winter,under,dew,under,mist,under][i],Y,-d*rnd(.33,.677),.558,2,d,i)
    }
 }
 const root=rig.skin.parent
 root.updateMatrixWorld(true)
 const set=new T.Skeleton(anchors.flatMap(a=>[a.bone,a.tip]))
 function expose(batch,mat,name){
    const geometry=batch.geo(),n=geometry.attributes.position.count
    const ids=new Uint16Array(n*4),weight=new Float32Array(n*4)
    for(const [lo,hi,id] of batch.cluster)for(let i=lo;i<hi;i++){
       const h=smooth(geometry.attributes.uv.getY(i),.203,.909)
       ids[4*i]=2*id;weight[4*i]=1-h
       ids[4*i+1]=2*id+1;weight[4*i+1]=h
    }
    geometry.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
    geometry.setAttribute('skinWeight',new T.BufferAttribute(weight,4))
    const locks=new T.SkinnedMesh(geometry,mat)
    root.add(locks);locks.name=name;locks.frustumCulled=false
    locks.bind(set);batch.release()
    return locks
 }
 const nape=expose(veil,palette.fiber,'流云鬃')
 const Q=vec(),angles=new T.Euler(0,0,0,'ZYX')
 return {nape,tail,anchors,pose(t,state){
    const down=smooth(state.feed||0,0,1)
    const air=smooth(state.speed||0,.17,2.837)
    for(let i=0;i<anchors.length;i++){
       const {bone,tip,base,ids,weights,phase,kind}=anchors[i]
       bone.position.setScalar(0)
       let total=0
       for(let k=0;k<4;k++){
          const m=weights[k]
          if(m<=0)continue
          const B=rig.bones[ids[k]]
          Q.subVectors(base,B.base).applyQuaternion(B.quaternion).add(B.position)
          bone.position.addScaledVector(Q,m)
          total+=m
          if(total===m)bone.quaternion.copy(B.quaternion)
          else bone.quaternion.slerp(B.quaternion,m/total)
       }
       angles.setFromQuaternion(bone.quaternion,'ZYX')
       const wave=sin(t*2.771+base.y*.0097+base.z*.0037+phase*.61)
       const v=sin(t*3.5+base.y*.0083+phase)
       angles.x=angles.x*(1-(.431+.315*(1-smooth(base.y,1417,1667)))*down)+(.035+.055*air)*wave
       angles.x+=down*(i<10?.324:.236)*smooth(base.y,1375,1642)
       if(i<10)angles.x+=.091*down
       angles.y+=v*(.048+.103*air)*(kind===2?.527:1)
       angles.z+=.029*sin(3.067*t+phase+.017*base.y)*(1+.41*air)
       bone.quaternion.setFromEuler(angles)
       const b=sin(t*3.41+base.y*.0123-1.134+phase*.617)
       const flutter=.71*b+.29*cos(t*4.32+phase+.016*base.y)
       const weight=kind===0?1.081:kind===1?.818:.376
       tip.rotation.set((.077+.117*air)*flutter-.115*(1-air)-down*weight*(.706+.063*wave),
          .081*wave+.079*air*v,.089*wave+.045*b,'XYZ')
    }
    const swish=smooth(sin(t*.816+1.344),.467,.975)
    const high=state.alert||0,walk=smooth(state.speed||0,.4,2.786)
    tail.rotation.set(-.462+.119*sin(t*1.541)+.212*walk+.551*high+.155*swish,
       .061*sin(t*.84)+.422*swish*sin(t*9.231),.071*cos(t*1.617))
 }}
}
