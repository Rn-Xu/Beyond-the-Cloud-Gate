// Carving for the forecourt. Measurements are in metres, Y up. Each
// negative tube passes through the stone; none of the eyes is a black decal.
// Run offline so intersection, curvature and ambient occlusion cost
// nothing at startup. Surface nets share vertices around the tunnel lips.
const fs=require('fs'),T=require('three'),path=require('path')
const {min,max,abs,floor,ceil,sin,cos,sqrt,hypot,exp}=Math
const fit=(x,y=0,z=1)=>min(z,max(y,x))
const blend=(a,b,k=.091)=>min(a,b)-max(0,k-abs(a-b))**2/(4*k)
const incise=(a,b,k=.037)=>-blend(-a,b,k)
function lob(x,y,z,x0,y0,z0,a,b,c,lean=0,tip=0){
 const H=y-y0,u=(x-x0-H*lean)/a,v=H/b,w=(z-z0-H*tip)/c
 return (sqrt(u*u+v*v+w*w)-1)*min(a,b,c)
}
function through(x,y,z,x0,y0,a,b,d=0,q=0){
 const u=(x-x0-z*d)/a,v=(y-y0-z*q)/b
 return (sqrt(u*u+v*v)-1)*min(a,b)
}
function field(i){
 return (x,y,z)=>{
   const k=i*6.37
   const X=x+.043*sin(5.83*y+12.3*z+k)+.018*sin(17.38*y-11*z+2*x)+.026*cos(x*14+5*z-3*y+.48)
   const Y=y+.032*sin(11*x+4.43*z-.98)+.039*cos(6.34*z+3*x+k)+.02*cos(17.28*x-13*z+y+k)
   const Z=z+.027*sin(8.7*x+5.6*y+k)+.026*cos(14.62*y+4.52*z-3.3*x)
   let a
   if(i===0){
      // Tall east stone. The pierced crown grows from a narrow tilted neck.
      a=lob(X,Y,Z,-.089,.172,.015,.678,.359,.364,.511)
      a=blend(a,lob(X,Y,Z,.166,.818,-.038,.364,.832,.274,.339,.042),.153)
      a=blend(a,lob(X,Y,Z,.047,1.139,.008,.443,.349,.289,.364,-.228),.095)
      a=blend(a,lob(X,Y,Z,-.337,.674,.021,.198,.422,.147,-.542,.143),.097)
      a=blend(a,lob(X,Y,Z,.407,.746,.072,.214,.379,.189,-.326,-.291),.073)
      a=incise(a,through(X,Y,Z,.004,1.056,.168,.17,-.313,.128),.071)
      a=incise(a,through(X,Y,Z,.313,.768,.089,.127,.252,-.087),.052)
      a=incise(a,through(X,Y,Z,-.317,.396,.117,.171,.197,-.066),.051)
      a=incise(a,lob(X,Y,Z,.309,1.406,.281,.125,.152,.217,.278),.043)
      a=incise(a,lob(X,Y,Z,-.051,.498,.344,.166,.282,.156,.261),.047)
      a=incise(a,lob(X,Y,Z,.155,.435,-.346,.288,.184,.136),.071)
   }else if(i===1){
      // West stone, two horns framing the saddle. A sloping foot and
      // an off-centre oval window make a very different outline.
      a=lob(X,Y,Z,.146,.153,.011,.611,.292,.39,-.195)
      a=blend(a,lob(X,Y,Z,-.314,.357,.08,.352,.486,.288,.254,-.213),.149)
      a=blend(a,lob(X,Y,Z,-.219,.802,-.018,.233,.512,.238,-.326),.152)
      a=blend(a,lob(X,Y,Z,.152,.593,-.038,.414,.263,.221,-.583,-.242),.123)
      a=blend(a,lob(X,Y,Z,.437,.669,.037,.248,.476,.253,.439,.227),.096)
      a=incise(a,through(X,Y,Z,.126,.453,.216,.147,.362,.151),.076)
      a=incise(a,through(X,Y,Z,-.301,.979,.102,.108,-.132,-.339),.039)
      a=incise(a,lob(X,Y,Z,-.324,.58,.258,.126,.228,.157,.375),.043)
      a=incise(a,lob(X,Y,Z,.413,.165,.317,.114,.183,.18),.046)
      a=incise(a,lob(X,Y,Z,.459,.838,-.193,.086,.217,.149,.293),.037)
   }else{
      a=lob(X,Y,Z,.112,.128,.051,.664,.359,.422,.382)
      a=blend(a,lob(X,Y,Z,-.317,.345,.031,.458,.413,.341,.268,-.28),.118)
      a=blend(a,lob(X,Y,Z,.233,.464,-.119,.231,.341,.195,-.519),.111)
      a=incise(a,lob(X,Y,Z,-.141,.324,.203,.237,.17,.231,-.315),.057)
      a=incise(a,lob(X,Y,Z,-.513,.659,-.138,.113,.192,.116,.339),.077)
   }
   const w=sin(31*x+10*y+7*z+4.49*cos(y*3.43+k)+1.6*sin(17.9*z-7.072*y))
   const curl=.0104*sin(29*y+27*z+x*6+k)*cos(31*x+8.43*z)+.0074*cos(x*56-12.7*y+z*37.52+sin(y*15))
   return a+.019*w+.007*cos(17*x+6*y+z*31+k)+curl
 }
}
// The 8 cell corners are addressed by the three low bits (X=1,Y=2,Z=4).
const edges=[]
for(let i=0;i<8;i++)for(let a=0;a<3;a++){
 const j=i^(1<<a)
 if(j>i)edges.push([i,j])
}
function carve(id,step){
 const distance=field(id)
 const X=ceil(2.344/step),Y=ceil((id===2?1.93:2.689)/step),Z=ceil(1.614/step)
 const strides=[1,X,X*Y],data=new Float32Array(X*Y*Z),index=new Int32Array(data.length).fill(-1)
 const xo=-1.18,yo=-.601,zo=-.81
 for(let i=0,z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++,i++)
    data[i]=distance(xo+x*step,yo+y*step,zo+z*step)
 const flags=new Float32Array(8),points=[],indices=[],offset=[0,1,X,X+1,X*Y,X*Y+1,X*Y+X,X*Y+X+1]
 // Band-limit sub-voxel grooves. Ambiguous diagonal crossings are
 // resolved in the scalar lattice, never by welding unrelated faces.
 const blur=new Float32Array(data.length)
 for(let pass=0;pass<3;pass++){
    for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
       const j=z*X*Y+y*X+x
       blur[j]=.388*data[j]+.102*(data[j-1]+data[j+1]+data[j-X]+data[j+X]+data[j-X*Y]+data[j+X*Y])
    }
    for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
       const j=z*X*Y+y*X+x
       data[j]=blur[j]
    }
 }
 const diagonal=new Uint8Array(256)
 for(let m of [129,66,36,24])diagonal[m]=diagonal[255-m]=1
 function repair(){
    let fix=0
    for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
       const j=z*X*Y+y*X+x
       if(abs(data[j])>step*2)continue
       for(let a=0;a<3;a++){
          const u=strides[a],v=strides[(a+1)%3]
          if(data[j]*data[j+u]<0&&data[j]*data[j+v]<0&&data[j]*data[j+u+v]>0){
             let k=j
             for(let l of [j+u,j+v,j+u+v])if(abs(data[l])<abs(data[k]))k=l
             data[k]=-Math.sign(data[k])*(abs(data[k])+.003);fix++
          }
       }
       let m=0
       for(let k=0;k<8;k++)if(data[j+offset[k]]<0)m|=1<<k
       if(diagonal[m]){
          let k=j
          for(let n of offset)if(abs(data[j+n])<abs(data[k]))k=j+n
          data[k]=-Math.sign(data[k])*(abs(data[k])+.003);fix++
       }
    }
    return fix
 }
 const visited=new Uint8Array(data.length),queue=new Int32Array(data.length)
 function clean(){
    let fix=0
    visited.fill(0)
    for(let j=0;j<data.length;j++){
       if(visited[j])continue
       let end=1;queue[0]=j;visited[j]=1
       const k=data[j]<0
       for(let start=0;start<end;start++){
          const q=queue[start]
          for(let s of strides)for(let dir=-1;dir<=1;dir+=2){
             const l=q+dir*s
             if(l<0||l>=data.length||visited[l]||(data[l]<0)!==k)continue
             visited[l]=1;queue[end++]=l
          }
       }
       if(end>data.length*.01)continue
       fix++
       for(let u=0;u<end;u++)data[queue[u]]=(k?1:-1)*.0097
    }
    return fix
 }
 for(let i=0;i<9;i++){
    const count=clean()+repair()
    if(!count)break
    if(i===8)throw Error('Unresolved ambiguity '+count)
 }
 const center=p=>[xo+p[0]*step,yo+p[1]*step,zo+p[2]*step]
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){
    const i=z*X*Y+y*X+x
    let mask=0
    for(let k=0;k<8;k++){
       flags[k]=data[i+offset[k]]
       if(flags[k]<0)mask|=1<<k
    }
    if(mask===0||mask===255)continue
    const avg=[0,0,0]
    let count=0
    for(let [a,b] of edges){
       if((flags[a]<0)===(flags[b]<0))continue
       const t=flags[a]/(flags[a]-flags[b])
       for(let j=0;j<3;j++)avg[j]+=(a>>j&1)*(1-t)+(b>>j&1)*t
       count++
    }
    const p=center([x+avg[0]/count,y+avg[1]/count,z+avg[2]/count])
    index[i]=points.length/3;points.push(...p)
    for(let j=0;j<3;j++){
       if((flags[0]<0)===(flags[1<<j]<0))continue
       let u=strides[(j+1)%3],v=strides[(j+2)%3]
       if(flags[0]>=0)[u,v]=[v,u]
       const a=index[i],b=index[i-u],c=index[i-u-v],d=index[i-v]
       if(min(b,c,d)<0)throw Error('Truncated surface '+[x,y,z])
       const gap=(i,j)=>(points[i*3]-points[j*3])**2+(points[i*3+1]-points[j*3+1])**2+(points[i*3+2]-points[j*3+2])**2
       if(gap(a,c)<=gap(b,d))indices.push(a,b,c,a,c,d)
       else indices.push(a,b,d,b,c,d)
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(indices)
 // One short fairing pass removes voxel stair steps at concave shoulders.
 const N=points.length/3,a=g.attributes.position,buf=new Float64Array(N*3),den=new Uint16Array(N)
 for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
    const j=indices[i+k],l=indices[i+(k+1)%3];den[j]++
    for(let q=0;q<3;q++)buf[j*3+q]+=points[l*3+q]
 }
 for(let i=0;i<N;i++)for(let k=0;k<3;k++)a.array[3*i+k]=points[i*3+k]*.507+.493*buf[i*3+k]/den[i]
 g.computeVertexNormals();g.computeBoundingBox()
 const shade=new Uint8Array(N*2),q=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<N;i++){
    q.fromBufferAttribute(a,i);n.fromBufferAttribute(g.attributes.normal,i)
    const {x,y,z}=q
    let local=0,occlusion=0
    for(let d of [.041,.123,.292,.671]){
       const h=distance(x+n.x*d,y+n.y*d,z+n.z*d)
       occlusion+=fit(1-h/d)
       local+=fit(distance(x-n.x*d,y-n.y*d,z-n.z*d)/d+1)
    }
    const spore=sin(7.35*x+3.49*y+5.23*z)+cos(16.9*z-3*y+.965*x)
    const soil=fit((.22-y)*2.043)
    const moss=fit(fit(.498+.513*n.y+.277*spore-.49+soil)*1.374+.18*(occlusion-1.3))
    const edge=fit(.981-.175*occlusion+.078*local-.283*soil-.047*cos(18*x+21*z+2.327*y),.139,1.173)
    shade[2*i]=Math.round(edge*214);shade[2*i+1]=Math.round(moss*255)
 }
 const manifold=new Map()
 for(let u=0;u<indices.length;u+=3)for(let j=0;j<3;j++){
    const a=indices[u+j],b=indices[u+(j+1)%3],key=min(a,b)*N+max(a,b)
    manifold.set(key,(manifold.get(key)||0)+(a<b?1:3))
 }
 let broken=0
 for(let count of manifold.values())if(count!==4)broken++
 if(broken)throw Error('Non-manifold stone '+[id,broken])
 const holes=1-(N-manifold.size+indices.length/3)/2
 console.log(id,N,indices.length/3,'genus',holes,'bounds',g.boundingBox.min.toArray().concat(g.boundingBox.max.toArray()).map(x=>+x.toFixed(3)))
 if(N>=65536)throw Error('Use a coarser lattice')
 const h=Buffer.alloc(8),vertices=Buffer.alloc(N*8)
 h.writeUInt32LE(N);h.writeUInt32LE(indices.length,4)
 for(let i=0;i<N;i++){
    for(let q=0;q<3;q++)vertices.writeInt16LE(Math.round(a.array[3*i+q]*13333),i*8+2*q)
    vertices[8*i+6]=shade[2*i];vertices[8*i+7]=shade[2*i+1]
 }
 return Buffer.concat([h,vertices,Buffer.from(new Uint16Array(indices).buffer)])
}
const bytes=Buffer.concat([carve(0,.0338),carve(1,.0338),carve(2,.0472)])
const file=path.resolve(__dirname,'../assets/lingbi.skin')
fs.writeFileSync(file,bytes)
console.log(file,bytes.length)
