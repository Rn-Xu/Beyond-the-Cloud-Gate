// 归凤 · a vermilion guardian facing out along each raised hip.
// The keel, claws and three feathered sickles lock into a rounded shoe.
import {PI,tau,sin,cos,abs,smooth,tint} from './base'
import {tools,lr,ink,teal,pond,green,light,straw,ochre,ivory,honey,red,rouge,indigo,spring,moss,porcelain,coal,umber,Z} from './chiforge'
import {X,Y,ramp} from './carving'
const blue=0x22566c,deep=0x203752,rust=0xab4426,orange=0xd5823e,jade=0x7aaf8f
const warm=[rouge,rust,orange,straw]
const cool=[deep,teal,green,jade,ivory]
const wings=[ink,teal,0x277579,spring,0xd6b868]
function throne(t){
 const {b,near,rich,full,solid,at,cord,bead,leaf,eye}=t
 solid([[-.31,.009,.142,.101],[-.22,.086,.136,-.004],[-.128,.126,.143,-.081],[.052,.154,.094,-.147],[.164,.128,.071,-.13],[.219,.067,.029,-.104],[.237,.002,-.008,-.033]],(q,v,p)=>tint(q<-.36?deep:teal,.836+q*.197+abs(p)*.119),26,22)
 for(let d of lr){
   const M=P=>P.map(([x,y,z])=>[x*d,y,z])
   const seat=M([[.018,.094,-.265],[.121,.007,-.172],[.164,-.016,-.059],[.139,-.063,.067],[.112,-.044,.147],[.113,-.009,.184],[.076,.019,.188],[.021,-.025,.19]])
   at([ink,blue,green,jade,spring,green],seat,[.014,.048,.049,.048,.041,.037,.025,.012],14,0,25,Y,.856)([d,-.27,0],honey,.008)
   if(near){
     // Foot, three talons bent over the edge of the seat.
     at([deep,moss,honey],M([[.084,.129,.004],[.112,.078,.037],[.128,.035,.104]]),[.053,.051,.037],12,0,11,Y,.782)
     for(let j=0;j<3;j++){
        const z=.084+j*.035,x=.181-.015*j
        at([ochre,honey,straw,ivory],M([[.109,.054,z],[x,.041,z+.004],[x+.016,.017,z+.011],[x+.016,-.006,z+.024],[x,-.026,z+.036]]),[.009,.017,.016,.011,.002],9,0,13,X)
     }
   }
 }
 if(near){
   bead(ochre,0,-.011,.212,.067,.067,.028)
   bead(light,0,-.011,.232,.046,.046,.021)
   if(rich){
      t.band(straw,0,-.011,.238,.048,.006)
      t.band(pond,0,-.011,.25,.019,.003)
   }
 }
}
function breast(t){
 const {rich,near,at,leaf,solid,bead}=t
 solid([[-.253,.003,.14,.131],[-.211,.081,.207,.095],[-.096,.141,.249,.036],[.046,.163,.294,.008],[.149,.136,.303,.067],[.236,.081,.254,.163],[.26,.005,.203,.191]],(q,v)=>tint(q<-.16?ochre:teal,.677+.187*q+.289*v),28,25)
 const breast=at([rouge,red,0xb74621,0xc95a29,orange],[[0,.188,.081],[0,.193,.146],[0,.26,.181],[0,.361,.151],[0,.44,.103],[0,.525,.116],[0,.551,.189]],
    [.137,.15,.132,.106,.084,.089,.08],30,0,34,X,.98)
 if(!near)return
 for(let d of lr){
   const M=P=>P.map(([x,y,z])=>[x*d,y,z])
   const plume=M([[.045,.49,.154],[.096,.419,.131],[.124,.346,.109],[.143,.272,.033],[.11,.237,-.113],[.054,.273,-.217]])
   at([ochre,orange,honey,spring,teal],plume,[.016,.033,.043,.044,.033,.002],11,0,21,Z,.542)([d,0,0],ivory,.006,.122,.816)
   for(let j=0;j<4;j++){
      const a=.75+(.034+j*.052)*d
      const c=j%2?[rouge,red,0xc45522,honey]:[rouge,0xa33621,0xc66a2c,straw]
      breast.lobe(a,.321+j*.054,.042,-.194,.024,c,1,.031*d)
      breast.lobe(a,.472+j*.038,.04,-.221,.023,c,1,.039*d)
      if(rich)breast.lobe(a,.612+j*.022,.042,-.208,.017,[rouge,orange,honey,straw],1,.029*d)
   }
 }
 if(rich){
    for(let i=0;i<4;i++){
       const h=.657-.063*i,u=.041*i
       for(const d of (i===0?[1]:lr)){
          breast.lobe(.75+d*u,h,.028,-.108,.018,[rouge,red,honey,straw],1,.003*d)
       }
    }
 }
 breast.lobe(.75,.491,.046,-.19,.032,[red,honey,ivory,honey])
 breast.lobe(.75,.347,.03,-.158,.031,[red,orange,honey,straw])
}
function head(t){
 const {solid,rich,near,full,at,leaf,eye,bead,band}=t
 solid([[-.047,.002,.504,.491],[.047,.088,.602,.415],[.132,.124,.662,.428],[.22,.137,.648,.444],[.283,.098,.598,.464],[.309,.057,.549,.49],[.326,.004,.508,.5]],
   (q,v,p)=>tint(q<0?red:rust,.831+.177*q+.137*abs(p)),34,33)
 // Upper mandible with an overhanging hooked tip, lower mandible has
 // a separate seat and an inset umber line between them.
 solid([[.208,.012,.518,.494],[.27,.065,.526,.456],[.337,.058,.511,.454],[.398,.031,.475,.465],[.417,.002,.466,.464]],ochre,18,18)
 solid([[.226,.003,.547,.489],[.29,.087,.582,.504],[.346,.063,.551,.493],[.411,.033,.517,.478],[.44,.019,.486,.439],[.446,.003,.444,.429]],
   (q,v,p)=>tint(v<.687?honey:ochre,.873+.381*q+.121*abs(p)),26,23)
 if(near){
   at([honey,straw,ivory],[[0,.617,.236],[0,.572,.322],[0,.528,.391],[0,.492,.434],[0,.441,.447]],[.019,.012,.009,.008,.002],11,0,17,X)
   at([red,orange,straw],[[0,.591,.231],[0,.671,.169],[0,.693,.059],[0,.71,-.042],[0,.762,-.062],[0,.81,-.047]],[.021,.064,.05,.033,.016,.002],14,0,19,X,.838)([0,.27,1],ivory,.006)
 }
 for(let d of lr){
    const M=P=>P.map(([x,y,z])=>[x*d,y,z])
    const tail=M([[.047,.572,.213],[.067,.63,.138],[.104,.667,.042],[.116,.667,-.091],[.093,.729,-.161],[.066,.792,-.144],[.063,.834,-.099]])
    at([rouge,red,orange,honey,ivory],tail,[.03,.054,.043,.037,.026,.014,.002],13,0,29,Y,.547)([d,.017,0],straw,.0058)
    eye(d,.122,.546,.218,.042,-1)
    if(!near)continue
    bead(ink,d*.074,.542,.32,.007,.011,.019,.442,-.329*d)
    t.cord(M([[.048,.485,.271],[.074,.501,.307],[.052,.495,.36],[.019,.471,.409]]),.007,umber,.0034,14)
    const P=M([[.046,.588,.284],[.119,.593,.247],[.134,.603,.189],[.125,.577,.086],[.122,.58,.008],[.098,.624,-.057],[.064,.662,-.053]])
    at([ochre,honey,straw,0xd3994f,red],P,[.017,.018,.019,.027,.019,.014,.002],11,0,24,Y,.917)([d,0,0],ivory,.0053,.156,.721)
    const Q=M([[.101,.511,.27],[.134,.49,.219],[.127,.483,.118],[.108,.513,.049],[.085,.52,-.024],[.064,.482,-.094],[.076,.444,-.137]])
    at([ochre,ivory,porcelain,light,teal],Q,[.007,.022,.033,.036,.022,.017,.002],13,0,25,Y,.717)([d,-.142,.181],honey,.005,.166,.902)
    if(rich){
       for(let j=0;j<3;j++){
          const v=j/2
          const path=M([[.082,.491-.05*v,.134],[.118,.458-.05*v,.089],[.106,.434-.093*v,.024],[.071,.432-.117*v,-.035],[.048,.38-.125*v,-.068]])
          at(j===0?warm:[rouge,red,0xb85028,honey],path,[.009,.037,.032,.019,.001],11,0,16,Y,.528)([d,0,-.181],orange,.004)
       }
    }
 }
}
export function xuanniao(b,k=0){
 const t=tools(b,k)
 throne(t)
 breast(t)
 for(let d of lr)wing(t,d)
 tail(t)
 head(t)
}
function wing(t,d){
 const {b,near,rich,full,solid,at,cord,bead,leaf}=t
 const M=P=>P.map(([x,y,z])=>[x*d,y,z])
 const P=M([[.097,.154,.113],[.164,.194,.047],[.198,.299,-.073],[.226,.412,-.127],[.254,.53,-.108],[.236,.633,-.152],[.174,.71,-.197]])
 at([ink,teal,green,spring,0xcb8a40,straw],P,[.046,.104,.106,.088,.067,.037,.002],15,0,25,Y,.351)([d,0,0],honey,.008)
 // Remiges grow in a fan. Each barb has a separate keel aligned with
 // the glazed surface, wrapped points and a dark slot below it.
 for(let i=0;i<6;i++){
   if(!near&&i%2)continue
   const f=i/5,h=.197+f*.412,z=-.522+.24*f,x=.139+f*.166
   const centers=M([[.094,.144,.011],[.168+f*.038,.11+.126*f,-.113],[x+.017,h-.111,z+.204],[x+.036,h-.038,z+.092],[x+.005,h+.026,z+.049],[x-.033,h+.048,z-.026]])
   const feather=i%2?[ink,blue,0x276370,green,0x90aa76,straw]:[indigo,teal,pond,green,light,straw]
   at(feather,centers,[.012,.062,.067,.037,.017,.0015],12,0,21,Y,.442)([d,.038,.019],i%2?straw:light,.0057,.253,.841)
 }
 if(!near)return
 const curl=M([[.076,.224,.151],[.138,.244,.111],[.193,.272,.077],[.246,.292,.031],[.255,.354,-.081],[.252,.441,-.067],[.23,.482,-.011],[.208,.445,.044]])
 at([rouge,rust,orange,honey,ivory],curl,[.018,.062,.063,.046,.037,.021,.017,.002],15,0,28,Y,.527)([d,.417,0],ivory,.0087,.096,.807)
 for(let i=0;i<(rich?6:3);i++){
    const f=i/(rich?5:2),x=.161+.077*f
    const p=M([[x-.038,.189+.122*f,.073],[x+.016,.182+.15*f,.023],[x+.047,.131+.221*f,-.06],[x+.062,.159+.23*f,-.149],[x+.053,.239+.23*f,-.19]])
    at(i%2?[teal,spring,jade,straw]:[ink,green,spring,light],p,[.009,.038,.036,.021,.002],11,0,14,Y,.524)
 }
 if(rich){
   // Raised sun disk in the crook of the wing.
   bead(ochre,d*.246,.274,.012,.023,.064,.067)
   t.band(straw,d*.267,.274,.012,.049,.007,0,PI/2)
   bead(rouge,d*.27,.274,.012,.017,.041,.041)
   bead(honey,d*.287,.274,.012,.007,.022,.022)
 }
}
function tail(t){
 const {rich,full,near,at,leaf,bead}=t
 // The centre streamers follow the slope of the ridge before turning
 // back upwards, leaving an opening of sky between the wings.
 at([deep,teal,green,0x3c8892,spring,ivory],[[0,.141,-.091],[0,.129,-.255],[0,.173,-.388],[0,.302,-.448],[0,.441,-.417],[0,.517,-.338],[0,.594,-.35]],
    [.105,.093,.091,.071,.037,.018,.002],15,0,32,X,1.264)([0,.327,-1],honey,.012,.211,.881)
 for(let d of lr){
    const p=[[.033*d,.127,-.185],[.134*d,.137,-.224],[.162*d,.186,-.367],[.117*d,.312,-.404],[.096*d,.461,-.327],[.146*d,.536,-.323],[.151*d,.598,-.389]]
    at([teal,green,jade,red,orange,straw],p,[.035,.057,.061,.053,.049,.021,.001],12,0,26,X,1.194)([d*.54,0,-.922],straw,.0068,.152,.892)
    if(!rich)continue
    for(let i=0;i<3;i++){
       const h=.117+i*.076,z=-.316-.037*i,x=.056+.036*i
       at(wings,[[.047*d,h,z+.057],[x*d,h+.056,z-.086],[x*.741*d,h+.122,z-.126],[.026*d,h+.167,z-.114]],[.017,.043,.036,.002],11,0,13,X,.68)([.2*d,0,-1],ivory,.005)
    }
 }
}
