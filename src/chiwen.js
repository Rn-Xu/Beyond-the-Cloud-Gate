// 吞脊 · ridge-end dragon fish. The section at the lip straddles a
// 31 cm ridge beam. The cheek comes down either side of its gilded cap.
import {PI,tau,cos,sin,smooth,abs,max,min,pow,vec,tint,surface,WHITE} from './base'
import {X,Y,ramp,pa,sweep} from './carving'
import {weld} from './craft'
import {tools,moss,pond,green,light,indigo,teal,ink,coal,umber,honey,ochre,straw,ivory,porcelain,red,rouge,iron,edge,spring,bluish,lr,Z} from './chiforge'
const mix=ramp([teal,green,0x69aa86,0x288681,teal])
function trunk(t){
 const {b,at,rich,near,full,N,cord}=t
 // z, y, half breadth, half depth. Shell and rows of scales share this
 // continuous parameterisation including the turn above the temple.
 const P=[[-.065,.154,.135,.113],[.128,.182,.206,.192],[.21,.306,.168,.194],
   [.259,.455,.145,.186],[.241,.615,.118,.172],[.177,.731,.091,.139],[.094,.798,.064,.102],
   [.067,.877,.047,.065],[.104,.951,.026,.037],[.172,1.018,.003,.004]]
 const a=P[0].map((_,i)=>P.map(o=>o[i]))
 const point=(u,v,h=0)=>{
    const x=cos(u),s=sin(u),z=pa(a[0],v),y=pa(a[1],v),dz=pa(a[0],v+.0001)-pa(a[0],v-.0001),dy=pa(a[1],v+.0001)-pa(a[1],v-.0001)
    const f=Math.atan2(dy,dz),r=pa(a[2],v)+h,l=pa(a[3],v)+h
    return [r*x,y+l*s*cos(f),z-l*s*sin(f)]
 }
 const C=(u,v)=>mix(v,.83+.173*cos(4*u)+.133*sin(u)+.081*sin(3*u+v*9))
 const n=N(34,8),m=N(44,11)
 b.add(weld(surface(n,m,(u,v)=>[...point(tau*u,v),u,v,C(tau*u,v)]),n),WHITE)
 if(near){
    // paired edge bands along the dorsal and ventral ridges
    for(const sign of lr){
       const u=sign*PI/2
       const profile=(d,j)=>Array.from({length:j+1},(_,i)=>point(u+d,.215+i*.767/j,-.001))
       at([ink,pond,0x5c9780,0xb8c18c,straw],profile(0,12),[.023,.032,.023,.014,.002],11,0,24,X,.789)
       if(rich){
         for(let a of lr)cord(profile(.129*a,12),.009,honey,.002,24)
       }
    }
 }
 if(rich){
    // Overlapping enamel scales. The leading row grows out of the jaw
    // and the scallops become narrower as they round the tail.
    const cn=full?15:11,rn=full?9:7
    const paints=[ramp([ink,teal,green,0x49977b,0xaacc99,pond]),ramp([ink,pond,0x2e766d,spring,0xacc797,pond])]
    for(let i=0;i<rn;i++)for(let j=0;j<cn;j++){
       const v=.225+.475*i/rn,u=tau*(j+(i%2)*.5)/cn-.5*PI
       const c=paints[(i+j)%2],w=.91*(1.-smooth(v,.506,.779)*.45)
       b.add(surface(full?8:4,full?6:4,(a,d)=>{
          const e=a*2-1,l=Math.sqrt(max(0,1-e*e)),run=d*(.651+.666*l)*.556/rn
          const k=u+.584*e*tau/cn,h=-.0055+.023*w*l*pow(d,.681)+.0035*(1-abs(e))-.003*smooth(d,.866,1)
          return [...point(k,v+run,h),a,d,c(d,.761+.28*l)]
       }),WHITE)
    }
 }
}
function temple(t){
 const {rich,near,full,at,cord,leaf,bead,lay}=t
 const G=[ink,pond,spring,0xa6bd87,straw]
 for(const d of lr){
   const mirror=P=>P.map(([x,y,z])=>[x*d,y,z])
   const brow=mirror([[.061,.279,-.246],[.131,.281,-.223],[.197,.308,-.17],[.212,.323,-.094],[.202,.312,-.024],[.229,.341,.086],[.231,.399,.125],[.206,.444,.083]])
   at([pond,green,0x7c9e68,honey,straw,ochre],brow,[.034,.036,.037,.041,.034,.032,.015,.003],16,0,33,Y,.921)([d,.33,-.25],ivory,.008,.183,.81)
   const horn=mirror([[.084,.316,-.076],[.115,.388,-.052],[.132,.453,.012],[.11,.489,.101],[.09,.552,.14],[.088,.619,.109]])
   at([umber,red,honey,straw,0xf7e5b4],horn,[.05,.046,.041,.029,.016,.0018],15,0,24,X)([d,0,0],straw,.005,.148,.692)
   if(!near)continue
   const cheek=mirror([[.138,.146,-.126],[.211,.171,-.059],[.236,.221,.023],[.212,.242,.121],[.181,.204,.209],[.194,.27,.292],[.181,.347,.301],[.148,.361,.241]])
   at(G,cheek,[.016,.034,.046,.058,.049,.031,.017,.0017],13,0,31,Y,.759)([d,.067,0],straw,.01,.192,.741)
   at([pond,green,0x61966a,honey,straw],mirror([[.159,.068,.021],[.221,.101,.058],[.233,.089,.158],[.18,.074,.241],[.162,.157,.318],[.141,.209,.311]]),
    [.028,.043,.04,.037,.023,.002],10,0,19,Y,.786)
   at([teal,pond,green,moss,straw],mirror([[.195,.215,-.036],[.203,.279,.062],[.176,.323,.17],[.221,.411,.208],[.248,.479,.173]]),[.018,.079,.061,.037,.002],14,0,19,Y,.487)([d,0,0],honey,.0069,.123,.776)
   if(!rich)continue
   // Ear and horn reliefs
   at([ochre,honey,ivory],mirror([[.126,.435,.002],[.158,.493,.01],[.166,.556,-.018],[.145,.579,-.041]]),[.021,.023,.012,.0017],11,0,13,X)

   if(full)for(let [i,z] of [-.21,-.118,-.022,.069].entries()){
     const x=[.17,.191,.213,.202][i],y=[.261,.312,.348,.376][i]
     leaf(mirror([[x,y,z],[x+.017,y+.038,z+.019],[x+.019,y+.063,z+.052],[x-.013,y+.073,z+.078]]),.023,G,Y)
   }
 }
 if(near){
   at([teal,honey,ivory,straw,ochre],[[0,.199,-.335],[0,.264,-.241],[0,.365,-.167],[0,.41,-.066],[0,.471,-.016],[0,.512,-.047]],
      [.0018,.024,.043,.031,.018,.002],12,0,21,X,.707)
   if(rich){
     bead(umber,0,.348,-.188,.041,.039,.024,-.523)
     bead(0x97cbaa,0,.354,-.202,.028,.026,.017,-.523)
   }
 }
}
function whisker(t){
 const {near,rich,full,at,leaf,bead,cord,band}=t
 // Lip and nose bridge seal the two cast halves.
 bead(honey,0,.115,-.448,.027,.028,.019)
 if(!near)return
 at([pond,green,spring,light],[[0,.122,-.439],[0,.178,-.43],[0,.23,-.39],[0,.222,-.319],[0,.268,-.231]],[.031,.041,.052,.041,.018],16,0,22,X,.684)([0,.757,-.696],edge,.006)
 for(let d of lr){
    const M=P=>P.map(([x,y,z])=>[d*x,y,z])
    // An incised returning cloud at the lower jaw.
    const P=M([[.155,-.067,-.336],[.211,-.055,-.287],[.226,-.051,-.168],[.238,-.039,-.056],[.252,-.015,.055],[.237,.014,.13],[.213,.049,.158],[.178,.059,.122]])
    at([moss,honey,0xf3cb79,honey,ochre],P,[.004,.017,.015,.017,.022,.02,.011,.002],11,0,26,Y)
    at([pond,spring,light,spring,moss],M([[.191,-.122,-.264],[.225,-.114,-.196],[.248,-.091,-.071],[.251,-.093,.018],[.239,-.119,.081],[.22,-.107,.13],[.191,-.085,.111]]),[.003,.018,.027,.033,.025,.019,.002],13,0,26,Y,.721)([d,-.13,0],straw,.006)
    at([teal,green,moss,honey,ivory],M([[.164,.13,-.321],[.219,.159,-.276],[.268,.18,-.18],[.283,.154,-.134],[.282,.129,-.128],[.266,.12,-.16],[.26,.132,-.171]]),[.012,.021,.017,.014,.012,.008,.002],12,0,26,Y,.822)
    if(!rich)continue
    for(let i=0;i<4;i++){
       const z=-.276+i*.068,x=[.211,.223,.227,.234][i]
       bead(honey,x*d,-.116,z,.009,.013,.013)
    }
 }
 // A lotus stud closes the sleeve at the back instead of leaving the
 // underside of the fluted spine exposed.
 at([teal,ink,teal,pond],[[0,-.073,.14],[0,-.067,.248],[0,.013,.289],[0,.114,.301],[0,.161,.263]],[.108,.125,.121,.116,.041],22,0,21,X,.613)
 bead(0x1d4747,0,.093,.322,.142,.133,.062,0,0,0,24)
 band(ochre,0,.091,.365,.098,.015)
 if(rich){
   band(spring,0,.091,.368,.083,.012)
   for(let j=0;j<8;j++){
     const a=j*PI/4,s=sin(a),c=cos(a)
     const A=(r,z)=>[r*s,.091+r*c,z]
     leaf([A(.019,.387),A(.047,.403),A(.078,.391),A(.084,.375)],.021,[honey,straw,ivory],[c,-s,0],0,.572,10)
   }
 }
 bead(honey,0,.091,.399,.031,.031,.018)
 bead(light,0,.091,.413,.021,.021,.012)
}
export function chiwen(b,k=0){
 const t=tools(b,k)
 trunk(t)
 wave(t)
 muzzle(t)
 temple(t)
 whisker(t)
}
function wave(t){
 const {b,rich,near,full,solid,at,leaf,cord,bead,eye}=t
 // Backward-returning fork, with ceramic ribs pinching to the tips.
 const barb=(P,w,c,axis)=>{
   const braid=at(c,P,[w*.46,w,w*.885,w*.426,w*.192,.002],14,0,25,axis,.466)
   for(const s of lr)braid([s,0,0],straw,.0068,.16,.763)
 }
 barb([[0,.541,.268],[0,.673,.341],[0,.739,.409],[0,.809,.426],[0,.884,.395],[0,.917,.328]],.089,[teal,moss,0x85ac80,honey,straw],Z)
 barb([[0,.699,.119],[0,.794,.046],[0,.841,-.071],[0,.897,-.108],[0,.942,-.087],[0,.974,-.039]],.081,[teal,pond,spring,honey,straw],Z)
 if(!near)return
 for(let d of lr){
    at([teal,green,0xa8bf89,ochre,straw],[[.057*d,.583,.207],[.114*d,.713,.239],[.098*d,.824,.266],[.048*d,.934,.253],[.012*d,.995,.204]],
      [.034,.057,.045,.016,.001],10,0,21,Z,.511)([d,0,0],straw,.006)
    for(let i=0;i<3;i++){
       const z=.38+.015*i,y=.251+.118*i
       const path=[[.062*d,y,z-.151],[.071*d,y+.047,z+.023],[.059*d,y+.139,z+.101-.011*i],[.017*d,y+.223,z+.139-.021*i],[0,y+.243,z+.169-.027*i]]
       at([pond,moss,spring,honey,straw],path,[.006,.052,.043,.014,.001],11,0,17,Y,.54)([d,0,0],ivory,.005)
    }
 }
}
const facePaint=ramp([teal,0x437f74,0x34786d,0x387f81,teal,ink])
function muzzle(t){
 const {b,rich,near,full,solid,at,leaf,cord,bead,eye}=t
 // The undercut between the jaws is hollow. A slight notch down the
 // forehead and a depression around each eye avoid a ball-like brow.
 solid([[-.444,.007,.162,.136,.865],[-.418,.11,.223,.089,.625],[-.377,.162,.236,.043,.668],
    [-.299,.165,.234,.036,.667],[-.215,.174,.311,.014,.704],[-.138,.189,.38,-.014,.721],
    [-.042,.206,.407,-.034,.858],[.059,.206,.385,-.101,.736],[.171,.186,.298,-.136,.681],
    [.249,.15,.231,-.119,.662],[.304,.082,.133,-.059,.811],[.328,.004,.068,.034,.965]],
    (q,v,p)=>facePaint(v,.895+.142*q+.052*abs(p)),43,53,
    (x,y,z,p,q,v)=>{
      const d=smooth(-q,.084,.774)*(1-smooth(abs(x),.117,.181))*(1-smooth(z,.047,.177))
      const ridge=.093+.005*sin(v*PI)
      const ey=smooth(abs(x),.115,.179)*(1-smooth(Math.hypot(z+.129,y-.24),.011,.122))
      const nose=(1-smooth(abs(x),.0,.047))*smooth(y,.154,.201)*(1-smooth(z,-.332,-.144))
      return [x*(1-.096*ey),y+max(0,ridge-y)*d-.021*nose,z]
    })
 // The weighted jaw and thick continuous lip sit over the beam.
 for(let d of lr){
   const reflection=[ink,0x3a6c61,0x538473,moss,teal]
   const j=[[.156*d,-.052,-.368],[.172*d,-.069,-.356],[.19*d,-.077,-.305],[.186*d,-.084,-.202],[.194*d,-.082,-.083],[.197*d,-.048,.066],[.158*d,.018,.171],[.096*d,.114,.24]]
   at(reflection,j,[.014,.034,.053,.061,.068,.087,.125,.049],14,0,29,Y,.755)
   const lip=[[0,.119,-.45],[.096*d,.106,-.417],[.173*d,.084,-.355],[.178*d,.085,-.256],[.189*d,.115,-.19],[.198*d,.098,-.113],[.223*d,.079,-.044],[.224*d,.124,.016],[.211*d,.171,.016],[.162*d,.151,-.031]]
   at([ochre,honey,straw,0xb27d3e,ochre],lip,[.023,.03,.032,.027,.025,.029,.036,.024,.019,.015],16,0,37,Y,.936)([d*.46,.986,-.361],ivory,.006,.111,.763)
   eye(d,.177,.228,-.139,.063)
   if(near){
     // enamel gum, two hooked fangs, smaller teeth at the corner
     at([umber,rouge,red,rouge,ink],[[.154*d,.014,-.373],[.17*d,.026,-.273],[.178*d,.025,-.183],[.197*d,.026,-.082],[.2*d,.039,.039]],[.023,.05,.055,.05,.038],10,0,16,Y,.36)
     for(const [z,w] of [[-.332,.023],[-.24,.032],[-.094,.026]]){
       const s=(z+.333)*.128+.173
       at([0xbd9656,ivory,porcelain],[[d*s,.082,z],[d*(s+.012),.042,z-.012],[d*(s+.015),-.013,z-.005],[d*(s+.009),-.039,z+.023]],[w*.881,w,w*.524,.002],10,0,13,X)
     }
     if(rich){
       for(let [i,z] of [-.287,-.178,-.132].entries()){
         const x=(z+.374)*.184+.174
         at([straw,ivory],[[d*x,-.062,z],[d*(x+.009),-.032,z],[d*(x+.013),.007,z-.004]],[.017,.015,.002],8,0,7,X)
       }
     }
   }
   // Nostrils and curled breath
   bead(0x427e65,.108*d,.196,-.367,.069,.057,.078,-.443,-.144*d)
   if(near){
     bead(ink,.117*d,.223,-.418,.042,.023,.034,-.572,-.396*d)
     const N=[[.046,.189,-.416],[.07,.224,-.428],[.131,.251,-.422],[.169,.221,-.395],[.171,.18,-.37],[.154,.164,-.328]].map(([x,y,z])=>[x*d,y,z])
     at([teal,spring,0xc6c78b,moss,pond],N,[.009,.018,.021,.026,.023,.009],14,0,23,Y)([d*.42,.661,-.86],straw,.0047,.121,.617)
     if(rich){
       leaf([[.037*d,.205,-.372],[.065*d,.241,-.303],[.067*d,.264,-.256],[.033*d,.305,-.209]],.039,[teal,spring,ivory],X,.12)
     }
   }
 }
}
