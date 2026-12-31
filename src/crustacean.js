// Armoured body of the reef keeper. The eyestalks, whiskers, two sides
// of each chela and all the walking legs have independent attachment frames.
import {T,PI,half,tau,abs,sqrt,min,max,cos,sin,lerp,smooth,clamp,vec,col,tint,group,rng,Batch,surface,WHITE} from './base'
import {pair,wire,gilt,lotusBoss,jewel,leafRelief,weld} from './craft'
import {shell,sweep,plume,side,ramp,pa,X,Y} from './carving'

const red=0xce381d,carmine=0x8b1c20,rust=0x621923,saffron=0xff8f30,blush=0xff9964,
     sand=0xffdfa0,egg=0xfff9d3,ice=0xccfff7,jade=0x0d7676,reef=0x06394b,navy=0x071428,ink=0x090716
const Z=[0,0,1]
function coat(c){
 const {b,l}=c
 // Vault of the cephalothorax, wide across the cheeks and rounded at
 // the front. The notches beneath both stalks are sculpted in the shell.
 const plan=[[-1.117,.011,.827,.798],[-1.03,.344,1.165,.598],[-.617,.549,1.316,.421],
 [-.099,.729,1.291,.338],[.287,.798,1.347,.342],[.573,.733,1.38,.381],
 [.783,.669,1.328,.418],[.963,.511,1.209,.511],[1.074,.363,1.166,.579],
 [1.158,.162,1.043,.684],[1.182,.002,.891,.889]]
 const tone=ramp([rust,red,0xea5124,0xff994f,sand,egg])
 shell(b,plan,(q,v,p,[x,y,z])=>{
    const top=1-smooth(q,-.679,.244),mouth=smooth(z,.592,1.17)
    const t=.213+.24*smooth(v,.177,.813)+.37*top+.14*mouth*top
    const freckles=.074*sin(x*49.4+sin(z*14.7)+q*8.9)**6+.042*cos(x*113.7+sin(y*23.8)+z*49.)**6
    return tone(t+freckles,.951+.098*cos(x*7.7+q*17))
 },42,39,(x,y,z,p,q)=>{
    const eye=smooth(z,.621,.973)*smooth(q,.23,.701)
    return [x,y-.143*eye*Math.exp(-((abs(x)-.337)**2)*83),z+.021*cos(x*21)*eye]
 })
 const rand=rng(574291)
 for(const d of pair){
    const P=p=>side(p,d)
    // Hooded rims and the lateral scallops of the branchial plates.
    sweep(b,P([[.025,1.227,1.029],[.097,1.263,.991],[.193,1.184,.994],[.338,1.109,.982],[.524,1.19,.814],[.624,1.236,.603],[.812,1.386,.388]]),
      [.024,.065,.055,.066,.085,.069,.003],[wire,sand,blush,0xff812b,red,egg],.811,9,25)
    for(let i=0;i<3;i++){
       const h=i*.161,a=.316+h*.47
       const x=.684-.153*h,y=.842+.139*h,z=.574-.191*i
       sweep(b,P([[x-.224,y-.131,z+.086],[x,y-.047,z],[x+.083,y+.11,z-.058],[x+.123,y+.331,z-.078]]),
         [.062,.133,.106,.002],[rust,red,saffron,sand],.738,8,10,X)
       b.egg(egg,d*(x+.076),y+.144,z-.018,.017,.024,.017,0,6)
    }
    b.egg(saffron,d*.442,.847,.992,.128,.063,.043,0,15,-.243,.417*d,.194*d)
    for(let i=0;i<8;i++){
       const a=i*2.39996,r=.074*sqrt(i/7)
       b.egg(i%2?0xffc675:sand,d*(.432+r*cos(a)),.853+r*.62*sin(a),1.037-r*.392*cos(a),.014,.014,.014,0,6)
    }
    // Maxillipeds meet below the beak and frame the smile.
    sweep(b,P([[.344,.612,1.074],[.268,.623,1.159],[.196,.741,1.211],[.267,.819,1.222]]),
      [.087,.068,.041,.002],[red,saffron,egg],.68,8,12,X)
    sweep(b,P([[.123,.841,1.14],[.137,.807,1.2],[.069,.741,1.22],[.027,.768,1.222]]),[.032,.045,.017,.002],[blush,sand,egg],.6,7,9)
    for(let i=0;i<6;i++){
      const a=(i+.218)*.52
      b.egg(egg,d*(.574+cos(a)*.088),1.029+sin(a)*.09,.919-.105*cos(a),.012+.006*rand(),.018,.017,0,6)
    }
    for(let i=0;i<2;i++){
       const x=.461+.052*i
       plume(b,P([[.362,1.117,.657],[x,1.271,.695-i*.096],[.596+.051*i,1.326,.651-.098*i],
           [.746+.039*i,1.401,.548-.135*i]]),.069,[rust,red,blush,egg],Y,-.14*d,13,.47)
    }
 }
 // Segmented breast armour, cobalt enamel necklace and a medallion.
 for(let i=0;i<5;i++){
    const y=.734-.048*i,z=1.069-.085*i
    b.egg(i%2?0xffce88:egg,0,y-.081,z,.273+.033*i,.089,.078,0,12,-.523)
 }
 sweep(b,[[-.148,.883,1.154],[-.086,.846,1.175],[0,.842,1.186],[.077,.858,1.174],[.153,.897,1.146]],
    [.004,.013,.018,.012,.003],rust,.661,7,14)
 for(let d of pair){
   const p=side([[0,.471,1.088],[.252,.494,1.026],[.512,.591,.846],[.641,.682,.688],[.778,.784,.227]],d)
   sweep(b,p,[.059,.064,.082,.083,.052],[goldEdge,jade,reef,jade],.471,7,18)
   sweep(b,p.map(([x,y,z])=>[x,y+.054,z+.017]),[.011,.016,.013],wire,1,5,16)
   sweep(b,p.map(([x,y,z])=>[x,y-.053,z+.017]),[.011,.016,.013],gilt,1,5,16)
 }
 lotusBoss(b,0,.439,1.152,.147)
 jewel(b,0,.438,1.189,.072,jade)
 l.egg(ice,0,.441,1.217,.021,.022,.014,0,8)
}
const goldEdge=0xab5a1f
function eyeTurret(parent,d,m){
 const root=group(parent,d*.322,1.095,.906),b=new Batch(),A=group(root,.044*d,.382,.098)
 sweep(b,side([[.0,-.043,0],[.017,.11,.031],[.041,.263,.077],[.044,.371,.098]],d),
    [.137,.106,.128,.136],[red,blush,0xf89c35,sand],.931,12,14,X)
 b.ring(gilt,.021*d,.121,.043,.109,.018,half+.222,0,-d*.11,18,5)
 b.ring(wire,.026*d,.169,.055,.105,.009,half+.22,0,-d*.096,18,4)
 b.draw(root,m)
 const hood=new Batch(),eyes=new Batch(),light=new Batch()
 hood.egg(carmine,0,.011,-.027,.238,.248,.19,0,19)
 hood.egg(0xf87737,0,.015,.018,.236,.236,.166,0,19)
 hood.egg(egg,0,-.011,.063,.219,.218,.172,0,25)
 for(let i=0;i<12;i++){
    const a=tau*i/12
    hood.egg(i%2?wire:0xffae52,.216*sin(a),.215*cos(a),.09,.017,.017,.019,0,6)
 }
 for(let k=0;k<3;k++){
   const X=.051+.081*k
   plume(hood,side([[X-.038,.174,-.055],[X,.214,-.031],[X+.041,.239,-.023],[X+.102,.29-.031*k,-.047]],d),
    .032,[rust,red,blush],Y,.143,8,.696,7)
 }
 hood.draw(A,m)
 const gaze=group(A,0,.001,.064)
 // Colour, the limbal ring, pupil and amber radial spokes all lie on
 // one uninterrupted cornea. No pairs of spheres intersect in the iris.
 const center=col(0x090819),middle=col(0x173045),rim=col(0x854126)
 eyes.add(weld(surface(56,33,(u,v,i)=>{
    const a=tau*(i%56)/56,r=sin(1.115*v),h=cos(1.115*v)
    const x=r*cos(a),y=r*sin(a)
    const iris=smooth(v,.608,.65)*(1-smooth(v,.891,.947))
    const k=col(0xffb84e).lerp(col(0x3f1d22),smooth(y,-.85,.412))
    k.multiplyScalar(.871+.163*cos(24*a+v*9)+.083*sin(11*a-v*6.2))
    const color=center.clone().lerp(middle,smooth(v,.25,.97)*.886).lerp(k,iris)
    return [x*.214,y*.218,h*.223,u,v,color]
 }),56),WHITE)
 light.egg(WHITE,-.057,.076,.201,.044,.048,.012,0,15,-.376,-.28,.18)
 light.egg(0xd6f8ff,.054,.027,.215,.021,.021,.008,0,11,-.07,.21)
 light.egg(0xa1eff2,.041,-.125,.178,.029,.009,.009,0,11,.678,.16,.271)
 eyes.draw(gaze,m);light.draw(gaze,m)
 // Eyelids pivot across the corneal surface at a blink. No scaling of
 // the catchlights, which disappear physically under a closed lid.
 const upper=group(A),lid=new Batch()
 lid.add(surface(18,12,(u,v)=>{
    const a=(u-.5)*PI*1.139,t=v*1.566
    const c=col(0xffaa55).lerp(col(0xb32223),v*.911)
    return [.251*sin(a)*cos(t),.253*sin(t),.302*cos(a)*cos(t),u,v,c]
 }),WHITE)
 lid.tube(0x471625,Array.from({length:11},(_,i)=>{
   const a=(i/10-.5)*PI*1.14
   return [.248*sin(a),-.003,.306*cos(a)]
 }),.011,21,6)
 lid.draw(upper,m)
 return {root,upper,gaze,pose(t,dir,blink,smile){
    root.rotation.set(.034*sin(t*2.03+d)-.091*dir.y,.171*dir.x,-.056*d+.083*sin(t*1.248+d)+.091*smile*d)
    gaze.rotation.y=.187*dir.x-.061*d
    gaze.rotation.x=-.175*dir.y+.024
    upper.rotation.x=lerp(-.803+.072*sin(t*1.736+d)+.128*smile,.487,blink)
    gaze.scale.y=1-.69*blink
 }}
}
function whiskers(p,d,m){
 const root=group(p,.067*d,1.156,1.027)
 const b=new Batch()
 const pl=side([[0,0,0],[.046,.309,.041],[.165,.667,.073],[.613,.917,.079],[1.084,.868,-.068],[1.337,.683,-.193],[1.261,.568,-.204]],d)
 b.egg(0xffae52,0,.012,.041,.063,.054,.056,0,11)
 b.egg(wire,0,.038,.074,.041,.026,.032,0,9)
 sweep(b,pl,[.027,.022,.017,.013,.009,.007,.005],[red,saffron,wire,egg],1,7,36)
 const last=pl.at(-1)
 b.egg(egg,...last,.026,.036,.028,0,9)
 sweep(b,side([[.015,-.023,.034],[.164,.016,.147],[.341,.026,.233],[.533,.019,.317],[.71,-.114,.371]],d),
    [.022,.018,.011,.008,.002],[red,blush,wire,egg],1,6,16)
 b.draw(root,m)
 return root
}
export function crabFace(p,m){
 const b=new Batch(),l=new Batch()
 coat({b,l})
 b.draw(p,m);l.draw(p,m)
 const eyes=pair.map(d=>eyeTurret(p,d,m)),feels=pair.map(d=>whiskers(p,d,m))
 const look=vec()
 return {eyes,feels,pose(t,dir,smile=0){
   const wink=t%5.816,blink=1-smooth(abs(wink-2.308),.046,.152)
   look.copy(dir).normalize()
   for(let i=0;i<2;i++){
     const d=pair[i]
     eyes[i].pose(t,look,blink,smile)
     feels[i].rotation.set(.077*sin(t*2.011+d)-.066*smile,.124*sin(t*1.079+2*d),d*.109*sin(t*1.611+d))
   }
 }}
}
