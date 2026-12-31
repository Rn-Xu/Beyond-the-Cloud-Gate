import {T,PI,tau,sin,cos,abs,max,min,sqrt,clamp,smooth,lerp,col,vec,surface,WHITE,Batch,group} from './base'
import {sweep,ramp,side,pa,X,Y} from './carving'
import {turn,weld,pair} from './craft'
import {stamp,rib,metal,silver,smoke,slate,shadow,raven,ash,red,copper,night,wine,sea,jade,gilt,amber,fleck,tangerine,cabochon} from './anvilcraft'

const onyx=[0x211d29,0x2c2a3e,0x464657,0x777483],iron=[0x34303c,0x676278,0x968c93,0xb5ada2]
const dawn=[0x473d44,0x787588,0xaca7a5,0xe5dbc3,0xffeab7]
const pearl=[0x858292,0xa4a5b0,0xddd6ca,0xffefd5]
const gleam=[0x635a64,0xbbb5ad,0xffe8c7]
function mantle(b,section){
 const band=ramp(onyx),count=27
 const shade=(a,t,w)=>{
    let k=cos(a),from=lerp(-43,21,smooth(k,-.41,.061))+sin(a*4+.371)*4
    from+=57*smooth(k,.313,.874)-14*smooth(k,.96,1)
    const h=lerp(from,134,t),n=section(a,h)
    const rise=sin(.5*PI*t)**.552,thick=w*(.447+.561*sin(PI*t))+.98
    const x=n[0]+sin(a)*thick
    const z=n[2]+cos(a)*thick
    return [x,h+rise*(6.57+.54*w),z-17*rise]
 }
 const n=count*4,m=19
 b.add(weld(surface(n,m,(u,v)=>{
   const a=u*tau+.448*v-.31*v*v
   const f=.5-.5*cos(u*count*tau)
   const k=band(v,.686+.332*f+.166*cos(u*4*tau))
   return [...shade(a,v,4+5*f),u,v,k]
 }),n),WHITE)
 // Combed from the ridge of the temple toward the high knot.
 for(let i=0;i<count;i++){
    const a0=tau*(i+.307)/count
    const axis=[cos(a0),.002,-sin(a0)]
    const pts=Array.from({length:8},(_,j)=>{
      const v=j/7,q=.152*cos(a0+.32)*sin(v*PI)
      const p=shade(a0+.221*sin(v*PI)+.17*v+q,v,7+1.611*cos(i*4.61))
      if(j===0){p[1]-=1.6;p[0]*=.966;p[2]*=.972}
      return p
    })
    const s=1+.218*sin(i*2.237)
    sweep(b,pts,[.716,11.72,14.62*s,14.81*s,13.3,12.149,8.35,2.81],
       i%4===1?iron:onyx,.614,10,19,axis,.219,1)
    if(i%2===0||cos(a0)>.62)rib(b,pts.slice(1,6).map(([x,y,z])=>[x+5.76*sin(a0),y+3.3,z+5.77*cos(a0)]),
         [.08,1.743,2.16,1.32,.041],i%4?smoke:silver,axis,.48,5,12)
 }
 for(let d of pair){
    const lock=(path,r,tone,ratio=.58,n=20,tilt=.16)=>sweep(b,side(path,d),r,tone,ratio,11,n,X,d*tilt,1)
    // Start the forelocks in the hair line. The large ridges are moulded
    // along the skull, tapering in front of the crown.
    lock([[3,61,88],[19,81,92],[37,106,81],[54,129,47],[51,148,-13],[28,157,-51]],
       [1.11,17.71,22.11,19.73,15.234,1.1],d>0?iron:smoke,.654,24,.22)
    lock([[19,68,81],[34,78,92],[60,97,72],[71,115,29],[65,122,-28],[29,141,-61]],
       [2.6,16.84,19.65,18.67,14.56,.41],d>0?smoke:iron,.666,23,.49)
    lock([[50,65,69],[67,79,64],[86,91,33],[94,88,-11],[79,86,-74],[39,118,-95],[15,133,-63]],
       [.561,13.1,19.62,24.31,17.36,12.5,.064],iron,.678,27,-.571)
    lock([[71,30,49],[76,62,57],[92,71,23],[98,60,-21],[88,51,-79],[60,79,-109],[34,103,-114]],
       [1.136,15.6,19.84,21.44,23.38,17.71,.116],d>0?silver:smoke,.706,21,-.399)
    lock([[75,4.44,42],[80,37,48],[95,48,19],[97,41,-27],[96,38,-66],[90,47,-101],[72,78,-129]],
       [1.4,13.2,14.45,14.82,14.6,8.33,.104],smoke,.663,22,.47)
    // The tips turn forward at different lengths on each side.
    lock([[59,83,59],[76,60,59],[80,16,40],[76,-18,44],[74,-45,51],[80,-64,58]],
       [1.21,11.22,9.3,7.11,3.78,.131],silver,.61,21,.21)
    lock([[60,75,56],[71,53,71],[81,17,67],[79,-5,61],[81,-19,57]],
       [1.91,5.62,5.31,3.11,.18],d>0?smoke:pearl,.463)
    for(let k=0;k<3;k++){
       const x=79-12.477*k
       lock([[x,31,-35-14*k],[x+9,1,-44-15.3*k],[x+1,-39,-31-16*k],[x+4,-68,-39-15*k],[x+23-6*k,-88-11.47*k,-68-17*k],[x+29,-73-15*k,-86-14*k]],
          [1.71,17.76,19.53,16.71,8.217,.115],k?silver:iron,.871,21,-.293)
    }
 }
 // A swept-back widow's peak closes the parting below the crown.
 sweep(b,[[-3,63,82],[2,73,94],[12,94,95],[16,119,71],[14,139,30],[7,144,-17],[4,151,-31]],
    [.34,9.81,16.74,17.19,14.43,8.84,.067],iron,.677,13,28,X,-.323,1)
 sweep(b,[[4,69,88],[9,82,98],[18,96,99],[26,119,77],[25,132,58]],
    [1.121,3.721,4.884,3.492,.156],silver,.718,8,18,X,-.14,.46)
 // One stray lock dips below the comb rather than mirroring the two sides.
 sweep(b,[[-4,73,86],[-31,91,100],[-63,85,86],[-72,60,67],[-62,44,71],[-56,40,79],[-55,44,83]],
    [2.72,9.57,9.327,7.252,4.63,1.642,.194],iron,.552,10,27,X,-.45,1)
}
function topknot(b,m,tail){
 // Bound hair between two turned bronze stops, with the needle passing
 // through the high loop. The pin, bead and pommel share its centre line.
 const z=-47.1
 b.egg(0x44404f,0,151,z,39.48,37.9,41.92,0,23)
 turn(m,0,142,z,[[0,37.9,copper],[2,43.2,gilt],[5.36,43.7,amber],[7.83,41.46,gilt],
   [9,40.38,copper],[10,40.9,night],[22,38.111,sea],[25,39.334,gilt],[28,40.82,amber],[31,41.27,gilt],[33,38.81,copper],[34,34,copper]],36)
 for(let i=0;i<12;i++){
    const a=tau*i/12
    m.frame(39.826*sin(a),158,z+39.826*cos(a),a,b=>{
       b.box(i%3?gilt:amber,0,0,0,9.19,9.19,2.7,0,0,0,.785)
       if(i%3===0)b.box(tangerine,0,0,2,6.61,6.61,3.87,0,0,0,.785)
    })
 }
 b.egg(0x474352,0,191.752,z-6.26,47.94,34.59,44.27,0,25,-.26,0,.11)
 for(let i=0;i<13;i++){
    const a=tau*i/13,s=sin(a),c=cos(a),axis=[c,0,-s],t=[s,0,c]
    const q=[[32,174],[46,179],[49,198],[40,216],[20,226],[3,227]]
    sweep(b,q.map(([r,y],j)=>[r*s+(.497*cos(a*2)*j),y+3.07*sin(a+j),z+r*c-7+j*1.29]),
       [.39,9.48,12.33,12.1,8.81,.161],i%2?silver:iron,.663,8,16,axis,.166,1)
 }
 const p=[[-112,175,z+1.231],[94,201.31,z]]
 m.rod(gilt,p[0],p[1],1.12,5.469,0,10)
 m.rod(amber,[46,195.2,z],[63,197.5,z],8.72,7.74,0,9)
 m.ring(gilt,80,199.96,z,17.23,3.829,0,0,0,28,7)
 m.egg(jade,80,199.96,z,11.166,11.166,7.63,0,12)
 m.egg(fleck,75.23,204,z+6.41,1.871,2.59,1.26,0,6)
 rib(m,[[60,194,z],[77,186,z],[94,186,z],[109,193,z],[115,210,z],[109,217,z],[105,208,z]],
    [1.66,3.61,5.61,4.38,3.84,3.22,.836],metal,Y)
 cabochon(m,0,161,-5.05,.783,0xee4724)
 for(let d of pair){
    const pts=side([[14,178,-60],[37,158,-99],[63,107,-137],[67,38,-161],[51,-26,-141],[53,-63,-133],[73,-92,-136],[98,-96,-147]],d)
    sweep(tail,pts,[3.67,21.96,36.861,38.5,31.93,19.81,8.98,.094],smoke,.82,13,27,X,d*.84,1)
    rib(tail,side([[21,165,-75],[31,142,-132],[43,97,-183],[34,51,-199],[26,11,-185],[35,-22,-175],[64,-51,-189]],d),
       [3.53,7.641,13.436,13.8,10.341,4.689,.05],[wine,tangerine,red,0xfc7143],X,.136,8,26)
 }
}

function beard(b,goatee,cheek){
 for(let d of pair){
   const mane=(path,r,tone,ratio=.76,n=18,tilt=.24,axis=X)=>sweep(b,side(path,d),r,tone,ratio,11,n,axis,d*tilt,.913)
   // Sideburns join the beard at the cheek and under the ear.
   mane([[86,32,22],[80,3,34],[79,-31,34],[75,-59,39],[68,-82,39],[53,-111,60],[32,-139,78],[20,-157,95]],
        [10.1,12.69,13.33,15.83,19.42,17.46,13.85,.12],smoke,1.192,27,-.43)
   mane([[75,3,42],[73,-29,49],[66,-56,61],[64,-79,66],[50,-104,77],[35,-124,101],[31,-152,113]],
       [5.71,7.794,14.48,15.47,20.46,20.73,.088],silver,.83,24,.519)
   mane([[60,-36,60],[64,-53,65],[67,-77,71],[68,-94,76],[76,-111,84],[86,-116,93]],
       [1.1,8.74,10.67,9.97,4.89,.13],dawn,.68,19,-.118)
   for(let k=0;k<4;k++){
      const x=57.47-4.44*k,z=cheek(x,-57)
      const q=side([[x,-54-k*4,z],[x+2,-75-k*3,z+4.74],[x+4,-98-k*4,z+11],[x+6-k*6,-118-k*3,z+14],[x+10-k*9,-128-k*10,z+22],[x+9-k*10,-127-k*12,z+31]],d)
      sweep(b,q,[.67,7.11,9.863,8.51,4.381,.186],[iron,smoke,silver,pearl][k],.75,8,18,X,.4*d,.742)
   }
   mane([[35,-61.16,91.62],[43,-74.66,91.13],[50,-81.38,86.11],[55,-86.547,87.339],[60.74,-86.113,88.391]],
     [1.12,5.472,5.345,3.178,.16],dawn,.654,18,-.29)
   mane([[27,-80.12,92.87],[31,-87.166,97.31],[37,-94.81,98.97],[43,-103.21,105.952],[49,-112.31,118.14]],
     [.11,6.266,6.811,3.761,.117],silver,.721)
   mane([[23,-84.16,89.119],[21,-91.566,98.541],[25,-101.7,108.31],[30,-116.911,113.381],[30,-126.71,117.672],[27,-134.66,125.37]],
      [1.13,7.234,7.33,5.411,3.813,.119],pearl,.792)
   // A parted moustache, with a real gap above the lip line.
   mane([[1,-55.61,100.2],[9.416,-58.69,104.64],[25.91,-62.43,101.33],[40.78,-63.48,94.695],
      [53.66,-62.74,95.189],[66.98,-56.844,101.313],[73.715,-48.61,111.647]],
      [1.381,5.961,7.241,7.119,5.23,2.991,.145],dawn,.837,23,.173,Y)
   mane([[7,-57.36,101.361],[24.81,-58.712,103.7],[43.12,-61.347,96.349],[56.611,-57.268,96.99],[64.82,-50.791,103.44]],
      [.92,3.01,3.24,1.74,.032],pearl,.84,18,.042,Y)
   mane([[16.324,-64.711,98.311],[32,-64.34,98.47],[40,-73,98.341],[47.561,-91.36,100.914],[62.37,-108.237,111.788],[74.37,-108.78,121.821]],
      [1.66,4.566,6.88,5.664,2.288,.114],silver,.79,19,-.36)
   for(let i=0;i<2;i++){
      const o=side([[8,-91.34,95.661],[18,-103.47,98.446],[24,-117.671,98.951],[21,-137.448,97.718],[20,-160,104.7],[16,-197.67,126],[24,-214,137]],d)
      sweep(goatee,o.map(([x,y,z],j)=>[x*(1+i*.574),y+3.12*i*j,z-7.111*i]),[3.11,10.642,17.611,17.632,12.624,6.735,.112],i?smoke:dawn,.972,11,27,X,.166,.897)
   }
 }
 sweep(goatee,[[0,-92,65],[0,-114,76.21],[0,-143,89.227],[0,-158,102.414],[0,-189.25,106],[4,-206,127]],
    [21.18,34.61,31.891,24,12.18,.14],[0x625361,0x737083,0xa39fa7,0xb7afa4],.824,13,17,X,0,1)
 sweep(goatee,[[0,-82.781,96.313],[0,-92.547,102.186],[0,-106.743,102.686],[0,-126.543,104.874],
    [-1,-146.728,113.48],[1,-179.37,121.38],[-1,-210.23,138.194],[-12,-231.287,141.671]],
    [3.067,13.091,15.342,22.855,17.43,12.34,6.68,.133],dawn,.637,15,25,X,.41,1)
 for(let d of pair){
    sweep(goatee,side([[6,-91.161,102],[15,-100.513,105.413],[17,-128.223,112.88],[12,-159.357,117.112],[9.131,-173.38,129.413],[11.885,-183.27,137.117]],d),
     [.26,4.36,6.24,5.413,2.976,.116],pearl,.863,8,17,X,-d*.319,1)
 }
}
export function forgeLocks(root,jaw,cheek,kit,section){
 const b=new Batch(),goatee=new Batch(),m=new Batch(),tail=new Batch()
 mantle(b,section);topknot(b,m,tail);beard(b,goatee,cheek)
 const chin=group(jaw,0,-112,89),ribbon=group(root,0,159,-103)
 stamp(root,b,kit.fiber,'云鬓 · 霜髭')
 stamp(root,m,kit.metal,'鎏冠 · 贯髻长簪')
 const rope=stamp(ribbon,tail,kit.fiber,'绛绫发带')
 const end=stamp(chin,goatee,kit.fiber,'三缕银髯')
 rope.position.copy(ribbon.position).negate()
 end.position.copy(chin.position).negate()
 function pose(t,hit,talk){
    chin.rotation.set(.036*sin(1.747*t)+.087*hit+.047*cos(t*11)*talk,0,.019*cos(t*1.265))
    ribbon.rotation.set(.023*cos(t*2.374)-.063*hit,.012*sin(t*1.891),.032*sin(t*2.122))
 }
 return {chin,ribbon,pose}
}
