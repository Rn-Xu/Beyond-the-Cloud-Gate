// A lacquer box with a recessed nest, actual wall thickness,
// three hinges and two pivoting handles. The origin is the centre of its
// footprint. Positive z faces the person reading the letter.
import {T,PI,tau,half,sin,cos,smooth,lerp,min,max,abs,sqrt,pow,tint,col,vec,group,mesh,surface,Batch,WOOD,WHITE} from './base'
import {pair,weld,fine} from './craft'
import {spun,leaf,sun,claret,CELADON,COPPER,FIBRE,deep,shade,ice,celadon,ink,rust,umber} from './springclay'
import {honed,carved,axle} from './shapedwood'
import {journal,pressLabel} from './boundpages'
export const hingeY=.578,hingeZ=-.425
export const gold=0xc19153,lace=0xd8b677,wood=0x993b21,frame=0x752b21,mid=0x763326
const brass=0x80502d,bronze=0x593522,low=0x3e2420,edge=0xc97739,accent=0x9ab9a1
const lake=0x1f4747,blue=0x20373a,green=0x446e65,star=0xeee0ac
const silk=81
function foot(b,x,z){
 b.frame(x,0,z,0,()=>{
   carved(b,[[0,0,0,0,low],[0,.056,.057,.017,low],[.006,.061,.062,.021,bronze],
    [.012,.062,.063,.021,mid],[.018,.062,.062,.019,lace],[.021,.058,.058,.018,brass],
    [.025,.056,.056,.018,low],[.039,.058,.059,.013,frame],[.048,.064,.064,.013,mid],
    [.06,.08,.079,.012,wood],[.066,.081,.081,.012,low],[.066,0,0,0,low]],WOOD,3,3)
 })
}
function caseShell(b){
 for(let d of pair)for(let e of pair)foot(b,.479*d,.282*e)
 carved(b,[[.065,0,0,0,low],[.065,.565,.36,.023,low],[.071,.58,.385,.029,mid],
    [.08,.59,.396,.029,frame],[.086,.594,.399,.027,brass],[.092,.597,.402,.026,gold],
    [.096,.596,.402,.026,edge],[.107,.593,.398,.026,low],[.112,.589,.395,.025,mid],
    [.127,.581,.388,.021,wood],[.153,.572,.381,.018,frame],[.159,.553,.354,.018,low],[.159,0,0,0,low]],WOOD,4,1)
 for(let d of pair){
    // Front and back stiles, with a separate inner rim.
    b.frame(0,0,.357*d,d===1?0:PI,()=>{
       honed(b,0xb64c29,0,.146,0,1.158,.418,.059,.013,.0049)
       honed(b,0x5c3027,0,.156,-.031,1.042,.401,.014,.0041,.0027,81,2)
       for(let h of [.156,.513]){
          honed(b,wood,0,h,.024,1.162,.041,.027,.007,.0037)
          b.box(brass,0,h+.022,.038,1.12,.007,.0049,COPPER)
          b.box(0x6c3725,0,h+.016,.038,1.119,.003,.0046,FIBRE)
       }
       for(let x of [-.546,.546])honed(b,frame,x,.184,.024,.063,.336,.028,.01,.0045)
    })
    b.frame(.552*d,0,0,half*d,()=>{
       honed(b,0x863122,0,.142,0,.666,.417,.061,.011,.0042)
       honed(b,0x764535,0,.151,-.03,.638,.407,.014,.004,.0027,81,2)
    })
 }
 const P=[[.536,.552,.36,.018,frame],[.54,.58,.384,.021,mid],[.547,.59,.394,.022,brass],
   [.551,.59,.394,.022,lace],[.556,.589,.393,.022,mid],[.566,.586,.391,.022,frame],
   [.571,.584,.389,.022,low],[.574,.578,.384,.021,edge],[.574,.569,.377,.02,gold],
   [.574,.564,.372,.019,mid],[.574,.535,.341,.017,wood],[.574,.532,.337,.016,lace],
   [.574,.526,.332,.015,gold],[.573,.52,.324,.014,frame],[.568,.516,.321,.014,mid],
   [.547,.515,.32,.014,low],[.539,.54,.341,.016,mid],[.536,.552,.36,.018,frame]]
 carved(b,P,WOOD,b.compact?3:5,1)
}

// Curved metal straps, with a centre rib, edge piping and raised rivets.
function fittings(b){
 for(let d of pair){
   b.frame(0,0,0,d>0?0:PI,()=>{
      for(let e of pair){
         const x=.442*e
         honed(b,bronze,x,.117,.394,.082,.45,.013,.005,.0013,COPPER,2)
         honed(b,brass,x,.123,.399,.063,.443,.009,.004,.0017,COPPER,2)
         for(let u of pair)honed(b,gold,x+.029*u,.141,.404,.004,.406,.0038,.0015,.00074,COPPER,2)
         for(let j=0;j<5;j++){
            const y=.158+.092*j
            b.egg(ink,x,y,.404,.0121,.0121,.0031,COPPER,10)
            b.egg(j%2?gold:lace,x,y,.406,.0089,.0089,.004,COPPER,9)
         }
      }
      for(let h of [.165,.529]){
         b.rod(0xce9651,[-.376,h,.393],[.376,h,.393],.0034,.0034,COPPER,8)
      }
   })
   b.frame(d*.586,0,0,d*half,()=>{
      // A bronze drop handle in a pair of fluted escutcheons.
      for(let e of pair)b.frame(e*.121,.394,0,0,()=>{
         axle(b,[[-.009,.047,bronze],[-.001,.049,bronze],[.005,.041,brass],[.007,.038,gold],[.009,.035,brass],
            [.009,.029,ink],[.01,.025,gold],[.018,.021,bronze],[.026,.014,brass],[.031,.013,bronze],[.032,0,gold]],18,COPPER)
         b.ring(brass,0,-.014,.039,.023,.0061,0,half,0,20,7)
         b.ring(gold,0,-.015,.039,.017,.0023,0,half,0,20,6)
      })
      const arc=[[-.122,.37,.035],[-.142,.346,.035],[-.136,.308,.035],[-.114,.276,.036],
         [-.071,.251,.036],[0,.246,.036],[.071,.251,.036],[.114,.276,.036],
         [.136,.308,.035],[.142,.346,.035],[.122,.37,.035]]
      b.tube(gold,arc,.0096,31,8,.0096,COPPER)
      b.rod(blue,[-.063,.248,.036],[.063,.248,.036],.013,.013,CELADON,12)
      for(let e of pair)b.rod(0xf0cf8e,[.049*e,.248,.036],[.062*e,.248,.036],.014,.014,COPPER,12)
   })
 }
 // Two fixed leaves and a free knuckle for each hinge.
 for(let x of [-.426,0,.426]){
    honed(b,brass,x,.418,-.398,.131,.142,.014,.005,.002,COPPER)
    for(let d of pair){
       b.rod(gold,[x+.045*d,hingeY,hingeZ],[x+.071*d,hingeY,hingeZ],.017,.017,COPPER,14)
       b.tube(bronze,[[x+.055*d,.538,-.401],[x+.055*d,.545,-.419],[x+.055*d,.554,hingeZ],[x+.055*d,hingeY,hingeZ]],.0089,9,8,.0097,COPPER)
       for(let y of [.437,.504])b.egg(lace,x+d*.041,y,-.405,.009,.009,.005,COPPER,9)
    }
    b.rod(0x65371d,[x-.074,hingeY,hingeZ],[x+.074,hingeY,hingeZ],.0067,.0067,COPPER,16)
 }
}
function panel(b){
 // Clover-shaped latch plate. The hasp slides from the lid in front of it.
 b.frame(0,.381,.399,0,()=>{
    const n=b.compact?36:68
    const R=[[.0,.014,low],[.003,.103,bronze],[.008,.108,brass],[.012,.105,gold],[.013,.099,bronze],
       [.014,.095,brass],[.014,.088,mid],[.015,.083,ink],[.016,.076,green],[.017,.069,blue],
       [.018,.064,brass],[.02,.061,gold],[.02,.057,bronze],[.021,.043,brass],[.021,.007,brass]]
    const g=surface(n,R.length-1,(u,v,i,j)=>{
       const a=u*tau,[z,r,c]=R[j],L=r*(1+.157*cos(4*a)-.041*cos(8*a))
       return [sin(a)*L,cos(a)*L,z,u,v,c]
    })
    delete g.gridSize;b.add(weld(g,n),WHITE,COPPER)
    for(let i=0;i<4;i++){
       const a=i*half
       b.egg(gold,.097*cos(a),.097*sin(a),.012,.0078,.0078,.0056,COPPER,10)
    }
 })
 for(let d of pair){
    for(let x of [.066,.142]){
       const X=d*x
       honed(b,bronze,X,.352,.422,.033,.061,.017,.004,.003,COPPER,2)
       for(let e of pair)b.rod(gold,[X,.381+.021*e,.428],[X,.381+.021*e,.451],.0081,.007,COPPER,10)
       honed(b,gold,X,.362,.453,.028,.038,.009,.004,.002,COPPER,2)
    }
 }
}
export function padAt(x,z){
 const a=x/.218,c=z/.319,r=sqrt(a*a+c*c)
 const billow=.019*(1-smooth(r,.84,1.24))-.022*(1-smooth(r,.09,.771))
 const waves=(.0038*sin(4*a+20*c)+.0046*cos(24*a-7*c))*smooth(r,.29,.761)
 return .29+billow+waves
}
function inset(b){
 // Two padded compartments for the book of journeys and the letter.
 for(let d of pair){
    honed(b,0x723127,.374*d,.159,0,.266,.113,.594,.023,.011,silk)
    honed(b,0xb75636,.374*d,.272,0,.258,.017,.587,.014,.005,silk)
    honed(b,0x43292a,.229*d,.161,0,.017,.158,.637,.0044,.0016)
    b.rod(0xdd9657,[.229*d,.316,-.315],[.229*d,.316,.317],.004,.0039,FIBRE,9)
 }
 // The soft central hollow is deeper than the folded charm. It actually
 // bears the weight of the sleeping bird's tassel.
 const mat=surface(29,35,(u,v)=>{
    const a=u*2-1,c=v*2-1,x=.218*a,z=.319*c,r=sqrt(a*a+c*c)
    const h=padAt(x,z)
    return [x,h,z,u,v,tint(0x584859,1.+.84*(h-.284)+.207*(1-smooth(r,.747,1.17))+.176*sin(c*14+a*6))]
 },true)
 delete mat.gridSize;b.add(mat,WHITE,silk)
 for(let d of pair){
    b.rod(0xf3c578,[.204*d,.293,-.298],[.204*d,.293,.298],.004,.004,FIBRE,8)
    for(let j=0;j<11;j++){
       const z=(j-5)*.054
       b.egg(gold,.204*d,.295,z,.0051,.0034,.007,FIBRE,7)
    }
 }
 b.contact?.(.377,.28947,.042,.301,.421,.798,true)
 b.contact?.(-.373,.28947,.061,.298,.366,.706,true)
 b.frame(.377,.289,.042,-.018,()=>journal(b,.224,.321,.045,15))
 b.frame(-.373,.289,.061,.027,()=>{
   for(let k=0;k<4;k++){
     const y=.012*k
     b.frame(.0025*cos(k*3),y,.0026*sin(k),.051*sin(1.9*k),()=>honed(b,k===3?0xf2d8a7:0xd8af77,0,0,0,.209,.012,.276,.007,.002,82,2))
   }
   // Folded envelope with corner seams and a stamped string tie.
   for(let e of pair){
      b.rod(0xc39462,[.096*e,.049,-.124],[0,.049,.025],.00141,.00151,FIBRE,6)
      b.rod(claret,[.101*e,.05,0],[0,.05,.006],.0029,.003,FIBRE,6)
   }
   b.rod(claret,[.02,.05,-.138],[.006,.05,.137],.0028,.00281,FIBRE,6)
   b.frame(0,.051,.004,.132,()=>spun(b,[[0,0,low],[0,.023,frame],[.003,.024,mid],[.007,.024,lake],[.009,.021,gold],
      [.01,.019,0x9f2916],[.011,.017,0xce331a],[.011,0,0xc54423]],17))
   b.rod(0xe5ba76,[-.011,.062,.005],[.008,.062,.005],.00156,.00186,FIBRE,6)
 })
}
export function casket(b){
 caseShell(b)
 fine(b,f=>{fittings(f);panel(f);inset(f)})
}
