// The keeper's maple. All points below are in metres relative to the
// hollow bole, +Z towards the meadow. The old tree grew around the eaves.
import {T,vec,PI,tau,cos,sin,sqrt,pow,abs,hypot,lerp,clamp,smooth,min,max,col,tint,rng,Batch,surface,WHITE} from './base'
import {pa} from './carving'
import {linden} from './valleystone'
import {barkFinish} from './heartwood'
import {weld} from './craft'
const earth=0x6a4436
const at=([x,y,z])=>vec(x+linden.x,y,z+linden.z)
const east=[
 [3.299,3.994,-.021,.593],[3.741,4.184,-.048,.665],[4.625,4.585,-.193,.536],[5.737,4.956,-.073,.539],
 [6.784,5.539,.454,.438],[7.338,6.536,.312,.334],[7.214,7.721,-.238,.379],[7.563,9.13,-.571,.331],
 [8.146,9.983,-.629,.319],[8.321,11.54,-1.049,.184],[8.111,12.489,-1.624,.154],[7.314,13.536,-2.271,.116],
 [7.436,14.111,-2.675,.122],[7.107,14.657,-2.863,.036]]
const west=[
 [2.386,4.856,-2.189,.566],[2.627,5.062,-2.643,.624],[2.795,5.349,-3.397,.63],
 [2.709,5.857,-4.546,.657],[2.355,6.245,-5.646,.809],[1.832,6.881,-6.378,.659],
 [.396,7.168,-6.832,.577],[-1.432,7.02,-6.741,.51],[-3.135,6.691,-6.327,.495],
 [-4.672,7.139,-5.264,.423],[-5.72,7.811,-4.829,.454],[-6.748,8.417,-4.139,.491],
 [-7.277,9.178,-2.936,.391],[-7.417,10.257,-1.461,.252],[-7.156,11.343,-.724,.236],
 [-7.198,12.58,.721,.242],[-7.965,13.383,2.177,.129],[-8.286,14.144,2.583,.047]]
const high=[
 [2.355,6.245,-5.646,.537],[2.297,7.667,-6.371,.631],[2.851,9.317,-6.812,.557],
 [2.762,10.647,-7.035,.561],[1.492,11.986,-7.614,.557],[.692,13.124,-7.73,.592],
 [.289,14.174,-7.469,.387],[-1.119,15.568,-6.746,.398],[-1.503,16.552,-5.723,.254],
 [-2.787,17.245,-4.841,.267],[-3.326,18.162,-4.547,.218],[-3.453,19.148,-4.432,.116],
 [-3.166,19.967,-4.17,.104],[-3.528,20.478,-4.122,.025]]
const top=[
 [-1.126,15.555,-6.68,.319],[-.482,16.054,-5.694,.311],[.897,16.251,-4.249,.342],
 [1.727,16.938,-3.15,.227],[3.173,17.41,-2.427,.236],[4.609,17.396,-1.546,.172],
 [5.395,17.784,.12,.127],[6.077,18.217,.658,.072],[6.217,18.649,1.213,.031]]
function limb(b,nodes,detail,seed,c=earth){
 const knots=nodes.map(at),width=nodes.map(k=>k[3])
 const curve=new T.CatmullRomCurve3(knots)
 const count=nodes.length-1
 const n=count*detail,N=detail>=7?32:detail===5?18:detail===3?10:6
 const depth=smooth(width[0],.012,.435)
 const origin=vec(),f=vec(),old=vec(),U=vec(),V=vec(),q=new T.Quaternion(),point=vec(),prev=vec()
 let arc=0,mean=0
 // Parallel transport prevents the grain from unwrapping at a vertical
 // tangent. Each branch has a different twist, knuckles and lichen.
 const geo=surface(N,n+2,(u,v,i,j)=>{
    const k=clamp(j-1,0,n),t=k/n,cap=j===0||j===n+2
    if(i===0){
       curve.getPoint(t,origin);curve.getTangent(t,f)
       if(!j)U.set(0,1,0)
       else U.applyQuaternion(q.setFromUnitVectors(old,f))
       U.addScaledVector(f,-f.dot(U)).normalize()
       V.crossVectors(f,U).normalize()
       if(j>1&&!cap)arc+=origin.distanceTo(prev)
       old.copy(f);prev.copy(origin)
       mean=max(.006,pa(width,t))
    }
    const a=i===N?0:tau*u
    const bend=.81*sin(4.7*t+.17*seed)+.17*sin(26*t-.48*seed)
    const phi=a+bend+.69*t+.07*seed
    const knot=pow(max(0,cos(t*count*tau+.13)),5)*pow(max(0,sin(phi*2+1.5*t*count)),4)
    const lip=.166*pow(max(0,cos(5*phi+.413*sin(13.83*t))),6)
    const ridge=depth*(.074*sin(phi*3-.377*t)+.032*cos(7*phi+.35*t)+.022*sin(11*phi+.32*t*count)+lip+.204*knot)
    const r=cap?0:mean*(1+ridge)
    point.copy(origin).addScaledVector(U,r*cos(a)).addScaledVector(V,r*sin(a))
    if(cap)point.addScaledVector(f,mean*(j?.733:-.105))
    const light=.72+.241*smooth(point.y-origin.y,-mean,.833*mean)+.18*t+.83*ridge
    const shade=tint(c,light)
    const lichens=smooth((point.y-origin.y)/mean,.344,.993)*smooth(sin(phi*4+6.44*t)+cos(arc*3.426+3*phi),-.26,1.429)
    shade.lerp(col(0x88813e),lichens*.457*depth)
    return [point.x,point.y,point.z,u*(depth>.6?2:1),arc*.371,shade]
 })
 const raw=geo.index.array,o=new raw.constructor(raw.length-N*6)
 let j=0
 for(let i=0;i<raw.length;i+=3){
    if((i<6*N&&i%6===0)||(i>=raw.length-6*N&&i%6===3))continue
    o[j++]=raw[i];o[j++]=raw[i+1];o[j++]=raw[i+2]
 }
 geo.setIndex(new T.BufferAttribute(o,1))
 const nr=geo.attributes.normal
 curve.getTangent(0,f).negate();curve.getTangent(1,V)
 for(let i=0;i<=N;i++){
    nr.setXYZ(i,f.x,f.y,f.z)
    nr.setXYZ((n+2)*(N+1)+i,V.x,V.y,V.z)
 }
 if(b.lod)b.lod.push([b.n,N,n+2,'sheet','branch'])
 b.add(weld(geo,N),WHITE)
 return curve
}
const branches=[
 // East arm. Lower boughs reach over the spring and south stair.
 [east[5],[8.131,6.95,.901,.219],[8.939,6.862,1.882,.169],[9.734,6.574,2.454,.092],[10.882,6.625,2.589,.054],[11.533,6.947,2.421,.018]],
 [east[7],[7.396,9.275,.65,.261],[7.586,9.529,1.846,.21],[7.976,9.348,3.427,.149],[8.651,9.642,4.488,.117],[8.856,10.293,5.118,.055],[9.155,10.471,5.971,.021]],
 [east[6],[7.346,8.417,-1.811,.238],[7.111,8.486,-2.789,.211],[7.495,8.835,-3.78,.155],[7.001,9.237,-4.963,.067],[6.415,9.431,-5.367,.025]],
 [east[8],[9.323,10.415,-1.336,.193],[10.319,10.853,-1.117,.187],[11.317,11.746,-.541,.17],[12.711,12.451,-.473,.097],[13.414,13.261,-.637,.034]],
 [east[11],[7.516,13.86,-1.641,.071],[6.927,14.362,-.377,.064],[6.045,14.774,.303,.024]],
 [east[9],[8.79,12.694,-2.521,.121],[9.317,12.977,-3.77,.09],[9.137,13.645,-4.883,.051],[9.741,13.93,-5.458,.022]],
 // The shorter west fans frame the reading room without entering its roof.
 [west[11],[-7.748,8.592,-3.728,.278],[-8.536,8.172,-2.783,.23],[-8.514,7.535,-1.624,.166],[-8.905,7.492,-.424,.166],[-8.695,7.11,.972,.079],[-9.197,7.382,2.071,.052],[-9.422,7.053,3.112,.019]],
 [west[12],[-8.154,9.713,-3.387,.181],[-9.29,10.251,-3.71,.162],[-10.296,10.579,-4.673,.094],[-10.722,11.229,-5.431,.021]],
 [west[9],[-5.784,7.632,-6.337,.287],[-6.778,8.754,-6.937,.24],[-7.649,9.317,-8.047,.172],[-8.846,9.636,-8.448,.074],[-9.578,9.702,-8.892,.031]],
 [west[13],[-7.726,10.866,-.527,.173],[-8.713,11.044,.692,.142],[-10.035,10.811,1.624,.105],[-11.099,11.067,1.864,.11],[-12.088,11.628,2.475,.031]],
 [west[14],[-7.325,11.543,.311,.118],[-6.86,11.229,1.892,.133],[-6.034,10.937,3.657,.063],[-5.427,11.217,4.528,.033]],
 [west[15],[-7.324,13.143,-.562,.181],[-7.696,13.891,-1.472,.167],[-8.743,14.275,-2.036,.085],[-10.051,14.131,-2.357,.061],[-10.855,14.69,-2.698,.023]],
 // Sky-facing leaders spread over the finial. Leave a gap for the sun.
 [high[4],[2.248,12.782,-7.692,.355],[3.671,13.691,-7.522,.252],[4.873,14.81,-7.732,.199],[6.226,15.165,-7.128,.128],[6.796,15.883,-6.742,.046]],
 [high[6],[-.588,14.744,-8.091,.204],[-2.118,14.959,-8.953,.158],[-2.743,15.475,-10.162,.111],[-4.475,16.432,-10.571,.076],[-4.808,17.241,-10.273,.024]],
 [high[8],[-2.743,16.263,-5.625,.241],[-4.398,15.958,-4.868,.204],[-5.522,16.323,-4.451,.151],[-6.75,16.475,-3.753,.143],[-8.352,17.385,-3.177,.092],[-8.612,18.133,-2.796,.027]],
 [high[10],[-4.008,18.537,-3.138,.14],[-4.277,18.291,-1.826,.12],[-3.871,18.722,-.692,.087],[-4.236,19.465,.719,.032]],
 [high[11],[-2.658,19.759,-4.276,.092],[-1.644,20.036,-4.079,.098],[-.577,20.349,-3.298,.07],[.251,20.413,-2.723,.022]],
 [top[3],[2.177,17.345,-2.369,.149],[1.711,17.636,-.92,.127],[.642,17.592,.647,.09],[.407,17.966,2.154,.051],[-.418,18.616,2.965,.023]],
 [top[4],[3.548,17.993,-3.809,.139],[4.572,18.32,-4.68,.109],[5.729,18.585,-4.382,.062],[6.127,18.968,-4.387,.019]],
 [top[6],[4.849,17.796,1.518,.068],[4.868,17.262,2.94,.056],[5.237,17.591,3.9,.017]],
 [high[3],[2.201,11.346,-7.882,.27],[2.146,12.105,-8.939,.211],[1.472,12.577,-10.482,.147],[.173,12.816,-11.376,.11],[-1.884,13.715,-12.615,.032]]
]

export function autumnBark(s){
 const roll=rng(4291783)
 const core=new Batch(),twigs=new Batch(),pads=[]
 for(let path of [east,west,high,top])limb(core,path,8,roll(0,7))
 const main=[east,west,high,top,...branches]
 const lifts=[1.84,1.738,1.911,1.777,1.242,1.761,1.641,1.998,1.223,1.761,1.347,1.276,1.549,1.797,1.312,1.775,1.313,1.986,1.77,1.673,1.926,1.651,1.724,1.532,1.979]
 for(let i=0;i<main.length;i++){
    const path=main[i],w=lifts[i]
    let curve
    if(i<4)curve=new T.CatmullRomCurve3(path.map(at))
    else{
       const a=path.slice()
       a[0]=[...path[0].slice(0,3),min(path[0][3]*.859,path[1][3]*1.218)]
       curve=limb(core,a,5,roll(0,7),0x633e32)
    }
    const t=curve.getPoint(1)
    const angle=Math.atan2(t.x-linden.x,t.z-linden.z)
    const light=roll(0,1)
    const circles=i<4?4:i%4===3?4:3
    for(let j=0;j<circles;j++){
       // A low fan of branchlets belongs to a single canopy lobe.
       const u=1-j*(i<4?.071:.113)
       const origin=curve.getPoint(u)
       const side=angle+(j%2===0?-1:1)*roll(.611,1.796)
       const scale=j?w*roll(.621,.994):w
       const distance=j?scale*roll(.777,1.414):scale*.256
       const dest=origin.clone().add(vec(sin(side)*distance,scale*roll(.13,.607),cos(side)*distance))
       const push=vec(dest.x-linden.x,0,dest.z-linden.z)
       const guard=6.231+scale*(dest.y>8.2&&dest.y<12.21?1.386:.622)
       if(dest.y<14.232&&push.length()<guard){
          const d=guard-push.length()
          dest.addScaledVector(push.normalize(),d)
       }
       const root=[origin.x-linden.x,origin.y,origin.z-linden.z,.037*scale]
       const tip=[dest.x-linden.x,dest.y,dest.z-linden.z,.01]
       const mid=[lerp(root[0],tip[0],.534)+roll(-.165,.165),lerp(root[1],tip[1],.164),lerp(root[2],tip[2],.488)+roll(-.113,.113),.027*scale]
       const knot=[lerp(root[0],tip[0],.793),lerp(root[1],tip[1],.752),lerp(root[2],tip[2],.765)+roll(-.087,.087),.016*scale]
       limb(twigs,[root,mid,knot,tip],3,roll(0,7),0x5f3429)
       const aspect=roll(.802,1.271),phi=roll(0,tau)
       const pad={at:dest,angle:phi,r:scale,aspect,side,light:light*.67+roll(0,.33),buds:[]}
       for(let k=0;k<7;k++){
          const a=phi+tau*(k+roll(-.28,.28))/7,d=scale*roll(.44,.91)
          const x=sin(a)*d*aspect,z=cos(a)*d/aspect
          const mid=[dest.x+x*.58,dest.y+.034*scale,dest.z+z*.395]
          const p=[dest.x+x,dest.y+roll(-.107,.332)*scale,dest.z+z]
          twigs.rod(0x65322b,dest.toArray(),mid,.018*scale,.012*scale,0,5)
          twigs.rod(0x703830,mid,p,.012*scale,.0044*scale,0,5)
          pad.buds.push(vec(...p))
       }
       pads.push(pad)
    }
 }
 const body=barkFinish(s,core,'栖霞枫 · 古干')
 const ends=barkFinish(s,twigs,'栖霞枫 · 分梢',false)
 const forest=s.autumn={body,ends,pads}
 return forest
}
