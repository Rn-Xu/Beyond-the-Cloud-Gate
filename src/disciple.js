import {T,PI,tau,sin,cos,abs,exp,lerp,smooth,vec,col,surface,tint,Batch,WHITE} from './base'
import {sweep,plume,pa,glaze,X,Y} from './carving'
import {turn,weld,pair,leafRelief} from './craft'

const hair=0x211c29,coal=0x191728,gold=0xe3a252,shine=0xffde91,jade=0x3bb8bb,steel=0xcff5ff,ink=0x13283d
// An almond shaped opening fitted directly to the cheek. The limbus and
// pupil are cut off by the real lids, including at a grazing viewing angle.
function eyes(b,arc,d,c){
 const shape=t=>sin(PI*t)**.818
 const rim=(t,u,dr=0)=>{
    const arcWidth=shape(t),v=.426+.024*t+.055*(u-.384)*arcWidth
    const a=.154+.561*t
    return arc(a,v,.00209+.0034*arcWidth*sin(PI*u)+dr)
 }
 const iris=c.style?0xc27529:0x419a95
 b.add(surface(32,12,(t,u)=>{
    const r=Math.hypot((t-.463)*2.886,(u-.553)*1.394)
    let color=col(0xfbe8d9)
    if(r<.592){
       color=col(0x201b2c).lerp(col(iris),.168+.795*(1-u)*smooth(r,.13,.438)*(1-smooth(r,.454,.607)))
       if(r<.319)color.set(0x170f1d)
    }else color.lerp(col(0xae7579),.359*(1-shape(t))+.21*u*u)
    return [...rim(t,u),t,u,color]
 },d>0),WHITE)
 for(const u of [0,1]){
    const p=[0,.151,.294,.517,.761,.921,1].map(t=>rim(t,u,.00039))
    sweep(b,p,u?[.00061,.00176,.0022,.00244,.00286,.0025,.00027]:
      [.00051,.00062,.00091,.00071,.00113,.00147,.00017],u?0x231626:0x774140,.675,6,16,Y)
 }
 sweep(b,[rim(.649,1),rim(.878,1),rim(.995,1),arc(.771,.467,.002)],
      [.0014,.0026,.00188,.000071],hair,.621,5,9,Y)
 sweep(b,[.08,.287,.565,.817,.96].map(t=>arc(.154+.557*t,.443+.022*t+.031*shape(t),.00155)),
      [.00007,.00096,.00098,.00058,.00007],0xbc7867,.604,5,9,Y)
 for(let k=0;k<3;k++){
    const a=.845+k*.054
    sweep(b,[rim(a,1),arc(.198+.557*a,.487-k*.0062,.0038),arc(.213+.557*a,.494-k*.006,.0041)],
     [.00152,.0009,.00003],hair,.621,4,4,Y)
 }
 b.egg(0xfffdf5,...rim(.461+.058*d,.719,.00083),.00179,.00179,.0014,0,8)
 b.egg(0xebdeaa,...rim(.442-.059*d,.264,.00063),.00097,.00072,.00066,0,6)
}
// Forward is -Z. Fasten the crown to the hair and fit the eyes and brows
// directly to the curved planes of the face instead of using flat decals.
function portrait(b,h,c,close){
 const {skin,hem,lining}=c
 const profile=[[1.448,.012,.026,-.235],[1.468,.051,.068,-.201],[1.498,.084,.095,-.18],
  [1.556,.103,.109,-.174],[1.598,.109,.112,-.168],[1.646,.11,.11,-.161],
  [1.713,.107,.102,-.155],[1.759,.076,.078,-.149],[1.776,.006,.008,-.14]]
 const [heights,radii,depths,centers]=profile[0].map((_,i)=>profile.map(q=>q[i]))
 const face=(a,v,extra=0)=>{
   const y=pa(heights,v),covered=1-.42*smooth(v,.625,.846),x=(pa(radii,v)*covered+extra)*sin(a),F=cos(a)
   const round=Math.sign(F)*abs(F)**.735
   const nose=.0161*exp(-1*(x/.0137)**2-((y-1.541)/.025)**2)+
       .0067*exp(-1*(x/.0148)**2-((y-1.574)/.054)**2)+
       .0056*exp(-1*((abs(x)-.011)/.0071)**2-((y-1.536)/.012)**2)
   return [x,y,pa(centers,v)-(pa(depths,v)*covered+extra)*round-(F>.55?nose:0)]
 }
 b.rod(skin,[0,1.334,-.099],[0,1.559,-.154],.069,.059,0,14)
 const N=close?84:18
 b.add(weld(surface(N,close?52:13,(u,v)=>{
   const a=tau*u
   const blush=exp(-1*((abs(sin(a))-.58)/.23)**2-((v-.345)/.091)**2)
   return [...face(a,v),u,v,col(skin).lerp(col(0xcc6959),.27*blush).multiplyScalar(.814+.245*smooth(v,.09,.411))]
 },true),N),WHITE)
 for(const d of pair){
   b.egg(skin,.106*d,1.555,-.149,.019,.039,.023,0,8,.235)
   if(close){
     b.egg(0xb76f5b,.119*d,1.554,-.157,.008,.022,.01,0,8)
     b.egg(shine,.114*d,1.526,-.154,.006,.007,.006,0,7)
     b.egg(jade,.114*d,1.51,-.154,.006,.012,.006,0,7)
     const arc=(a,v,extra=.002)=>face(d*a,v,extra)
     // Raised brow below a temple lock, with the outer tips drawn upward.
     sweep(b,[arc(.147,.522),arc(.32,.558),arc(.54,.567),arc(.82,.558)],
       [.001,.0051,.004,.0001],hair,.53,6,10,Y)
     eyes(b,arc,d,c)
     sweep(b,[arc(.037,.319,.0011),arc(.082,.321,.0019),arc(.124,.323,.00143)],
       [.00024,.00119,.00036],0xb5735e,.667,5,6,Y)
     // Fine wires set the earring away from the jaw.
     b.tube(shine,[[d*.115,1.514,-.154],[d*.12,1.496,-.15],[d*.124,1.485,-.149]],.0016,6,4)
     b.egg(shine,d*.124,1.484,-.148,.0048,.005,.0049,0,7)
     b.egg(c.style?0xb63823:0x38afa8,d*.125,1.472,-.148,.0052,.0097,.0049,0,9)
   }
   const P=(x,y,z)=>[d*x,y,z]
   plume(h,[P(.047,1.737,-.233),P(.09,1.679,-.232),P(.108,1.589,-.208),
     P(.115,1.503,-.149),P(.147,1.411,-.047)],.019,[hair,coal,0x442836],Y,.31*d,13,.51,7)
   sweep(h,[P(.028,1.738,-.243),P(.089,1.697,-.251),P(.119,1.639,-.201),
     P(.109,1.644,-.136),P(.051,1.766,-.056)],[.017,.037,.028,.034,.022],[coal,hair,0x3e3144],.59,9,14,Y,d*.48,1)
 }
 if(close){
   sweep(b,[face(-.201,.262,.0016),face(-.058,.259,.0021),face(0,.262,.0019),
     face(.058,.259,.0021),face(.201,.262,.0016)],[.001,.0031,.0028,.0031,.001],0xad5146,.67,6,10)
   b.add(surface(14,4,(u,v)=>{
     const t=2*u-1
     return [...face(.194*t,.256-(1-t*t)*.0127*v,.0027*(1-t*t)+.00079),u,v,
       tint(0xd4726a,.67+.518*sin(PI*v))]
   }),WHITE)
   for(const d of pair)leafRelief(b,(a,v,h)=>face(a,v,.0014+h),[.006*d,.596],[.063*d,.661],
      .021,[0xb52c24,0xdb5641,0xf19b54],d*.013,7,.001)
   b.egg(0xb03128,...face(0,.615,.0016),.0031,.0051,.0026,0,8)
 }
 h.add(weld(surface(N,close?16:9,(u,v)=>{
   const a=u*tau,s=sin(a),f=cos(a)
   const phi=lerp(1.917-.946*f+.068*cos(3*a)+.047*cos(6*a),.002,v)
   const r=sin(phi)*(1+.011*cos(27*a+v*.63))
   return [.131*r*s,1.616+.179*cos(phi),-.148-.152*r*f,u,v,tint(hair,.926+.232*cos(31*a+.82*v))]
 },true),N),WHITE)
 h.egg(hair,0,1.799,-.089,.07,.078,.072,0,13)
 turn(b,0,1.749,-.093,[[.004,.082,gold],[.014,.085,shine],[.023,.077,hem],[.051,.079,lining],[.061,.082,gold],[.068,.071,shine]],16)
 for(const d of pair){
   b.tube(gold,[[d*.049,1.795,-.153],[d*.042,1.849,-.158],[0,1.888,-.114]],.006,7,5,.003)
   b.egg(shine,d*.106,1.824,-.092,.012,.012,.012,0,7)
 }
 b.rod(shine,[-.136,1.824,-.094],[.132,1.824,-.094],.003,.005)
 if(close){
   for(const d of pair){
     for(let k=0;k<4;k++){
       const a=(k+.5)*PI/4
       const map=(u,v,h)=>[d*(.081+h)*sin(a+u),1.77+v,-.093-(.081+h)*cos(a+u)]
       leafRelief(b,map,[0,0],[0,.039],.193,[gold,hem,shine],0,7,.004)
       b.egg(shine,...map(0,.019,.004),.004,.004,.004,0,6)
     }
     for(let k=0;k<3;k++){
       const off=.007*k
       sweep(h,[[d*(.031+off),1.736,-.248],[d*(.069+off),1.682-off*.47,-.263+off],
          [d*(.093+off),1.621,-.229+off],[d*(.116+off),1.554,-.162],[d*(.12+off),1.522,-.105]],
          [.001,.00168,.0011,.001,.00005],[hair,0x534051,hair],.541,5,16,Y)
     }
     for(let m=0;m<3;m++){
       const P=(x,y,z)=>[x*d,y,z]
       sweep(b,[P(.014,1.815,-.167),P(.042+m*.007,1.823+m*.008,-.18+m*.006),P(.063+m*.011,1.831+m*.015,-.147+m*.006)],
        [.004,.008,.00013],[gold,shine,c.hem],.414,6,9,Y)
     }
   }
 }
 b.egg(jade,0,1.83,-.166,.014,.018,.009,0,9)
 for(let k=-2;k<=2;k++){
   const t=k/2,points=[[.043*t,1.707,-.043],[.061*t,1.604,.038],[.071*t,1.502,.223],
     [.099*t-.038,1.451,.515],[.114*t,1.373-.047*t,.865-.04*t*t],[.138*t+.057,1.37+.051*t,1.253+.103*cos(t*2.04)]]
   sweep(h,points,[.046,.041,.038,.033,.027,.001],[coal,hair,0x423143,0x684453],.516,close?11:7,close?24:12,X,.51*t,1)
 }
}
function sash(b,points,width,base,rim,n,tilt){
 const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
 const p=vec(),q=vec(),s=vec(),axis=vec()
 b.add(surface(6,n,(u,v)=>{
   const a=u*2-1
   path.getPoint(v,p);path.getTangent(v,q)
   const D=.189+tilt+.822*sin(v*5.14+tilt)
   axis.set(cos(D),sin(D),0)
   axis.addScaledVector(q,-q.dot(axis)).normalize()
   s.crossVectors(q,axis)
   p.addScaledVector(axis,width*a*(1-.54*v**9))
   p.addScaledVector(s,.157*width*(1-a*a))
   return [p.x,p.y,p.z,u,v,tint(u===0||u===1?rim:base,.781+.246*cos(a*2.596-v*5.73))]
 }),WHITE)
}
function upper(b,c,close){
 const {hem,lining,robe,skin}=c
 const N=close?44:16
 const torso=(a,v,r=0)=>{
   const flutes=.0041*sin(13*a+v*3.28)*sin(PI*v)
   const width=pa([.158,.147,.173,.207,.225,.159,.073],v)+r+flutes
   const depth=pa([.135,.14,.146,.16,.149,.096,.061],v)+r+flutes
   return [sin(a)*width,.931+.492*v,-.046-.087*v-cos(a)*depth]
 }
 b.add(weld(surface(N,14,(u,v)=>[...torso(tau*u,v),u,v,tint(robe,.794+.171*sin(13*u*tau+v*3.28))],true),N),WHITE)
 for(const d of pair){
   b.add(surface(8,20,(u,v,i)=>{
      const a=d*(.969-1.808*smooth(v,.016,1))+.397*(2*u-1),band=i===0||i===8?gold:i===1||i===7?lining:hem
      return [...torso(a,1-v,.008+.004*d+.005*sin(PI*u)),u,v,band]
   }),WHITE)
 }
 b.add(weld(surface(N,6,(u,v,i,j)=>[...torso(tau*u,.021+.221*v,.018),u,v,[shine,gold,ink,hem,ink,gold,shine][j]],true),N),WHITE)
 if(close){
   // A short jade pendant on a gilt frog fastening joins the two lapels.
   b.ring(gold,0,1.304,-.321,.027,.004,0,0,0,17,5)
   b.egg(hem,0,1.305,-.321,.024,.025,.006,0,10)
   b.egg(shine,0,1.305,-.328,.018,.017,.005,0,10)
   b.egg(jade,0,1.305,-.332,.012,.015,.006,0,10)
   for(const d of pair)b.tube(gold,[[d*.008,1.291,-.321],[d*.021,1.321,-.318],[d*.062,1.345,-.304]],.003,8,5)
   b.rod(shine,[0,1.286,-.321],[0,1.264,-.316],.003,.003,0,6)
   b.egg(0x399f9c,0,1.251,-.313,.009,.019,.009,0,9)
 }
 b.egg(shine,0,.994,-.222,.058,.045,.013,0,10)
 b.egg(hem,0,.994,-.233,.045,.041,.011,0,10)
 b.egg(jade,0,.994,-.239,.029,.034,.013,0,11)
 // One hand forms the sword seal. The free arm hangs behind in a broad sleeve.
 for(const d of pair){
   // The split cloud cape bridges the shoulder seams, with a scalloped
   // golden welt and a narrow row of contrasting facing.
   const lanes=[0,.13,.39,.594,.747,.829,.881,.906,.934,.962,.986,1]
   const cape=(a,t,w=0)=>{
      const r=sin(t*1.62)
      const cut=.063*cos(5*a)**2+.026*cos(2*a)
      const x=d*(.036+.301*cos(a)*r)
      const y=1.44-.033*r-(.171+cut)*t**2.62
      const z=-.116+.211*sin(a)*r
      return [x+w*cos(a)*d,y+w,z+w*sin(a)]
   }
   const knots=close?[0,.062,.122,.213,.301,.37,.422,.474,.546,.596,.638,.667,.692,.724,.748,.776,.794,.816,.831,.847,.866,.879,.894,.916,.934,.956,.973,.992,1]:lanes
   b.add(surface(close?66:16,knots.length-1,(u,v,i,j)=>{
      const a=(u-.5)*PI,t=knots[j]
      const C=t>=.988?gold:t>=.931&&t<=.956?shine:t>=.831?hem:t>=.801?lining:robe
      return [...cape(a,t),u,v,tint(C,.912+.117*cos(a*6)+.05*cos(a*18))]
   },d<0),WHITE)
   if(close){
      // Six overlapping sprays along each cloud collar. Gold filaments
      // sit on the same rounded shoulder profile as the woven facing.
      const spray=(a,t,w)=>cape(a,t,.00167+w)
      for(let k=0;k<5;k++){
        const a=PI*(k-2)/5
        const base=(u,v,h)=>spray(a+u,v,h)
        const front=(k%2)===c.style
        leafRelief(b,base,[0,.749],[0,front?.334:.401],.043,[lining,hem,shine],0,10,.00141)
        for(let sign of pair){
          leafRelief(b,base,[.017*sign,.732],[.22*sign,.541],.032,[shine,gold,lining],.035*sign,9,.00116)
          b.tube(gold,[[0,.751],[.113*sign,.717],[.256*sign,.609],[.292*sign,.494]].map(([x,t])=>spray(a+x,t,.00012)),.00164,12,4,.00042)
        }
        b.egg(shine,...spray(a,.753,.0022),.009,.006,.009,0,8)
        b.egg(hem,...spray(a,.754,.0069),.006,.004,.006,0,7)
      }
   }
   const seal=d===(c.style?-1:1)
   const wrist=seal?[d*.094,1.226,-.478]:[d*.324,.963,.241]
   const sleeve=seal?[[.121*d,1.331,-.112],[.246*d,1.254,-.148],[.302*d,1.097,-.23],[.237*d,1.114,-.37],wrist]:
    [[.123*d,1.333,-.111],[.235*d,1.292,-.063],[.288*d,1.155,.044],[.33*d,1.039,.142],wrist]
   const path=new T.CatmullRomCurve3(sleeve.map(p=>vec(...p)),false,'catmullrom')
   const point=vec(),dir=vec(),cross=vec(),index=vec()
   const cloth=(u,v)=>{
     path.getPoint(v,point);path.getTangent(v,dir)
     cross.crossVectors(dir,vec(0,1,0)).normalize()
     index.crossVectors(dir,cross).normalize()
     const a=u*tau,wide=pa([.042,.092,.093,.109,.099,.088],v)
     const fold=1+.053*cos(a*7+v*4)
     point.addScaledVector(cross,cos(a)*wide*fold).addScaledVector(index,sin(a)*wide*fold)
     const fall=smooth(v,.15,.87)*(.5+.5*sin(a))**1.7
     point.y-=fall*(seal?.235:.276)
     point.z+=fall*(seal?.184:.287)
     return point.toArray()
   }
   b.add(weld(surface(close?24:12,20,(u,v,i,j)=>{
     const band=j===20||j===16?shine:j===19||j===17?hem:j===18?lining:robe
     return [...cloth(u,v),u,v,tint(band,.89+.145*cos(u*tau*7+v*4))]
   }),close?24:12),WHITE)
   const [x,y,z]=wrist
   if(seal){
     b.egg(skin,x-.015*d,y+.034,z-.027,.034,.06,.036,0,11,-.278,0,.28*d)
     for(let k=0;k<4;k++){
       const X=x+d*(.006-.016*k)
       if(k<2)b.tube(skin,[[X,y+.066,z-.036],[X-.012*d,y+.111,z-.045],[X-.026*d,y+.153,z-.049]],.0098,6,7,.0065)
       else b.egg(skin,X,y+.061,z-.055,.01,.024,.012,0,7)
     }
     b.rod(skin,[x+d*.011,y+.041,z-.047],[x-d*.029,y+.063,z-.069],.014,.009)
   }else{
     b.egg(skin,x,y-.027,z+.028,.037,.05,.038,0,10,-.533)
     for(let k=0;k<4;k++)b.tube(skin,[[x+d*(.021-.014*k),y-.042,z+.048],[x+d*(.023-.014*k),y-.072,z+.071],
       [x+d*(.013-.014*k),y-.09+.006*k,z+.089]],.009,4,6,.006)
   }
 }
}
function lower(b,c,close){
 const {hem,lining,robe}=c
 for(const d of pair){
   const x=d*.061,z=d*.288
   b.rod(ink,[x,.075,z],[x,.532,z*.59],.057,.081,0,11)
   b.egg(0x172133,x,.096,z-.041,.066,.062,.165,0,13)
   b.egg(0x543725,x,.049,z-.043,.069,.023,.168,0,12)
   b.tube(gold,[[x-.05,.105,z-.146],[x,.129,z-.112],[x+.05,.105,z-.146]],.005,8,5)
   for(let j=0;j<3;j++)b.cyl(j===1?lining:gold,x,.182+j*.023,z*.89,.066,.018,.066,0,10)
 }
 const cloth=(a,v,outer)=>{
    const lift=smooth(v,.056,1)
    const fold=sin(11*a+v*.94)+.54*sin(6*a-1.16*v)
    const r=.146+.145*v**1.29+(.007+.017*v)*fold+(outer?.021:0)
    const drape=(1-cos(a))*.5
    const x=sin(a)*r*(1+.146*lift)
    const y=.982-(outer?.698:.749)*v+lift*(.038*sin(a*4+.7)+drape*(outer?.338:.095))
    const z=-.051-r*cos(a)*(1+.764*lift)+lift*(outer?.608:.081)*drape
    return [x,y,z]
 }
 const N=close?56:28
 b.add(weld(surface(N,18,(u,v,i,j)=>{
   const a=tau*u
   return [...cloth(a,v,false),u,v,tint(j===17?gold:j>15?hem:lining,.743+.213*sin(a*11+v*.94))]
 }),N),WHITE)
 b.add(surface(N,20,(u,v,i,j)=>{
   const split=.292+v*.547
   const a=split+(tau-2*split)*u
   const col=(j===20||j===17||i===0||i===N)?shine:(j>16||i===1||i===N-1)?hem:robe
   return [...cloth(a,v,true),u,v,tint(col,.873+.187*sin(a*11+v*.94))]
 }),WHITE)
 if(close)for(const d of pair){
   // Three embroidered sprays are sewn to the same parametric folds.
   for(let k=0;k<3;k++){
     const start=.989+.559*k
     for(const side of pair){
       const pos=v=>{
         const x=d*(start+side*(.054*sin(PI*v)+.061*v)+.148*v)
         const [s,y,z]=cloth(x,.826-.187*v,true)
         return [s+.003*sin(x),y-.002,z-.003*cos(x)]
       }
       b.tube(side>0?gold:hem,[pos(0),pos(.29),pos(.677),pos(1)],.004,10,5,.001)
     }
   }
 }
 for(const d of pair){
   const r=d===1?lining:hem
   sash(b,[[d*.131,.977,-.091],[d*.203,.935,.223],[d*.317,.791,.607],[d*.336,.836,.988],
    [d*.451,.909,1.456],[d*.411,.785,1.956]],.071,r,shine,close?27:15,d*.924)
   sash(b,[[d*.068,1.793,-.07],[d*.118,1.728,.356],[d*.176,1.607,.786],
    [d*.209,1.564,1.142],[d*.218,1.48,1.583]],.036,hem,gold,close?22:13,-d*.946)
 }
 b.tube(gold,[[-.105,.991,-.191],[-.143,.938,-.216],[-.165,.829,-.197],[-.184,.787,-.184]],.005,12,5)
 b.ring(shine,-.184,.75,-.19,.034,.006,0,.557,0,16,5)
 b.ring(jade,-.184,.75,-.19,.023,.007,0,.557,0,16,5)
 for(let k=0;k<5;k++)b.rod(k%2?gold:hem,[-.184,.715,-.19],[-.205+k*.009,.566,-.175],.003,.006)
}
function skiff(b,l,c){
 // Flattened double bevel with a blue fuller and gilt cloud quillons.
 const S=[[-2.158,.002],[-1.754,.112],[-1.63,.124],[-.91,.135],[.62,.152],[1.132,.147],[1.269,.158]]
 for(const d of pair){
  b.add(surface(8,S.length-1,(u,v,i,j)=>{
    const [z,r]=S[j],f=[-1,-.848,-.211,-.161,0,.161,.211,.848,1][i]
    const tint=[WHITE,steel,gold,0x143f4e,jade,0x143f4e,gold,steel,WHITE][i]
    return [f*r,d*(.004+(1-abs(f))*.031)*smooth(r,0,.111),z,u,v,tint]
  },d>0),WHITE)
  l.rod(0x8cf9fc,[d*.007,d*.039,1.139],[d*.007,d*.031,-1.784],.008,.004,0,5)
  sweep(b,[[0,0,1.246],[d*.167,0,1.299],[d*.254,0,1.234],[d*.308,0,1.112]],
    [.061,.053,.038,.001],[gold,shine,c.hem,gold],.729,7,12,[0,0,1])
  sweep(b,[[0,0,1.235],[d*.089,0,1.154],[d*.172,0,1.109],[d*.221,0,1.025]],
    [.042,.035,.021,.001],[c.hem,jade,shine],.58,7,11,[0,0,1])
 }
 b.rod(ink,[0,0,1.26],[0,0,1.846],.051,.043,0,10)
 for(let i=0;i<11;i++)b.rod(i%2?c.hem:gold,[0,0,1.322+i*.047],[0,0,1.338+i*.047],.054,.055,0,10)
 b.egg(shine,0,0,1.865,.074,.071,.071,0,10)
 b.egg(shine,0,0,1.243,.103,.079,.114,0,13)
 b.egg(jade,0,.066,1.243,.066,.041,.069,0,12)
}
function movingSilk(w,layer){
 const m=glaze(w,layer)
 const prev=m.onBeforeCompile
 m.customProgramCacheKey=()=>'courier-cloth'+layer
 m.onBeforeCompile=s=>{
   prev(s)
   s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float freeEdge=smoothstep(.17,1.86,position.z);
    float phase=3.57*time+4.64*position.y-5.18*position.z;
    transformed.y+=freeEdge*(.086*sin(phase)+.048*sin(1.183*phase));
    transformed.x+=freeEdge*.115*cos(phase*.91+position.x*2.46);
   `)
 }
 return m
}
export function vestments(w,p,style,close){
 const c=style?{hem:0x942831,robe:0xffe6b2,lining:0xe98648,skin:0xf1ba99,style}
             :{hem:0x173e51,robe:0xe9f4f3,lining:0x62bcc1,skin:0xedb997,style}
 const b=new Batch(),h=new Batch(),s=new Batch(),l=new Batch()
 portrait(b,h,c,close);upper(b,c,close);lower(b,c,close);skiff(s,l,c)
 b.draw(p,movingSilk(w,2)).name='交领云衫'
 h.draw(p,movingSilk(w,3)).name='结发'
 s.draw(p,glaze(w)).name='御剑'
 l.draw(p,w.pal.light).name='剑脊'
}
