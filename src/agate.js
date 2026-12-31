// Weathered ledges. A common profile is interrupted by bedding seams,
// chipped corners, broad worn faces and shallow channels. Top triangles
// are usable as actual ground, including the stones in the shallows.
import {T,vec,PI,tau,abs,cos,sin,hypot,sqrt,pow,lerp,min,max,clamp,smooth,col,tint,surface,rng,WHITE,Batch,STONE} from './base'
import {weld} from './craft'
import {spring,walkmesh} from './valleystone'
const granite=[0x98a3a0,0xc4b6a4,0x797f81,0x92847d,0xaeb49d,0x6f7f7d,0x9ea3a0]
const course=[
 [0,.312],[.044,.796],[.187,1],[.328,.921],[.472,.997],[.646,.936],[.703,.883],[.734,.747],[.786,.852],[.913,.798],[.967,.627],[.989,.428],[1,.19],[1.001,0]]
const low=[
 [0,.374],[.176,.936],[.422,1],[.68,.945],[.814,.854],[.918,.73],[.98,.417],[1,0]]
const cap=[
 [0,.447],[.115,.816],[.311,.961],[.577,.914],[.714,.991],[.874,.957],[.969,.833],[.983,.522],[1,.144],[1,0]]
function chip(q,a,p){
 return q>0?pow(q,p):-pow(-q,p)
}
export function agate(b,x,top,z,rx,rz,depth,seed,kind=0,azimuth=0,moss=1,color=null){
 const roll=rng(seed*107+17)
 const p=kind===1?low:kind===2?cap:course,N=kind===1?13:23
 const phase=roll(-PI,PI),lean=roll(-.147,.199),slant=roll(-.13,.167)
 const c=cos(azimuth),s=sin(azimuth)
 const power=roll(.602,.932)
 const amp=clamp(min(rx,rz)/depth,.044,1)
 const stride=roll(-.137,.108)
 const rh=color??granite[Math.floor(roll(0,granite.length))]
 const g=surface(N,p.length-1,(u,v,i,k)=>{
    const a=tau*(i%N)/N,[h,r]=p[k]
    const f=a+h*stride+.042*sin(a*3+phase)*cos(3*h)
    const facet=.077*cos(a*4+phase)+.061*sin(a*7-phase*.5)+.032*cos(a*13+phase*1.17)
    const flute=pow(max(0,cos(4.74*phase+5*a+.813*h)),4)
    const joint=k===7&&!kind
    const fissure=flute*(joint?.114:.079)*(1-smooth(h,.73,.997))
    const j=r*(1+facet-fissure+.042*cos(a*4.0+phase+11.271*h)+.052*sin(a*9+phase*.413+2.13*h))
    const dx=rx*(chip(sin(f),a,power)*j+lean*(1-h)),dz=rz*(chip(cos(f),a,power)*j+slant*(1-h))
    const X=x+c*dx+s*dz,Z=z+c*dz-s*dx
    const wear=amp*r*(.035*sin(a*3+phase)+.019*cos(a*7+phase+h*4.33))
    const y=top-depth*(1-h+wear)+(.62*lean*dx+slant*.83*dz)*smooth(h,.205,.832)
    const ambient=(.626+.471*smooth(h,.168,.945))*(joint?.576:1)*(1-.378*flute+.068*cos(a*7.0+phase+1.66*h))
    const wet=.715+.267*smooth(y,-.201,.569)
    const face=tint(rh,ambient*wet)
    const tuft=moss*smooth(h,.69,.984)*(.764+.264*cos(a*3+phase)+.115*sin(a*9))
    face.g+=.403*tuft*smooth(sin(seed),-.697,.946)
    return [X,y,Z,u,v,face]
 })
 b.add(weld(g,N),WHITE,STONE)
 return g
}
const pillars=[
 // The largest screen is behind the relief. Leave the stream clear.
 [-.813,4.747,-6.113,1.174,1.263,0,-.51],[-1.833,3.931,-5.228,1.166,1.136,0,-.163],
 [.444,4.136,-5.686,1.157,1.033,0,.139],[1.516,4.594,-6.237,.647,1.235,0,.324],
 [.001,3.537,-5.794,1.708,1.262,2,-.02],[-.071,2.241,-5.283,1.484,.87,2,.147],
 [-.093,1.589,-4.734,1.345,.947,2,-.045],[-.112,1.196,-4.31,1.126,.768,0,-.008],
 [1.861,3.389,-5.113,.833,.932,0,.414],[2.576,2.758,-4.633,.884,1.118,0,.214],
 [3.367,2.945,-5.196,.663,.935,0,-.098],[3.297,1.81,-4.264,.832,.783,2,.558],
 [3.383,1.365,-3.391,.784,.737,0,.373],[2.49,.916,-3.413,.671,.699,0,.188],
 [1.798,1.837,-3.957,.672,.624,0,-.247],[1.315,1.02,-3.52,.552,.654,0,-.385],
 [1.897,.407,-2.928,.714,.638,2,.183],[-1.483,1.152,-3.824,.647,.973,2,.134],
 [-1.787,2.351,-4.144,.65,.727,0,.421],[-2.465,2.746,-4.372,.81,1.162,0,-.167],
 [-3.045,3.255,-4.738,.644,.917,0,.319],[-3.842,1.384,-3.817,1.025,.881,2,.054],
 [-2.235,1.728,-3.329,.715,.794,0,.179],[-3.033,1.25,-3.156,.872,.754,0,-.16],
 [-3.262,.787,-2.675,1.124,.959,2,.403],[-2.542,.536,-2.273,.66,.563,2,.595],
 [-2.041,.308,-2.461,.708,.729,1,-.491],[-1.388,.262,-2.936,.718,.648,1,-.811],
 [3.691,.627,-2.763,.779,.911,1,-.079],[2.866,.492,-2.198,.828,.702,1,.457],
 [2.277,.156,-2.342,.439,.333,1,.891],[4.596,.437,-2.433,.694,.679,1,-.916]]
const bank=[
 [3.014,.227,-1.968,.657,.418],[4.564,.592,-1.665,.655,.651],
 [4.376,.422,-.614,.744,.582],[3.844,.31,-.975,.733,.637],
 [3.59,.076,-.25,.422,.392],[4.518,.277,.084,.594,.572],
 [3.226,.196,1.414,.47,.639],[3.459,.329,1.959,.661,.446],
 [3.978,.558,2.213,.733,.82],[2.929,.377,2.327,.435,.54],
 [2.373,.192,2.482,.518,.413],[-2.772,.215,2.091,.542,.549],
 [-3.424,.312,1.862,.619,.449],[-3.817,.467,1.831,.594,.452],
 [-3.988,.215,1.353,.564,.288],[-4.558,.237,1.582,.379,.379],
 [-4.496,.388,-1.284,.691,.424],[-3.57,.168,-.991,.503,.472],
 [-3.997,.421,-1.966,.711,.618],[-4.669,.454,-2.281,.432,.376],
 [-2.136,.056,-1.973,.415,.439],[-1.034,-.198,-3.158,.557,.612],
 [1.499,-.072,-2.138,.535,.514],[.988,-.227,-3.283,.61,.49]]
export function streamBank(s){
 const {x,z}=spring,roll=rng(251783)
 const body=new Batch()
 const faces=[]
 for(let [i,[X,h,Z,rx,rz,kind,a]] of pillars.entries()){
    const o=agate(body,x+X,h,z+Z,rx,rz,h+1.33,35540+i,kind,a,.97)
    faces.push({o,x:x+X,y:h,z:z+Z,rx,rz})
 }
 for(let [i,[X,h,Z,rx,rz]] of bank.entries()){
    const o=agate(body,x+X,h,z+Z,rx,rz,1.156+h,713142+i,1,roll(-1.14,1.32),roll(.181,.764))
    faces.push({o,x:x+X,y:h,z:z+Z,rx,rz})
 }
 const rock=walkmesh(s,body,'鸣玉泉 · 石阶与苔矶')
 s.bed={rock,faces}
 return {rock,faces}
}
