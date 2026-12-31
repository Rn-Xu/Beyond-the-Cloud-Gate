// 八面棂窗. The room is built entirely of freestanding sills, corner
// posts, mortised transoms and open screens. Nothing closes the south bay.
import {T,tau,PI,half,sin,cos,abs,sqrt,max,min,hypot,lerp,smooth,vec,rng,tint,col,mesh,Batch,WHITE,WOOD,STONE,PAVE,surface} from './base'
import {fine,pair,turn,leafRelief,flourish} from './craft'
import {sweep,X,Y} from './carving'
import {linden} from './valleystone'
import {heart,maroon,iron,red,wood,sap,moss,river,edge,landing as H,ringPt,addRadial} from './heartwood'
import {lantern} from './lantern'
const theta=PI/4,oak=0x9e5b35,lacquer=0x723024,ink=0x27343b,teak=0xc87d3f,silk=0xd3b576,block=0x494139
export const octagon={r:3.164,L:3.164*Math.tan(PI/8),R:3.164/cos(PI/8),high:3.43}
const {r,L,R,high}=octagon

function capitals(s){
 const {b}=s
 for(let j=0;j<8;j++){
    const a=(j+.5)*theta
    addRadial(b,a,H,R,b=>{
       b.contact(0,.004,0,.512,.418,.591)
       turn(b,0,0,0,[[0,.232,0x575347],[.054,.231,0x8c7c64],[.062,.206,0x9b8e78],[.119,.184,0xab9672],[.151,.189,0x896347],
          [.177,.164,0x795135],[.208,.163,0x542b22],[.211,.138,0x6f3a28]],12)
       b.cyl(0xa04026,0,1.602,0,.145,2.83,.122,WOOD,16)
       for(let [y,h,w,c] of [[.239,.061,.157,iron],[.321,.098,.144,river],[2.548,.091,.147,maroon],
          [2.834,.171,.149,river],[2.946,.081,.167,edge],[3.022,.075,.201,maroon]])
          b.cyl(c,0,y,0,w,h,w,0,12)
       b.box(heart,0,3.131,0,.359,.178,.454,WOOD)
       b.box(teak,0,3.218,.094,.413,.108,.694,WOOD)
       b.box(ink,0,3.32,.233,.198,.101,1.097,WOOD)
       b.box(heart,0,3.408,.409,.228,.124,1.355,WOOD)
       // Cantilever with dovetail pegs and roof-side struts
       for(let k=0;k<3;k++){
          const h=3.126+.133*k,d=.281+k*.236
          b.box(k===1?river:red,0,h,d,.178,.124,.491+k*.171,WOOD)
          b.box(edge,0,h,d+.251+.085*k,.16,.104,.027)
          b.box(ink,0,h,d+.266+.085*k,.074,.061,.009)
          b.box(k===1?teak:lacquer,0,h+.058,d-.096,.693+.194*k,.119,.132,WOOD)
          for(let u of pair){
             b.box(k?oak:river,u*(.268+.101*k),h+.119,d-.096,.163,.116,.177,WOOD)
             b.box(edge,u*(.268+.101*k),h+.138,d+.001,.114,.089,.024)
          }
       }
       fine(b,f=>{
          for(let y of [.287,.344,.403,2.546,2.816,2.889]){
             f.ring(y===.403?0xc7864a:edge,0,y,0,y>1?.148:.15,.009,half,0,0,16,5)
          }
          for(let i=0;i<8;i++){
             const a=theta*i
             f.frame(0,.321,0,a,f=>{
                f.box(0x90633a,0,0,.143,.049,.048,.012,0,0,0,.785)
                f.egg(0xd7a15f,0,0,.152,.016,.016,.012,0,6)
             })
          }
       })
    })
 }
}
// Low framed skirt panels, core tenons revealed on both sides.
function dado(b,j){
 b.box(maroon,0,.079,0,L*2,.156,.21,WOOD)
 b.box(ink,0,.371,0,L*2-.061,.473,.098,WOOD)
 b.box(heart,0,.608,0,L*2,.114,.232,WOOD)
 b.box(oak,0,.674,0,L*2,.032,.24,WOOD)
 for(let k=-1;k<=1;k++){
    const x=k*.751
    for(let d of pair){
       b.frame(x,.367,0,d===1?0:PI,b=>{
          b.box(wood,0,0,.056,.739,.444,.064,WOOD)
          b.box(0x915039,0,0,.092,.623,.324,.022,WOOD)
          fine(b,f=>{
             for(let h of pair){
                f.box(teak,0,h*.158,.107,.597,.018,.02)
                f.box(teak,h*.3,0,.106,.017,.313,.021)
                const point=(x,y,z)=>[h*x,y,.116+z]
                leafRelief(f,point,[0,-.019],[.252,.069],.037,[oak,maroon,edge],-.023,6,.013)
                leafRelief(f,point,[.004,.042],[.19,-.06],.038,[river,ink,0x779279],.038,6,.012)
             }
             f.box(edge,0,0,.123,.089,.089,.018,0,0,0,.785)
             f.box(maroon,0,0,.136,.048,.048,.011,0,0,0,.785)
          })
       })
    }
 }
 for(let i=-1;i<=2;i++)b.box(heart,(i-.5)*.751,.371,0,.053,.406,.211,WOOD)
}
// True circular opening with bevel, quadrant spandrels and recessed
// tracery. Ornament ends at the inner jamb rather than spanning the view.
function moon(b,j){
 const y=1.698,r=.881
 for(let d of pair)for(let m of pair){
    const u=d*1.099,v=.941*m
    const fn=t=>{
       const a=PI*t/2
       return [d*r*sin(a),m*r*cos(a)]
    }
    for(let side of pair){
       b.add(surface(18,1,(t,v)=>{
          const [x,z]=fn(t)
          const k=1/max(abs(x)/1.121,abs(z)/.991)
          const l=lerp(1,k,v)
          return [x*l,y+z*l,.037*side,.802+x*l,.768+z*l,tint(0xb99c69,.686+.193*v)]
       },d*m*side>0),WHITE,WOOD)
       fine(b,f=>{
          const pin=(t,lift=0)=>{
             const [x,z]=fn(t)
             return [x*1.141,y+z*1.141,side*(.081+lift)]
          }
          for(let k=0;k<3;k++){
             const t=.391+.173*k,p=pin(t),q=pin(t+.157)
             const X=(p[0]+q[0])*.5,Y=(p[1]+q[1])*.5
             if(abs(Y-y)>.929||abs(X)>1.071)continue
             f.rod(heart,p,[X,Y,.053*side],.016,.016,0,5)
             f.rod(red,[X,Y,.053*side],[u,y+v,.071*side],.024,.014,0,5)
          }
          f.box(ink,d*.974,y+m*.84,.058*side,.167,.163,.027,0,0,0,.785)
          f.box(edge,d*.974,y+m*.84,.079*side,.102,.102,.025,0,0,0,.785)
          f.egg(maroon,d*.974,y+m*.84,.103*side,.031,.032,.023,0,7)
       })
    }
 }
 b.ring(heart,0,y,0,r,.082,0,0,0,56,9)
 for(let d of pair){
    b.ring(oak,0,y,.06*d,r+.031,.031,0,0,0,56,7)
    fine(b,f=>f.ring(0xc89357,0,y,.081*d,r+.018,.01,0,0,0,56,5))
    b.box(heart,d*1.132,y,0,.088,2.152,.183,WOOD)
 }
}
// Linglong lattice: ruyi corners and staggered lozenges, with different
// spacing at the head, knee and gaze height.
function lattice(b,j){
 const top=2.704,foot=.675
 for(let x of [-1.119,-.38,.38,1.119])b.box(heart,x,(foot+top)/2,0,.077,top-foot+.041,.145,WOOD)
 for(let y of [.913,2.456])b.box(heart,0,y,0,2.292,.076,.141,WOOD)
 for(let k=-1;k<=1;k++){
    b.frame(.753*k,1.682,0,0,b=>{
       const rod=(x,y,X,Y,w=.019,c=heart)=>b.rod(c,[x,y,0],[X,Y,0],w,w,WOOD,4)
       for(let d of pair){
          for(let sign of pair){
             rod(d*.345,.444*sign,d*.141,.284*sign,.022)
             rod(d*.141,.284*sign,d*.141,.762*sign,.022)
             rod(d*.14,.537*sign,0,.422*sign,.018)
             rod(d*.14,.627*sign,0,.524*sign,.013,teak)
             rod(d*.214,sign*.74,0,.92*sign,.02)
          }
          rod(d*.344,-.178,d*.191,0,.022)
          rod(d*.191,0,d*.344,.178,.022)
          rod(d*.192,0,d*.124,0,.021)
          rod(d*.124,0,0,.122,.016,oak)
          rod(d*.124,0,0,-.122,.016,oak)
          b.box(oak,d*.251,0,0,.062,.061,.085,0,0,0,.785)
          for(let e of pair)rod(d*.345,.904*e,d*.21,.904*e,.017)
       }
       if(j===2||j===6){
          for(let d of pair){
             b.box(oak,0,.406*d,0,.051,.812,.057,WOOD)
             b.box(river,0,.162*d,0,.096,.096,.08,0,0,0,.785)
          }
       }
    })
 }
}
function bay(s,j){
 const {b}=s,a=j*theta
 addRadial(b,a,H,r,b=>{
    const door=j===0
    if(!door){
       dado(b,j)
       if(j%2===1)lattice(b,j);else moon(b,j)
    }else{
       for(let d of pair){
          b.box(0x8b4224,1.104*d,1.367,0,.118,2.738,.173,WOOD)
          b.box(iron,1.102*d,.071,0,.138,.15,.192)
          b.box(heart,.966*d,2.566,0,.274,.24,.149,WOOD)
          b.rod(oak,[1.091*d,2.231,0],[.617*d,2.721,0],.061,.062,WOOD,8)
          fine(b,f=>{
             for(let m of pair){
                const p=(x,y,z)=>[d*(.601+.418*x),2.604-.291*x+y*.391,m*(z+.083)]
                flourish(f,p,.012,teak,edge)
             }
          })
       }
    }
    b.box(heart,0,2.723,0,L*2,.147,.225,WOOD)
    b.box(maroon,0,2.954,0,L*2-.027,.338,.105,WOOD)
    b.box(heart,0,3.146,0,L*2,.097,.21,WOOD)
    b.box(ink,0,3.291,0,L*2,.21,.164,WOOD)
    b.box(0x7a301d,0,3.416,0,L*2+.042,.119,.237,WOOD)
    for(let d of pair){
       b.box(river,0,2.94,d*.059,2.231,.264,.04)
       b.box(0x99492d,0,2.767,d*.119,2.244,.037,.021,WOOD)
       for(let k=-3;k<=3;k++){
          const x=.315*k
          b.box(0x854528,x,2.947,d*.08,.181,.18,.059,WOOD,0,0,.786)
          fine(b,f=>{
             f.box(0xcd894b,x,2.947,d*.106,.136,.136,.024,0,0,0,.786)
             f.box(k%2?maroon:ink,x,2.947,d*.121,.091,.094,.014,0,0,0,.786)
             f.box(wood,x,3.296,d*.088,.043,.211,.027,WOOD)
          })
       }
    }
    fine(b,f=>{
       for(let y of [2.603,2.831,3.051]){
          for(let d of pair)f.box(wood,0,y+(y<2.7?.07:0),d*.097,2.278,.024,.039)
       }
    })
 })
}
function rafters(s){
 const {b}=s
 for(let j=0;j<8;j++){
    const a=(j+.5)*theta
    addRadial(b,a,H+high,0,b=>{
       b.box(heart,0,.04,R*.527,.167,.243,R+.122,WOOD)
       b.rod(0x6e3524,[0,.183,R-.263],[0,.831,.703],.126,.136,WOOD,9)
       b.rod(red,[0,.047,R-.427],[0,.719,1.326],.062,.067,WOOD,8)
       b.box(river,0,.323,1.44,.171,.562,.17,WOOD)
    })
 }
 const {x,z}=linden
 turn(b,x,H+high,z,[[-.257,.137,iron],[-.204,.217,edge],[-.156,.258,red],[-.133,.322,heart],[-.066,.426,river],
    [.011,.491,edge],[.085,.533,heart],[.39,.464,maroon],[.778,.311,iron],[1.379,.164,oak]],16)
 for(let r of [.653,1.73,2.79])b.ring(heart,x,H+high-.036,z,r,.078,half,0,0,40,8)
 lantern(s,x,H+2.777,z,.708,true,H+high-.148)
 for(let d of pair){
    const [x,y,z]=ringPt(d*.388,H+2.538,3.895)
    b.box(heart,x,H+3.196,z-.377,.087,.118,.949,WOOD)
    lantern(s,x,y,z,.756,true,H+3.221)
 }
 b.shelter(x,H,z,r-.13,r-.13)
}
export function mapleRoom(s){
 capitals(s)
 for(let j=0;j<8;j++)bay(s,j)
 rafters(s)
}
