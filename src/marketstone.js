// 青石街与须弥座. A profile here is an actual horizontal chamfered
// section. The tiles, fillets and ledges are present in the walk mesh
// and casts, even under the unlit, close inspection camera.
import {T,sin,col,tint,WHITE} from './base'

export const flagstone=84,slate=85,brass=86,pool=87
// Rows: height, half width, half depth, corner clip, sRGB material tint.
// The clipped returns use their own normals. Do not average a bevel
// into the top face of a stone. All eight corners share the same rim.
export function chiseled(b,rows,code=slate,offset=0,ends=3){
   const p=[],uv=[],rgb=[],idx=[],loops=[]
   for(const [y,w,d,r,c] of rows){
      const u=w-r,v=d-r
      loops.push([[-u,y,d],[u,y,d],[w,y,v],[w,y,-v],[u,y,-d],[-u,y,-d],[-w,y,-v],[-w,y,v]])
   }
   const color=rows.map(q=>col(q[4]))
   function vertex(pt,C,shade=1){
      const [x,h,z]=pt
      p.push(x,h,z)
      uv.push(x+.391*z+offset,z-.437*h+.5*offset)
      rgb.push(C.r*shade,C.g*shade,C.b*shade)
   }
   for(let i=1;i<rows.length;i++){
      const lo=loops[i-1],hi=loops[i]
      for(let k=0;k<8;k++){
         const a=p.length/3,j=(k+1)%8
         vertex(lo[k],color[i-1]);vertex(lo[j],color[i-1])
         vertex(hi[k],color[i]);vertex(hi[j],color[i])
         idx.push(a,a+1,a+2,a+2,a+1,a+3)
      }
   }
   for(let side of [0,1]){
      if(!(ends&(1<<side)))continue
      const k=side?rows.length-1:0,ring=loops[k],start=p.length/3
      for(let v of ring)vertex(v,color[k])
      for(let i=1;i<7;i++){
         if(side)idx.push(start,start+i,start+i+1)
         else idx.push(start,start+i+1,start+i)
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(idx)
   g.computeVertexNormals()
   b.add(g,WHITE,code)
   return g
}

export function setStone(b,x,y,z,span,depth,seed,back=false,tilt=0){
   const w=span/2,d=depth/2
   const edge=(.0051+.0033*seed)
   const R=.016+.019*seed
   const j=back?.807:1
   const mid=tint(back?0x887b69:0x8c8480,(.931+.139*seed)*j)
   const lip=tint(0xcfbc98,.921+.068*seed)
   const top=tint(back?0xb8aa96:0xb1a499,.834+.133*seed)
   // Ground contact and the wear bevel share a station. Varied offsets
   // do not scale the grain of the stone on the last cut of a row.
   let piece
   b.frame(x,y,z,back?.004*sin(tilt):0,()=>{
      piece=chiseled(b,[[-(back?.169:.241),w,d,R,tint(0x51473d,.78)],[-edge,w,d,R,mid],
          [-.0011,w-edge+.001,d-edge+.001,R-.004,lip],
          [0,w-edge-.004,d-edge-.004,R-.006,top]],flagstone,seed*3.813)
   })
   return piece
}

// The stone footing is sized to the old doorway. A double return on the
// lower step and a sloping shoulder support the pierced waist and the
// dark basin. Leave the front face between the two central rivets for
// the lettering; ink is a separate, high-resolution plaque.
export function dais(b){
 const stone=0x5b6669,blue=0x284249,black=0x263339,sand=0x928875,rim=0xb99965,
    light=0xe6c07a,cast=0x765435,well=0x183039,gray=0x81837c
 const objects=[]
 function carve(start,rows,code){
    const station=rows.map(([h,r,R,c])=>[h+start,r,r+.06,R,c])
    objects.push(chiseled(b,station,code,0,start===0?1:code===pool?2:0))
 }
 carve(0,[[-.002,.654,.074,black],[.008,.654,.074,black],[.023,.659,.073,gray],[.065,.659,.073,stone],
    [.083,.643,.068,sand],[.086,.638,.068,gray],[.094,.607,.065,black]],slate)
 carve(.094,[[0,.607,.065,cast],[.008,.619,.068,rim],[.022,.619,.068,light],
    [.028,.61,.066,rim],[.034,.587,.065,cast]],brass)
 carve(.128,[[0,.587,.065,black],[.014,.577,.068,blue],[.026,.559,.057,blue],
    [.179,.559,.057,well],[.189,.568,.06,blue],[.201,.591,.068,black]],slate)
 carve(.329,[[0,.591,.068,cast],[.011,.598,.071,rim],[.022,.598,.071,light],
    [.027,.584,.071,cast],[.033,.583,.071,cast]],brass)
 carve(.362,[[0,.583,.071,black],[.021,.612,.072,stone],[.039,.642,.097,gray],
    [.047,.651,.103,sand],[.082,.651,.103,stone],[.101,.634,.091,gray],
    [.104,.624,.091,sand],[.108,.594,.079,black]],slate)
 carve(.470,[[0,.594,.079,rim],[.005,.603,.081,light],[.012,.603,.081,cast],
    [.014,.599,.081,light],[.014,.577,.071,rim],[.006,.574,.069,black]],brass)
 // Thin matte porcelain cover. Top is exactly level with the root of
 // the paw carving. The overhanging gold lip is clear of the belly.
 carve(.476,[[0,.574,.069,blue],[.003,.574,.069,blue],[.006,.568,.068,0x417273]],pool)
 return objects
}
