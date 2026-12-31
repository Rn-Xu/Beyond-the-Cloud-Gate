// Five shaped cloisonné wires, shared by the altar sockets and the
// arched stones above the shell. They remain distinct in monochrome.
// Curves are expressed in a unit disc, +Y pointing towards the temple.
import {PI,tau,cos,sin,sqrt,abs,min,max,smooth,surface,WHITE} from './base'
import {pa,ramp} from './carving'

const gilt=ramp([0x30241e,0x694324,0xf1c97e,0xffe4a2,0x965421,0x243234])
const white=ramp([0x18242a,0x554127,0xead194,0xffedb3,0xa87346,0x13302f])
const motifs=[
 // 北辰泉 · tide curling over two ripples
 [[.052,[-.61,-.014,-.27,.172,-.058,.463,.267,.533,.427,.326,.294,.139,.161,.207]],
  [.042,[-.574,-.253,-.212,-.121,.123,.072,.487,-.001,.606,.102]],
  [.034,[-.379,-.416,-.053,-.257,.179,-.218,.423,-.26]]],
 // 日轮 · a pointed sun between four rays
 [[.055,[0,.639,.134,.196,.455,0,.117,-.167,0,-.644,-.117,-.167,-.455,0,-.134,.196,0,.639]],
  [.049,[-.689,0,-.552,0,-.435,0]],[.049,[.435,0,.552,0,.689,0]],
  [.068,[0,-.161,0,-.018,0,.164]]],
 // 新篁 · three bamboo leaves
 [[.049,[-.21,-.602,-.156,-.288,-.084,-.021,.077,.212,.315,.532]],
  [.044,[-.072,.012,-.352,.149,-.463,.418,-.249,.281,-.1,.04]],
  [.043,[-.159,-.278,.135,-.147,.573,-.071,.334,-.295,.084,-.323,-.123,-.256]],
  [.034,[.031,.183,.025,.441,.155,.652]]],
 // 朱焰 · split flame
 [[.053,[-.151,-.487,-.403,-.256,-.394,.104,-.251,.012,-.043,.296,-.139,.621,.157,.351,.237,.097,.442,.237,.463,-.133,.258,-.39,.124,-.465]],
  [.048,[-.177,-.389,-.168,-.19,.034,.039,.029,-.136,.165,-.25,.087,-.514]]],
 // 峦月 · three peaks and a crescent
 [[.044,[-.609,-.203,-.423,-.028,-.313,.197,-.113,-.067,.161,.394,.348,.001,.582,-.197]],
  [.038,[-.478,-.353,-.173,-.287,.086,-.307,.469,-.352]],
  [.042,[-.367,.386,-.262,.476,-.089,.476,-.013,.351]]]
]
export function tracery(b,i,point,low=false){
   for(const [width,strokes] of motifs[i]){
      const X=[],Y=[]
      for(let k=0;k<strokes.length;k+=2){X.push(strokes[k]);Y.push(strokes[k+1])}
      const closed=X[0]===X.at(-1)&&Y[0]===Y.at(-1)
      const n=max(6,(X.length-1)*(low?3:5)),m=low?4:5
      const band=surface(m,n,(u,v)=>{
         const x=pa(X,v),y=pa(Y,v)
         const dx=pa(X,v+.006)-pa(X,v-.006),dy=pa(Y,v+.006)-pa(Y,v-.006)
         const q=u*2-1
         const taper=closed?1:.112+.888*smooth(min(v,1-v),0,.164)
         const r=q*width*taper/max(.00001,sqrt(dx*dx+dy*dy))
         const h=taper*(1-q*q)-.45*q*q-.286*(1-taper)
         const color=i===1||i===3?white:gilt
         return [...point(x-dy*r,y+dx*r,h),u,v,color(u,.779+.231*taper)]
      })
      b.add(band,WHITE)
   }
}
