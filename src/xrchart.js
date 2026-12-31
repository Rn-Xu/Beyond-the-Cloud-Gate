// A tracked, world-stable miniature chart. Its addresses are the same
// landing points as the desktop atlas. Dwell alone never changes location.
import {T,PI,tau,half,sin,cos,abs,max,min,sqrt,clamp,lerp,smooth,surface,vec,col,group,mesh,flat,Batch,WHITE,canvasMap} from './base'
import {wire,bronze,gilt,teal,malachite,cream,pair,turn} from './craft'
import {sites} from './locations'
const places=[...sites,{zh:'浮生院',en:'Manor'},{zh:'长明洲',en:'Lantern Isle'},{zh:'鳌背集',en:'Turtle Market'}]
const order=[0,4,2,1,5,3,6,7,8,9,10,11,12,13,14,15,16,17,18]
const annex=[['栖鸾埠','Pier'],['织霞坊','Loom'],['司风阁','Wind'],['岁华圃','Orchard'],['拂云斋','Kites'],['制瓶','Pottery'],['蜃汐海','Reef'],['蝶梦','Dream'],['剑庐','Forge'],['剑遁','Step'],['鹿鸣涧','Stagwood']]
const slot=i=>i===18?[-.512,.484]:i>15?[(i-16.5)*1.548,.484]:i>=8?[(i-11.5)*.241,-.544]:[(i%4-1.5)*.481,i<4?.214:-.201]
const roof=0x154866,deck=0x87ac87,red=0xdf5331,gem=0x92f6e3,amber=0xffbb4f
const D=1.643,W=2.088,H=1.492,mid=-.1375
function smallIsland(b,id){
 const peak=(x,y,z,w,h,c)=>b.cyl(c,x,y+h*.5,z,w,h,w*.517,0,7)
 function shrine(x,y,z,k,layers=1){
    b.frame(x,y,z,0,()=>{
       b.box(0x944221,0,0,0,1.503,.147,1.182)
       for(let level=0;level<layers;level++){
          let h=.088+.732*level
          b.frame(0,h,0,0,()=>{
             b.box(0xffbc56,0,.319,0,1.16,.641,.862)
             for(let d of pair){
                for(let e of pair)b.cyl(red,d*.592,.315,e*.431,.048,.672,.048,0,7)
                b.egg(0xff6527,.879*d,.553,.413,.078,.114,.078,0,7)
             }
             for(let d of pair){
                b.box(roof,0,.775,d*.397,1.93,.109,.927,0,d*.368)
                b.box(gilt,0,.607,d*.802,2.011,.052,.064)
                for(let e of pair)b.rod(gilt,[.842*e,.603,d*.812],[1.119*e,.827,d*.864],.051,.018,0,5)
             }
             b.box(wire,0,.957,0,1.51,.074,.081)
          },1-.181*level)
       }
    },k)
 }
 function tree(x,y,z,k,hue){
    b.frame(x,y,z,.173,()=>{
       b.rod(bronze,[0,0,0],[-.06,.719,0],.081,.042,0,6)
       for(let j=0;j<6;j++){
          const a=tau*j/6
          const P=[sin(a)*.371,.734+.123*cos(2*a),cos(a)*.365]
          b.rod(bronze,[0,.311,0],P,.04,.019,0,5)
          b.egg(hue,...P,.29,.223,.27,0,8)
       }
       b.egg(hue,0,.903,0,.352,.253,.312,0,10)
    },k)
 }
 if(id===7){
    b.egg(0x13969c,0,-.135,0,1.12,.432,.873,0,22)
    b.egg(gem,.974,-.235,.297,.326,.274,.239,0,14)
    b.egg(0x142a45,1.074,-.203,.491,.083,.083,.056,0,10)
    b.egg(0x159398,-.404,-.269,.717,.511,.102,.269,0,12,.522,-.574)
    b.ring(amber,0,-.146,0,.891,.059,half,0,0,19)
    shrine(-.381,.138,0,.589);shrine(.371,.177,-.104,.47)
    return
 }
 turn(b,0,0,0,[[-.534,.009,0x345975],[-.448,.273,0x2c6677],[-.246,.711,0x2b6479],[-.142,.913,0x408995],[-.056,.975,gilt],[0,.98,deck],[.021,.001,deck]],11)
 if(id===1){
    for(let d of pair)peak(d*.66,-.096,-.382,.33,.981,0x498e87)
    shrine(0,.176,0,.653,2)
    for(let k=0;k<4;k++)b.box(cream,0,k*.029,.894-k*.137,.572,.057,.185)
 }else if(id===5){
    shrine(-.282,.041,-.163,.761,2);tree(.623,.044,.274,.738,0xf8818b)
    b.box(0xbe5d29,0,.061,.715,.327,.068,.817)
 }else if(id===4){
    for(let k=-1;k<=1;k++){
       peak(k*.417,0,-.129,.305,.534,0x5f8791)
       b.box(k?gem:cream,k*.432,.936,.037,.105,k?.849:1.353,.085,0,0,-k*.127)
       b.box(gilt,k*.432,k?1.173:1.376,.06,.376,.086,.112)
       b.egg(teal,k*.432,k?1.343:1.593,.096,.083,.094,.081,0,7)
    }
 }else if(id===2||id===6){
    b.egg(id===2?0x7ae1d6:0x55aba6,0,.032,.271,.754,.049,.628,0,12)
    tree(-.245,.047,-.163,1.29,id===2?0xff9cbe:0xffbd46)
    if(id===2)shrine(.396,.081,.319,.396)
    else for(let s of pair){
       b.cyl(bronze,s*.527,.269,.498,.036,.483,.029,0,7)
       b.egg(red,s*.527,.593,.498,.143,.169,.132,0,10)
       b.egg(amber,s*.527,.593,.498,.086,.179,.142,0,10)
    }
 }else if(id===3){
    for(let k=0;k<3;k++)b.ring(k===1?gem:gilt,0,.69,0,.581,.023,-.22+k*.86,.641,.064,27,5)
    b.egg(wire,0,.688,0,.216,.216,.216,0,13)
    for(let d of pair)shrine(d*.654,0,.224,.242,2)
 }else{
    b.ring(gilt,0,.677,0,.568,.074,0,0,0,25,6)
    b.ring(gem,0,.677,0,.441,.027,0,0,0,25,5)
    for(let d of pair){
       peak(.626*d,-.113,-.047,.307,.892,0x297c7e)
       peak(.848*d,-.12,.064,.201,.59,0x5b9b86)
    }
    b.box(cream,0,.046,.569,.414,.083,1.229)
 }
}
function artwork(txt){
 return canvasMap(2048,1464,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,'#113d49ed');grad.addColorStop(.44,'#102f3aef');grad.addColorStop(1,'#142534f1')
    const frame=(x,y,w,h,r,fill,edge,line=2)=>{
       c.beginPath();c.roundRect(x,y,w,h,r)
       if(fill){c.fillStyle=fill;c.fill()}
       if(edge){c.lineWidth=line;c.strokeStyle=edge;c.stroke()}
    }
    frame(15,15,w-30,h-30,58,grad,'#d8a863',3)
    frame(31,31,w-62,h-62,46,null,'#ffdd8e66',1.5)
    c.textBaseline='middle';c.textAlign='center'
    c.fillStyle='#fddc99'
    c.font='bold 64px STKaiti, KaiTi, Georgia, sans-serif'
    c.fillText(txt('八 方 舆 图','The eight lands'),w/2,119)
    for(let d of pair){
       let x=w/2+d*314
       c.fillStyle='#f1bd66';c.fillRect(x-47,117,94,3)
       c.save();c.translate(x,119);c.rotate(.7854);c.fillRect(-8,-8,16,16);c.restore()
    }
    for(let i=0;i<8;i++){
       const [x,y]=slot(i),ox=w*(x/W+.5),oy=h*(.5-(y-mid)/H),a=places[order[i]]
       frame(ox-218,oy-182,436,369,28,'#47747a2d','#ffda8b69')
       c.fillStyle='#e4f5e7';c.font='bold 51px STKaiti, KaiTi, Georgia, sans-serif'
       c.fillText(txt(a.zh,a.en),ox,oy+124,356)
    }
    for(let i=0;i<annex.length;i++){
       const [x,y]=slot(8+i),cx=w*(x/W+.5),cy=h*(.5-(y-mid)/H)
       frame(cx-108,cy-89,216,178,23,'#10596195','#8fe6c98a',3)
       c.fillStyle='#e6f7d7';c.font='bold 46px STKaiti, KaiTi, Georgia, sans-serif'
       c.fillText(txt(...annex[i]),cx,cy,196)
    }
    c.font='39px Microsoft YaHei, sans-serif';c.fillStyle='#f7dfb8'
    c.fillText(txt('望向目的地，金环合拢后松开左手。移开视线再松手可取消。','Look at a destination. Release left when the gold ring fills. Look away to cancel.'),w/2,h-116,w-163)
 })
}
export function cloudChart(w,tracked){
 const root=group(tracked),{ui}=w
 root.visible=false;root.name='八方舆图'
 const parts=[]
 let panel,reticle,rim,arc
 let index=-1,seconds=0,open=false,lang=''
 const relative=vec(),ray=vec(),inverse=new T.Quaternion()
 function build(){
    panel=mesh(root,new T.PlaneGeometry(W,H),flat(WHITE,{transparent:true,fog:false,depthWrite:false,depthTest:false}),0,mid,-D)
    panel.renderOrder=886
    const material=flat(WHITE,{transparent:true,depthWrite:true,vertexColors:true,side:T.DoubleSide,fog:false})
    // Keep the miniature relief in a small band of the depth buffer in
    // front of architecture while retaining depth between roofs and leaves.
    material.onBeforeCompile=s=>{
       s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vColor.rgb *= (0.832 + 0.211 * dot(normalMatrix * normal, normalize(vec3(-0.42, 0.86, 0.38))));
          gl_Position.z = (-0.954 - mvPosition.z * 0.064) * gl_Position.w;
       `)
    }
    for(let i=0;i<8;i++){
       const b=new Batch(),[x,y]=slot(i)
       smallIsland(b,order[i])
       const obj=b.draw(root,material)
       obj.position.set(x*.938,y*.938+.008,-D+.101)
       obj.renderOrder=888
       parts.push(obj)
    }
    reticle=mesh(root,new T.RingGeometry(.009,.014,20),flat(WHITE,{transparent:true,depthTest:false,depthWrite:false,fog:false}))
    reticle.renderOrder=892
    const mat=flat(0xffdc7d,{transparent:true,depthWrite:false,depthTest:false,fog:false})
    rim=mesh(root,new T.RingGeometry(.171,.174,61),mat)
    arc=mesh(root,new T.RingGeometry(.17,.183,66,1,PI*.5),mat)
    rim.renderOrder=889;arc.renderOrder=891
    for(let o of [arc,rim])o.scale.y=.712
 }
 function show(head,rotation){
    if(!panel)build()
    if(!lang||lang!==document.body.lang){
       lang=document.body.lang
       panel.material.map?.dispose()
       panel.material.map=artwork(ui.txt)
       panel.material.needsUpdate=true
    }
    root.position.copy(head)
    root.quaternion.copy(rotation)
    inverse.copy(rotation).invert()
    index=-1;seconds=0
    open=root.visible=true
    update(head,rotation,0,0)
 }
 function close(){
    open=root.visible=false;index=-1;seconds=0
 }
 function update(head,rotation,dt,t){
    ray.set(0,0,-1).applyQuaternion(rotation).applyQuaternion(inverse)
    relative.copy(head).sub(root.position).applyQuaternion(inverse)
    let next=-1
    if(ray.z<-.483&&relative.z>-D+.364){
       relative.addScaledVector(ray,(-D-relative.z)/ray.z)
       for(let i=0;i<order.length;i++){
          const [x,y]=slot(i)
          if(abs(x-relative.x)<(i>=8?.114:.219)&&abs(y-relative.y)<(i>=8?.097:.18))next=i
       }
    }
    seconds=next===index&&index>=0?min(.36,seconds+dt):0
    index=next
    const focus=index>=0
    const ready=focus&&seconds>=.36
    reticle.visible=focus||ray.z<-.614&&abs(relative.x)<.997&&abs(relative.y-mid)<H*.5
    reticle.position.copy(relative).multiplyScalar(.985)
    reticle.material.color.setHex(ready?0x99fff6:WHITE)
    rim.visible=arc.visible=focus
    if(focus){
       const [x,y]=slot(index)
       rim.position.set(x,y+(index<8?.034:0),-D+.003)
       for(let o of [rim,arc])o.scale.set(index<8?1:.638,index<8?.712:.523,1)
       arc.position.copy(rim.position)
       arc.geometry.setDrawRange(0,6*Math.ceil(66*seconds/.36))
    }
    for(let i=0;i<8;i++){
       const k=parts[i],active=i===index,a=active?smooth(seconds,0,.36):0
       k.scale.setScalar(.112+.018*a)
       k.rotation.set(.223,-.241+.114*cos(.53*t+i)+.512*a,0,'YXZ')
       k.position.y=slot(i)[1]*.938+.005+.006*cos(1.911*t+i)+.009*a
    }
    return ready?order[index]:-1
 }
 return {show,close,update,get active(){return open},get selection(){return index<0?-1:order[index]},get ready(){return seconds>=.36}}
}
