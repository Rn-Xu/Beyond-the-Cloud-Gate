// A second, transparent brush layer on the existing curved paper.
// Both layers share UVs and depth. The printed text always survives.
import {canvasMap,rng,tau,PI,cos,sin,abs} from './base'
function river(){
 const map=canvasMap(1024,740,(c,W,H)=>{
   const R=rng(26504),cx=W/2,cz=H/2
   const x=v=>cx+v*W/.639,y=v=>cz+v*H/.456
   c.lineCap='round'
   const ellipse=(u,v,a,b,p,col)=>{
       c.beginPath();c.ellipse(x(u),y(v),a*W/.639,b*H/.456,p,0,tau);c.fillStyle=col;c.fill()
   }
   const wash=c.createLinearGradient(0,13,0,H-18)
   for(let [k,d]of [[0,'#aec8b3'],[.276,'#588481'],[.538,'#315e6e'],[.754,'#569797'],[1,'#96b9a9']])wash.addColorStop(k,d)
   c.save()
   // Broken fibres feather both ends into the unpainted border.
   for(let i=19;i<H-19;i++){
      const l=15+45*(Math.abs(1-i/cz)**4)
      c.fillStyle=wash
      c.fillRect(l+R(-12,22),i,W-l*2-R(-11,18),1)
   }
   c.globalCompositeOperation='source-atop'
   for(let i=0;i<115;i++){
      const s=R(-.333,.333),t=R(-.228,.228)
      ellipse(s,t,R(.024,.157),R(.001,.025),R(-.113,.129),i%2?'#d4efcc0e':'#081e360c')
   }
   for(let i=0;i<1277;i++){
      c.fillStyle=i%4?'#c2dab720':'#35595c2f'
      c.fillRect(R(0,W),R(0,H),R(3,63),R(.23,1.09))
   }
   // Reflection of the island, the two pagodas and pier in moving water.
   for(let d of [-1,1]){
     for(let i=0;i<205;i++){
        const v=i/205,u=.167*d+R(-.017,.014)+.014*sin(31*v)*v
        const width=(.046+.022*cos(v*18))*R(.4,1.13)
        c.globalAlpha=.41*(1-v*v)
        c.fillStyle=sin(v*13)>.13?'#152e3f':'#e9b870'
        c.fillRect(x(u-width),y(.071+.157*v),x(width)-x(-width),R(.31,2.2))
     }
     c.globalAlpha=1
     for(let j=0;j<6;j++)ellipse(d*.167,.006,.121-.0035*j,.108-.0032*j,0,'#0d2b3990')
     ellipse(d*.252,.061,.052,.039,.13*d,'#172f3e77')
     for(let i=0;i<3;i++){
       c.strokeStyle=i===2?'#ffe4ac9d':'#cee4bb9e';c.lineWidth=1.4
       c.beginPath();c.ellipse(x(.167*d),y(-.003),159+i*9,141+i*7,0,.125,PI-.265);c.stroke()
     }
   }
   for(let j=0;j<7;j++){
      ellipse(0,.015,.162,.04-j*.0031,0,'#0c324846')
      ellipse(.004,.092,.038-j*.002,.085,0,'#0b304334')
      ellipse(0,-.132,.254-j*.013,.094-j*.004,0,'#132c4247')
   }
   for(let i=0;i<72;i++){
      const u=R(-.275,.27),v=R(.118,.224)
      ellipse(u,v,R(.003,.013),.0006,.02,i%4?'#d6efdd68':'#fce29e88')
   }
   for(let [u,v]of [[-.068,.117],[.081,.151],[.026,.184],[-.234,.14]]){
      for(let i=0;i<3;i++){
         c.beginPath();c.ellipse(x(u),y(v),13+i*11,7+i*6,.057,i*.691,.299+PI+i*.407)
         c.lineWidth=1+i*.512;c.strokeStyle=i===1?'#fee6a69c':'#ddf6da83';c.stroke()
      }
      ellipse(u,v,.0021,.00171,0,'#fde6ad')
   }
   for(let i=0;i<3187;i++)c.fillRect(R(0,W),R(0,H),R(.4,1.6),R(.4,1.28))
   c.restore()
 })
 map.anisotropy=4
 return map
}
export function flood(w,o){
 const a=o.material.clone(),wash={value:river()},progress=w.flood={value:0}
 a.customProgramCacheKey=()=>'star-river-on-silk'
 a.onBeforeCompile=sh=>{
   sh.uniforms.starWash=wash
   sh.uniforms.waveTravel=progress
   sh.fragmentShader='uniform sampler2D starWash;uniform float waveTravel;\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv;
      vec4 lakes=texture2D(starWash,p);
      vec2 diff=(p-vec2(.286,.49))*vec2(1.,.641);
      float r=length(diff)+.011*sin(89.*p.y+2.4*sin(14.*p.x))+.016*sin(36.4*p.y-3.4*cos(13.*p.x));
      float spread=smoothstep(-.107,0.,waveTravel*.988-.153-r);
      float pigment=spread*lakes.a;
      diffuseColor.rgb=mix(diffuseColor.rgb,lakes.rgb,pigment);`)
    .replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance=mix(totalEmissiveRadiance,lakes.rgb*.414,pigment);`)
 }
 o.material=a
}
