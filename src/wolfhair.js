// Hand-tied brushes, each hanging from its own hook. Length, bristle belly,
// ink load and bamboo nodes vary together. Units are metres.
import {T,PI,tau,half,sin,cos,pow,smooth,lerp,max,min,abs,tint,col,vec,surface,WOOD,WHITE} from './base'
import {pair,weld} from './craft'
import {spun,closedWheel,bentTube,CELADON,COPPER,FIBRE,deep,shade,celadon,snow,ice,gilt,sun,umber,ink,rust} from './springclay'
import {axle,honed,carved} from './shapedwood'
const dark=0x4c2c23,old=0x9a4a28,ebony=0x352223,ash=0x764029,lacquer=0x8f2e20,hook=0x985f33
const hair=[[0,.018],[.045,.136],[.13,.303],[.28,.518],[.429,.713],[.596,.908],[.682,.974],[.769,1],[.856,.989],[.929,.929],[1,.859]]
const tones=[0xd59958,0xac5c32,0x894034,0xc3833f,0x4a3630,0xc17f40]
const blades=[.089,.116,.067,.099,.081,.094]
const water=[.214,.573,.297,.127,.47,.857]
const cores=[.0098,.0118,.00941,.0104,.0099,.0091]
const dry=[0xe3bc85,0xf9d99e,0xfae8c1,0xaf8356,0xe4c887,0xd5aa79]
function tip(b,id,L,r,alpha){
 const N=b.compact?19:36
 const wet=col(0x181820),light=col(dry[id])
 const halfTone=col(id===2?0xa66734:0x755239)
 const g=surface(N,hair.length-1,(u,v,i,j)=>{
   const [a,rho]=hair[j],t=tau*u
   const strand=sin(7*t+.71*a)+.61*sin(16*t-.23*a)+.216*cos(11*t+.51)
   const stroke=smooth(a+(alpha-id*.02)*.012,water[id]-.084+.033*strand,water[id]+.237+.047*strand)
   const base=wet.clone().lerp(halfTone,stroke).lerp(light,stroke*stroke).multiplyScalar((1+.093*strand)*(1-smooth(a,.912,1)*.316))
   const bend=(1-a)**2*(id%2?1:-1)
   const R=r*rho*(1+.027*strand)
   return [R*sin(t)+bend*.004,L*a,R*cos(t)+.002*bend,t/(1.+.1*id),L*a,base]
 })
 delete g.gridSize
 b.add(weld(g,N),WHITE,77)
}
export function brush(b,id,tall){
 const cap=tones[id],H=blades[id],r=cores[id],m=H+.039,brass=id%2?gilt:0xb17839,N=b.compact?10:17
 tip(b,id,H,r*1.472,tall)
 const guard=[[H-.0022,.795*r,ink],[H-.0016,1.371*r,ebony],[H+.0003,1.481*r,gilt],[H+.0036,1.462*r,sun],
    [H+.0048,1.39*r,ebony],[H+.0094,1.26*r,ink],[H+.012,1.25*r,deep],[H+.0135,1.26*r,ice],
    [H+.014,1.25*r,deep],[H+.017,1.23*r,shade],[H+.023,1.134*r,ink],[H+.031,1.091*r,ebony],
    [H+.033,1.126*r,brass],[H+.036,1.119*r,sun],[m,r,old]]
 const end=tall-.041
 const knots=[
    [m,r,old],[m+.003,1.014*r,brass],[m+.009,r,cap],[m+.021,.998*r,cap]]
 for(let j of [1,2]){
    const y=lerp(m,end,j===1?.28+.047*sin(id*2.):.596+.097*cos(id*1.53))
    knots.push([y-.007,.957*r,cap],[y-.0019,.997*r,old],[y,1.027*r,brass],[y+.0019,.989*r,cap],[y+.007,.951*r,cap])
 }
 knots.push([end-.014,.912*r,cap],[end-.011,.941*r,old],[end-.01,.968*r,brass],[end-.008,.969*r,gilt],
   [end-.006,.941*r,dark],[end,.93*r,cap])
 const stem=[[end,.932*r,old],[end+.001,.985*r,gilt],[end+.003,1.006*r,hook],[end+.006,1.013*r,deep],
    [end+.016,.982*r,shade],[tall-.014,.941*r,deep],[tall-.011,.957*r,ink],[tall-.01,1.011*r,gilt],
    [tall-.008,r,brass],[tall-.006,.894*r,ebony],[tall-.003,.816*r,ebony],[tall-.0007,.636*r,dark],[tall,0,hook]]
 spun(b,guard,N,null,CELADON)
 spun(b,knots,N,(t,y)=>.24*sin(4*t),FIBRE)
 spun(b,stem,N,null,CELADON)
 // Three silk turns grip the ferrule.
 if(!b.compact)for(let k of [0,1,2]){
    const y=H+.023+.0022*k
    spun(b,[[y,1.104*r,dark],[y+.00048,1.165*r,brass],[y+.0014,1.163*r,gilt],[y+.002,1.102*r,dark]],12,null,FIBRE)
 }
}
export function hookRail(b){
 const darkWood=0x762e1f
 honed(b,0x71301f,0,0,0,.543,.032,.169,.018,.0055)
 honed(b,0xc29154,0,.032,0,.53,.004,.159,.012,.0017,COPPER)
 honed(b,0xa74a27,0,.036,0,.506,.013,.143,.012,.004)
 for(let d of pair){
   const x=d*.215
   b.frame(x,.049,-.019,0,()=>{
     const P=[[0,0,0,0,dark],[0,.031,.043,.006,dark],[.004,.032,.042,.006,old],[.009,.03,.04,.006,gilt],
       [.012,.028,.036,.005,ash],[.021,.026,.031,.004,ebony],[.023,.025,.027,.005,old],[.027,.018,.023,.003,darkWood],
       [.043,.016,.021,.003,old],[.482,.0145,.018,.003,0x9f4528],[.513,.016,.02,.004,ash],[.518,.019,.021,.005,darkWood],
       [.524,.02,.022,.004,gilt],[.527,.02,.022,.004,umber],[.538,.018,.023,.004,darkWood],[.555,.017,.02,.005,ebony]]
     carved(b,P,WOOD,b.compact?2:4,1)
     b.frame(0,.611,0,0,()=>spun(b,[[0,.021,old],[.002,.024,gilt],[.004,.024,hook],[.006,.021,dark],[.01,.018,ink],[.017,.014,shade],[.023,.009,celadon],[.026,0,ice]],16))
     b.rod(sun,[0,.092,.02002],[0,.472,.0182],.0012,.00115,COPPER,6)
     for(let y of [.069,.49]){
        b.egg(gilt,0,y,.0203,.0072,.011,.00243,COPPER,9)
        b.egg(deep,0,y,.022,.0043,.0065,.00231,CELADON,9)
     }
   })
   b.frame(x,.619,-.018,d===1?0:PI,()=>{
      // The end of the lintel curls up while the inner brace returns on itself.
      bentTube(b,[[.012,0,.022,.025,ash],[.039,.003,.019,.024,old],[.058,.011,.016,.022,old],
       [.067,.025,.013,.021,darkWood],[.065,.041,.011,.018,old],[.052,.049,.01,.017,ash],[.041,.044,.009,.014,old],
       [.04,.036,.006,.011,gilt],[.047,.031,.002,.002,hook]],10,WOOD)
      b.tube(0x9f4e2b,[[.002,-.113,0],[-.013,-.081,0],[-.034,-.05,0],[-.077,-.022,0]],.011,10,7,.014,WOOD)
      b.tube(0x96502b,[[-.013,-.06,0],[-.023,-.048,0],[-.031,-.037,0],[-.024,-.024,0],[-.011,-.034,0],[-.021,-.038,0]],.0065,13,6,.0027,WOOD)
   })
 }
 honed(b,0x9f4626,0,.594,-.018,.474,.066,.053,.011,.007)
 for(let y of [.601,.647])honed(b,0xd2a362,0,y,.0084,.442,.0027,.0031,.0012,.00062,COPPER,2)
}
export function brushStand(b){
 hookRail(b)
 const heights=[.392,.443,.332,.408,.368]
 for(let i=0;i<5;i++){
    const X=.0717*(i-2),Z=.032
    const dye=[0x8e3925,0xbb4226,0x314842,0xb47637,0x9b2b21][i],L=heights[i],h=.542-.007*cos(3.12*i)
    b.frame(X,0,Z,0,()=>{
       b.rod(gilt,[0,.625,-.024],[0,.625,.009],.0064,.0059,COPPER,10)
       b.egg(0xc69358,0,.625,.011,.009,.0087,.0063,COPPER,10)
       b.egg(i===2?0xedb771:deep,0,.625,.016,.0053,.005,.0025,CELADON,8)
       b.tube(dye,[[0,h-.003,0],[-.005,h+.015,.0005],[-.008,.616,.001],
        [-.008,.627,0],[-.0049,.6318,0],[.0003,.6334,0],[.0053,.6316,0],[.0081,.626,0],
        [.0075,.615,0],[.0043,h+.012,0],[0,h-.003,0]],.00258,b.compact?16:24,5,.00251,FIBRE)
       b.egg(dye,0,h+.0086,0,.00563,.0084,.00537,FIBRE,8)
       b.frame(0,h-L,0,0,()=>brush(b,i,L))
    })
 }
}
