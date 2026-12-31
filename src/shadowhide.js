import {T,PI,tau,sin,cos,group,Batch,flat,WHITE} from './base'

// Millimetres, relative to each brass pin. A leather figure is punched
// before its translucent dyes and coloured paper inlays are laid down.
const soot=0x311425,laquer=0x722021,rust=0xb43517,red=0xd7491a,orange=0xef7927,
      gold=0xffbd45,light=0xffed93,green=0x17514b,jade=0x248b70,ink=0x151021
const leather=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
function oval(x,y,rx,ry=rx,a=0,n=15){
 return Array.from({length:n},(_,i)=>{
    const dx=rx*cos(tau*i/n),dy=ry*sin(tau*i/n)
    return [x+dx*cos(a)-dy*sin(a),y+dy*cos(a)+dx*sin(a)]
 })
}
function path(points,hole){
 const s=hole?new T.Path():new T.Shape()
 s.moveTo(...points[0])
 for(let i=1;i<points.length;i++){
    const p=points[i]
    if(p.length===2)s.lineTo(...p)
    else if(p.length===4)s.quadraticCurveTo(...p)
    else s.bezierCurveTo(...p)
 }
 s.closePath()
 return s
}
function piece(p,label,build){
 const b=new Batch()
 function cut(c,z,contour,holes=[],depth=.17){
    const sh=path(contour)
    sh.holes=holes.map(pts=>path(pts,true))
    const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:6})
    b.add(g.translate(0,0,z),c)
    g.dispose()
 }
 const dot=(c,z,...args)=>cut(c,z,oval(...args))
 const pin=(x,y,z,r=4)=>{
    dot(ink,z,x,y,1.28*r);dot(gold,z+.24,x,y,r)
    dot(laquer,z+.48,x,y,r*.49)
    dot(light,z+.72,x-r*.31,y+r*.31,r*.209)
 }
 build(cut,dot,pin)
 const o=b.draw(p,leather);o.name=label
 return o
}
function mask(p){
 const head=group(p);head.name='烛龙首 · 眉眼与镂角'
 piece(head,'双枝珊瑚角',(cut,dot)=>{
    cut(soot,0,[[8,29],[-10,47],[-20,68],[-19,52],[-39,59],[-49,73],[-48,60],[-69,66],[-55,55],[-34,48],[-20,42],[-13,27]])
    cut(soot,.26,[[19,27],[11,50],[3,60],[6,75],[-3,66],[-12,79],[-11,69],[-25,77],[-20,65],[-4,57],[6,27]])
    cut(orange,.5,[[7,37],[-2,60],[-15,68],[-5,58],[0,42]])
    cut(gold,.5,[[1,33],[-23,48],[-50,57],[-25,43],[-8,32]])
    dot(rust,.5,-13,56,3.6,3)
 })
 piece(head,'飞焰鬃扉',(cut,dot)=>{
    // The outer silhouette and the comb of triangular piercings can be
    // read against the silk even when the theatre is viewed from the gate.
    cut(laquer,.73,[[-8,29],[-43,53,-82,33,-91,52],[-83,23,-47,29,-43,20],[-73,21,-75,10,-102,23],[-91,0,-69,4,-48,3],
       [-71,-1,-81,-20,-102,-14],[-81,-29,-57,-20,-39,-17],[-61,-31,-59,-46,-85,-46],[-57,-56,-47,-43,-22,-30],
       [-27,-42,-39,-49,-49,-55],[-26,-55,4,-40,12,-18],[8,23]],
       [[[-70,36],[-48,35],[-27,25],[-47,32]], [[-82,12],[-61,14],[-37,10],[-62,10]],
        [[-77,-15],[-61,-8],[-39,-9],[-62,-12]], [[-59,-39],[-44,-29],[-38,-26],[-46,-33]]],.315)
    for(let i=0;i<5;i++){
       const a=(i-2)*.297,rotate=points=>points.map(([x,y])=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a)])
       cut(i%2?red:rust,1.11,rotate([[-15,9],[-36,7],[-65,-2],[-45,.7],[-30,-5],[-18,-5]]))
       cut(gold,1.36,rotate([[-21,2.3],[-46,2.62],[-54,.19],[-31,.39]]))
    }
    cut(ink,1.59,[[-8,16],[-21,33,-57,39,-68,42],[-57,15,-31,13,-13,10]])
    cut(orange,1.85,[[-13,17],[-26,28,-54,33,-60,36],[-41,21,-27,19,-13,17]])
    dot(gold,2.08,-23,20,3.4)
 })
 piece(head,'青玉颊与火轮目',(cut,dot,pin)=>{
    cut(soot,2.33,[[-26,22],[-9,39,21,34,32,20],[36,11,53,16,58,20],[70,29,80,12,72,6],[78,-5,66,-10,56,-7],
       [31,-5,21,-9,17,-20],[4,-37,-23,-32,-32,-17],[-38,-2,-36,12,-26,22]],[],.32)
    cut(green,2.71,[[-22,18],[-9,33,16,29,29,16],[40,6,56,15,61,16],[74,21,76,8,65,6],[70,-.5,64,-3,56,-2],
        [36,.2,17,-4,11,-18],[-5,-32,-32,-21,-30,1],[-27,14]])
    cut(jade,2.95,[[16,6],[22,17,32,11,40,9],[56,11],[41,3,24,5,11,-7]])
    cut(rust,2.95,[[-26,5],[-16,20,-7,21,2,20],[5,7],[-8,2,-19,3,-25,-6]])
    // Pointed eyebrow, round water eye, small crescent at the inner canthus.
    cut(ink,3.18,[[-6,16],[6,29,27,26,33,8],[24,7,23,-1,12,-3],[-3,-3,-5,8,-6,16]])
    dot(light,3.44,13,11,12.91,11.4,-.2,24)
    dot(red,3.66,14.7,11,8.74,8.9,0,18)
    dot(ink,3.9,17,10,5.47,7.49,.21,20)
    dot(WHITE,4.15,19,13,2.49)
    cut(rust,4.39,[[34,13],[16,37,-4,14,-29,38],[-12,10,9,28,32,9]])
    cut(gold,4.64,[[31,18],[9,30,-3,21,-14,28],[-3,27,14,35,31,18]])
    dot(ink,3.16,65,11,6.64,4.73,-.22)
    dot(orange,3.41,64,10,3.4,2,-.22)
    cut(laquer,3.14,[[11,-15],[26,-4,58,0,70,-2],[73,-11,61,-10,54,-8],[31,-5,25,-13,19,-22]])
    cut(gold,3.4,[[17,-12],[31,-2,59,-2,68,-4],[61,-6],[38,-5,24,-9,17,-12]])
    for(let [x,y,len] of [[27,-7,9],[35,-5,7],[43,-4,7],[52,-5,14],[61,-5,9]])
       cut(light,3.66,[[x-3.3,y],[x+2.4,y],[x+2,y-len*.7,x+5,y-len],[x-3,y-len*.5,x-3.3,y]])
    for(let i=0;i<4;i++)dot(gold,3.15,36+5*i,7+.57*i,1.39,1.5)
    for(let i=0;i<6;i++){
       const a=i*.94
       dot(i%2?orange:gold,3.39,-11+12*cos(a),-10+11*sin(a),4.08,2.1,a,10)
    }
    pin(-11,-10,3.78,6.5)
 })
 const jaw=group(head,8,-19,1.6)
 piece(jaw,'开合颌与丹须',(cut,dot,pin)=>{
    cut(rust,.43,[[18,-7],[24,-26,2,-32,4,-50],[8,-39,25,-39,28,-26],[28,-36,20,-51,17,-58],[48,-39,34,-24,43,-17],[42,-29,48,-32,43,-44],[61,-30,47,-20,55,-6]])
    cut(orange,.7,[[36,-12],[37,-30,30,-39,24,-48],[40,-34,36,-23,42,-16]])
    cut(ink,1.03,[[-4,7],[28,-3,46,7,56,3],[68,-8,56,-19,29,-16],[-21,-14,-9,1,-4,7]])
    cut(red,1.31,[[2,-1],[24,-5,42,2,53,1],[59,-7,48,-12,35,-11],[14,-10,9,-9,2,-1]])
    cut(gold,1.56,[[1,1],[18,-4,42,5,54,2],[36,1,16,-10,1,1]])
    for(let i=0;i<4;i++){
       const x=16+i*9,y=(i-2)*.72
       cut(light,1.8,[[x-3,y],[x-3,y+6,x-1,y+9],[x+2,y+3,x+3,y]])
    }
    pin(1,1,2.51,3.68)
 })
 const feeler=group(head,44,4,5.14)
 piece(feeler,'缠枝金须',cut=>{
    cut(laquer,0,[[0,-2],[35,1,17,43,43,40],[58,38,49,23,43,28],[51,29,53,37,43,37],[22,37,35,-8,-1,-6]])
    cut(gold,.237,[[0,-2.81],[25,-1,22,27,35,38],[20,28,29,-5,0,-4.32]])
    cut(soot,.49,[[-1,0],[11,19,25,8,26,46],[32,10,11,19,0,-3]])
 })
 return {head,jaw,feeler}
}

function flank(p,i){
 const tile=group(p)
 tile.name='鱼鳞节 '+(i+1)
 const arc=(r,t)=>[r*cos(t),r*sin(t)]
 piece(tile,'菱花与铜钉',(cut,dot,pin)=>{
    const fan=[[-18,11],[-42,23,-25,34,-48,45],[-22,43,-20,29,-16,29],[-24,37,-13,47,-25,53],[3,49,-5,34,13,23],[14,13]]
    cut(soot,0,fan,[[[-30,37],[-22,27],[-21,24],[-27,28]]])
    cut(i%3?rust:red,.19,[[-23,20],[-30,24,-27,32,-37,39],[-21,34,-17,23,-11,18]])
    cut(orange,.19,[[-14,23],[-21,41,-10,36,-18,48],[-4,40,-9,30,4,21]])
    // Four diamond windows in the edge of each skin.
    const holes=Array.from({length:4},(_,k)=>{
       const a=PI*(.612+.25*k)
       return [arc(23,a-.104),arc(26,a),arc(23,a+.104),arc(20,a)]
    })
    cut(soot,.439,oval(0,0,29.6,27.5,0,28),holes,.27)
    dot(i%2?green:0x215c51,.75,0,0,20,19.33,0,23)
    for(let j=0;j<6;j++){
       const a=tau*j/6
       cut(i%3===0?light:gold,.968,[arc(8.2,a),arc(14.4,a-.361),arc(18.3,a),arc(14.4,a+.361)])
       dot(i%2?red:jade,1.159,...arc(13,a),2.7,1.51,a,8)
    }
    pin(0,0,1.17,5.25)
    for(let k=-1;k<2;k++){
       const a=k*.286-PI/2
       dot(orange,1.203,...arc(24,a),1.41,2.16,a,8)
    }
 })
 return tile
}

function tail(p){
 const o=group(p);o.name='三绺火尾'
 piece(o,'燕子尾',(cut,dot)=>{
    cut(soot,0,[[12,16],[-29,18,-45,71,-92,51],[-50,53,-72,14,-114,27],[-91,10,-65,14,-60,19],[-75,1,-99,6,-132,-9],
       [-79,-6,-93,-32,-56,-14],[-66,-32,-86,-22,-96,-45],[-56,-26,-46,-55,-20,-18],[7,-18]])
    cut(rust,.22,[[6,10],[-35,12,-36,55,-75,52],[-40,43,-77,5,-104,23],[-69,8,-56,20,-43,26],[-54,10,-77,-5,-109,-9],[-69,-6,-74,-27,-43,-6],[-32,-28,-60,-24,-73,-31],[-26,-45,-29,-14,4,-9]])
    cut(gold,.5,[[-7,6],[-45,4,-35,41,-66,48],[-38,34,-63,5,-7,0]])
    cut(orange,.5,[[-7,-2],[-42,-5,-51,-20,-74,-8],[-41,-6,-48,8,-7,-2]])
    cut(gold,.5,[[-5,-4],[-28,-4,-26,-30,-54,-32],[-22,-35,-30,-11,-5,-4]])
    dot(jade,.77,-39,6,6.26,3.4,.5)
    dot(light,.98,-39,6,3,1.45,.5)
 })
 return o
}

function paw(p,front){
 const arm=group(p);arm.name=front?'擎珠前爪':'蹬云后爪'
 piece(arm,'分节肘',(cut,dot,pin)=>{
    cut(soot,0,[[-11,3],[-11,-19,-34,-20,-33,-38],[-31,-45,-23,-43,-18,-39],[11,-20,14,-3,9,4]])
    cut(rust,.32,[[-7,3],[-11,-20,-30,-22,-28,-37],[1,-23,9,-12,5,0]])
    cut(gold,.55,[[-9,-20],[-20,-28],[-19,-25],[-23,-27],[-17,-19],[-17,-23]])
    pin(0,0,.23,5.2)
 })
 const fore=group(arm,-24,-35,1.37)
 piece(fore,'银钩爪尖',(cut,dot,pin)=>{
    cut(soot,0,[[-9,2],[-13,0,-29,-9,-34,-4],[-27,-14,-17,-11,-11,-11],[-6,-26,23,-29,37,-28],[41,-18],[1,-9,10,7,-1,7]])
    cut(green,.25,[[-5,-1],[-10,-18,26,-28,35,-24],[35,-19],[13,-21,5,-5,-5,-1]])
    cut(gold,.5,[[20,-18],[39,-11],[40,-28],[20,-26]])
    for(let i=-1;i<=1;i++){
       let x=i===0?60:52,y=-21+i*17
       cut(ink,.79,[[32,-20+i*3],[44,y+3,x-8,y+6,x,y],[x-1,y+2,x,y-5,x-2,y-9],[x-3,y+4,x-17,y,34,-24+i*3]])
    }
    pin(0,0,.5,4.5)
 })
 return {arm,fore}
}

function pearl(p){
 const orb=group(p);orb.name='赤焰珠'
 piece(orb,'海水纹火焰珠',(cut,dot)=>{
    for(let k=0;k<7;k++){
       const a=k*tau/7
       const map=(x,y)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a)]
       cut(k%2?red:rust,0,[map(14,0),map(22,-4),map(34,2),map(27,2),map(20,9),map(13,7)])
    }
    dot(soot,.25,0,0,18.6,18.6,0,28)
    dot(gold,.49,0,0,16.7,16.7,0,24)
    dot(rust,.73,0,0,13.2,13.2,0,21)
    cut(light,1,[[2,-11],[-14,-10,-12,6,-4,7],[-10,-1,3,-7,3,0],[13,12,-6,12,-4,11],[11,15,17,-6,2,-11]])
    dot(gold,1.2,-3,3,3)
 })
 return orb
}

export function hideDragon(parent,count=19){
 const root=group(parent)
 root.name='游龙戏珠 · 镂皮偶'
 root.scale.setScalar(.001)
 const limbs=[2,4,11,13].map((i,k)=>({...paw(root,k<2),i,near:!(k%2)}))
 const tiles=Array.from({length:count},(_,i)=>flank(root,i))
 return {root,...mask(root),limbs,tiles,fan:tail(root),fire:pearl(root)}
}
