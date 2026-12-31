// Ceiling coffers sit on the room side of the beams. The suspended
// flower is sculpted on every face since the player can fly up to it.
import {PI,half,tau,sin,cos,max,min,ceil,WOOD,GOLD} from './base'
import {bronze,wire,gilt,teal,malachite,leafRelief,fine,pair,turn} from './craft'
const cinnabar=0x923223,earth=0x492426,azurite=0x1e5160,amber=0xeec883
function lotus(f,X,Y,Z,R,rich){
 f.frame(X,Y,Z,0,()=>{
    turn(f,0,0,0,[[-.107,0,0xb97738],[-.095,.128,amber],[-.072,.243,gilt],[-.067,.392,teal],[-.059,.418,wire],[-.054,.747,azurite],[-.049,.772,bronze],[-.032,.903,amber],[-.029,.937,cinnabar],[-.012,.985,malachite],[0,1,gilt]],rich?24:12)
    const n=rich?12:8
    for(let k=0;k<n;k++){
      const a=tau*k/n
      const at=(u,v,h)=>[u*cos(a)+v*sin(a),-.052-h,v*cos(a)-u*sin(a)]
      leafRelief(f,at,[0,.279],[0,.82],.14,[k%2?gilt:teal,0x78412d,amber],.044,rich?9:5,.039)
      if(rich){
        leafRelief(f,at,[0,.105],[.146,.61],.069,[teal,malachite,wire],-.034,7,.059)
        f.egg(0x60b49a,...at(-.104,.733,.025),.034,.042,.043,0,7)
      }
    }
 },R)
}
export function ceiling(b,x,y,z,W,D,large=false,home=false){
 const N=large?(home?6:5):1,M=large?3:1,U=W/N,V=D/M
 const side=min(U,V)
 // Cross-pieces end just before the through beams so the two lacquered
 // edges do not z-fight. The dropped height leaves >2.48m headroom.
 for(let i=0;i<=N;i++){
   const X=x-W*.5+i*U
   if(!home||i===0||i===N)b.box(cinnabar,X,y-.064,z,.124,.132,D,WOOD,0,0,0,.514,2)
   b.box(amber,X,y-(home&&i>0&&i<N?.336:.134),z,.082,.013,D)
 }
 for(let i=0;i<=M;i++){
    const Z=z-D*.5+i*V
    b.box(0x79301f,x,y-.046,Z,W,.108,.141,WOOD,0,0,0,3,.351)
    b.box(gilt,x,y-.107,Z,W,.016,.063)
 }
 fine(b,f=>{
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
    const X=x-W*.5+(i+.5)*U,Z=z-D*.5+(j+.5)*V
    const rich=large&&j===1&&(i===Math.floor(N/2)||home&&i===N/2-1)||!large
    f.box((i+j)%2?0x244e57:0x243e50,X,y-.014,Z,U-.148,.033,V-.148)
    for(let d of pair){
      f.box(teal,X+d*(.5*U-.126),y-.053,Z,.118,.062,V-.163)
      f.box(teal,X,y-.053,Z+d*(.5*V-.126),U-.347,.062,.118)
      f.box(gilt,X+d*(.5*U-.178),y-.088,Z,.018,.016,V-.348)
      f.box(gilt,X,y-.088,Z+d*(.5*V-.178),U-.348,.016,.018)
      const k=side*.089
      for(let s of pair){
        const A=X+d*(U/2-.18),B=Z+s*(V/2-.18)
        f.box(cinnabar,A-d*.124,y-.05,B-s*.119,.284,.093,.256,WOOD)
        f.rod(gilt,[A-d*k,y-.091,B],[A,y-.091,B-s*k],.021,.021,0,5)
        f.box(amber,A-d*.082,y-.099,B-s*.081,.086,.023,.086,0,0,PI/4)
      }
    }
    lotus(f,X,y-.03,Z,side*(rich?.33:.214),rich)
  }
 })
}
