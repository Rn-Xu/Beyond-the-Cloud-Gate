import {T,PI,tau,sin,cos,mod,lerp,smooth,col,rng,max,flat,canvasMap,Batch,WHITE,surface,tint} from './base'
import {turn,weld,wire,gilt,leafRelief} from './craft'

// Three repeats around the twelve facets. Two vertical blessing panels
// alternate with unprinted panels under the chased brass ornaments.
function fibre(){
 const rand=rng(14783)
 const texture=canvasMap(768,896,(c,w,h)=>{
   c.fillStyle='#fffefa';c.fillRect(0,0,w,h)
   for(let k=0;k<15814;k++){
     const x=rand(0,w),y=rand(0,h)
     c.strokeStyle='rgba(124,48,17,'+rand(.022,.154)+')'
     c.lineWidth=rand(.39,1.52);c.beginPath();c.moveTo(x,y)
     c.quadraticCurveTo(x+rand(-7,7),y+4,x+rand(-17,17),y+rand(3,33));c.stroke()
   }
   c.lineJoin=c.lineCap='round'
   for(let i=0;i<4;i++){
     c.save();c.translate(192*i,0)
     for(const d of [-1,1]){
        c.save();c.translate(96,d===1?203:691);c.scale(d,d)
        c.strokeStyle='rgba(134,38,17,.81)';c.lineWidth=6
        c.beginPath();c.moveTo(-96,0);c.lineTo(96,0);c.stroke()
        c.lineWidth=3;c.strokeRect(-82,12,164,12)
        c.lineWidth=5
        for(const s of [-1,1]){
           c.save();c.scale(s,1);c.beginPath();c.moveTo(0,113)
           c.bezierCurveTo(12,66,77,117,77,54);c.bezierCurveTo(72,13,12,46,42,68)
           c.bezierCurveTo(54,77,68,58,53,58);c.stroke()
           c.beginPath();c.moveTo(0,133);c.bezierCurveTo(15,105,58,119,87,85);c.stroke()
           c.restore()
        }
        c.beginPath();c.moveTo(0,38);c.lineTo(16,62);c.lineTo(0,88);c.lineTo(-16,62);c.closePath()
        c.fillStyle='#9a5025';c.fill()
        c.restore()
     }
     if(i%2){
       c.translate(96,439)
       c.fillStyle='#802912';c.font='141px STXingkai, KaiTi, "Kaiti SC","Noto Serif CJK SC",serif'
       c.textBaseline='middle';c.textAlign='center'
       c.fillText(i===1?'安':'平',0,1)
       c.lineWidth=3;c.strokeStyle='#9d4516'
       c.beginPath();c.ellipse(0,0,79,123,0,0,tau);c.stroke()
       c.beginPath();c.ellipse(0,0,83,129,0,0,tau);c.stroke()
     }
     c.restore()
   }
 })
 texture.wrapS=T.RepeatWrapping;texture.repeat.x=3
 return texture
}
function kongming(){
 const L=new Batch(),B=new Batch()
 const bands=[[-.248,.117,0x9c3718],[-.232,.122,0xffce6f],[-.191,.151,0xffaf36],
   [-.132,.18,0xffd764],[-.056,.204,0xffb444],[.097,.221,0xff7e29],
   [.216,.221,0xfb5524],[.266,.197,0xdb3515],[.304,.163,0xe87729],[.319,0,0xff982e]]
 const point=(i,a,pad=0)=>{
   const [y,r]=bands[i]
   return [(r+pad)*sin(a),y,(r+pad)*cos(a)]
 }
 L.add(weld(surface(12,bands.length-1,(u,v,i,j)=>{
   const [y,r,C]=bands[j]
   return [...point(j,tau*u),u,(y+.248)/.567,tint(C,.854+.167*(i%2))]
 }),12),WHITE)
 for(let k=0;k<6;k++){
    const a=k*tau/6
    B.tube(0xc94b1c,bands.slice(0,-1).map((q,i)=>point(i,a,.002)),.005,9,4,.003)
    B.rod(0x73371c,point(0,a),[0,-.243,0],.0024,.0024,0,4)
    // Gold diamond on the six paper panels, each fitted to one pleat.
    const at=(u,v,h=0)=>{
      const y=-.034+.144*v
      let j=4
      while(bands[j+1][0]<y)j++
      const r=lerp(bands[j][1],bands[j+1][1],(y-bands[j][0])/(bands[j+1][0]-bands[j][0]))+.00337+h
      const angle=a+tau/12,mix=.807*u+.0965
      return [r*lerp(sin(a),sin(angle),mix),y,r*lerp(cos(a),cos(angle),mix)]
    }
    for(const d of [-1,1])for(const y of [0,1]){
       B.rod(wire,at(.5,y),at(.5+.419*d,.5),.0022,.0022,0,5)
    }
    leafRelief(B,at,[.5,.242],[.5,.758],.173,[0xbc341d,0xff782a,wire],.08,6,.006)
 }
 turn(B,0,0,0,[[-.257,.112,0x5d361e],[-.246,.123,wire],[-.239,.124,gilt]],12)
 B.ring(wire,0,.258,0,.206,.005,PI/2,0,0,12,4)
 B.egg(0xffef96,0,-.165,0,.034,.071,.029,0,9)
 turn(B,0,0,0,[[-.248,0,0x823319],[-.244,.021,0x672817],[-.241,.044,0xb06728],[-.218,.051,wire],[-.214,.049,gilt],[-.213,.037,0x9e5121]],12)
 for(let k=0;k<6;k++){
   const a=tau*k/6
   B.rod(0xf4ad39,[.118*sin(a),-.245,.118*cos(a)],[.04*sin(a),-.227,.04*cos(a)],.002,.003,0,4)
 }
 return [L.geo(),B.geo()]
}
export function cycle(w){
 const {j:w0,sun,rim,hemi,journey:j}=w
 let night=false,start=0,span=.01,from=0
 const colors=[0xffdeb1,0x7dbeff,0xffebd3,0x82a7f4,0xe4edff,0x759bea,0xa1b8dd,0x44558c,0xffffff,0x6788c2,0xe6deea,0x254474].map(col)
 function set(to,time=4.88){
   start=j.t;span=Math.max(time,.00001);from=w.dark.value;night=to
   if(!time){from=w.dark.value=to?1:0}
   document.body.dataset.night=String(to)
 }
 function apply(t){
  let u=smooth(t,start,start+span)
  let value=lerp(from,night?1:0,u)
  const k=w.dark.value=value
  sun.color.copy(colors[0]).lerp(colors[1],k);sun.intensity=lerp(3.796,1.664,k)
  rim.color.copy(colors[2]).lerp(colors[3],k);rim.intensity=lerp(1.028,.356,k)
  hemi.color.copy(colors[4]).lerp(colors[5],k);hemi.intensity=lerp(1.491,.887,k)
  hemi.groundColor.copy(colors[6]).lerp(colors[7],k)
  w.pal.leaf.color.copy(colors[8]).lerp(colors[9],k)
  w.scene.fog.color.copy(colors[10]).lerp(colors[11],k)
 }
 const [shell,ribs]=kongming()
  const rand=rng(441),N=w.compact?95:231,lists=[],pos=new Float32Array(N*3)
 const paper=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 const shade=paper.clone();shade.map=fibre()
 // At long range a lantern is a few pixels across. Keep its pleated
 // profile and flame-coloured shoulder with a lighter shared index.
 const outline=new T.BufferGeometry(),order=[]
 for(let [key,attr] of Object.entries(shell.attributes))outline.setAttribute(key,attr)
 const latitudes=[0,2,4,6,8,9]
 for(let k=1;k<latitudes.length;k++)for(let i=0;i<12;i+=2){
    const a=latitudes[k-1]*13+i,b=latitudes[k]*13+i
    order.push(a,a+2,b)
    if(k<latitudes.length-1)order.push(a+2,b+2,b)
 }
 outline.setIndex(order);outline.boundingSphere=shell.boundingSphere
 const lanterns=new T.InstancedMesh(shell,shade,N),filigree=new T.InstancedMesh(ribs,paper,N)
 lanterns.name='长明灯';filigree.name='长明灯 · 金线'
 lanterns.frustumCulled=filigree.frustumCulled=false;w.scene.add(lanterns,filigree)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 const lamps=new T.Points(g,new T.PointsMaterial({color:0xff9b32,map:w.maps.glow,size:3.327,transparent:true,opacity:.84,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 lamps.frustumCulled=false;w.scene.add(lamps)
 if(w.display)w.display.dusk=[lanterns,filigree,lamps]
 const brightness=new Float32Array(N*3)
 g.setAttribute('color',new T.BufferAttribute(brightness,3))
 lamps.material.vertexColors=true
 for(let i=0;i<N;i++){
   let a=rand(0,tau),r=rand(17,83),near=i%3===1
   const x=(near?87:19)+sin(a)*r,z=(near?-34:-83)+cos(a)*r
   let low=max(-16,w.collision.skyline(x,z,2.38)+1.276)
   for(const {at} of w.relics)if(Math.hypot(at.x-x,at.z-z)<7.63)low=max(low,at.y+6.618)
   lists.push({x,z,low,y:rand(0,68-low),a,s:rand(.482,1.231),k:rand(.622,1.53)})
 }
 let dummy=new T.Object3D()
 const drift=(t,pos)=>{
  apply(t)
  const dark=w.dark.value
  lanterns.visible=lamps.visible=filigree.visible=dark>.014
  if(!lanterns.visible)return
  let close=0,nearest=1e4
  for(let i=0;i<N;i++){
    let {x,y,z,low,a,s,k}=lists[i]
    let h=mod(y+t*s,68-low)+low
    dummy.position.set(x+sin(a+t*.2)*1.51,h,z+cos(a+t*.323)*1.287)
    const d=dummy.position.distanceTo(pos)
    const edge=smooth(h,low,low+4.482)*(1-smooth(h,61,68))*smooth(d,.557,2.317)
    const flicker=.88+.081*sin(3.23*t+a)+.062*cos(8.44*t+a)
    dummy.scale.setScalar(k*dark*edge)
    brightness[i*3]=brightness[i*3+1]=brightness[i*3+2]=edge*flicker
    dummy.rotation.set(.19*sin(t+a),t*.1+a,.132*cos(a+t*1.42))
    dummy.updateMatrix();lanterns.setMatrixAt(i,dummy.matrix)
    if(edge>.012&&d<nearest)nearest=d
    if(d<28&&edge>.012)filigree.setMatrixAt(close++,dummy.matrix)
    dummy.position.toArray(g.attributes.position.array,i*3)
  }
  lanterns.geometry=nearest<(lanterns.geometry===shell?51:42)?shell:outline
  filigree.count=close;filigree.instanceMatrix.needsUpdate=true
  g.attributes.color.needsUpdate=true
  lamps.material.opacity=dark*.751
  g.attributes.position.needsUpdate=true;lanterns.instanceMatrix.needsUpdate=true
 }
 w.actors.push(({t,pos})=>drift(t,pos))
 if(__DEBUG__)w.lamps={drift,lists,lanterns,filigree}
 return {set,toggle:()=>set(!night,3.61),get night(){return night}}
}

