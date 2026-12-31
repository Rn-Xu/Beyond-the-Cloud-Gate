// The vessel in the distance still has a curved handle, open spout, rolled
// rim and a separate lid. The points correspond to the near clay profiles,
// including the pivot used by the ballistic pour.
import {tau,sin,cos,WOOD} from './base'
import {pair} from './craft'
import {boshanAt} from './teacenser'
import {guest,receiving,scoopAt,kettleAt,trayY} from './springtray'
import {CELADON,COPPER,FIBRE,ink,kiln,umber,rust,leaf,snow,celadon,ice,lime,shade,deep,gilt,sun,claret,spun,bentTube} from './springclay'
export function farKettle(b){
 spun(b,[[.006,0,deep],[.006,.05,ink],[0,.053,kiln],[0,.06,kiln],[.0061,.063,shade],[.016,.067,deep],[.029,.094,leaf],[.047,.113,leaf],
     [.073,.127,0x78bda8],[.094,.13,celadon],[.121,.126,celadon],[.145,.11,lime],
     [.16,.08,shade],[.172,.084,ice],[.177,.085,gilt],[.18,.079,shade],[.193,.064,lime],
     [.202,.041,ice],[.205,.014,deep],[.219,.017,gilt],[.235,.02,leaf],[.253,.011,ice],[.263,0,snow]],18)
 bentTube(b,[[-.098,.083,.048,.048,deep],[-.134,.096,.036,.035,leaf],[-.159,.108,.028,.028,celadon],
   [-.178,.127,.021,.02,leaf],[-.193,.152,.019,.0184,celadon],[-.211,.168,.0174,.0178,celadon],
   [-.235,.179,.018,.018,shade,2.806],[-.249,.184,.019,.019,sun,2.806],
   [-.249,.184,.014,.014,gilt,2.806],[-.223,.174,.0127,.0126,ink]],9)
 bentTube(b,[[.088,.127,.025,.027,shade],[.122,.145,.019,.019,shade],[.152,.161,.016,.016,0xc49151],
    [.185,.163,.016,.016,sun],[.205,.143,.016,.016,0xd9ae7a],[.21,.11,.016,.016,0xd1a573],
    [.203,.079,.016,.016,0xc99557],[.18,.06,.016,.016,sun],[.142,.057,.016,.016,0xb18043],
    [.117,.06,.018,.018,gilt],[.092,.066,.019,.019,shade]],8,COPPER)
}
function saucer(b,a,c){
 b.frame(a.x,trayY,a.z,0,()=>{
    spun(b,[[0,0,deep],[.001,.042,c],[.012,.091,celadon],[.025,.11,ice],[.027,.106,gilt],[.016,.073,ice],
       [.014,.033,c],[.024,.032,shade],[.039,.044,c],[.065,.056,ice],[.093,.065,ice],
       [.106,.067,c],[.114,.071,sun],[.116,.066,snow],[.098,.061,snow],[.071,.051,ice],[.043,.036,lime],[.034,0,c]],14)
 })
}
export function farBoard(b){
 const mahogany=0x884e34
 b.frame(-.038,0,.04,0,()=>{
    for(let d of pair){
       b.box(umber,.48*d,.012,0,.053,.024,.363,WOOD)
       b.box(mahogany,0,.042,d*.254,1.231,.041,.03,WOOD)
       b.box(mahogany,.631*d,.042,0,.032,.041,.528,WOOD)
       const x=.634*d
       b.tube(gilt,[[x,.061,-.109],[x,.106,-.078],[x,.107,.078],[x,.061,.109]],.009,6,5,.009,COPPER)
    }
    b.box(0xaf6942,0,.035,0,1.232,.022,.48,WOOD)
    for(let i=-15;i<15;i++)b.box(0x632e20,(i+.5)*(1.234/31),.0457,0,.0034,.0013,.478)
 })
 saucer(b,guest,0xbc8968);saucer(b,receiving,0x3c827e)
 b.frame(kettleAt.x,trayY,kettleAt.z,0,()=>spun(b,[[0,0,umber],[0,.138,umber],[.004,.14,rust],[.0045,.132,umber],[.0047,0,umber]],18,null,FIBRE))
 b.frame(scoopAt.x,scoopAt.y,scoopAt.z,-.087,()=>{
    b.box(0xe9b76d,0,.011,0,.331,.014,.08,FIBRE)
    for(let s of pair)b.box(0xd5a95e,0,.024,.038*s,.331,.028,.007,FIBRE)
    b.egg(0x60743b,0,.017,.005,.104,.012,.029,0,8)
 })
 b.frame(-.782,0,-.17,0,()=>spun(b,[[0,0,kiln],[0,.068,ink],[.03,.086,shade],
    [.112,.088,0x25404d],[.144,.086,deep],[.15,.085,gilt],[.17,.086,claret],
    [.176,.087,claret],[.196,.078,0xf2cf87],[.197,0,0xf2ca83]],14))
 b.frame(boshanAt.x,0,boshanAt.z,.128,()=>{
   const bronze=0x97683e
   spun(b,[[.034,0,umber],[.034,.063,umber],[.049,.082,gilt],[.069,.1,bronze],
     [.097,.106,0x694124],[.121,.1,bronze],[.139,.101,gilt],[.175,.079,bronze],[.208,.041,bronze],
     [.219,.021,gilt],[.254,.008,bronze],[.245,0,ink]],16,null,COPPER)
   for(let i=0;i<3;i++){
      const a=tau*i/3+tau/12,c=cos(a),s=sin(a)
      b.rod(bronze,[.075*c,0,.075*s],[.076*c,.061,.076*s],.012,.021,COPPER,7)
   }
 })
}
