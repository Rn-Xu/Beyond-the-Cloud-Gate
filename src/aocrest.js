// 盘松冠. A sea dragon's swept-back brow and deer-antler silhouette,
// an ear carved like the ridges of a conch and a movable fan of sideburns.
import {T,PI,tau,half,min,max,abs,lerp,sin,cos,pow,smooth,clamp,vec,col,WHITE,Batch,surface} from './base'
import {weld,pair} from './craft'
import {sweep,ramp,pa,X,Y} from './carving'
import {volute} from './aovolute'
import {aoEnamel} from './aolacquer'
import {at,local,bell,Y0,Z0} from './aoskull'
const hazel=ramp([0x2a4142,0x40352c,0x463525,0x7b5029,0x82512b,0x925d2d,0xad753f,0xd29456,0xe5b776,0xe3ad52,0xffe29e])
const gold=[0x4c3327,0xa5642f,0xe2b461,0x9e602a,0xe9bc6c,0xb16a2a,0x422f26]
const reed=[0x1d3843,0x205550,0x247465,0x357967,0x609678,0xb0ba7b,0xf6d183]
const moss=[0x122d37,0x193f43,0x1b5556,0x28675d,0x367264,0x4e957d,0x81b299]
const wave=[0x182e42,0x14344a,0x1e495c,0x15545d,0x237768,0x4c9379,0x85c6a1]
const ochre=[0x224348,0x5e462c,0x926234,0xd49140,0xf4c77b,0xf9d9a3,0xffe5ae]
const bark=[0x473624,0x835a36,0xd49843,0xfac766,0xfad089,0xf2d8a5,0xfce6bf]
const sun=[0x553124,0xbb7a36,0xeeab50,0xffd580,0xffdfa4,0xd8a65f]
const frost=[0x634427,0x9a713e,0xc69952,0xf5d797,0xffedb0,0xf2d494]
const tide=[0x12444b,0x3a7164,0x77a585,0xbfc893,0xecd595,0xffeca8]

function coronet(parts,b,d,small){
 const {metal:m,fine,marks}=parts
 const line=local([
   [2.376,2.31,-1.445],[3.229,2.943,-.979],[3.748,3.578,-.362],[3.907,4.003,.726],
   [3.906,4.376,1.863],[3.531,4.811,2.806],[2.888,5.653,3.358],[2.579,6.292,3.671],[2.642+.139*d,6.829+(.167*d),3.992]
 ],d)
 const old=(t,f,x,y,a)=>{
    const ring=pow(.5+.5*cos(77.63*t+.636*sin(5*a+t*13)+.453*sin(2*a)),6)
    const chip=.5+.5*cos(11*a+.422*cos(t*6+a)+17*t)
    return hazel(t,.836*f+.247*chip+.067*sin(t*32+9*a)-ring*.286*(1-smooth(t,.579,.967)))
 }
 const chisel=volute(b,line,[1.059,.932,.761,.537,.481,.424,.279,.13,.002],old,
   {n:small?22:33,m:small?39:62,crush:[.821,.734,.867,.814],guide:Y,twist:.877*d,tilt:.434*d,flute:.072,grain:.488,seed:1.917})
 const branch=local([[3.943,4.019,.893],[4.268,4.353,1.27],[4.799,4.845,1.581],[5.075,5.458+.18*d,2.116],[4.86,6.071+.091*d,2.887],[4.886,6.384+.126*d,3.267]],d)
 const sprout=volute(b,branch,[.41,.354,.286,.211,.128,.001],(t,f,x,y,a)=>old(.372+t*.628,f,x,y,a),
   {n:small?15:23,m:small?24:42,crush:.817,guide:X,twist:-.764*d,flute:.119,grain:.677})
 const thorn=local([[3.471,3.154,-.719],[3.903,3.674,-1.012],[4.11,4.043,-1.297],[4.017,4.612,-1.286],[3.829,5.118,-1.109]],d)
 volute(b,thorn,[.468,.321,.205,.112,.001],(t,f,x,y,a)=>old(.191+.809*t,f,x,y,a),
     {n:small?14:21,m:small?20:30,crush:.841,guide:X,twist:.41*d,flute:.076,grain:.711})
 // Narrow chased bands. The dark cut is in the keratin itself.
 for(let i=0;i<9;i++){
    const q=[.061,.076,.126,.145,.216,.318,.417,.636,.651][i]
    const bright=i===1||i===2||i===3||i===8
    const w=bright?.037:i<4?.016:.012
    const path=Array.from({length:37},(_,j)=>{
       const u=j/36
       return chisel(u,q+.012*sin(2*tau*u+.181*i)+.0025*cos(6*tau*u),w*.227)
    })
    fine.tube(bright?0xe0a755:i===0||i===7?0x84441a:0x562f20,path,w*(i===2?1.212:1),36,6)
 }
 for(let i=0;i<5;i++){
    const a=.187*i+.062
    const pts=Array.from({length:29},(_,j)=>chisel(a+.011*sin(j*.259+i),.214+.641*j/28,-.006))
    sweep(fine,pts,[.021,.034,.023,.009,.002],[0x6c4625,0xb78241,0xf3c276,0xdf9746],.72,6,29,Y)
 }
 // Smooth gilt cuff follows the lower swell. A malachite cloison sits
 // on all visible sides, inset into the horn rather than floating.
 m.add(weld(surface(36,7,(u,t)=>{
    const v=.065+.083*t+.012*sin(2*tau*u)+.0025*cos(6*tau*u)
    const h=pa([-.034,.019,.031,.032,.041,.036,.012,-.043],t)
    const C=cuff(t,.83+.161*cos(5*tau*u))
    return [...chisel(u,v,h),u,t,C]
 }),36),WHITE)
 const n=small?6:8
 for(let j=0;j<n;j++){
    const u=j/n,q=.101+.012*sin(2*tau*u)
    const p=chisel(u,q,.037)
    fine.egg(0xbd762d,...p,.091,.088,.091,0,9)
    marks.egg(0x63b59a,...chisel(u,q,.086),.059,.056,.056,0,9)
 }
}

const nacre=ramp([0x083542,0x0c4042,0x1a6764,0x227063,0x82a57a,0xcaa35f,0xf5d08a])
const hollow=ramp([0x0d3039,0x0f3842,0x265e58,0x27685c,0x90764d,0xce9c54,0xf5cf88])
function auricle(parts,d,small){
 const {body,metal:m,marks,fine}=parts
 // A fluted, cupped helix, rolled forward and narrowing into a bent tip.
 const port=(a,t,h=0)=>{
    const X=pa([3.789,4.688,5.519,6.178,6.669,6.907,6.828],t)
    const Y=pa([1.709,1.878,2.066,2.309,2.699,3.368,3.716],t)
    const Z=pa([-1.814,-1.288,-.662,-.064,.674,1.364,1.834],t)
    const w=pa([.216,.665,.831,.673,.463,.195,.003],t)
    const c=cos(a),b=sin(a),g=smooth(b,-.05,.85)
    const r=w*(.492*b-.47*g-.08*g*cos(c*7.64)*sin(PI*t))
    const k=r+.191*w*bell((abs(c)-.861)/.156)*smooth(b,-.316,.243)
    const v=(w+h)*c
    const n=k+b*h
    return [(X+.746*n-.309*v)*d,Y0+Y+.948*v+.117*n,Z0+Z-.676*n-.174*v]
 }
 const N=small?24:42,M=small?18:30
 body.add(weld(surface(N,M,(u,t)=>{
    let a=tau*u,b=sin(a),x=cos(a)
    const color=sin(a)<0?nacre(.226+.416*t+.175*abs(x)):hollow(.098+.622*abs(x)**1.3+.199*t+.079*sin(12*x+3*t))
    return [...port(a,t),u,t,color]
 },d<0),N),WHITE)
 for(let j=0;j<3;j++){
    const a=[.509,2.645,1.457][j]
    const path=Array.from({length:28},(_,i)=>port(a+(j===2?.438:.025)*cos(i/27*PI),.123+.831*i/27,j===2?.005:.017))
    sweep(j===2?body:fine,path,j===2?[.01,.071,.079,.031,.002]:[.015,.052,.04,.028,.002],
      j===2?reed:gold,.725,8,28,Y,.034*d)
 }
 const P=port(2.762,.482,.015)
 m.egg(0x663b25,...P,.203,.204,.201,0,20)
 const x=P[0]+.109*d,y=P[1]-.069,z=P[2]-.137
 m.egg(0xc3863e,x,y,z,.139,.153,.116,0,16)
 marks.egg(0x69b998,x+.048*d,y,z-.081,.089,.095,.093,0,12)
 // Point of suspension, repoussé rim, bicolour cabochon and short bail.
 m.ring(0xa95b2a,x,y-.419,z,.443,.054,.083,d*.651,0,38,9)
 fine.ring(0xe8bc62,x,y-.418,z,.377,.018,.083,d*.651,0,35,6)
 for(let k of pair){
    fine.egg(0xd8a95b,x+k*.322,y-.586,z-k*d*.238,.077,.074,.076,0,9)
 }
 const q=local([[abs(x),y-Y0-.79,z-Z0],[abs(x),y-Y0-.918,z-Z0-.056],[abs(x),y-Y0-1.13,z-Z0-.082],[abs(x),y-Y0-1.479,z-Z0-.053],[abs(x),y-Y0-1.614,z-Z0]],d)
 volute(m,q,[.086,.124,.092,.216,.031],gold,{n:14,m:19,guide:X,crush:.741})
 marks.egg(0x53ac9d,x+d*.028,y-1.296,z-.122,.174,.269,.174,0,17)
}
function brows(parts,hair,d,small){
 const {b,thin}=hair
 // One dark reclining ridge, a lighter front lock and splitting tips.
 const spans=[
 [[1.768,1.961,-4.419],[2.246,2.534,-4.136],[2.795,2.871,-3.646],[3.659,2.979,-2.873],[4.303,2.913,-1.983],[4.922,3.237,-1.514],[5.134,3.833,-1.311],[5.063,4.221,-1.018]],
 [[1.657,2.076,-4.361],[2.262,2.591,-4.126],[2.938,2.889,-3.562],[3.706,2.976,-2.889],[4.633,2.867,-2.298],[5.387,3.041,-1.862],[5.981,3.722,-1.179],[6.064,4.318,-.516]],
 [[2.089,2.187,-4.039],[2.428,2.668,-4.108],[2.924,3.081,-3.712],[3.527,3.256,-3.063],[4.216,3.194,-2.336],[4.729,3.428,-1.919],[4.991,3.962,-1.743],[4.908,4.324,-1.897]],
 [[1.998,1.864,-4.384],[2.735,2.457,-4.296],[3.416,2.762,-3.654],[4.029,2.837,-3.04],[4.981,2.622,-2.348],[5.68,2.659,-1.588],[6.113,3.034,-.809],[6.083,3.433,-.262]]
 ]
 for(let i=0;i<spans.length;i++){
    const l=local(spans[i],d),w=[.423,.399,.232,.149][i]
    volute(b,l,[.211,w*.781,w,w*.931,w*.607,w*.418,w*.184,.001],[reed,ochre,frost,bark][i],{
       n:small?10:16,m:small?21:34,guide:Y,twist:d*(.641-.131*i),flute:.121,crush:.681,grain:1,seed:i*3.058
    })
    const thread=l.map(([x,y,z],k)=>{
       const h=sin(PI*k/7)
       return [x+.21*d*h,y+h*.091+.137*k/7,z-w*.679*h-.076]
    })
    volute(thin,thread,[.021,.061,.072,.049,.035,.017,.001],i%2?frost:sun,{n:7,m:small?18:28,crush:.691,guide:X,twist:.7*d})
 }
}
export function aoCrown(s,parts,hair){
 const {w}=s,b=new Batch()
 for(let d of pair){
    coronet(parts,b,d,w.compact)
    const ear=parts.metal.faces,skin=parts.body.faces,gem=parts.marks.faces
    auricle(parts,d,w.compact)
    if(__DEBUG__){
       parts.mark('pendant'+d,parts.metal,ear)
       parts.mark('ear'+d,parts.body,skin)
       parts.mark('tear'+d,parts.marks,gem)
    }
    for(const [fn,name] of [[fan,'fan'],[brows,'brows']]){
       const r=hair.b.faces,t=hair.thin.faces
       fn(parts,hair,d,w.compact)
       if(__DEBUG__){
          parts.mark(name+d,hair.b,r)
          parts.mark('t'+name+d,hair.thin,t)
       }
    }
 }
 const o=b.draw(parts.parent,aoEnamel(w,'tusk'));b.release()
 o.name='玄鳌 · 角冠';o.userData.walkSite=-4
 parts.extras.push(o);w.masonry.push(o)
}
const cuff=ramp([0x2b2523,0xbf853e,0x523629,0x155b57,0x1d6761,0x977047,0xe3ae58,0x62341e])
function fan(parts,hair,d,small){
 const {b,thin}=hair
 const path=[
  [[3.863,1.491,-1.353],[4.726,2.328,-.433],[4.978,2.639,.496],[5.167,2.996,1.814],[5.715,3.746,3.113],[5.793,4.78,3.898],[5.414,5.279,4.224]],
  [[3.996,1.377,-1.206],[4.608,1.886,.138],[4.797,2.012,1.496],[4.88,2.158,2.674],[5.383,2.841,4.187],[5.436,3.769,4.893],[5.102,4.377,5.061]],
  [[4.091,1.117,-1.34],[4.598,1.473,-.54],[5.069,1.38,.706],[5.354,1.211,2.013],[5.822,1.344,3.213],[6.375,2.246,4.466],[6.607,3.022,5.238]],
  [[3.792,.557,-1.691],[4.583,.637,-.872],[4.883,.442,.243],[4.954,.324,1.614],[5.593,.562,2.899],[6.323,1.021,4.016],[6.815,1.527,4.863]],
  [[3.995,-.126,-2.127],[4.653,-.162,-1.051],[5.094,-.128,.43],[5.115,-.411,1.81],[5.739,-.737,3.007],[6.331,-.387,4.233],[6.57,.359,5.034]],
  [[4.103,-.666,-1.943],[4.785,-.774,-1.149],[4.926,-.846,.292],[4.774,-1.208,1.323],[5.167,-1.646,2.225],[6.161,-1.635,3.26],[6.963,-1.16,4.322]]
 ]
 for(let i=0;i<path.length;i++){
    const spine=local(path[i],d),w=[.694,.762,.741,.672,.683,.597][i]
    volute(b,spine,[.374,w*.747,w,w*.876,w*.562,.193,.0007],[moss,reed,wave,moss,reed,wave][i],
       {n:small?11:17,m:small?19:31,crush:.577,guide:Y,twist:d*(.613-.181*i),seed:i,flute:.152,grain:1})
    const flank=spine.map(([x,y,z],k)=>{
       const t=k/6,r=sin(PI*t)
       return [x+d*(r*.384+.273*t),y+.211*r+.382*t*cos(3*i),z-.417*t+.079*r]
    })
    volute(thin,flank,[.049,.154,.113,.078,.029,.001],i%2===0?tide:reed,{n:small?7:11,m:24,crush:.612,guide:Y,twist:d*.687,flute:.084,grain:1})
 }
}
