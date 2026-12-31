// Bamboo ribs hold the sail's outline. Only the silk between neighbouring
// battens bellies out under wind. Seams, foot and head stay attached.
import {T,PI,half,tau,sin,cos,abs,sqrt,smooth,clamp,lerp,tint,col,group,surface,flat,lit,mesh,WHITE,WOOD,GOLD,Batch} from './base'
import {wire,teal,bronze,gilt,pair,turn,lotusBoss,jewel} from './craft'
import {sweep,side,pa,X,Y} from './carving'
import {ivory,cyan,navy,green,timber,ash,red,ebony,sun,kingfisher,rope,breadth,deck} from './boatyard'
import {silks} from './sailsilk'

const luff=[-3.19,-3.64,-4.116,-4.421,-4.525,-4.457,-4.057,-3.423,-2.587,-1.875]
const leech=[4.586,4.979,5.182,5.247,5.189,4.98,4.542,3.814,2.952,1.991]
const verge=[4.357,4.913,5.493,6.271,7.151,8.069,9.014,10.07,11.236,12.438]
const corner=[5.063,5.679,6.486,7.303,8.31,9.423,10.624,11.817,12.873,13.867]
const high=14.739
const poles=[{z:-2.531,s:1,tilt:.877,dy:0},{z:7.641,s:.608,tilt:.686,dy:1.326}]

function sheet(u,v){
   const x=lerp(pa(luff,v),pa(leech,v),u)
   const s=sin(PI*clamp(u)),t=Math.sin(PI*clamp(v))
   const y=lerp(pa(verge,v),pa(corner,v),u)-s*(.173+.226*(1-v))
   const z=-.147-.428*s*(.651+.456*t)-.041*u*u
   return [x,y,z]
}
function stays(ctx){
   const {hull:b,trim:f,fittings:g}=ctx
   for(let i=0;i<2;i++){
      const {z,s,dy}=poles[i],y=deck(z),h=high*s+dy
      turn(b,0,y-.024,z,[[0,.49,ebony],[.04,.522,gilt],[.157,.489,ash],[.204,.406,teal],
        [.243,.37,gilt],[.53,.269,navy],[.569,.268,gilt],[.62,.17,bronze]],14)
      b.cyl(0x892d17,0,(h+y+.33)/2,z,.176,h-y-.33,.093,WOOD,15,3.642,1)
      for(let k of [.73,.926,1.492,3.168,.612*h,.855*h,h-.327,h-.116]){
         const r=.193-.077*k/h
         f.cyl(k>.855*h?teal:ash,0,k,z,r,.126,r,0,13)
         f.cyl(gilt,0,k+.058,z,r+.004,.026,r+.004,0,13)
      }
      turn(b,0,h-.052,z,[[0,.16,bronze],[.114,.197,gilt],[.204,.085,teal],[.316,.134,gilt],[.431,.011,wire]],12)
      for(let d of pair){
         // Ropes are attached on the same (aft) side of each mast.
         const Z=i?8.777:-2.205,a=[0,h-.576,z+.251]
         const X=d*(breadth(Z)-.167),A=[X,deck(Z)+.851,Z]
         const mid=[X*.671,h*.412,Z+.187]
         const B=[X*.694,h*.371,Z+.137]
         b.tube(0x613019,[a,mid,A],.032,13,6,.047)
         f.tube(rope,[a,mid,A].map(([x,y,z])=>[x+d*.024,y,z+.018]),.013,13,4)
         f.rod(timber,[X,deck(Z)+.06,Z],A,.095,.082,WOOD,9)
         for(let k=0;k<4;k++){
            f.ring(gilt,X,deck(Z)+.636+k*.054,Z,.091,.018,half,0,0,13,4)
         }
         const y=deck(Z)
         g.ring(sun,X,y+.91,Z,.114,.026,0,0,0,16,5)
         g.tube(red,[A,[X,y+1.036,Z+.113],[X,y+.782,Z+.267],[X,y+.498,Z+.194]],.017,7,5,.026)
      }
   }
   // The ridge stay arches above the tiled cabin.
   b.tube(0x874828,[[0,14.483,poles[0].z],[0,11.814,2.353],[0,10.123,poles[1].z]],.037,17,7)
   for(let i=0;i<2;i++){
     const {z,s,dy,tilt}=poles[i]
     b.frame(0,dy,z,tilt,()=>{
        f.frame(0,dy,z,tilt,()=>{
           g.frame(0,dy,z,tilt,()=>{
              for(let j=0;j<10;j++){
                 const v=j/9,n=9,pts=Array.from({length:n+1},(_,i)=>{
                    const [x,y,z]=sheet(lerp(-.018,1.018,i/n),v)
                    return [x,y,z-.024]
                 })
                 b.tube(j===0||j===9?ash:0x69301e,pts,j%3===0?.059:.041,13,6,.051,WOOD)
                 f.tube(gilt,pts.map(([x,y,z])=>[x,y+.033,z-.021]),.0183,13,5,.0152)
                 for(let d of [0,n]){
                    const a=pts[d],q=pts[d?d-1:1]
                    g.rod(gilt,a,a.map((x,j)=>lerp(x,q[j],.159)),.077,.074,0,7)
                    f.egg(sun,...a,.077,.079,.082,0,8)
                 }
                 const y=sheet(-luff[j]/(leech[j]-luff[j]),v)[1]
                 f.tube(0xab6e2b,[[0,y,0],[.053,y,-.547],[0,y,-.762],[-.053,y,-.533],[0,y,.0]],.023,8,5)
              }
              for(let d of [0,1]){
                 let path=Array.from({length:19},(_,i)=>sheet(d,i/18))
                 b.tube(red,path,.079,29,8)
                 f.tube(wire,path.map(([x,y,z])=>[x,y,z-.056]),.036,29,5)
                 for(let j of [0,9]){
                    let a=path[2*j],c=j?[0,14.456,0]:[0,3.781,0]
                    f.tube(rope,[a,[a[0]*.53,(c[1]+a[1])*.5-.177,-.007],c],.029,9,5,.021)
                 }
              }
           },s)
        },s)
     },s)
   }
}
function silkenStreamers(root){
 const fabric=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:42,specular:0x43281a})
 const ties=[]
 for(let i=0;i<2;i++)for(let d of pair){
    const {s,z,dy}=poles[i],n=25
    const geometry=surface(n,6,(u,v)=>{
        const c=v===0||v===1?gilt:v<.21||v>.79?0xffc36a:d>0?red:0x229186
        return [0,v,u*4,u,v,c]
    })
    const o=mesh(root,geometry,fabric,0,dy+s*high-.182,z)
    o.name='旒';o.scale.setScalar(s);o.frustumCulled=false;ties.push({a:geometry.attributes.position,geometry,i,d,n})
 }
 return (t,effort)=>{
    for(const {a,geometry,i,d,n} of ties){
       for(let p=0;p<=n;p++){
          const u=p/n,s=sin(t*2.112-u*6.51+i)
          const z=u*(4.17+.839*effort),x=d*(.611*u+.599*s*u)+.283*sin(6.991*u-3.34*t)*u
          const y=-u*u*(1.371-.874*effort)+.399*u*sin(8.33*u-t*2.781+d*.571)+.153*d
          const f=.419*cos(u*8.271-2.913*t)
          for(let j=0;j<=6;j++){
             const k=(j-3)/3,w=k*(.14-.061*u)
             a.setXYZ((n+1)*j+p,x+w*sin(f),y+w*cos(f),z-.371*u**11*(1-abs(k)))
          }
       }
       a.needsUpdate=true;geometry.computeVertexNormals()
    }
 }
}

export function mainsail(c){
 stays(c)
 const cloth=silks()
 const m=lit(WHITE,{map:cloth.map,emissive:0xdbc3aa,emissiveMap:cloth.map,emissiveIntensity:.241,side:T.DoubleSide,
   vertexColors:true,shininess:12,specular:0x24190e})
 const n=36,h=54
 const geometry=surface(n,h,(u,v,i,j)=>{
    let light=.674+.28*Math.abs(sin(PI*9*v))+.047*sin(31*u)
    return [...sheet(u,v),1-u,v,tint(WHITE,light)]
 })
 const A=geometry.attributes.position,base=A.array.slice()
 const sails=[]
 for(const {z,s,dy,tilt} of poles){
    const o=mesh(c.root,geometry,m,0,dy,z);o.rotation.y=tilt;o.scale.setScalar(s)
    o.name=dy?'尾帆':'九幅云锦帆'
    sails.push(o)
 }
 const ribbons=silkenStreamers(c.root)
 function pose(t,e,night=0,near=true){
    m.emissiveIntensity=.216+.397*night
    if(!near)return
    for(let j=0;j<=h;j++){
       const v=j/h,p=t*2.71-v*7.331,bend=sin(PI*9*v)**2
       if(j%6===0)continue
       for(let i=1;i<n;i++){
          const u=i/n,idx=j*(n+1)+i
          A.setZ(idx,base[idx*3+2]-bend*sin(PI*u)*(.098+.079*e+.053*cos(p+u*6.8)))
       }
    }
    A.needsUpdate=true
    geometry.computeVertexNormals()
    ribbons(t,e)
 }
 pose(0,0,0)
 return {cloth,sails,pose}
}
