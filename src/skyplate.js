// A bearing plate, jade petals and pierced leaf ribs. All dimensions are
// local to the moving floor, y=0. Raised ornament stays under 7 mm. The
// outer casting is smaller than both the collision box and the shaft.
import {PI,tau,half,sin,cos,abs,min,max,smooth,tint,col,group,flat,Batch,surface,glow,WHITE} from './base'
import {carved} from './shapedwood'
import {spun,COPPER,CELADON} from './springclay'
import {pair} from './craft'
import {toTheBook,lampsAhead,onScrollTrail} from './guideway'
const oxide=0x255458,metal=0x956030,light=0xe4b978,ink=0x182a33,base=0x2e4341
function corolla(b,east,tier){
 const small=b.compact,inner=tier===1,outer=tier===2
 const n=inner?8:outer?24:8
 const r0=inner?.09:outer?.526:.201,r1=inner?.371:outer?.635:.515
 const bright=inner?(east?0xf3dbbb:0xe5bda6):outer?light:east?0x95b7ca:0x8ec4ac
 const middle=inner?(east?0xd09351:0xb85950):outer?metal:east?0x45658c:0x397e75
 const shade=inner?(east?0x8b4624:0x802e37):outer?0x683c2b:east?0x25385b:0x194e54
 const steps=small?(outer?5:7):(outer?7:13)
 const N=small?4:outer?4:8
 for(let j=0;j<n;j++){
    const angle=tau*(j+(inner?.5:outer?.5:0))/n
    const toward=east?.064:-.068
    const g=surface(N,steps,(u,v)=>{
       const q=2*u-1,m=abs(q),sx=sin(PI*v),t=smooth(v)
       const rr=r0+v*(r1-r0)
       const width=outer?.036:inner?.072:.112
       const swirl=toward*sin(PI*(v-.135))*(inner?-.8:outer?.4:1)
       const breadth=(.07+.93*powTip(sx))*(1-.034*sq(q))*(inner?.787+.41*v:.718+.496*v)
       const twist=width*q*breadth/rr
       const a=angle+swirl+twist
       const tip=outer?-.0005:inner?.0013:-.0019
       const y=-.0081+(.001+.963*powTip(sx))*(.0071+tip+.0056*(1-m*m)+.00135*cos(q*PI*2))
       const c=col(shade).lerp(col(middle),.24+.683*smooth(v,.037,.68))
       c.lerp(col(bright),min(1,.733*m*m*m+.192*sx+(m===0?.374:0)))
       if(m===1)c.lerp(col(light),.713)
       return [rr*sin(a),y,rr*cos(a),.23*u,.291*v,c]
    },true)
    delete g.gridSize
    b.add(g,WHITE,outer?COPPER:CELADON)
 }
}
function powTip(t){return Math.pow(max(0,t),.692)}
function sq(q){return q*q}
export function casting(b,l,east){
 const sm=b.compact,teal=east?0x183b54:0x154345
 const row=(y,r,c,a=.041)=>[y,r,r,r?a:0,c]
 // Relieved sidewall, inward step at the seam, rolled lip, dished face.
 const rows=[row(-.213,0,ink),row(-.213,.711,ink),row(-.207,.779,metal),row(-.184,.829,metal),
    row(-.179,.831,light),row(-.169,.835,oxide),row(-.079,.835,teal),row(-.066,.848,metal),
    row(-.051,.85,light),row(-.038,.85,metal),row(-.023,.842,ink),row(-.015,.842,metal),
    row(-.006,.837,light),row(-.003,.832,metal),row(-.002,.807,oxide),
    row(-.006,.799,ink),row(-.015,.789,teal),row(-.017,.763,teal),row(-.008,.757,metal),
    row(-.007,.748,light),row(-.012,.743,ink),row(-.0134,0,ink)]
 carved(b,rows,COPPER,sm?3:7)
 // The sunken enamel face never projects above the circular rim.
 const n=sm?48:80
 spun(b,[[-.0129,0,base],[-.0129,.718,base],[-.0105,.723,metal],[-.0079,.723,metal],
   [-.003,.717,light],[-.0015,.711,metal],[-.002,.697,oxide],[-.006,.692,metal],[-.008,.678,ink],
   [-.007,.669,light],[-.007,.662,metal],[-.0088,.652,teal],[-.0088,.539,oxide],[-.0025,.526,light],
   [-.002,.518,metal],[-.0089,.511,teal],[-.0094,.392,ink],[-.0086,.088,teal],[-.0081,0,metal]],n,null,COPPER)
 for(let k=0;k<3;k++)corolla(b,east,k)
 const jade=east?0x8cc4db:0x96cfb7
 spun(b,[[-.008,0,metal],[-.008,.109,metal],[-.003,.116,light],[.001,.114,light],
    [.003,.101,metal],[.002,.096,ink],[.004,.091,oxide],[.005,.084,jade],[.006,.041,jade],[.005,0,light]],sm?27:52,null,CELADON)
 for(let i=0;i<4;i++){
    const a=i*half
    b.frame(0,0,0,a,()=>{
       for(let d of pair){
          b.box(0x844321,.73*d,-.119,.834,.066,.131,.021)
          b.box(light,.73*d,-.113,.845,.024,.087,.006)
          b.egg(metal,.73*d,-.113,.846,.014,.014,.006,COPPER,sm?6:9)
       }
       for(let j=-3;j<=3;j++){
          const x=.185*j,v=j===0
          b.egg(v?light:metal,x,-.114,.834,v?.042:.019,v?.035:.018,.008,COPPER,sm?6:10)
       }
    })
    b.frame(.891*sin(a+PI*.25),0,.891*cos(a+PI*.25),a+PI*.25,()=>{
       const p=(y,x,z,r,c)=>[y,x,z,r,c]
       carved(b,[p(-.0131,0,0,0,ink),p(-.0129,.106,.083,.04,metal),p(-.002,.102,.079,.041,light),
        p(.002,.097,.074,.038,metal),p(.001,.087,.064,.033,oxide),p(-.003,.079,.055,.03,ink),p(-.005,0,0,0,ink)],COPPER,sm?2:4)
       b.egg(jade,0,-.0036,0,.065,.0097,.039,CELADON,sm?8:15)
    },.799)
 }
 // Backlit stones are a separate material so their reaction follows
 // the actual lift cycle. No spotlights or post-process draws.
 for(let i=0;i<24;i++){
    const a=tau*i/24,r=i%6===0?.0137:.0071
    l.egg(0xffeac5,.685*sin(a),-.002,.685*cos(a),r,.0048,r,0,sm?5:7)
 }
 for(let j=0;j<8;j++){
    const a=tau*j/8
    l.egg(0xffddb5,.052*sin(a),.0054,.052*cos(a),.0067,.00152,.0067,0,6)
 }
}

// One call to the existing light batch and one for the casting, as for
// the other lifts. The pulse is limited to the eighteen-metre courtyard.
export function skyPlate(s,x,z,key){
 const {p,w}=s,regal=key==='hallW',east=key==='starsE',o=group(p,x,0,z),b=new Batch(),l=new Batch()
 b.compact=w.compact
 o.name=regal?'凌霄 · 海天台':east?'素秋 · 霜花台':'芳辰 · 芙蓉台'
 casting(b,l,east)
 const m=flat(WHITE,{vertexColors:true})
 b.draw(o,w.pal.arch).name='莲纹嵌铜'
 l.draw(o,m).name='候灯'
 const halo=glow(o,w.maps.glow,east?0xefb572:0x8cdac9,0,.138,0,1.019,.162)
 const lit=col(0xffe6a5),rest=col(east?0x6597ac:0x72aca4),muted=col(0x674935)
 function response(t,trip,pos,station){
    const r=w.realm
    if(!r)return
    const near=Math.hypot(pos.x-p.position.x-x,pos.y-p.position.y-o.position.y,pos.z-p.position.z-z)
    const i=lampsAhead(w,pos)
    const target=regal?!!toTheBook(w):i>=0&&(i>=2)===east&&onScrollTrail(w)
    // A completed tower still glows when a passenger needs to get down.
    const restHere=!trip&&station===0
    const breathe=.5+.5*cos(3.3*t+(east?.55:0))
    const wake=near>18?0:trip?.97:target||!restHere?.641+.311*breathe:.16
    halo.material.opacity=.085+wake*.336
    m.color.copy(restHere&&!target?muted:rest).lerp(lit,wake).multiplyScalar(.94+.19*wake)
 }
 return {o,halo,response}
}
