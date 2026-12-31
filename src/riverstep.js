// Travertine with inset bronze nosing. The stone flags are made as closed,
// bevelled volumes with real bed joints and a narrow bearing on the riser.
import {T,WHITE,PI,tau,sin,cos,lerp,smooth,min,max,abs,tint,surface} from './base'
import {weld,fine} from './craft'
const jade=0x226363,indigo=0x285775,shadow=0x333a30,copper=0xa77942,ochre=0xb78a54,glint=0xe3c496
function roundCorners(width,depth,r,cuts){
 const arc=[]
 for(let j=0;j<4;j++)for(let k=0;k<=cuts;k++){
    const a=(j+k/cuts)*PI*.5
    const x=(j<2?1:-1)*(width*.5-r),z=(j===0||j===3?1:-1)*(depth*.5-r)
    arc.push([x,z,r*sin(a),r*cos(a)])
 }
 return arc
}
export function paving(width,depth,tone,seed,compact){
 const pale=tone?0xc2b694:0xbcb3a5
 const contour=roundCorners(width,depth,.029,compact?2:4),n=contour.length
 const bands=[[-.109,.022,0x605847],[-.109,.009,0x998667],[-.099,.004,0x8b795f],
   [-.083,.004,0xc3b796],[-.078,.009,0x706455],[-.071,.009,0x5a5141],
   [-.068,.001,0xbda985],[-.058,0,0x9e9374],[-.021,0,0xada18d],
   [-.011,.002,0xb6aa93],[-.003,.009,0xd8cba9],[0,.016,pale],[0,.026,pale]]
 const m=bands.length+1
 const g=surface(n,m,(u,v,i,j)=>{
    const [x,z,dx,dz]=contour[i%n]
    const [y,r,c]=bands[max(0,min(j-1,m-2))]
    let X=x+dx*(1-r/.029),Z=z+dz*(1-r/.029)
    if(!j||j===m)X=Z=0
    const soften=.84+.056*cos(seed*7.117)+.061*sin(14*X+7*Z+seed)-.083*(1-smooth(j,7,m))
    return [X,y,Z,X+seed*.23,Z+y*.92,tint(c,soften)]
 })
 const src=g.index.array,tri=new Uint16Array(src.length-n*6)
 let p=0
 for(let k=0;k<src.length;k+=3){
    if(k<n*6&&k%6===0||k>=src.length-6*n&&k%6===3)continue
    tri[p++]=src[k];tri[p++]=src[k+1];tri[p++]=src[k+2]
 }
 g.setIndex(new T.BufferAttribute(tri,1))
 const normals=g.attributes.normal
 for(let i=0;i<=n;i++){
    normals.setXYZ(i,0,-1,0);normals.setXYZ((n+1)*m+i,0,1,0)
 }
 // Preserve the profiles of these joined slabs. UV columns on the flat
 // sides span the entire edge and do not form a regular sampling grid.
 g.gridSize=null
 return weld(g,n)
}
// A small enamel rondel on either side of the step. A direct cut through
// the 5-lobed outline, two fine fillets, a raised central seed and a well.
export function flowerStud(b,x,z,mist,angle){
 const metal=mist?0x879d9e:copper,enamel=mist?indigo:jade
 const n=b.compact?25:40
 const rows=[[-.0014,.083,shadow,0],[.0009,.084,0x795736,0],[.0023,.082,metal,0],
  [.0042,.079,glint,0],[.0041,.076,ochre,0],[.0017,.074,shadow,0],
  [.0022,.071,enamel,0],[.0027,.061,enamel,.003],[.0036,.049,metal,.012],
  [.0037,.046,glint,.012],[.0031,.043,0xa6c59e,.012],[.0043,.033,0xd3ceab,.01],
  [.0038,.029,enamel,.009],[.0034,.019,enamel,0],[.0044,.016,copper,0],
  [.0064,.014,glint,0],[.0073,.009,0xdcab60,0],[.008,.001,glint,0]]
 const g=surface(n,rows.length-1,(u,v,i,j)=>{
    const [y,r,c,k]=rows[j],a=tau*(i%n)/n,s=cos(a*5+angle)
    const radius=r+s*k
    return [x+radius*sin(a),y,z+radius*cos(a),u,v,tint(c,.921+.127*sin(a*5+angle))]
 })
 b.lod?.push([b.n,n,rows.length-1,'sheet','enamel'])
 b.add(weld(g,n),WHITE)
}
export function stoneTread(s,X,y,Z,dx,dz,width,run,i){
 const {b,data:{id}}=s,rotation=Math.atan2(dx,dz),flag=width/3
 const lip=run*.5-.037
 const count=b.n
 b.frame(X,y-.001,Z,rotation,()=>{
    for(const j of [-1,0,1]){
       const A=flag*j
       const g=paving(flag-.003,run-.002,(i+2-j)%2,i*7+j+X*.631+Z*1.86,b.compact)
       const pos=g.attributes.position
       for(let k=0;k<pos.count;k++)pos.setX(k,pos.getX(k)+A)
       b.lod?.push([b.n,b.compact?12:20,14,'sheet','flag'])
       b.add(g,WHITE,88)
       b.box(0x997547,A,-.001,lip,flag-.053,.006,.025)
    }
    for(let d of [-1,1]){
       const u=d*(width*.5-.152)
       // A dark backing supports the shallow enamel well. The crown never
       // exceeds the original 14 mm walking-surface allowance.
       b.cyl(shadow,u,-.003,-.008,.073,.007,.073,0,16)
       fine(b,f=>flowerStud(f,u,-.008,id===3,i*.4+d*.845))
    }
    fine(b,f=>{
       const from=f.n
       for(let j of [-1,0,1]){
          const a=j*flag
          f.box(0xd8b975,a,.0024,lip+.007,flag-.054,.0017,.003)
          f.box(0x60462b,a,.0024,lip-.005,flag-.054,.0019,.003)
          for(let d of [-1,1]){
             const x=a+d*(flag*.5-.049)
             f.cyl(0xd7b077,x,.003,lip,.006,.004,.005,0,8)
          }
       }
       ;(f.micro??=[]).push([from,f.n])
    })
 })
 if(__DEBUG__)(s.treads??=[]).push({X,y,Z,dx,dz,width,run,i,count,end:b.n})
}
