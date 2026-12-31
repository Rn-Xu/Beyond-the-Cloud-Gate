// 月牖 · 皮影. The window is a small mechanical theatre. The front and
// the back of every dyed silhouette are separate faces connected by a
// burnished leather edge. Slots in the tail and the sleeves go through.
import {T,tau,PI,abs,sin,cos,min,max,lerp,smooth,vec,col,tint,Batch,flat,WHITE,group,mesh,surface} from './base'
import {colors,validDye} from './papercarp'
const paper=0xffda8d,ink=0x391d24,gold=0xdb9141,edge=0x7e3d24,ivory=0xffebbe,tea=0x976136,
   dark=0x3e2029,red=0xbb432a,jade=0x326564,rose=0xd87454,lime=0xb3ab72,peach=0xe89d5e
const HIDE=2,TINT=3,WINDOW=4,COIN=5,PIN=6,PALE=7,BORDER=8
function oval(x,y,w,h,a=0){
   const s=new T.Shape()
   s.absellipse(x,y,w,h,0,tau,false,a)
   return s
}
function shape(points){
   if(points.isShape||points.type==='Shape')return points
   const s=new T.Shape()
   s.moveTo(...points[0])
   for(let i=1;i<points.length;i++){
      const a=points[i]
      if(a.length===2)s.lineTo(...a)
      if(a.length===4)s.quadraticCurveTo(...a)
      if(a.length===6)s.bezierCurveTo(...a)
   }
   s.closePath()
   return s
}
function cut(b,c,z,pts,holes=[],tag=HIDE,h=.0032,bevel=.0013){
   const path=shape(pts)
   for(let q of holes)path.holes.push(shape(q))
   // Sharp cusp ends are trimmed once. The shoulder remains on the
   // correct side of each piercing even while a joint rotates.
   const g=new T.ExtrudeGeometry(path,{depth:h,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel*.638,
      bevelEnabled:!!bevel,steps:1,curveSegments:b.compact?5:9})
   g.translate(0,0,z)
   const v=g.attributes.normal,C=[],face=col(c),shade=col(edge)
   for(let i=0;i<v.count;i++){
      const n=v.getZ(i),rise=n>.978||n<-.978
      const r=rise?face:shade
      const f=rise?1.:.713+.142*v.getY(i)
      C.push(r.r*f,r.g*f,r.b*f)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   b.add(g,WHITE,tag)
   // A foil underlay follows the very same hinge as the leather.
   // Three's ellipse helper closes at 2pi. The last point may be a
   // few femtometres off in double precision, then round to the first
   // at GPU precision. Close that contour before triangulation.
   const close=s=>{
      const p=s.getPoints(b.compact?4:7)
      if(p.length>2&&p[0].distanceToSquared(p.at(-1))<1e-16)p.pop()
      return new T.Shape(p)
   }
   const outline=close(path)
   outline.holes=path.holes.map(close)
   const sep=new T.ShapeGeometry(outline)
   sep.translate(.013,-.018,.00939+(z-.016)*.017)
   b.add(sep,tea,1)
}
function silk(b,c,z,fn,r=.0036,tag=COIN,t=18){
   const n=b.compact?Math.ceil(t*.621):t
   const points=Array.from({length:n+1},(_,k)=>fn(k/n))
   const g=surface(n,2,(u,v,i)=>{
      const a=points[max(i-1,0)],d=points[min(n,i+1)],x=d[0]-a[0],y=d[1]-a[1]
      const [X,Y,k=1]=points[i]
      const q=(v*2-1)*k*r/max(1e-6,Math.hypot(x,y))
      return [X-y*q,Y+x*q,z+.00063*sin(v*PI),u,v,tint(c,.417+.517*sin(PI*v)+.094*v)]
   })
   b.add(g,WHITE,tag)
}
function bead(b,x,y,z,r,c=gold,k=PIN){
   b.egg(c,x,y,z,r,r,min(.003,r*.5),k,b.compact?6:10)
}
function rivet(b,x,y,z,r){
   bead(b,x,y,z,r,edge)
   bead(b,x,y,z+.0028,r*.693,gold)
   bead(b,x,y,z+.0053,r*.347,jade)
}
function rosette(b,x,y,z,r,hue=ivory){
   for(let i=0;i<5;i++){
      const a=tau*i/5
      b.egg(hue,x+sin(a)*r*.521,y+cos(a)*r*.521,z,r*.246,r*.471,.00161,PALE,b.compact?5:8,0,0,-a)
   }
   bead(b,x,y,z+.0015,r*.238,red)
}
function moonGate(b,R,hare){
   // Twin cypress rails. The inside lattice and the outside shadow
   // figures occupy opposite sides of a single washi screen.
   const N=b.compact?48:76
   b.rod(paper,[0,0,.001],[0,0,.009],R-.029,R-.029,WINDOW,N)
   for(let k=0;k<2;k++){
      const s=k?-1:1
      const radius=R-(k?.066:.109)
      const ring=[radius-.017,radius-.012,radius+.004,radius+.013,R-.003]
      const height=[.012,.021,.026,.021,.011]
      const tone=[ink,gold,peach,edge,dark]
      const g=surface(N,4,(u,v,i,j)=>{
         return [ring[j]*cos(tau*u),ring[j]*sin(tau*u),s*height[j],u,v,tone[j]]
      },s>0)
      b.add(g,WHITE,BORDER)
   }
   // Pierced key-pattern round the circumference; the second crescent
   // remains open towards the workbench.
   for(let i=0;i<28;i++){
       const a=i*tau/28
       const x=cos(a),y=sin(a),r=R-.0795
       b.egg(i%4?tea:gold,r*x,r*y,.024,.014,.041,.004,COIN,7,0,0,a)
       bead(b,r*x,r*y,.028,i%4?.0061:.0117,i%4?gold:jade)
   }
   for(let d of [-1,1]){
      for(let j=0;j<2;j++){
         const x=d*(.529+.083*j),h=Math.sqrt((R-.033)**2-x*x)
         b.box(dark,x,0,-.039,.031,h*2,.053,BORDER)
         for(let s of [-1,1]){
           b.box(edge,d*.477,h*.79*s,-.043,.237,.024,.042,BORDER)
           b.box(gold,x,h*.79*s,-.069,.043,.043,.017,COIN,0,0,.78539)
         }
      }
   }
   const base=hare?-.401:-.373
   for(let i=0;i<3;i++){
      const width=[.452,.398,.326][i]
      silk(b,[edge,red,tea][i],.013+.0017*i,t=>[(t-.5)*2*width,base-.032*(i+1)+.0041*sin(t*tau*3+.83*i),.082+.919*sin(t*PI)**.4],.0124,HIDE,33)
   }
   // Soft, long cloud scrolls cut from the same leather as the figures.
   for(let i=0;i<3;i++){
      const sign=i===1?-1:1,x=i===1?-.437:i===2?.143:.402
      const y=i===1?.11:i===2?.448:.217
      silk(b,0xa9602d,.0122,t=>[x+sign*(.046-.286*t),y+.011*sin(t*7)-.032,.083+.927*sin(t*PI)],.0056,HIDE)
      silk(b,0xb77735,.0128,t=>{
         const r=.004+.044*t,a=t*2.92*PI
         return [x+sign*r*cos(a),y+r*sin(a),.293+.681*t]
      },.0036,HIDE,28)
   }
}

function jadeHare(b){
   // Full round tail, leather coat, visible slipper and folded trouser
   // leg. The folding fan in the haunch is cut through the leather.
   cut(b,ivory,.021,oval(-.438,-.214,.075,.078))
   silk(b,tea,.026,t=>[-.438+.053*t*cos(t*tau*1.6),-.214+.057*t*sin(t*tau*1.6),.278+.766*t])
   cut(b,ivory,.021,[[-.363,-.343],[-.294,-.358,-.097,-.325],[-.027,-.311,.002,-.384,-.059,-.392],[-.146,-.396,-.286,-.41,-.346,-.388],[-.37,-.378,-.363,-.343]])
   for(let i=0;i<3;i++)silk(b,edge,.026,t=>[-.119+.021*i+.016*t,-.367-.017*t],.0024,HIDE,4)
   const holes=[]
   for(let k=0;k<6;k++){
      const a=tau*k/6
      holes.push(oval(-.285+.06*cos(a),-.241+.06*sin(a),.027,.009,a))
   }
   cut(b,jade,.028,[[-.251,.023],[-.382,-.039,-.438,-.145,-.429,-.259],[-.43,-.352,-.322,-.391,-.208,-.362],[-.161,-.351,-.121,-.319,-.063,-.318],[-.082,-.246,-.019,-.119,-.112,-.038],[-.145,.009,-.2,.035,-.251,.023]],holes)
   silk(b,peach,.033,t=>[-.414+.323*t,-.321-.04*sin(PI*t)+.022*t],.0056)
   silk(b,peach,.033,t=>[-.285+.104*cos(t*tau),-.241+.096*sin(t*tau)],.003,COIN,29)
   rivet(b,-.285,-.241,.035,.029)
   for(let i=0;i<12;i++)bead(b,-.285+.095*sin(i*.5236),-.241+.09*cos(i*.5236),.034,.0038,ivory)
   // Ivory cheek and forehead are one contour, tucked behind the
   // chin scarf. A cut-out, lacquer and small catchlight form the eye.
   cut(b,ivory,.034,[[-.298,.008],[-.379,.126,-.298,.247,-.196,.259],[-.119,.273,-.047,.219,-.042,.166],
      [-.041,.128,-.017,.119,.019,.109],[.077,.096,.06,.037,.006,.027],[-.026,-.029,-.104,-.058,-.194,-.031],
      [-.242,-.028,-.28,-.018,-.298,.008]],
      [oval(-.119,.127,.029,.034,-.238)])
   cut(b,ink,.027,oval(-.119,.127,.035,.04,-.238))
   bead(b,-.126,.137,.038,.009,ivory)
   silk(b,dark,.04,t=>[-.165+.096*t,.16+.018*sin(t*PI),.186+.717*sin(PI*t)],.0061,HIDE)
   bead(b,.039,.092,.041,.016,red)
   silk(b,red,.041,t=>[.037-.014*t,.086-.04*t],.0027)
   silk(b,edge,.041,t=>[.026-.082*t,.054-.018*sin(t*PI)+.006*t,.086+.742*sin(t*PI)],.0052,HIDE)
   cut(b,rose,.039,oval(-.212,.063,.048,.029,-.248),[],PALE,.0017,.0005)
   for(let i=0;i<3;i++)bead(b,-.229+.016*i,.064+.005*sin(i*3.229),.042,.0041,ivory)
   cut(b,red,.044,[[-.327,.029],[-.222,-.005,-.156,-.043,-.057,-.013],[-.03,-.006,-.046,-.049,-.082,-.061],[-.166,-.113,-.31,-.057,-.342,-.007],[-.349,.011,-.34,.022,-.327,.029]])
   silk(b,gold,.05,t=>[-.33+.276*t,-.011-.037*t-.027*sin(t*PI)],.005)
   cut(b,red,.046,[[-.32,-.021],[-.367,.044,-.47,.038,-.538,-.018],[-.479,.005,-.432,-.018,-.423,-.05],
     [-.474,-.031,-.48,-.103,-.564,-.09],[-.458,-.168,-.424,-.062,-.346,-.052],[-.281,-.052,-.289,-.025,-.32,-.021]],[],HIDE,.0028,.0007)
   rosette(b,-.318,-.023,.052,.049)
   // Mortar interior and rice. The pestle ends behind the rim.
   cut(b,ink,.027,oval(.217,-.193,.19,.039))
   for(let i=0;i<9;i++)b.egg(i%2?ivory:paper,.085+i*.031,-.177+.011*sin(3.03*i),.037,.023,.013,.007,PALE,7,0,0,.266*i)
   cut(b,red,.085,[[.023,-.183],[.072,-.207,.301,-.214,.408,-.179],[.379,-.292,.368,-.329,.312,-.368],
     [.274,-.393,.144,-.389,.103,-.363],[.053,-.327,.03,-.212,.023,-.183]],[
      oval(.095,-.248,.011,.026,.433),oval(.14,-.261,.011,.031,.262),oval(.293,-.261,.011,.031,-.262),oval(.338,-.248,.011,.026,-.433)])
   silk(b,gold,.09,t=>[.029+.372*t,-.189-.02*sin(t*PI)],.0125)
   silk(b,peach,.09,t=>[.063+.295*t,-.295-.039*sin(t*PI)],.0056)
   cut(b,dark,.089,[[.082,-.36],[.338,-.36],[.363,-.39],[.059,-.39]],[],HIDE,.003,.0018)
   silk(b,gold,.094,t=>[.064+.294*t,-.381],.0058)
   rosette(b,.219,-.274,.092,.056,gold)
}
function hareEars(b){
   cut(b,ivory,.0207,[[0,0],[-.041,.049,-.107,.176,-.09,.287],[-.067,.393,-.006,.326,.017,.263],
      [.066,.16,.06,.018,0,0]],[oval(-.022,.215,.022,.096,.269)],HIDE,.0018,.0004)
   cut(b,rose,.016,oval(-.022,.215,.029,.103,.269),[],HIDE,.0018,.0004)
   cut(b,ivory,.027,[[-.014,.01],[-.131,-.01,-.257,.101,-.295,.18],[-.338,.276,-.263,.266,-.194,.216],
      [-.099,.158,.01,.073,-.014,.01]],[oval(-.196,.157,.099,.023,-.63)])
   cut(b,rose,.024,oval(-.196,.157,.111,.029,-.63),[],HIDE,.0018,.0004)
   rosette(b,-.045,.012,.046,.038)
}
function sleeve(b){
   cut(b,tea,.056,[[.311,-.181],[.308,-.101,.318,-.078,.329,-.049],[.339,.013,.323,.159,.33,.223],
      [.319,.246,.314,.276,.32,.311],[.358,.336,.394,.313,.389,.28],[.363,.204,.361,.053,.376,-.076],
      [.393,-.109,.401,-.144,.383,-.181],[.363,-.197,.332,-.196,.311,-.181]])
   for(let k=0;k<3;k++)silk(b,k===1?ivory:red,.061,t=>[.329+.051*t,.201+.013*k-.005*sin(PI*t)],.0061)
   cut(b,ivory,.062,[[.174,.062],[.225,.081,.29,.128,.342,.118],[.411,.106,.411,.033,.344,.026],
      [.314,.022,.295,.042,.235,.006],[.193,-.021,.162,.003,.174,.062]])
   for(let i=0;i<3;i++)silk(b,edge,.067,t=>[.371+.004*i-.031*t,.046+.016*i+.005*sin(PI*t)],.0027)
   cut(b,red,.068,[[-.042,.037],[.03,.079,.093,.069,.197,.117],[.212,.052,.219,.005,.263,-.017],
     [.173,-.049,.025,-.081,-.034,-.053],[-.058,-.041,-.068,.016,-.042,.037]],
     [oval(.069,.006,.009,.026,.187),oval(.108,.012,.009,.029,.231),oval(.151,.019,.011,.031,.296)])
   silk(b,peach,.073,t=>[.189+.056*t-.011*sin(t*PI),.104-.125*t],.0097)
   rivet(b,0,0,.074,.036)
}

// The scales have crescent apertures. A second strip behind the first
// shows warm paper through each cut when a lamp is tied.
function fish(b){
   cut(b,jade,.018,[[-.237,.189],[-.215,.248,-.163,.326,-.094,.384],[-.064,.314,.022,.403,.064,.382],
      [.084,.309,.185,.325,.23,.287],[.14,.236,.112,.186,.075,.122]])
   for(let i=0;i<7;i++)silk(b,gold,.0227,t=>[-.17+.037*i+.104*t,.184+(.131+.023*sin(PI*i/5.8))*t-.008*i*t,.122+.781*sin(t*PI)],.0042)
   const slots=[]
   for(let j=0;j<3;j++){
      for(let i=0;i<4-j;i++){
         const x=-.128+i*.077+(j%2)*.038+.0047*sin(1.717*i+2.13*j),y=.153-j*.078+0.002325*sin(2.717*i+1.317*j)-.002083*i*i
         slots.push([[x-.017,y-.024],[x+.044,y-.032,x+.043,y+.031,x-.017,y+.024],
            [x+.013,y+.014,x+.013,y-.016,x-.017,y-.024]])
      }
   }
   cut(b,ivory,.024,oval(.005,.069,.222,.178),[],PALE)
   cut(b,ivory,.046,[[-.433,.085],[-.329,.276,-.091,.31,.052,.255],[.174,.213,.188,.105,.319,.097],
      [.367,.065,.296,.028,.252,.024],[.073,-.109,-.126,-.174,-.328,-.08],[-.418,-.055,-.467,.01,-.433,.085]],
      slots,TINT)
   cut(b,gold,.054,[[-.454,.028],[-.446,.167,-.272,.262,-.201,.239],[-.143,.193,-.102,-.024,-.248,-.077],
      [-.352,-.113,-.483,-.021,-.454,.028]],[oval(-.337,.088,.049,.053)])
   cut(b,ink,.051,oval(-.337,.088,.052,.059))
   bead(b,-.338,.088,.06,.036,jade)
   bead(b,-.343,.091,.063,.028,ink)
   bead(b,-.351,.103,.066,.012,ivory)
   silk(b,red,.061,u=>[-.448+.084*u,.024-.043*sin(PI*u*.69),.29+.732*sin(u*PI)],.011,HIDE)
   silk(b,edge,.061,t=>[-.23+.053*sin(PI*t),-.071+.303*t],.009,HIDE)
   silk(b,ivory,.061,t=>[-.25+.073*t,-.021+.054*sin(PI*t)],.0055)
   for(let i=0;i<3;i++){
      silk(b,ivory,.052,t=>[-.111+.26*t,.237-.046*t-.035*sq(t)-.011*i,.202+sin(PI*t)],.0029)
   }
   for(let i=0;i<2;i++){
      silk(b,i?tea:gold,.066+i*.001,t=>{
         const a=t*1.548*PI
         return [-.437-.091*t-.019*sin(a),.021+.064*sin(a+1.73)*t-.076*i*t,.356+sin(PI*t)]
      },.0044,HIDE,27)
   }
   // A perforated brass keel and hanging silk knot connect the tail
   // and the fore-fin. The suspension points are actually on the body.
   silk(b,peach,.0515,t=>[-.229+.462*t,-.089-.033*sin(PI*t)+.118*sq(t)],.0087)
   for(let i=0;i<8;i++)bead(b,.004+i*.029,-.064+.103*sq(i/7),.055,.006,gold)
   rivet(b,.285,.063,.058,.025)
   cut(b,tea,.059,[[-.063,-.089],[.024,-.098],[.008,-.134],[-.048,-.131]])
   rivet(b,-.019,-.118,.064,.017)
   rosette(b,.196,.109,.057,.028)
   silk(b,tea,.018,t=>[-.108+.003*sin(2*PI*t),.362+.262*t],.0048)
   for(let i of [-1,1])silk(b,gold,.022,t=>[-.108+i*.035*sin(t*PI),.459+.088*t],.0041)
}
function sq(x){return x*x}
function caudal(b){
   const upper=[[0,0],[.038,.14,.072,.218,.226,.233],[.145,.155,.236,.117,.19,.067],
      [.192,.103,.052,-.039,0,0]]
   const lower=[[0,0],[.084,.027,.179,-.031,.218,-.111],[.143,-.139,.225,-.192,.188,-.222],
      [.146,-.201,.038,-.197,0,0]]
   cut(b,ivory,.029,upper,[oval(.123,.121,.042,.012,.733)],TINT)
   cut(b,ivory,.036,lower,[oval(.132,-.097,.047,.013,-.745)],TINT)
   for(let d of [-1,1])for(let j=0;j<2;j++){
      const u=j?.105:.159,v=j?.165:.086
      silk(b,ivory,d>0?.0339:.041,t=>[.018+u*t,d*(v*t+.034*sin(t*PI)*(j?1:-1)),.091+.883*sin(t*PI)],.0048)
   }
}
function pectoral(b){
   cut(b,jade,.077,[[0,0],[.086,-.034,.143,-.023,.247,-.14],[.177,-.127,.192,-.191,.149,-.218],
      [.124,-.16,.073,-.2,.049,-.165],[.025,-.119,-.024,-.079,0,0]],
      [oval(.095,-.092,.072,.011,-.626)])
   for(let i of [0,1])silk(b,ivory,.0825,t=>[.012+(.057+.125*i)*t,-.021-(.129-i*.042)*t+.013*sin(PI*t),.074+.936*sin(t*PI)],.0047)
   rivet(b,.011,-.015,.084,.024)
}
function tassel(b){
   for(let s of [-1,1]){
      silk(b,red,.037+.00163*s,t=>[s*.057*sin(PI*t),-.117*t],.008,HIDE)
      silk(b,gold,.039+.00162*s,t=>[s*.033*sin(PI*t),-.108*t],.0045)
   }
   bead(b,0,-.058,.04,.021,jade)
   bead(b,0,-.12,.043,.025,gold)
   for(let i=-4;i<=4;i++)silk(b,i%2?red:ivory,.034+.0011*i,t=>[i*(.0046+.008*t)+.013*sin(5*t),-.119-.16*t+.0033*abs(i),.636+.264*sin(PI*t)],.0051,i%3?TINT:HIDE)
}
function pivot(root,b,m,key,x,y,fn){
   const v=new Batch()
   v.compact=b.compact
   fn(v)
   const o=v.draw(root,m);o.name=key;o.position.set(x,y,0)
   return o
}
export function paperShow(hare,m,compact,rad){
   if(rad<.733)throw Error('Shadow window needs the full shopfront opening')
   const root=new T.Group(),b=new Batch()
   root.name=hare?'桂月牖 · 捣练':'千灯牖 · 衔穗'
   b.compact=compact
   moonGate(b,rad,hare)
   if(hare)jadeHare(b)
   else fish(b)
   const panel=b.draw(root,m)
   panel.name='圆窗 · 琥珀影'
   const arm=hare?pivot(root,b,m,'执杵',-.149,-.083,sleeve):
                  pivot(root,b,m,'尾',.278,.061,caudal)
   const joint=hare?pivot(root,b,m,'听风',-.206,.211,hareEars):
                    pivot(root,b,m,'鳍',-.162,-.002,pectoral)
   if(hare)joint.scale.set(.808,.865,1)
   const pendant=hare?null:pivot(root,b,m,'红结',-.019,-.121,tassel)
   function pose(t,phase=9,tied=9){
      const bright=1.-smooth(tied,.027,1.982)
      if(hare){
         const idle=.136+.071*sin(1.926*t)+.028*cos(4.151*t)
         // phase .409 is the kitchen impact, including the third strike.
         const up=.341,down=-.041
         let a=lerp(idle,up,smooth(phase,0,.183))
         a=lerp(a,down,smooth(phase,.197,.409))
         a=lerp(a,idle+.037,smooth(phase,.429,.621))
         arm.rotation.z=lerp(a,idle,smooth(phase,.621,.813))
         joint.rotation.z=-.036+.055*sin(t*2.114)+.045*sin(11.73*phase)*(1-smooth(phase,.177,.74))
      }else{
         arm.rotation.z=-.087+.148*sin(2.784*t)+.161*bright*cos(tied*6.311)
         joint.rotation.z=.077+.179*sin(t*2.377-.873)+.139*bright*cos(tied*5.41)
         pendant.rotation.z=.156*sin(t*1.662)+.123*bright*cos(tied*4.874)
      }
   }
   return {root,panel,arm,joint,pendant,pose}
}

function wax(w,light,dye){
   const m=flat(WHITE,{vertexColors:true})
   m.customProgramCacheKey=()=>'shadowbox-v1'
   m.onBeforeCompile=q=>{
      q.uniforms.breath=light
      q.uniforms.pigment=dye
      q.uniforms.night=w.dark
      q.uniforms.silk={value:w.maps.earth}
      q.vertexShader='attribute float atlas;varying float layer;varying vec3 fig,normalF,vecF;\n'+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         layer=atlas;fig=position;normalF=normalMatrix*normal;
         vecF=-(modelViewMatrix*vec4(position,1.)).xyz;
      `)
      q.fragmentShader='varying float layer;varying vec3 fig,normalF,vecF;uniform vec3 pigment;uniform float night,breath;uniform sampler2D silk;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 n=normalize(normalF),v=normalize(vecF);
          vec3 r=(vec4(reflect(-v,n),0.)*viewMatrix).xyz;
          vec2 p=fig.xy;
          vec3 silk1=texture2D(silk,.518+.463*fract(vec2(.91,1.857)*p+.27)).rgb;
          vec3 silk2=texture2D(silk,.518+.463*fract(vec2(6.834,2.013)*p.yx+.409)).rgb;
          float k=clamp(silk1.r+.992*silk2.b+.112,0.,1.523);
          float side=smoothstep(.1,.983,abs(dot(n,v)));
          float gloss=pow(clamp(1.-abs(r.y-.251),0.,1.),12.);
          vec3 light=vec3(1.,.685,.374)*(.57+night*.19+breath*.266);
          vec3 tone=outgoingLight;
          if(layer>3.5&&layer<4.5){
             float edge=1.-smoothstep(.216,.708,length(p+vec2(-.033,.079)));
             float high=1.-smoothstep(.0,.481,length(p-vec2(.012,-.018)));
             float fiber=.021*cos(873.*p.x+sin(7.*p.y))+.018*sin(666.*p.y);
             float rim=length(p);
             float ribs=smoothstep(.537,.603,rim)*(1.-smoothstep(.613,.625,rim));
             fiber+=.033*ribs*cos(48.*atan(p.y,p.x));
             vec3 colour=mix(vec3(.47,.129,.034),vec3(.947,.531,.219),edge);
             colour+=vec3(.216,.247,.168)*high+.041*silk1;
             tone=colour*(.83+.16*k+fiber)*(.767+.119*night+.228*breath);
          }else if(layer<1.5){
             tone=mix(vec3(.231,.079,.023),vec3(.503,.237,.084),1.-smoothstep(.143,.68,length(p)));
             tone*=.873+.192*k+.119*breath;
          }else{
             float gilded=1.-smoothstep(.24,1.,abs(layer-5.));
             if(layer>2.5&&layer<3.5)tone=mix(tone,tone*pigment,.982);
             tone*=.643+.138*k+.094*side;
             tone*=mix(vec3(.918,.865,.792),vec3(.723,.515,.423),night);
             tone+=light*(tone*.399+.027)*(.463+.537*side);
             tone+=gilded*vec3(.385,.218,.051)*gloss;
             if(layer>5.5&&layer<6.5)tone+=vec3(.821,.482,.367)*pow(max(0.,dot(n,normalize(v+vec3(-.318,.426,1.)))),57.)*.218;
          }
          outgoingLight=tone;
          #include <opaque_fragment>`)
   }
   return m
}
const names=['press-a','press-b','press-c']
export function showWindow(s,x,y,z,R){
   const {w,p}=s,hare=x<0,light={value:.5},dye={value:col(colors[4].body)}
   const m=wax(w,light,dye)
   const theatre=paperShow(hare,m,w.compact,R),{root,pose}=theatre
   root.position.set(x,y,z)
   p.add(root)
   const centre=root.getWorldPosition(vec()),record={...theatre,dye,light,hare,centre}
   // The two jambs are narrower than the full movement envelope.
   // The rolled brass rim and every possible joint lie inside this box.
   const bounds=new T.Box3(vec(-R,-R,-.111),vec(R,R,.121)).applyMatrix4(root.matrixWorld).expandByScalar(.023)
   ;(w.performers??=[]).push({o:root,bounds})
   ;(w.shadowShows??=[]).push(record)
   w.actors.push(({pos,t})=>{
      const r=w.realm
      root.visible=pos.distanceToSquared(centre)<74*74
      if(!r||!root.visible)return
      const n=w.kitchen?.count(r)??0
      const hit=n?min(9,r.elapsed(names[n-1])):9,tied=min(9,r.elapsed('fishlamp'))
      const colour=validDye(r.draftDye)?r.draftDye:validDye(r.dye)?r.dye:4
      dye.value.setHex(colors[colour].body)
      const burst=hare?smooth(hit,.284,.409)*(1-smooth(hit,.414,.731)):1-smooth(min(tied,r.elapsed('paint')),.117,1.37)
      light.value=.396+.038*sin(3.698*t)+.024*sin(5.716*t)+.724*burst
      pose(t,hit,tied)
   })
}
