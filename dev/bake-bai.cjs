// 月白 · one contour from the withers to all four pads. Measurements
// below are in millimetres. The fox faces +Z. The original two stance
// positions and root of the brush are retained for the moon chase.
'use strict'
const {net,edgeCheck}=require('./contour.cjs')
const {save,shade}=require('./skin.cjs')
const {join,bell,sat,smooth,lerp}=require('./loftfield.cjs')
const T=require('three')
const {abs,max,min,ceil,sqrt,hypot,sin,cos,pow,exp}=Math
process.chdir(require('node:path').resolve(__dirname,'..'))
function stations(rows){
 const N=rows.length
 return x=>{
    if(x<rows[0][0]||x>rows[N-1][0])return null
    let i=1
    while(i<N-1&&rows[i][0]<x)i++
    const a=rows[max(i-2,0)],b=rows[i-1],c=rows[i],d=rows[min(i+1,N-1)]
    const span=c[0]-b[0],t=(x-b[0])/span
    return b.slice(1).map((_,k)=>{
       k++
       const p=span*(c[k]-a[k])/(c[0]-a[0]),q=span*(d[k]-b[k])/(d[0]-b[0])
       return lerp(b[k],c[k],t*t*(3-2*t))+t*(1-t)*(p*(1-t)-q*t)
    })
 }
}
// Axial section, width, dorsal and ventral line, height of the widest
// part. The belly tucks up ahead of the pronounced stifles.
const chest=stations([
 [-535,1,536,535,535.5],[-517,67,617,439,543],[-477,117,671,383,558],[-408,157,724,347,563],
 [-321,174,739,332,562],[-249,169,728,339,554],[-167,146,706,365,557],[-81,136,698,372,556],
 [10,144,699,343,539],[112,158,716,316,525],[212,176,737,305,521],[281,174,748,302,534],
 [342,151,734,327,538],[398,119,683,390,549],[428,85,633,446,554],[463,1,552,551,551.5]])
// Elevation, transverse and longitudinal radii and offset in X and Z.
const nape=stations([
 [393,29,46,0,281],[471,132,138,0,289],[559,161,172,0,306],[622,161,163,0,324],
 [692,151,148,0,362],[762,134,136,0,394],[822,98,102,0,414],[873,17,19,0,429]])
const fore=stations([
 [14,29,33,136,304],[41,42,55,135,297],[76,39,43,135,284],[106,35,33,134,271],[144,32,35,135,263],
 [195,36,41,136,258],[257,43,45,137,244],[298,47,50,138,229],[351,48,52,131,222],[394,57,65,128,234],
 [435,67,86,126,254],[494,79,91,116,269],[552,88,102,104,278],[608,80,103,94,265],
 [661,56,80,84,257],[697,18,39,77,242]])
const hind=stations([
 [16,29,39,148,-306],[42,41,55,147,-324],[83,39,41,145,-344],[126,32,36,143,-356],
 [174,35,43,143,-368],[208,41,48,141,-362],[246,48,52,139,-326],[286,60,73,136,-267],
 [331,73,99,133,-238],[371,82,116,134,-246],[416,87,132,129,-272],[488,96,139,123,-316],
 [547,102,136,107,-340],[618,96,126,91,-347],[657,81,113,86,-343],[712,23,57,70,-332]])
function limb(s,x,z){
 if(!s)return 500
 return (sqrt(((x-s[2])/s[0])**2+((z-s[3])/s[1])**2)-1)*min(s[0],s[1])
}
function pad(x,y,z){
 // Lift over the first phalanx and split into four toe rolls. The pad
 // flattens gently at y = 0. No separate ellipsoids float on the feet.
 const f=abs(x),w=sat(f/68)
 const front=70-23*w*w-4.1*cos(x*.212)*smooth(f,12,34)
 const h=36+.112*max(0,-z)-.114*max(z,0)
 const rise=y-(32-.073*z)
 const p=(f/59.7)**2.41+(abs(z)/(z>0?front:74))**2.03+(abs(rise)/h)**2.168
 const slit=bell(f,3.49)+.779*bell(f-29.64,3.219)
 const cleft=slit*smooth(z,1,36)*smooth(y,8,31)
 return max(-y,(sqrt(p)-1)*36+cleft*9.437)
}
function field(X,Y,Z){
 const body=Z.map(chest),n=Y.map(nape),a=Y.map(fore),b=Y.map(hind)
 const raw=new Float32Array(X.length*Y.length*Z.length)
 for(let k=0,t=0;k<Z.length;k++)for(let j=0;j<Y.length;j++){
    const z=Z[k],y=Y[j],s=body[k]
    const y0=s?y-s[3]:1
    const h=s?(y0>0?s[1]-s[3]:s[3]-s[2]):1
    const back=s?(y0/h)**2:20
    const roll=2.13*bell(z-236,129)*bell(y-474,138)+1.177*bell(z+321,127)*bell(y-528,86)
    for(let i=0;i<X.length;i++,t++){
       const x=abs(X[i])
       let d=s?(sqrt((x/s[0])**2+back)-1)*min(s[0],h):500
       d-=roll*(3.4*bell(x-153,58)-2.1*bell(x-64,53))
       d=join(d,limb(n[j],x,z),48)
       const front=z>0
       let tube=limb(front?a[j]:b[j],x,z)
       if(y<118&&abs(z)>121)tube=join(tube,pad(x-(front?136:148),y,z-(front?329:-291)),12.758)
       d=join(d,tube,front?38.413:51.469)
       raw[t]=max(-y,d)
    }
 }
 return raw
}
const ivory=new T.Color(0xfff5e0),cinnamon=new T.Color(0xa95349),warm=new T.Color(0xeaaf87)
const light=shade([0x604257,0xbb8992,0xdbb3ad,0xecc8b5,0xf5ddc9,0xffecda,0xfff5eb])
const fox=shade([0x512531,0x78393d,0xa44f42,0xb95b43,0xca774f,0xf4bd86,0xffedd1])
const apricot=shade([0x7e494e,0xbf6954,0xe99c75,0xf7c396,0xffeddb])
function finish(shape){
 const {pts,count}=shape,c=[],uv=[]
 for(let i=0;i<count;i++){
    const j=3*i,x=abs(pts[j]),z=pts[j+2],isFore=z>0
    const y=pts[j+1]=pts[j+1]<10?max(.4,pts[j+1]*.826):pts[j+1]
    const fur=.223*sin(37.712*x+.171*y+.356*z)+.362*cos(.193*z-.163*x+.227*sin(.128*y))+.27*sin(.252*x-.479*y-.212*z)
    const w=smooth(y,314,717),side=smooth(x,74,174)
    const belly=bell(y-332,125)*(1-.584*side)
    const rump=smooth(-z,36,381)*smooth(y,436,623)
    const hip=bell(x-152,54)*bell(y-455,86)*bell(z+354,123)
    const elbow=bell(y-332,61)*bell(z-202,67)*smooth(x,131,201)
    const heel=smooth(-y,-303,-172),limb0=1-smooth(y,302,472)
    const breast=smooth(z,328,449)*smooth(y,396,588)
    const base=light(.611+.286*w+.117*side-.173*belly-.109*limb0+fur*.037)
    base.lerp(ivory,.437*breast+.297*hip)
    base.lerp(warm,.54*rump+.16*elbow+.117*hip)
    base.lerp(cinnamon,.446*bell(z+451,76)*bell(y-545,103))
    const side0=abs(x-(isFore?136:148))
    const end=smooth(z-(isFore?302:-323),-14,19)
    const roll=(.5+.5*cos(.213*x-.16*y+.11*z))
    const sock=1-smooth(y,(isFore?96:141)+side0*.26,(isFore?186:221)+roll*9.7)
    const stripe=smooth(y,25,51)*(1-smooth(y,68,101))
    const color=fox(.241+.631*smooth(y,47,163)+.079*side+.032*fur-.144*stripe)
    color.lerp(apricot(.292+.605*smooth(y,.1,67)),.176*end)
    const slit=bell(side0,3.49)+.81*bell(side0-29.64,3.691)
    color.lerp(light(.384+.456*smooth(y,4,54)),end*(1-smooth(y,26,62))*.849)
    color.multiplyScalar((.53+.47*smooth(y,-3,47))*(1-.653*end*slit))
    base.lerp(color,sock)
    base.multiplyScalar(.793+.153*side+.084*w+.049*fur)
    const under=1-smooth(x,36,171)
    base.multiplyScalar(1-.524*under*limb0-.289*belly)
    base.toArray(c,j)
    uv.push(limb0,sat(.051+w*.671+.241*side))
    pts[j]*=.001;pts[j+1]*=.001;pts[j+2]*=.001
 }
 return [c,uv]
}
const range=(a,b,h)=>Array.from({length:1+ceil((b-a)/h)},(_,i)=>a+i*h)
const symmetric=(h,r)=>{const a=range(0,r,h);return [...a.slice(1).reverse().map(x=>-x),...a]}
const X=symmetric(8.58,273),Y=range(-25.136,908,8.926),Z=range(-567.323,624,8.847)
const shell=net(X,Y,Z,field(X,Y,Z))
edgeCheck(shell)
save('assets/yuebai.skin',shell,...finish(shell),26000)
