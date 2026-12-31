// A small counterbalanced loom. The upper cloth uses the very same
// canvas as both sails. The reed, shuttle, treadles and spools are 3D.
import {T,Batch,group,mesh,vec,col,tint,glow,flat,lit,surface,WHITE,WOOD,PI,tau,half,cos,sin,smooth,abs,lerp,min,max,clamp} from './base'
import {gilt,wire,bronze,teal,malachite,pair,leafRelief,lotusBoss,turn,flourish} from './craft'
import {plume,sweep,X,Y} from './carving'
import {navy,timber,ash,red,kingfisher,cyan,ivory,sun,rope,green} from './boatyard'
import {point} from './interest'
import {penumbra} from './penumbra'

const lacquer=0xb12e23,black=0x271429,cherry=0x923324,silk=0xffd78a
const wefts=[
 ['朱霞','Vermilion',0xbd301b,0xff9d4a],['碧海','Jade tide',0x037671,0x5adac2],
 ['夜紫','Twilight',0x752e73,0xe788bc],['朝金','Sunrise',0xe79122,0xffce64]
]
const tops=[-1.076,-.773,.773,1.076]
function timberwork(b){
 // Two side cheeks clamp the rollers. Ties pass behind the warp.
 for(let d of pair){
    const x=d*.497
    for(let [k,y,w,h,L] of [[ash,.027,.142,.054,.534],[gilt,.058,.15,.014,.558],[timber,.083,.131,.036,.521]])
       b.box(k,x,y,.011,w,h,L,k===gilt?0:WOOD)
    b.box(cherry,x,.709,-.119,.073,1.212,.106,WOOD)
    b.box(black,x,.267,.192,.061,.351,.081,WOOD)
    b.box(navy,x,.427,.032,.091,.057,.419)
    b.box(gilt,x,.465,.063,.089,.019,.356)
    for(let a of pair){
       b.rod(timber,[x+a*.012,.086,.222],[x+a*.012,.407,-.116],.033,.029,WOOD,8)
       b.rod(gilt,[x+a*.036,.091,.214],[x+a*.036,.404,-.124],.009,.008,0,6)
       b.box(gilt,x+a*.029,.824,-.062,.008,1.034,.009)
    }
    b.tube(gilt,[[x,.451,.193],[x,.479,.057],[x,.553,-.069],[x,.723,-.101]],.021,12,7,.016)
    for(let [h,D,r] of [[.134,.018,.052],[.392,.034,.053],[.473,.033,.071],[.521,.024,.048],
       [1.199,.036,.053],[1.242,.024,.067],[1.276,.023,.066],[1.32,.049,.056]]){
       b.box(h===1.32?teal:gilt,x,h,-.116,r*2,D,r*2)
    }
    b.egg(gilt,x,1.364,-.112,.042,.059,.043,0,11)
    lotusBoss(b,x,.525,-.025,.057,0,8)
    b.egg(kingfisher,x,.418,.265,.037,.027,.033,0,11)
    const m=(u,v,h)=>[x+d*u*.103,.824+v*.127,-.062+h]
    for(let j=0;j<3;j++){
       const a=j-1
       for(let q of pair)leafRelief(b,(u,v,h)=>m(u,v+a*1.389,h),[0,-.646],[q*.175,.633],.156,[0x207176,gilt,wire],q*.112,6,.012)
    }
    const path=[[x,1.223,-.141],[x+.038*d,1.344,-.149],[x+.119*d,1.381,-.162],[x+.126*d,1.453,-.163]]
    sweep(b,path,[.037,.047,.021,.001],[bronze,kingfisher,gilt,ivory],.622,9,15,X)
 }
 for(let [y,z,r,s,h] of [[.136,-.132,.033,.03,teal],[.181,.194,.024,.032,timber],[.388,-.124,.031,.034,gilt],[.371,.197,.052,.061,black],
    [1.246,-.12,.048,.049,timber],[1.314,-.103,.025,.024,teal]]){
    b.rod(h,[-.59,y,z],[.59,y,z],r,s,h===timber?WOOD:0,14)
    for(let d of pair)b.rod(gilt,[.534*d,y,z],[.559*d,y,z],s*1.21,s*1.21,0,10)
 }
 for(let i=0;i<53;i++){
    const x=(i/52-.5)*.795,z=i%2?.212:.186,k=i%5?0xffe2af:0xf29139
    b.rod(k,[x,.418,z],[x,.498,-.086],.00287,.0035,0,5)
    b.rod(k,[x,.498,-.086],[x,.394,-.103],.003,.0032,0,5)
    b.rod(i%2?gilt:bronze,[x,.137,-.127],[x,.322,.156],.0029,.0029,0,4)
 }
 for(let d of pair){
    const X=.421*d
    b.rod(teal,[X,.408,.251],[X,.489,-.152],.016,.014,0,7)
    b.rod(gilt,[X,.422,.233],[X,.504,-.152],.005,.005,0,7)
    for(let y of [.496,.565,1.208,1.246])b.rod(wire,[X,y,-.118],[X,y,-.039],.009,.009,0,8)
    b.rod(0xf9d675,[X,.501,-.074],[X,1.204,-.074],.011,.011,0,9)
 }
}

function spindle(w,p,b,id){
 const x=tops[id],z=.088,d=id<2?-1:1
 const [,,dark,bright]=wefts[id]
 turn(b,x,0,z,[[0,.093,black],[.028,.105,bronze],[.043,.098,wire],[.049,.079,teal],[.067,.079,green],[.069,.042,sun]],13)
 b.cyl(gilt,x,.224,z,.016,.356,.014,0,10)
 b.ring(wire,x,.322,z,.094,.0054,half,0,0,23)
 const reel=group(p,x,.197,z),cotton=new Batch()
 turn(cotton,0,0,0,[[-.121,.027,black],[-.114,.09,ash],[-.108,.098,bronze],[-.095,.096,wire],
    [-.09,.068,dark],[-.075,.082,bright],[-.055,.086,dark],[.053,.087,dark],[.074,.081,bright],
    [.09,.071,dark],[.097,.09,timber],[.105,.098,gilt],[.117,.096,wire],[.119,.055,ash]],21)
 for(let k=0;k<5;k++){
    const threads=Array.from({length:47},(_,i)=>{
       const a=(i*.151+k*.19)*tau,y=.172*(i/46-.5)
       return [sin(a)*.087,y,cos(a)*.087]
    })
    cotton.tube(k<2?bright:dark,threads,.0028,48,4)
 }
 for(let j=0;j<9;j++)cotton.egg(kingfisher,.078*cos(j*.698),.117,.078*sin(j*.698),.007,.006,.007,0,6)
 cotton.draw(reel,w.pal.arch)
 b.egg(bright,x,.418,z,.035,.05,.035,0,11)
 b.ring(gilt,x,.413,z,.037,.0062,half,0,0,17,5)
 const accent=mesh(p,new T.TorusGeometry(.111,.007,5,32),flat(bright),x,.053,z)
 accent.rotation.x=half
 const spark=glow(p,w.maps.glow,bright,x,.43,z,.28,.58)
 // A skein behind each reel and into one of the two guide holes.
 b.tube(dark,[[x-.06*d,.161,z+.053],[x-.101*d,.09,z+.062],[x-.094*d,.046,z-.114],[x-.177*d,.035,-.162],
    [d*.564,.068,-.176],[d*.547,.356,-.149],[d*.433,.397,-.152]],.0052,19,5,.0036)
 return {reel,accent,spark}
}
function drive(w,p){
 const drum=group(p,0,.37,.195),b=new Batch()
 b.rod(teal,[-.424,0,0],[.424,0,0],.062,.062,0,22)
 for(let j=-18;j<=18;j++){
    const x=j*.0222
    b.ring(j%2?gilt:wire,x,0,0,.0625,.0023,0,half,0,19,4)
 }
 for(let d of pair){
    const x=.613*d
    b.ring(gilt,x,0,0,.103,.012,0,half,0,24)
    b.ring(red,x,0,0,.129,.014,0,half,0,23)
    b.rod(bronze,[.538*d,0,0],[.634*d,0,0],.026,.016,0,8)
    for(let k=0;k<8;k++){
       const a=k*PI/4
       b.rod(k%2?kingfisher:sun,[x,0,0],[x,.126*sin(a),.126*cos(a)],.014,.008,0,6)
    }
 }
 b.draw(drum,w.pal.arch)
 const shuttle=group(p,0,.533,.027),f=new Batch()
 for(let d of pair){
    const curve=[[-.17,0,0],[-.089,.004,.033*d],[0,.001,.037*d],[.091,.004,.032*d],[.17,0,0]]
    sweep(f,curve,[.003,.015,.013,.014,.002],[wire,red,ash,gilt],1.589,7,17,Y)
 }
 f.rod(sun,[-.083,0,0],[.083,0,0],.004,.005,0,7)
 f.rod(kingfisher,[-.069,0,0],[.066,0,0],.021,.017,0,9)
 f.draw(shuttle,w.pal.arch)
 const reed=group(p,0,.402,.211),frame=new Batch()
 for(let i=0;i<=32;i++){
    let x=(i/32-.5)*.799
    frame.rod(i%4?0x894726:gilt,[x,.01,0],[x,.173,0],.003,.003,0,4)
 }
 for(let y of [.028,.164]){
    frame.box(timber,0,y,0,.877,.027,.025,WOOD)
    frame.box(wire,0,y,.013,.857,.006,.006)
 }
 frame.draw(reed,w.pal.arch)
 const treadles=[]
 for(let d of pair){
    const q=group(p,d*.169,.106,-.123)
    const f=new Batch()
    f.box(timber,0,0,.186,.111,.034,.412,WOOD)
    f.box(gilt,0,.021,.263,.098,.009,.204)
    for(let i=0;i<6;i++)f.box(teal,0,.027,.204+i*.025,.079,.005,.013)
    f.draw(q,w.pal.arch);treadles.push(q)
 }
 return {drum,shuttle,reed,treadles}
}
export function loom(w,p){
 const fixed=new Batch(),r=w.realm
 timberwork(fixed)
 const yarn=tops.map((x,i)=>spindle(w,p,fixed,i))
 const frame=fixed.draw(p,w.pal.arch)
 const m=w.ship.sail.sails[0].material.clone()
 m.emissiveIntensity=.436
 // A slight scallop in the silk between the threads.
 const g=surface(31,14,(u,v)=>[(u-.5)*.816,.474+.765*v,-.087+.013*sin(u*9*PI)+.012*sin(v*PI),u,v,tint(WHITE,.903+.08*sin(u*21*PI))])
 const cloth=mesh(p,g,m)
 const {drum,shuttle,reed,treadles}=drive(w,p)
 const ao=penumbra(p)
 for(let x of tops)ao.at(x,.003,.087,.378,.379,.731)
 for(let d of pair)ao.at(d*.487,.003,.011,.425,.66,.787,true)
 ao.finish()
 const s={w,p,data:{id:1}}
 function pick(k){
    r.livery=k;r.obtain('thread');w.sound.event('stone')
    const [zh,en]=wefts[k]
    r.message(zh+'入锦',en+' silk','船帆已经换上新色。对准机上的锦缎，画自己的帆印。','The ship has new sails. Face the loom to draw your own emblem.')
 }
 function pose(t,k,power){
    const speed=sin(t*8.24)
    for(let i=0;i<4;i++){
       const {accent,reel,spark}=yarn[i]
       reel.rotation.y=i===k?t*3:0
       accent.visible=spark.visible=i===k
       spark.material.opacity=.432+.197*cos(4.372*t)
    }
    shuttle.position.x=.241*sin(4.12*t)*(.367+.633*power)
    drum.rotation.x=t*.632+power*.72*sin(t*3.142)
    reed.rotation.x=-.279-(.142+.134*power)*speed
    for(let d of pair)treadles[(d+1)/2].rotation.x=.086+.116*d*speed
 }
 let target
 function embroider(data){
    if(w.realm.focus()?.key!=='loom')return false
    r.emblem=data;r.obtain('loom');w.sound.event('arrive')
    r.message('一笔成帆','A sail of your own','看一看织机上的帆印。两面大帆已经同步，换丝筒还能改底色。','Both sails now carry your emblem. Choose a spool to change colour.',5.631)
    return true
 }
 target=point(s,'loom',[0,.874,.018],'落笔织帆','Mark the sail',r=>r.trace('weave'),{range:2.537,facing:.421,tolerance:.227})
 for(let i=0;i<4;i++)point(s,'spool-'+i,[tops[i],.229,.105],'染'+wefts[i][0],wefts[i][1],()=>pick(i),
     {aim:.224,range:2.712,weight:.396,tolerance:.214})
 return {frame,cloth,shuttle,target,embroider,pose,play:t=>pose(t,w.realm.livery||0,1-smooth(min(r.elapsed('thread'),r.elapsed('loom')),.618,4.528))}
}
