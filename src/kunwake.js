// 夜航。The ridge is made of overlapping nacre plates. A seven-star
// inlay sits in front of the rider, between the saddle and the seal.
import {PI,tau,sin,cos,smooth,pow,abs,max,min,rng,surface,lerp,col,tint,WHITE} from './base'
import {pair} from './craft'
import {ramp} from './carving'
import {surfacePoint as P,g,rib} from './kunhull'
import {trail,pearl} from './kunrill'

const night=0x122348,deep=0x142b52,blue=0x124970,sea=0x226985,cool=0x398698
const teal=0x4b9d9d,mint=0x80c6b2,frost=0xc1dfc6,ice=0xd4f4db,relic=0xa67643,glint=0xe2bd81
const winter=ramp([0x10254c,0x13385c,0x1d5574,0x296084,0x236c83,0x3e9494])
function scales(b,small){
 const rand=rng(217022)
 const n=small?8:12,m=small?5:9
 for(let j=0;j<12;j++){
    const z=-1.079-j*.246+.00114*j*j
    for(let lane=-5;lane<=5;lane++){
       const s=abs(lane),a=lane*.223
       if(s>4&&j<2||s===5&&j>8||s>=4&&j>10)continue
       const dz=.288+.168*sin(PI*j/14)+.038*(1-s/5)
       const length=dz*rand(.977,1.045)
       const skew=Math.sign(lane)*(.073+.032*cos(3.476*j+.713*s))
       const z0=z-.121*(s%2)-.035*s
       const tone=rand(.833,1.137)
       const gilt=(s+2*j)%7===2&&s<5
       b.add(surface(n,m,(u,v)=>{
          const x=u*2-1,h=max(0,1-x*x)
          const apex=lerp(.61,1.1,smooth(v,0,.758))
          const theta=a+.129*x*apex+skew*v*v
          const zz=z0-length*(v*(.987-.388*x*x)-.021*x*x)
          const size=.057+.014*(1-s*.145)-.028*smooth(j,6,12)
          const lip=.014*g(v-.919,.117)
          const rise=pow(h,.832)*(v*size+lip)*(.82+.218*sin(3.41*x+v*.78))-.0031
          const light=.526+.392*s/5+.076*sin(PI*v)+.107*cos(5.388*x)
          const c=winter(.217+.392*v+.267*s/5,light*tone)
          c.lerp(col(gilt?glint:mint),g(v-.975,.104)*(.576+.229*h))
          c.lerp(col(ice),.71*g(x-.249,.151)*g(v-.667,.18))
          c.multiplyScalar(.728+.264*pow(h,.371)+.274*g(v-1,.163))
          return [...P(zz,theta,rise),u,v,c]
       }),WHITE)
    }
 }
}
function compass(b,m,l,small){
 const north=[[1.23,-.353],[1.468,-.261],[1.596,-.107],[1.771,-.061],[1.933,-.007],[2.147,.139],[1.896,.244],[1.667,.135]]
 // Bowl, handle and companion. Strokes are short and cut into the skin.
 for(let [i,j] of [[0,1],[1,2],[2,3],[3,5],[5,6],[6,7],[7,3]]){
    const start=north[i],end=north[j]
    trail(m,1,[start,end],[.004,.006,.005,.004],.006,2,10,4,.004)
 }
 for(let k=0;k<north.length;k++){
    const [z,a]=north[k],r=k===5?.079:k===4?.018:k%3?.044:.056
    pearl(b,1,z,a,r*1.536,r*1.612,.015,night,blue,16,4)
    pearl(m,1,z,a,r*1.171,r*1.253,.021,relic,glint,14,4,.005)
    const first=l.n
    pearl(l,1,z,a,r*.79,r*.826,.026,teal,ice,small?10:16,5,.013)
    // The tiny companion at index 4 is not one of the seven lamps.
    l.code.fill(k===4?0:k<4?k+1:k,first,l.n)
 }
 const rand=rng(230810)
 for(let d of pair){
    trail(b,d,[[1.011,.688],[1.342,.558],[1.578,.471],[1.823,.413],[2.227,.272],[2.381,.143]],
       [.001,.027,.047,.032,.024,.001],.028,3,28,6)
    trail(b,d,[[.971,.922],[1.242,.819],[1.439,.687],[1.744,.524],[2.238,.411],[2.462,.224]],
       [.002,.039,.067,.044,.036,.002],.023,4,26,6)
    for(let i=0;i<(small?52:114);i++){
       const z=rand(1.036,2.629),a=rand(.149,.967),r=rand(.004,.029)
       if(north.some(([Z,A])=>(z-Z)**2+2.81*(d*a-A)**2<.031))continue
       const bright=rand()>.876
       const stroke=.031*sin(10.131*z-17.192*a)
       pearl(bright?l:b,d,z,a,r*(1.286+stroke),r,.008,bright?mint:blue,bright?(i%3?ice:glint):(i%5?frost:cool),7,2,.003)
    }
 }
}
function slipstream(b,l,small){
 const rand=rng(2731)
 for(let d of pair){
    const n=small?26:51
    const course=[[-.933,1.476],[-1.092,1.307],[-1.643,1.262],[-2.071,1.291],[-2.73,1.422],[-3.316,1.405],[-4.022,1.272],[-4.421,.974]]
    trail(b,d,course,[.002,.051,.056,.059,.043,.034,.021,.001],.047,0,n,8)
    trail(l,d,course,[.001,.006,.009,.007,.006,.002,.001],.014,4,n,4,(v,x)=>.043*sin(PI*v)**.653-.006*x*x)
    trail(b,d,[[-.871,1.532],[-1.452,1.417],[-1.892,1.526],[-2.556,1.623],[-3.143,1.749],[-3.774,1.622],[-4.272,1.443]],
       [.001,.032,.036,.028,.037,.019,.001],.032,4,n,6)
    for(let i=0;i<(small?36:76);i++){
       const z=rand(-4.31,-.93),a=1.604+.114*cos(z*2.227)+rand(.011,.275)
       const r=rand(.009,.033)
       pearl(i%7?b:l,d,z,a,r*1.417,r,.009,sea,i%3?mint:ice,7,2)
    }
    // The pale belly has a few warmer ocelli, placed along the pleats.
    for(let i=0;i<(small?19:37);i++){
       const z=rand(.769,3.394),a=rand(1.968,2.428)+.039*sin(4.84*z)
       const r=rand(.007,.022)
       pearl(b,d,z,a,r*1.754,r,.006,0x65918b,i%3?0x8ea99e:0x8b8072,7,2,.006,.166)
    }
 }
}
export function starWake(part,small){
 const b=part('skin',0,'月鳞'),m=part('metal',0,'北斗灯盏'),l=part('star',0,'七星与流萤')
 scales(b,small)
 compass(b,m,l,small)
 slipstream(b,l,small)
}
