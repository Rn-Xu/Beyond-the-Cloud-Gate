// Distance in metres from the last lotus. Orientation is continuous both
// when arriving and when bowing. Only the animal moves, never the view.
import {PI,sin,cos,max,min,clamp,smooth,lerp,vec} from './base'
const waypoints=[
 // time     x       y       z       yaw     pitch   bank
 [0,     -14.726,-29.519,-28.416, .64,-.627,-.115],
 [1.281, -10.671,-13.713,-22.827, .739,-.652,-.068],
 [2.414, -5.886, -2.345,-16.128, .667,-.559,.095],
 [3.544, -.814,  2.001,-10.934, .691,-.227,.161],
 [4.79,   2.514,  1.986, -8.223, .113,.069,.192],
 [5.761,  2.995,  1.222, -7.421,-.341,.154,.124],
 [6.838,  2.628,   .391, -6.996,-.635,.076,.042],
 [8.217,  2.364,   .193, -6.782,-.774,-.041,-.038],
 [10.81,  2.231,   .262, -6.738,-.738,-.03,-.017]]
function sample(t,k){
 let i=0
 while(i<waypoints.length-2&&waypoints[i+1][0]<t)i++
 const a=waypoints[max(i-1,0)],b=waypoints[i],c=waypoints[i+1],e=waypoints[min(waypoints.length-1,i+2)]
 const h=c[0]-b[0],v=clamp((t-b[0])/h)
 const m=(c[k]-a[k])/(c[0]-a[0]),n=c===e?0:(e[k]-b[k])/(e[0]-b[0])
 return lerp(b[k],c[k],v*v*(3-2*v))+v*(1-v)*h*(m*(1-v)-n*v)
}
export function arrival(o,base,age,exchange=-1){
 const swell=sin(age*1.589+.221),dive=smooth(exchange,.039,1.691)
 const low=smooth(exchange,5.329,7.182)
 const rise=smooth(exchange,6.67,9.281)
 const out=smooth(exchange,8.869,12.543)
 const hang=smooth(age,3.41,6.717)
 const nod=.319*sin(PI*dive)
 const pitch=lerp(sample(age,5),.564,dive)+.0181*swell*hang-.038*nod-.783*low+.197*rise+.13*out
 const yaw=lerp(sample(age,4),-.094,dive)+.035*cos(age*.736)*hang-.262*low-1.043*rise+.218*out
 const bank=lerp(sample(age,6),0,dive)+.0255*sin(age*1.341+.882)*hang-.22*low+.173*rise+.071*out
 const X=lerp(sample(age,1),.472,dive)+.083*cos(age*.818)*hang+.165*low+1.939*rise-1.817*out
 const Y=lerp(sample(age,2),.773,dive)+swell*.119*hang+.104*nod-.943*low+.667*rise+.256*out
 const Z=lerp(sample(age,3),-7.233,dive)+.049*sin(age*1.243)*hang-1.117*low-1.891*rise+.253*out
 o.position.set(X,Y,Z).add(base)
 o.rotation.set(pitch,yaw,bank,'YXZ')
 o.scale.setScalar(smooth(age,0,1.494))
}
export function vanish(o,gone,time){
 const k=smooth(time,.02,4.07),slip=smooth(time,0,2.362)
 o.position.copy(gone.pos)
 const turn=gone.yaw-1.182*slip
 o.position.x+=sin(turn)*slip*(3.1+7.51*k)
 o.position.y+=.621*sin(PI*slip)-k*k*21.74
 o.position.z+=-4.261*slip-12.23*k
 o.rotation.set(gone.pitch+.769*k,turn,gone.bank-.331*sin(Math.PI*slip),'YXZ')
 o.scale.setScalar(gone.scale*(1-smooth(time,2.11,4.03)))
}
