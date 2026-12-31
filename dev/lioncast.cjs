// Original procedural casting mould for the two ceramic lions, in metres.
// One watertight surface, including the pad, all twelve toes and tail root.
// The right-hand cast is mirrored later, once, with reversed winding.
// Usage: node dev/lioncast.cjs
'use strict'
const {floor,round,min,max,sqrt,cos,sin,exp,abs,PI,atan2}=Math
const T=require('three'),fs=require('fs')
const {net,edgeCheck}=require('./contour.cjs')
const {limb,join,sat,smooth,bell}=require('./loftfield.cjs')
const src=require('esbuild').buildSync({
   entryPoints:['src/leocontour.js'],write:false,platform:'node',format:'cjs',
   external:['three'],bundle:true,define:{__DEBUG__:'false'}
}).outputFiles[0].text
const lib={}
Function('module','require',src)(lib,require)
const {nape}=lib.exports
const sq=x=>x*x
const oval=(x,y,z,a,b,c)=>(sqrt(sq(x/a)+sq(y/b)+sq(z/c))-1)*min(a,b,c)
const cut=(a,b,w)=>-join(-a,-b,w)
const tail=limb([[.005,.191,-.38],[-.117,.186,-.477],[-.148,.293,-.502],[-.018,.366,-.509],[.091,.37,-.481]],[.105,.079,.067,.068,.085],.025,[1,0,0],7)
const arc=limb([[-.179,.377,.085],[-.222,.346,.153],[-.246,.221,.225],[-.244,.121,.291],[-.243,.102,.401]],[.131,.129,.115,.102,.094],.054,[1,0,0],5)
const raised=limb([[.173,.341,.075],[.23,.366,.154],[.256,.387,.247],[.249,.417,.331],[.242,.413,.414]],[.137,.139,.12,.104,.11],.048,[1,0,0],5)
function distance(stem,x,y,z){
    let dist=10
    for(const b of stem.bars){
       const u=x-b.x,v=y-b.y,w=z-b.z
       const t=sat((u*b.dx+v*b.dy+w*b.dz)*b.il)
       dist=min(dist,sqrt(sq(u-t*b.dx)+sq(v-t*b.dy)+sq(w-t*b.dz))-b.r0-t*b.dr)
    }
    return dist
}
function scroll(x,y,z){
   const p=(z-.119)/.141,q=(y-(x>0?.348:.315))/.127
   const a=atan2(q,p),r=sqrt(p*p+q*q)
   const w=cos(a+r*7.134+1.63),zone=smooth(abs(x),.227,.343)*(1-smooth(r,.696,1.017))*smooth(r,.012,.136)
   return {spiral:zone*(.5+.5*w)**3,groove:zone*(.5-.5*w)**5}
}
const scene=(x,y,z,profile)=>{
   const [X,Z,center]=profile
   const u=abs(x)
   let v=(sqrt(sq(x/X)+sq((z-center)/Z))-1)*min(X,Z)
   if(y>.9)v=cut(v,y-.954,.051)
   if(y>.61)return v
   const h=smooth(y,.13,.27)*(1-smooth(y,.461,.583))
   const q=atan2(x/X,(z-center)/Z)
   v-=h*(.006*cos(12*q)*max(0,cos(q))+.01*sin(9*q+.37*cos(y*24))*max(0,-cos(q)))
   // Turn in the belly just before it meets the plinth.
   v=cut(v,-.007-y,.083)
   if(z<.267&&y<.52){
       let back=oval(u-.271+.156*(y-.233),y-.23,z+.203+.173*(y-.233),.202,.236,.212)
       const shift=.208+.166*(z+.18)
       back+=.007*bell(y-shift,.033)*bell(z+.172,.185)
       let hind=oval(u-.321,y-.062,z+.051,.143,.101,.178)
       for(let i=-1;i<=1;i++)hind=join(hind,oval(u-.329-i*.063,y-.049,z-.061-(i?0:.018),.042,.071,.074),.012)
       v=join(v,join(back,hind,.031),.066)
   }
   if(z>-.109&&y<.59){
       const high=x>0
       let limbDist=distance(high?raised:arc,x,high?.392+(y-.392)*1.264:y,z)
       const axis=u-.242
       // Carved cuff above the grounded foot and a shorter volute on
       // the lifted wrist. Taper the forearm into an unbroken pad.
       const line=high?z-.251-.116*(y-.39):y-.168+.455*(z-.243)
       limbDist-=.0058*bell(line,.017)-.0039*bell(line-.024,.011)
       const bias=high?.058*min(1,sq(axis/.134)+sq((z-.416)/.159)):0
       const padY=y-(high?.416:.071)+.78*bias
       let paw=oval(axis,padY,z-.368,.136,.098,.134)
       const y0=y-(high?.387:.072)
       for(let i=-1;i<=1;i++){
          const toe=oval(axis-i*.084,y0+.012*abs(i),z-.488-(i?0:.018),i?.053:.055,.09,.09)
          paw=join(paw,toe,.01)
       }
       const split=bell(abs(axis)-.043,.012)*smooth(z,.406,.496)
       let whole=join(limbDist,paw,.036)+.011*split
       if(high){
          whole=cut(whole,.1683-sqrt(sq(axis)+sq(y-.166)+sq(z-.416)),.026)
          // Lift the outer fingers around, never through, the rim.
          whole=cut(whole,.289-y,.045)
       }
       v=join(v,whole,.069)
   }
   if(z<-.218&&y<.549&&u<.4)v=join(v,distance(tail,x,y,z),.049)
   return cut(v,-.003-y,.018)
}
function volume(step){
   const d=[-.57,-.089,-.681].map((o,i)=>Array.from({length:1+Math.ceil(([.57,1.015,.697][i]-o)/step)},(_,j)=>o+j*step))
   const [X,Y,Z]=d,nx=X.length,ny=Y.length,nz=Z.length,S=nx*ny
   const profile=Y.map(nape),f=new Float32Array(nx*ny*nz)
   for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      f[k*S+j*nx+i]=scene(X[i],Y[j],Z[k],profile[j])
   }
   const lerp=(a,b,u)=>a+u*(b-a)
   function grid(x,y,z){
      if(y<-.003)return -.5
      const a=(x-X[0])/step,b=(y-Y[0])/step,c=(z-Z[0])/step
      const i=floor(a),j=floor(b),k=floor(c)
      if(i<0||i>=nx-1||j<0||j>=ny-1||k<0||k>=nz-1)return 10
      const u=a-i,v=b-j,w=c-k,index=i+j*nx+k*S
      const sample=p=>lerp(lerp(f[p],f[p+1],u),lerp(f[p+nx],f[p+nx+1],u),v)
      return lerp(sample(index),sample(index+S),w)
   }
   const mesh=net(X,Y,Z,f,4)
   // Press a pair of ruyi scrolls into the mould along the transverse
   // direction. This deformation preserves the ordering of each section.
   for(let i=0;i<mesh.pts.length;i+=3){
      const x=mesh.pts[i],{spiral,groove}=scroll(x,mesh.pts[i+1],mesh.pts[i+2])
      mesh.pts[i]+=Math.sign(x)*(.009*spiral-.006*groove)
   }
   edgeCheck(mesh)
   return {mesh,grid}
}

// A small visibility bake against the actual signed volume, the plinth,
// the underside of the head and the ball. No fixed directional lighting.
const rays=Array.from({length:48},(_,i)=>{
   const y=(i+.5)*2/48-1,d=sqrt(1-y*y),a=2.39996323*i
   return [cos(a)*d,y,sin(a)*d]
})
function ao(grid,x,y,z,n){
   let light=0,total=0
   for(const [a,b,c]of rays){
       const d=n.x*a+n.y*b+n.z*c
       if(d<=.001)continue
       let cover=0
       for(let dist of [.028,.057,.108,.177,.273]){
          const X=x+a*dist,Y=y+b*dist,Z=z+c*dist
          let v=grid(X,Y,Z)
          if(Y>.5)v=min(v,oval(X,Y-1.099,Z-.181,.455,.419,.43))
          if(X>.037&&Z>.227&&Y<.396)v=min(v,sqrt(sq(X-.242)+sq(Y-.166)+sq(Z-.416))-.169)
          if(v<.004){
             cover=(.005-v)/(.013-v)/(1+dist*3.42)
             break
          }
       }
       total+=d;light+=d*(1-cover)
   }
   return sat(light/max(.01,total))
}
const g=(x,z,a,b)=>exp(-sq(x/a)-sq(z/b))
function casting(step){
   const {mesh,grid}=volume(step),{pts,idx,count}=mesh
   if(count>=65536)throw Error('surface too dense')
   const result=Buffer.alloc(8+count*10+idx.length*2)
   result.writeUInt32LE(count)
   result.writeUInt32LE(idx.length,4)
   const geo=new T.BufferGeometry()
   geo.setIndex(idx).setAttribute('position',new T.Float32BufferAttribute(pts,3))
   geo.computeVertexNormals()
   const normal=geo.attributes.normal,n=new T.Vector3()
   const byte=x=>round(sat(x)*255)
   for(let i=0;i<count;i++){
      const j=8+10*i
      const [x,y0,z]=pts.slice(i*3,i*3+3)
      const u=abs(x),high=x>0
      // Make the bottom pads coplanar and retain a sub-millimetre
      // mating at the crown of the ball after surface relaxation.
      let y=y0<-.0019?-.003:y0
      if(high&&z>.276&&y>.218&&y<.38){
          const r=sq(u-.242)+sq(z-.416)
          if(r<.024){
             const m=.166+sqrt(max(0,sq(.1684)-r))
             y=max(y,m)-smooth(-r,-.003,0)*max(0,y-m)*.887
          }
      }
      n.fromBufferAttribute(normal,i)
      const shadow=ao(grid,x,y,z,n)
      const angle=atan2(x,(z+.116))
      const back=g(z+.221,y-.261,.186,.212)
      const foot=g(z-.476,y-(high?.352:.068),.156,.153)
      const tail=smooth(-z,.45,.578)
      const low=smooth(u,.201,.339)*(1-smooth(y,.404,.611))
      let pig=.455+.066*n.y+.039*n.z+.026*sin(11*angle+.631*cos(y*32))
      pig+=.059*low+.156*foot-.08*tail-.044*back
      pig-=.22*g(y-.566-.036*(1-cos(angle)),0,.075,1)
      pig+=.022*cos(y*58+3.14*sin(angle*4))+.019*cos(y*12+angle*5)
      if(z>.407)pig-=.221*bell(abs(u-.242)-.043,.017)*smooth(z,.409,.498)
      pig-=.136*g(x,z-.322,.126,.131)*bell(y-.386,.173)
      const zone=g(z-(high?.241:.237),y-(high?.391:.184),.107,.108)*smooth(u,.113,.226)
      const line=high?z-.251-.116*(y-.39):y-.168+.455*(z-.243)
      const cuff=zone*bell(line,.011)
      const footInk=foot*bell(u-.244,.125)*max(0,n.y)
      pig+=.087*footInk*cos((u-.242)*71)*.892
      const glaze=tail*max(0,cos(98*(y+z*.072)+38*x))**6
      const {spiral,groove}=scroll(x,y,z)
      pig+=.102*spiral-.232*groove
      const trim=max(.927*cuff,.302*glaze,.81*spiral**4)
      const base=.996+.021*sin(39*x-49*y+14*z)+.034*max(0,n.y)
      result.writeInt16LE(round(x*32000),j)
      result.writeInt16LE(round(y*32000),j+2)
      result.writeInt16LE(round(z*32000),j+4)
      result[j+6]=byte(pig)
      result[j+7]=byte(trim)
      result[j+8]=byte(shadow*shadow*base)
      result[j+9]=byte(footInk)
   }
   for(let k=0;k<idx.length;k++)result.writeUInt16LE(idx[k],8+count*10+k*2)
   return result
}
const file=Buffer.concat([casting(.01341),casting(.02946)])
console.log('Two reliefs',file.length+' bytes')
fs.writeFileSync('assets/shishi.skin',file)
