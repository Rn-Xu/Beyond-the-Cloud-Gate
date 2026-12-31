// Each shadow box contains a different little garden. Distinct front
// and back layers give parallax without a second camera or a skybox.
import {T,PI,tau,half,abs,sqrt,min,max,sin,cos,smooth,clamp,lerp,rng,col,tint,vec,group,surface,WHITE,Batch} from './base'
import {sweep,plume,ramp,side,pa,X,Y} from './carving'
import {wire,bronze,gilt,pair,teal,turn,weld} from './craft'

const ink=0x251722,bark=0x532b21,oak=0x93501e,pink=0xffb6ab,cream=0xfff4d1,leaf=0x276755

function prunus(b,c,x,y,z,r,a,front=true){
 if(front){
   for(let i=0;i<5;i++){
      const t=i*tau/5+a
      b.egg(c,x+r*cos(t)*.59,y+r*sin(t)*.59,z,r*.499,r*.388,r*.237,0,8,.248,-.507,t)
   }
 }else b.egg(c,x,y,z,r*.938,r*.717,r*.473,0,7,-.54,.32,a)
 b.egg(0xf8ab36,x,y,z+r*.211,r*.361,r*.334,r*.211,0,8)
 b.egg(cream,x,y,z+r*.295,r*.141,r*.176,r*.196,0,6)
}

export function spring({b,jewel,lamp}){
 const rand=rng(2062)
 // Crooked peach trunk and tapering spurs with clusters near the shoots.
 const stems=[
    [[274,-264,-57],[246,-213,-64],[257,-151,-63],[288,-103,-59],[324,-35,-46],[298,36,-36],[306,129,-42],[277,237,-59],[235,299,-41]],
    [[304,88,-43],[259,152,-59],[196,169,-51],[139,203,-39],[72,211,-33],[-7,253,-11],[-132,256,3]],
    [[258,147,-61],[232,211,-34],[164,228,9],[97,315,9]],[[154,192,-33],[124,132,-23],[71,92,-10]],
    [[287,-102,-58],[206,-53,-6],[182,-31,8],[155,32,18],[112,61,21]],[[186,-36,4],[99,-44,13],[48,21,27]],
    [[76,212,-33],[19,175,-10],[-7,161,-2],[-59,112,13]],[[291,189,-49],[228,278,-39],[187,320,-39]],
    [[-345,-271,-11],[-292,-184,-4],[-248,-157,69],[-226,-78,83]],[[-288,-184,-2],[-218,-204,12],[-156,-115,34]]
 ]
 for(let n=0;n<stems.length;n++){
    const p=stems[n],r=n===0?36:n===1?23:n<5?17:9
    sweep(b,p,[r,r*.737,r*.448,r*.224,1.212],[ink,bark,oak,0x56202b],.631,n<2?11:7,4*p.length,X,.27,.663)
    for(let k=n<2?2:1;k<p.length;k++){
       const last=p[k],prev=p[k-1]
       let d=k%2?-1:1
       const tip=[last[0]+d*rand(9,32),last[1]+rand(8,47),last[2]+rand(-9,27)]
       b.tube(oak,[prev,last,tip],3.711,8,5,.581)
       for(let i=0;i<4;i++){
         const loc=i===0?last:tip
         const x=loc[0]+rand(-28,28),y=loc[1]+rand(-24,13),z=loc[2]+rand(-16,20)
         if(abs(x)>349||y>331)continue
         const tone=[0xd34e69,0xff807a,pink,0xffd1b0][i]
         const radius=rand(8,22)
         if(i%2)b.egg(leaf,x-rand(4,12),y+2,z-3,radius*.39,radius*.721,4,0,7,0,.142,d*.761)
         prunus(b,tone,x,y,z,radius,rand(0,tau),i===0||i===2)
       }
    }
 }
 for(let i=0;i<23;i++){
    const x=rand(-236,227),z=rand(-71,129)
    lamp.egg(i%2?pink:cream,x,-289,z,rand(4,13),1.8,5,0,7,0,rand(-2,2))
 }
 for(let d of pair)for(let i=0;i<5;i++){
    const x=d*(272-32*i),z=41*sin(i*2)+47
    plume(b,[[x,-303,z],[x+15,-262,z-8],[x-3,-228,z-12],[x-28,-191,z]],19,[0x143631,leaf,0x82ab62],X,.266,12,.144,7)
 }
}
function lotusLeaf(b,J,x,y,z,r,tilt,turn){
 const P=(u,v)=>{
    const a=tau*(u*.927+.034)+turn
    const radius=v*r*(1+.028*cos(7*a)+.051*sin(5*a))
    return [x+radius*sin(a),y+v*v*r*(.114+.082*sin(4*a)+.041*cos(a*7))+radius*tilt*cos(a),z+.831*radius*cos(a)]
 }
 const mat=ramp([0x9bdb80,0x319e73,0x197459,0x3eb789])
 b.add(surface(29,6,(u,v)=>[...P(u,v),u,v,mat(v,.811+.243*cos(u*tau*11.91))]),WHITE)
 for(let i=0;i<10;i++){
    J.tube(0x8ac675,Array.from({length:8},(_,j)=>{
       const q=P((i+.4)/10,j/7);q[1]+=1.224;return q
    }),1.156,8,4,.319)
 }
}
function waterlily(root,x,y,z,R,F,gold,shade){
 const head=group(root,x,y,z),petals=[]
 for(let j=0;j<3;j++){
    const M=8-j,s=group(head)
    const b=new Batch()
    const tone=ramp(shade===1?[0x8a3463,0xcc5572,0xffad98,0xffede1]:[0xf4c477,0xffedde,0xfed6cd,0xe16a93])
    for(let i=0;i<M;i++){
       const a=(i/M+.0623*j)*tau
       b.add(surface(9,10,(u,v)=>{
          const t=(u-.5)*2
          const r=R*(.064+.078*j+v*(.82-.266*j))
          const w=t*R*(.418-.041*j)*sin(PI*v)**.74
          return [r*sin(a)+w*cos(a),R*(v*(.54+.232*j)+.171*(t*t-.51)*sin(PI*v)+.073*Math.pow(v,3)),r*cos(a)-w*sin(a),u,v,tone(v,1-.18*t*t)]
       }),WHITE)
    }
    b.draw(s,F).name='莲瓣 '+(j+1)
    petals.push(s)
 }
 const stamen=new Batch()
 stamen.egg(gilt,0,.23*R,0,.23*R,.199*R,.279*R,0,15)
 for(let i=0;i<14;i++){
    const a=i/14*tau
    const A=[.114*R*sin(a),.27*R,.114*R*cos(a)],B=[.334*R*sin(a),R*(.46+.028*sin(7*a)),.334*R*cos(a)]
    stamen.rod(gilt,A,B,R*.018,R*.012,0,5)
    stamen.egg(wire,...B,R*.036,R*.054,R*.037,0,7)
 }
 stamen.draw(head,gold)
 return (t,h)=>{
    for(let i=0;i<3;i++){
       let k=smooth(h,.06+i*.151,.694+i*.133)
       petals[i].scale.set(.49+.51*k,1.266-.266*k,.49+.51*k)
    }
    head.rotation.z=.058*sin(t*1.414+x)
 }
}
export function summer({root,b,jewel,lamp,fabric,gold}){
 const blooms=[]
 // Two water lilies at different stages of unfolding and a dry seed head.
 for(let [x,y,z,r] of [[-124,-177,6,98],[148,-248,57,71]]){
    b.tube(leaf,[[x+28,-315,z-17],[x+9,-233,z-4],[x,y,z]],5.4,15,7,4.693)
    blooms.push(waterlily(root,x,y,z,r,fabric,gold,x>0?1:0))
 }
 const data=[[-232,-264,9,127,.29],[-51,-275,85,57,.217],[111,-271,-39,109,.158],[236,-127,-75,111,.537],[-243,-55,-68,101,.699],[19,-166,-80,69,.264]]
 for(let [i,[x,y,z,r,t]] of data.entries()){
    b.tube(leaf,[[x+21,-315,z-9],[x-11,(y-315)/2,z+10],[x,y,z]],5.536,15,7,3.995)
    lotusLeaf(b,jewel,x,y,z,r,t,1.129*i)
    lamp.egg(0xa3ffff,x,y+7,z,7.11,6.88,7,0,9)
 }
 const rand=rng(598)
 for(let i=0;i<16;i++){
    const x=(i%2?-1:1)*rand(248,342),y=rand(-136,100),z=rand(-106,-8)
    const p=[[x,-303,z],[x-29,-221,z],[x+5,-112,z],[x+rand(-37,36),y,z+19]]
    plume(b,p,rand(11,19),[0x184747,0x327950,0x92bc6b],X,.33,14,.191,6)
 }
 for(let d of pair){
    b.tube(leaf,[[d*284,-327,-61],[d*254,-113,-58],[d*291,117,-68]],4.156,18,7,2.617)
    b.egg(0xa96b32,291*d,149,-68,10,46,11,0,12,0,0,-.19*d)
 }
 return (t,h)=>{for(let f of blooms)f(t,h)}
}
function maple(b,x,y,z,r,a,paint){
 const pts=[]
 for(let i=0;i<=5;i++){
    const angle=a-.51*PI+i*.201*PI
    const L=r*(1-.19*abs(i-2.421))
    const A=[x+L*sin(angle),y+L*cos(angle),z+r*.259],B=[x+L*.38*sin(angle+.314),y+L*.38*cos(angle+.314),z+r*.176]
    pts.push(A,B)
 }
 b.add(surface(pts.length-1,2,(u,v,i)=>{
    const A=pts[i]
    return [lerp(x,A[0],v),lerp(y,A[1],v),lerp(z,A[2],v**1.419),u,v,tint(paint,.717+.291*v)]
 }),WHITE)
}
export function autumn({b,jewel}){
 const rand=rng(1609)
 const branches=[
  [[-281,-291,-62],[-217,-177,-77],[-249,-118,-92],[-233,-11,-76],[-298,89,-57],[-219,213,-43],[-157,257,-42]],
  [[-293,86,-56],[-174,138,-47],[-95,238,-42],[-4,258,-28],[59,274,16]],
  [[-229,-22,-74],[-158,8,-41],[-131,59,-52],[-39,124,-67]],
  [[-211,192,-43],[-205,238,-31],[-148,302,-32],[-108,318,-21]],
  [[-175,132,-46],[-139,174,12],[-42,211,46],[32,176,64]]
 ]
 for(let i=0;i<branches.length;i++){
    const p=branches[i]
    sweep(b,p,[i===0?43:19,16,9,2.2],[ink,bark,0x682928,oak],.622,9,p.length*4,X,.123,.648)
    for(let q=i===0?3:1;q<p.length;q++){
       let z=p[q][2]
       const spur=[p[q][0]+rand(-43,65),p[q][1]+rand(-31,25),z+16]
       b.rod(oak,p[q],spur,4.39,1.31,0,7)
       for(let k=0;k<8;k++){
          const A=k<3?p[q]:spur
          let x=A[0]+rand(-48,55),y=A[1]+rand(-26,35)
          if(abs(x)>344||y>333)continue
          maple(b,x,y,A[2]+rand(-13,34),rand(19,48),rand(-1.4,1.4),[0x9e1c16,0xc33312,0xe84113,0xff6315,0xffac2e][k%5])
       }
    }
 }
 b.egg(0x65371c,-21,-292,3,237,35,101,0,22)
 b.egg(0xb27325,-21,-281,4,234,33,99,0,23)
 for(let i=0;i<57;i++){
    const x=rand(-263,225)
    maple(b,x,-281+rand(0,23),rand(55,113),rand(19,46),rand(-2.672,2.63),i%2?0xd43516:0xff8a28)
 }
 for(let d of pair)for(let i=0;i<5;i++){
    const x=d*(274-17*i),y=rand(-206,-129)
    plume(b,[[x,-284,76],[x+12,-211,71],[x+rand(8,54)*d,y,66]],13,[0x8a451c,0xe1a33c,0xffdc9b],X,-.3,12,.183)
 }
}
export function winter({b,jewel,lamp}){
 const rand=rng(31217)
 const trunk=[[267,-293,-76],[238,-175,-66],[268,-79,-81],[219,77,-77],[244,191,-62],[206,291,-56]]
 sweep(b,trunk,[36,24,19,12,2],[ink,0x522826,oak],.641,10,24,X,.097,.496)
 for(let i=0;i<6;i++){
    const x=235+rand(-16,11),y=-88+i*73,d=i%3===0?1:-1
    const length=i===4?187:rand(88,157)
    const P=[[x,y,-61],[x+.37*d*length,y+12,-42],[x+.81*d*length,y+39,-44],[x+d*length,y+62,-37]]
    sweep(b,P,[11,6,2],[ink,bark,0x6a5144],.67,7,13)
    for(let j=0;j<4;j++){
       const [a,h,z]=P[j]
       const s=rand(.53,1.06)
       const dx=a+rand(-11,18)
       const Y=h+rand(23,34)
       if(dx>333||Y>327)continue
       for(let k=0;k<3;k++){
          const q=dx+rand(-43,36)*s,jh=Y+rand(-12,14)*s
          b.egg(k%2?0x19404c:0x236055,q,jh,z,56*s,22*s,41*s,0,11,0,0,.061*d)
          b.egg(0xe1faff,q,jh+13*s,z,53*s,15*s,42*s,0,12,0,0,.061*d)
          lamp.egg(0xf9ffff,q-13*s,jh+20*s,z+27*s,38*s,7*s,11*s,0,8)
       }
    }
 }
 for(let i=0;i<7;i++){
    const x=rand(-298,-199)
    sweep(b,[[x,-309,43],[x-13,-175,42],[x+rand(-58,62),-87+rand(-48,58),39]],[4,3,1],[0x977062,cream],.871,6,13)
 }
 b.egg(0x586980,-1,-294,4,176,31,103,0,18)
 b.egg(0xd3f2ff,-1,-277,8,172,26,101,0,19)
}
