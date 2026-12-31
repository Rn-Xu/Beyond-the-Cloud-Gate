// Mortised leaf. Local +Z always faces the observer drawing this side.
// Stiles, rails, mouldings, relief and silk are separate actual surfaces.
import {T,PI,tau,sin,cos,min,max,abs,clamp,smooth,lerp,tint,WHITE,surface,WOOD} from './base'
import {silkPrint} from './tracery'
import {fine,pair,leafRelief} from './craft'
export const PAPER=64,CINNABAR=65,BRASS=66
const chestnut=0x823d29,edge=0xc07144,claret=0x642a24,liver=0x462626,plum=0x5e3530
const ivory=0xf1daab,amber=0xcc8e47,honey=0xd5a457,dove=0x57716d
// A clipped planar bead with two sloping shoulders and a short rubbed crown.
function bead(b,x,y,z,W,H,t,d,c,lip){
 const shape=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]]
 const strip=[[0,0,.52],[.264,.791,.811],[.47,1,1],[.729,.976,.882],[1,0,.623]]
 b.add(surface(4,4,(u,v,i,j)=>{
   const [a,h]=shape[i],[offset,high,m]=strip[j]
   return [x+a*(W/2-offset*t),y+h*(H/2-offset*t),z+d*high,u*2,v*.179,tint(j===2?lip:c,m)]
 }),WHITE,CINNABAR)
}
// Continuous hand-cut landscape spanning the sliding pair and both fixed
// wings. The inlay is cut in small sections, each attached to its own leaf.
function relief(b,W,H,k,tone,leaf,side,rich){
 const dark=tone===2?[0x624338,0x77523a,0x5e3c32,0x3b3030]:[0x555356,0x3c555a,0x315051,0x263a3b]
 const tinting=tone===2?[0xb77a47,0xe6ad5c,0xb8683c,0xb19158]:[0xbca487,0x9fa77d,0xd19b58,0x5b817c]
 const h=H*.5,w=W*.5,dx=side*W,peak=(p,x,y,r)=>y*Math.exp(-(((p-x)/r)**2))
 const N=rich?(b.compact?30:47):15
 const edgeAt=(p,i)=>{
    const r=p+i*.092
    const field=sin(15.13*r+.414*sin(9*r))+sin(21.53*r+.686*i)+sin(45.2*r)
    const pine=.029*sin(r*84)+.018*sin(r*212)
    let a=0
    if(i<2){
       a=peak(r,-2.277,.388,.245)+peak(r,-1.11,.193,.182)+peak(r,-1.362,.326,.159)
        +peak(r,-.161,.192,.107)+peak(r,.679,.483,.234)+peak(r,.348,.316,.211)
        +peak(r,1.912,.146,.331)+peak(r,2.182,.399,.147)
    }else{
       a=peak(r,-1.573,.198,.354)+peak(r,-.736,.134,.267)+peak(r,.311,.126,.183)
        +peak(r,1.643,.336,.243)+peak(r,2.842,.16,.143)
    }
    const line=-.086-.069*i+(.781+.133*(i%2))*a+.032*field+.45*pine+.033*sin(8.4*r-i*.865)
    return H*clamp(line,-.424,.414)
 }
 for(let j=0;j<(rich?4:3);j++){
    const z=.0326+j*.0048
    b.add(surface(N,3,(u,v,i,p)=>{
       const x=u-.5,q=leaf+side*x,V=edgeAt(q,j)
       const soft=.658+.162*cos(21*q+2*j)+.167*sin(12*q)+.085*sin(49*q+1.647*j)
       const weight=p===0?.39:p===3?.56:p===2?.933:soft+.329
       return [x*W,[ -h,V-.012,V-.006,V][p],z+[0,0,.0029,-.004][p],u,v,
           tint(p===2?tinting[j]:dark[j],weight)]
    }),WHITE)
 }
 const pos=(u,v,d)=>[dx*(u-leaf),v*H,d]
 const sun= -.543,X=dx*(sun-leaf)
 if(abs(leaf-sun)<.262){
   const r=min(w*.168,h*.239),Y=h*.521
   b.rod(0xc89b66,[X,Y,.029],[X,Y,.034],r,r*.986,BRASS,28)
   b.ring(0xdba866,X,Y,.035,r+.013,.003,0,0,0,24,4)
   for(let i=0;i<3;i++){
     const x=X+side*w*(.21-i*.105),y=Y-h*(.091+.084*i)
     b.add(surface(1,1,(u,v)=>[x+(u-.5)*(.166+.041*i),y+(v-.5)*.006,.0352]),0xbb8756)
   }
 }
 if(!rich)return
 if(abs(leaf+1.5)<.21||abs(leaf-.5)<.21){
   const first=leaf<0?.021:-.294
   for(let i=0;i<3;i++){
      const x=side*w*(first*2+i*.203-.133),y=h*((leaf<0?.668:.622)-i*.102+(i===1?.125:0))
      for(let a of pair){
         const map=(x,y,z)=>[x,y,z+.039]
         leafRelief(b,map,[x,y],[x+a*w*(i?.068:.097),y+h*(a===1?.066:.097)],.0054,[0xfde7ad,0xab6440,ivory],a*.008,5,.0024)
      }
   }
 }
 // A riverside pavilion on the far bank, the return path and a lone boat.
 if(abs(leaf-1.5)<.181){
    const x=side*.071*W,ground=edgeAt(leaf+.071,2)-.014,R=W*.116
    b.box(0x564032,x,ground+.002,.044,R*1.953,.025,.014)
    for(let j of pair){
       b.box(0xba8151,x+j*R*.621,ground+.052,.046,.012,.087,.01)
       b.box(0x48322b,x+j*R*.211,ground+.052,.044,.008,.087,.008)
    }
    b.add(surface(12,1,(u,v)=>{
       const f=u*2-1
       return [x+f*R,ground+.092+v*(.042*(1-abs(f))+.009)+.039*f**6,.047,u,v,v?0xf2ce89:0x69473c]
    }),WHITE)
    for(let m of pair){
       b.tube(0xc68e57,[[x+m*.076,ground+.122,.054],[x+m*.067,ground+.138,.054],[x+m*.044,ground+.137,.054],[x,ground+.153,.054]],.004,8,4,.0022)
    }
 }
 if(abs(leaf-.5)<.181){
    const x=-W*.18*side,y=-.284*H
    b.add(surface(8,1,(u,v)=>{
       const f=u*2-1
       return [x+f*W*.077,y+.028*f*f+v*.013,.052,u,v,v?0xffda9f:0xb67348]
    }),WHITE)
    b.add(surface(1,3,(u,v)=>[x+side*(.016-u*(1.-v*.86)*.068),y+.026+.08*v,.0525]),0xe7ac70)
    b.box(0xab7341,x+side*.016,y+.057,.052,.006,.133,.004)
 }
 for(let j=0;j<4;j++){
    const u0=.085*sin(leaf*j*2)-.301+.161*j
    const s=.228+.15*cos(leaf*3+j)
    const y0=H*(-.362+.037*j+.061*sin(leaf*2.831+j*.77))
    leafRelief(b,(q,a,p)=>[q,a,.053+p],[(u0-.5*s)*dx,y0],[(u0+.5*s)*dx,y0+.014],.004,[0x708d85,0x7e8570,honey],side*.011,7,.002)
 }
}
function rosette(b,y,z,rx,ry,k){
 // A continuous ogee-shaped rail forming the four-lobed Chinese begonia.
 const n=48,band=.039,slant=k%2?-.025:.027
 const rings=[[1,0,.62],[1,.011,.83],[.797,.019,1],[.535,.023,1],[.201,.02,.878],[0,.014,.68],[0,0,.48]]
 b.lod?.push([b.n,n,rings.length-1,'sheet','rosette'])
 b.add(surface(n,rings.length-1,(u,v,i,j)=>{
    const a=u*tau,s=sin(a),c=cos(a)
    const [f,l,sh]=rings[j]
    const neck=.816+.184*cos(4*a)-.026*sin(8*a)*sin(4*a)
    return [(rx*neck+band*f)*c,y+(ry*neck+band*f)*s,z+l,u*1.7,v*.41,tint(j===3?edge:chestnut,sh)]
 },true),WHITE,CINNABAR)
 // A silk-lined cast flower, a drilled collar and a pin are set in the centre.
 const R=min(.136,rx*.476,ry*.429)
 for(let i=0;i<5;i++){
    const a=i*tau/5+slant,s=sin(a),c=cos(a)
    leafRelief(b,(q,v,l)=>[q,y+v,z+.009+l],[0,0],[R*s,R*c],R*.292,[0xb35534,0x723733,0xefaf6d],0,5,.021)
 }
 b.rod(0x9e5a36,[0,y,z-.018],[0,y,z+.037],R*.34,R*.209,BRASS,9)
 b.egg(0xa8b4a0,0,y,z+.037,R*.158,R*.158,.013,14,7)
}
function lattice(b,W,H,y,z,k,large){
 const a=W*.5,c=H*.5,r=min(.336,a*.599),h=min(c*.42,r*1.291)
 const depth=.032,rail=a>.42?.039:.027
 const post=(x,Y,t=.028,L=H,q=0)=>b.box(chestnut,x,y+Y,z+q,t,L,depth,CINNABAR,0,0,0,.099,.938)
 const bar=(X,Y,L,t=rail,q=0)=>b.box(chestnut,X,y+Y,z+q,L,t,depth,CINNABAR,0,0,0,max(.31,L),.094)
 const outer=a-rail*.543,step=min(.158,a*.299),stile=a-step,v=c-min(.232,.29*c),u=min(.377,c*.473)
 // The rails terminate at the lobes instead of drawing through the opening.
 for(let d of pair){
    post(d*outer,0,rail)
    post(d*stile,0,rail*.891,H,.002)
    bar(0,d*v,W,rail,.0066)
    bar(0,d*(c-rail*.537),W,rail,.006)
    bar(d*((a+r)*.5+.013),0,a-r-.026,rail,.004)
    post(0,d*(h+(v-h)*.5+.015),rail,(v-h)-.031,.002)
    for(let e of pair){
       const n=.411*r,g=stile-.01
       // Stepped return in each corner. Horizontal and vertical members
       // occupy alternating shoulders at the lap, never a coplanar pair.
       const endX=.495*(g+n)*e,Y=d*(u+.093)
       bar(endX,Y,g-n+.012,rail*.798,.005)
       post(n*e,d*(u+.093+v)*.5,rail*.798,v-u-.06,.003)
       post(g*e*.676,d*(v+u+.093)*.5,rail*.708,v-u-.088,.001)
       if(a>.33){
         bar((a+stile)*.5*e,d*(u+.093),step,rail*.813,.0044)
         bar(.5*(stile+.053)*e,d*(v+.088),stile-.046,rail*.645,.005)
         post(e*stile*.398,d*(v+.129),rail*.618,.105,.003)
         post(e*.057,d*(v+.042),rail*.689,.101,.001)
       }
       if(a>.394){
         const x=e*stile*.675
         b.box(0xa36a3b,x,y+v*d,z+.022,.077,.077,.022,BRASS,0,0,.785)
         b.box(plum,x,y+v*d,z+.035,.045,.045,.014,0,0,0,.785)
       }
    }
 }
 if(large){
    b.frame(0,y,0,0,()=>rosette(b,0,z-.004,r,h,k))
 }else{
    const f=.716
    for(let d of pair){
       b.box(chestnut,d*r*f, y+h*.5,z,.031,h*1.39,.042,CINNABAR,0,0,d*.733)
       b.box(chestnut,d*r*f, y-h*.5,z,.031,h*1.39,.042,CINNABAR,0,0,-d*.733)
    }
 }
}
const apronTop=(H,door)=>clamp(H*(door?.434:.345),.904,1.249)
export function sash(b,W,H,k=0,door=false,theme=0,leaf=.5){
 const a=W*.5,stile=min(.116,W*.09),apron=apronTop(H,door)
 const crown=H-.118,paperY=apron+.089,inner=2*(a-stile)
 const split=paperY+(crown-paperY)*.5,up=crown-paperY,fold=apron*.46
 // The thin membrane has a real return. No light leaks through the rails.
 const printStart=b.n
 b.box([0xefdbbe,0xf1dcc5,0xf6d7b6][theme],0,split,0,inner+.019,up+.02,.018,PAPER)
 const printEnd=b.n
 b.box(claret,0,.5*apron,0,inner+.014,apron,.054,CINNABAR,0,0,0,inner*.751,.311)
 b.box(chestnut,0,apron+.015,0,inner,.147,.099,CINNABAR)
 b.box(claret,0,.073,0,inner,.146,.109,CINNABAR)
 b.box(chestnut,0,H-.058,0,inner,.116,.107,CINNABAR)
 for(let d of pair)b.box(k%2===1?0x743124:0x813b29,(a-stile*.5)*d,H*.5,0,stile,H,.117,CINNABAR,0,0,0,.129,1.126)
 const skirtH=apron-.268,skirtY=.146+skirtH*.5
 const rich=door||b.site===0
 for(let d of pair)b.frame(0,0,0,d===1?0:PI,()=>{
   const x=inner-.015,U=up-.003,r=clamp(x*.054,.032,.071)
   b.box(0x5e2621,0,skirtY,.027,inner,skirtH,.009,CINNABAR)
   const first=b.n,start=b.faces
   lattice(b,x,U,split,.028,k,true)
   if(d>0)b.code.fill(silkPrint(b,first,start,inner+.019,up+.02,split),printStart,printEnd)
   for(let m of pair){
      b.box(amber,m*(a-stile*.96),H*.49,.058,.009,H*.912,.008,BRASS)
      b.box(liver,m*(a-stile*.807),H*.485,.057,.007,H*.947,.006)
   }
   b.box(0x4b2828,0,apron+.059,.051,inner,.023,.012)
   b.box(honey,0,apron+.056,.057,inner,.008,.007,BRASS)
   fine(b,f=>{
     bead(f,0,skirtY,.031,inner-.004,skirtH+.011,.05,.027,chestnut,edge)
     bead(f,0,skirtY,.031,inner-.128,skirtH-.124,.019,.012,claret,amber)
     f.frame(0,skirtY,0,0,()=>relief(f,inner-.172,skirtH-.164,k,theme,leaf,d,rich))
     for(let a of pair)for(let j=0;j<3;j++){
        const X=a*(W*.5-stile*.474),Y=[.062,apron+.014,H-.066][j]
        f.rod(bronzePin,[X,Y,.057],[X,Y,.068],.014,.011,BRASS,7)
     }
   })
 })
}
const bronzePin=0xc49451
export function windowLeaf(b,x,y,z,width,H,angle=0){
 const height=H-.269,n=max(1,Math.round(width/1.493)),dx=width/n
 const theme=b.site===1?2:b.site===0&&z<1?1:0
 b.frame(x,y,z,angle,()=>{
   // Close the panel only at the apron, head and stile joints. A continuous
   // backboard almost coplanar with the silk can cover entire lit panes as
   // depth precision falls away. Keep both sides of the silk exposed.
   const rail=apronTop(height,false)+.058,head=height-.087,cap=max(height+.02,H*.9405)
   b.box(0x4d2a22,0,rail*.5,0,width,rail,.011)
   if(cap>head)b.box(0x4d2a22,0,(cap+head)*.5,0,width,cap-head,.011)
   const seam=min(.042,dx*.08)
   for(let i=0;i<=n;i++){
     const edge=!i||i===n
     const X=(i-n*.5)*dx+(i===0?seam*.25:i===n?-seam*.25:0)
     b.box(0x4d2a22,X,(head+rail)*.5,0,edge?seam*.5:seam,head-rail,.011)
   }
   for(let i=0;i<n;i++)b.frame((i+.5-n*.5)*dx,0,0,0,()=>sash(b,dx-.003,height,i%2,false,theme,angle?i-.5:clamp(Math.round(x/dx)+i+.5-n*.5,-2.5,2.5)))
   b.box(claret,0,H-.177,0,width,.181,.167,CINNABAR)
   for(let m of pair)b.box(honey,0,H-.254,m*.082,width,.021,.019,BRASS)
 })
}
