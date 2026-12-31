// 掌灯 · Low writing lamp. Its candle is also the local source sampled by
// the palace light bake. Geometry, light and warm reflection share a centre.
import {T,PI,half,tau,sin,cos,abs,lerp,smooth,clamp,vec,col,tint,surface,WHITE,WOOD,mesh,group,flat,glow,canvasMap,rng} from './base'
import {fine,pair} from './craft'
import {wick} from './readlight'
import {spun,COPPER,CELADON,FIBRE} from './springclay'
const red=0x7b2e22,dark=0x442027,clay=0x246363,brass=0xc28c4e,wire=0xebb168,teal=0x42998c
function screen(w){
 const map=canvasMap(384,752,(c,W,H)=>{
    const R=rng(186)
    const wash=c.createRadialGradient(192,423,32,192,423,436)
    for(let [k,p]of [[0,'#ffefbb'],[.22,'#ffdfa0'],[.61,'#ffbf60'],[1,'#ad4216']])wash.addColorStop(k,p)
    c.fillStyle=wash;c.fillRect(0,0,W,H)
    for(let i=1;i<384;i+=5){c.fillStyle='#3815090c';c.fillRect(i,0,1,H)}
    for(let j=1;j<752;j+=4){c.fillStyle='#f7bc791c';c.fillRect(0,j,W,1)}
    for(let i=0;i<2212;i++){c.fillStyle='#97331915';c.fillRect(R(0,W),R(0,H),R(.5,4),R(.75,7))}
    c.strokeStyle='#86321baf';c.lineCap='round'
    for(let y of [59,H-59]){
       c.lineWidth=6;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()
       c.lineWidth=3
       for(let i=0;i<7;i++){
          c.beginPath()
          c.moveTo(i*61-2,y);c.lineTo(i*61+28,y+19);c.lineTo(i*61+58,y);c.lineTo(i*61+28,y-19);c.closePath();c.stroke()
       }
    }
    // Broad bamboo wash over the lower half of each silk panel.
    c.fillStyle='#6a341690'
    const blade=(x,y,u,v)=>{
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+u*.33+26,y+v*.59-15,x+u,y+v)
       c.quadraticCurveTo(x+.51*u+3,y+.32*v-4,x,y);c.fill()
    }
    for(let [x,y,dx,dy]of [[44,730,106,-344],[94,570,186,-126],[121,475,-67,-143],[135,472,4,-219]]){
       c.lineWidth=y>680?10:4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.6*dx,y+.55*dy,x+dx,y+dy);c.stroke()
       for(let i=0;i<3;i++)blade(x+dx,y+dy,97*cos(i*1.01+.44),-114*sin(i*1.2+.13))
    }
    blade(186,521,134,62);blade(77,589,-106,-88)
    c.fillStyle='#932d159c';c.fillRect(281,575,53,61)
    c.fillStyle='#ffe192';c.textAlign='center';c.font='42px KaiTi,serif';c.fillText('竹',308,620)
 })
 map.anisotropy=4
 return flat(WHITE,{map,side:T.DoubleSide})
}
const spin=PI/6-.093
export function lampFrame(b,x=0,y=0,z=0){
 b.contact?.(x,y+.00075,z,.43,.433,.687)
 b.frame(x,y,z,spin,()=>{
    spun(b,[[.004,0,dark],[0,.085,dark],[0,.113,red],[.003,.118,brass],[.013,.12,wire],
      [.017,.112,red],[.036,.084,dark],[.044,.082,wire],[.048,.078,brass],
      [.059,.065,clay],[.078,.059,teal],[.089,.048,clay],[.098,.046,dark],
      [.107,.057,brass],[.115,.108,dark],[.126,.143,red],[.132,.148,wire],[.144,.147,dark],[.154,.133,red],[.154,0,dark]],24,null,COPPER)
    for(let i=0;i<6;i++){
       const a=tau*i/6,u=.132*sin(a),v=.132*cos(a)
       b.box(red,u,.304,v,.014,.314,.022,WOOD,0,a)
       fine(b,f=>{
          for(let k of pair){
             f.cyl(wire,u,.303+k*.127,v,.012,.026,.013,COPPER,8)
             f.rod(brass,[u,.305+k*.142,v],[.124*sin(a+.318),.305+k*.142,.124*cos(a+.318)],.0038,.0038,COPPER,6)
          }
       })
    }
    spun(b,[[.457,0,dark],[.457,.138,dark],[.463,.149,brass],[.47,.151,wire],
        [.478,.142,dark],[.481,.137,red],[.514,.083,red],[.522,.063,brass],[.526,.044,wire],[.539,.032,clay],[.55,.019,teal],
        [.565,.024,brass],[.584,.012,wire],[.59,0,brass]],24,null,COPPER)
    for(let i=0;i<6;i++){
       const a=tau*i/6
       fine(b,f=>f.tube(brass,[[.14,.479],[.119,.492],[.082,.514],[.045,.526]].map(([r,h])=>[sin(a)*r,h,cos(a)*r]),.0039,8,5,.0021,COPPER))
    }
 })
}
export function deskLamp(s,x,y,z){
 const {w,p,b}=s
 lampFrame(b,x,y,z)
 const light=group(p,x,y,z);light.name='掌灯 · 绢面'
 light.rotation.y=spin
 const g=surface(6,1,(u,v)=>[.13*sin(u*tau),.153+v*.306,.13*cos(u*tau),u*6,v])
 const material=screen(w),face=mesh(light,g,material)
 material.map.wrapS=T.RepeatWrapping
 const halo=glow(light,w.maps.glow,0xff9b3e,0,.305,0,1.19,.41,1.13)
 light.updateWorldMatrix(true,false)
 face.name='掌灯 · 竹影';w.masonry.push(face)
 const anchor=light.getWorldPosition(vec()),toEye=vec(),inverse=light.getWorldQuaternion(new T.Quaternion()).invert()
 w.actors.push(({pos,t})=>{
    const far=pos.distanceToSquared(anchor)
    light.visible=far<59*59
    if(!light.visible){wick.value=0;return}
    const e=w.realm?.elapsed('annals')??-1
    const flare=e>=0&&e<4.44?smooth(e,.03,.43)*(1-smooth(e,.53,4.44)):0
    const d=w.dark.value,breath=.94+.041*sin(t*3.87)+.023*sin(t*6.13+.49)
    wick.value=(breath-.94)*1.37+flare
    const v=(.91+d*.231+flare*.52)*breath
    material.color.setRGB(v,v*.946,v*.87)
    halo.material.opacity=(.126+.418*d+.224*flare)*breath*(1-smooth(far,15*15,31*31))
    toEye.subVectors(pos,anchor).applyQuaternion(inverse)
    toEye.y-=.305
    halo.position.copy(toEye).multiplyScalar(clamp((toEye.length()-.071)*.34,0,.146)/Math.max(.001,toEye.length()))
    halo.position.y+=.305;halo.position.x+=sin(t*2.79)*.0038
 })
 return light
}
