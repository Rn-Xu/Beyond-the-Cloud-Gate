// Carved stone stamps at the threshold. Each handle is a tiny, legible
// silhouette of what the player is about to draw into the landscape.
import {PI,tau,half,sin,cos,min,max,vec,col,tint,Batch,group,surface,WHITE,GLAZE,WOOD} from './base'
import {turn,gilt,wire,jewel,teal,pair,leafRelief,lotusBoss,fine} from './craft'
import {cases,sets,place} from './siteplan'
const jade=0x5ca896,ivory=0xffeca2,red=0xbb3921,dark=0x213a36,lime=0x96d8ba
const pigments=[jade,0xa2512c,0xbf3521,0x7bb499,0x6183ab,0xa05572,0xc37626,0x497263]
function figurine(f,l,k){
  const c=pigments[k]
  f.box(0x973326,0,.038,0,.476,.066,.425)
  f.box(gilt,0,.074,0,.453,.017,.419)
  f.box(c,0,.129,0,.426,.11,.392)
  f.box(wire,0,.182,0,.453,.017,.406)
  f.box(0x254139,0,.207,0,.386,.036,.365)
  f.box(dark,0,.137,.205,.251,.066,.014)
  for(let i=-1;i<=1;i++)f.box(wire,i*.067,.139,.216,.031,.037,.011,0,0,0,PI/4)
  if(k===0||k===1){
     for(let a of pair)for(let d of pair)f.cyl(k===1?red:jade,.131*d,.351,.114*a,.022,.27,.019,0,7)
     if(k===0){
        for(let d of pair){
          f.box(ivory,.122*d,.341,0,.064,.232,.217)
          f.box(0x2e7055,.123*d,.35,.111,.05,.173,.021)
        }
        f.rod(gilt,[-.126,.618,0],[.126,.618,0],.026,.026,0,8)
     }
     turn(f,0,.454,0,[[0,.189,dark],[.028,.265,c],[.043,.277,wire],[.079,.167,k?teal:gilt],[.156,.061,k?dark:gilt]],k?8:5)
     if(k)l.egg(ivory,0,.647,0,.051,.069,.051)
  }else if(k===2){
    for(let z of pair){
       const pt=(i,h=0)=>[i*.23,.314-.066*i*i+h,z*.106]
       for(let i of [-1,-.5,0,.5,1])f.rod(gilt,pt(i,-.027),pt(i,.138),.014,.016,0,6)
       f.tube(c,[-1,-.6,0,.6,1].map(i=>pt(i,.121)),.022,7,6)
       f.tube(0xd48658,[-1,-.6,0,.6,1].map(i=>pt(i)),.039,7,6)
    }
    for(let i=-3;i<=3;i++)f.box(0xf0b55c,i*.061,.307-.0041*i*i,0,.06,.031,.215,WOOD,0,0,-.08*i)
  }else if(k===3){
     for(let d of pair)f.box(c,d*.167,.378,0,.073,.328,.147)
     f.ring(wire,0,.371,0,.143,.035,0,0,0,20,6)
     f.box(dark,0,.556,0,.451,.079,.181)
     f.tube(gilt,[[-.254,.616,0],[-.176,.594,0],[.16,.594,0],[.254,.616,0]],.023,8,6)
  }else if(k===4){
     turn(f,0,.223,0,[[0,.126,dark],[.054,.11,wire],[.096,.047,c],[.192,.061,c],[.214,.137,teal],[.241,.13,gilt]],8)
     l.cyl(ivory,0,.531,0,.089,.141,.086,0,8)
     turn(f,0,.596,0,[[0,.141,dark],[.033,.149,gilt],[.096,.037,teal],[.147,.011,wire]],8)
  }else if(k===5){
     turn(f,0,.216,0,[[0,.107,dark],[.036,.094,teal],[.083,.057,wire],[.123,.197,jade],[.196,.206,gilt],[.198,0,teal]],12)
     for(let i=0;i<8;i++){
        let a=i*tau/8
        f.egg(i%2?0xe89082:0xd54e61,.098*sin(a),.496,.098*cos(a),.037,.039,.116,0,7,-.51,a)
     }
     l.egg(wire,0,.519,0,.062,.101,.063)
  }else{
     f.tube(0x603622,[[0,.211,0],[-.034,.342,.023],[.038,.527,-.027],[0,.631,0]],.036,7,7,.013)
     for(let i=0;i<9;i++){
        const a=i*2.41,t=.15-.007*i,y=.447+i*.027
        f.rod(0x904321,[0,.324+i*.026,0],[t*sin(a),y,t*cos(a)],.017,.008,0,5)
        f.egg(k===6?i%2?0xffbc2d:0xffd876:i%2?0xffe4ce:0xe89787,t*sin(a),y,t*cos(a),.089,.083,.096,0,8)
     }
  }
}
export function seals(w,field,buttons){
   const b=new Batch(),f=b.detail=new Batch(),l=new Batch()
   for(let i=0;i<2;i++){
      const a=cases[i],y=field.hill.at(a.x,a.z)
      b.frame(a.x,y,a.z,a.angle,b=>fine(b,f=>{
         for(let d of pair){
            for(let g of pair){
               const x=1.293*d,z=.297*g
               turn(b,x,0,z,[[-.264,.116,dark],[.094,.129,teal],[.147,.133,gilt],[.197,.085,red],[.731,.081,0xb94d2d],
                  [.756,.127,gilt],[.809,.138,teal],[.836,.127,dark]],8)
            }
            f.box(0x954126,0,.661,.293*d,2.768,.129,.079,WOOD)
            f.box(0x8d5027,1.299*d,.686,0,.072,.142,.67,WOOD)
            f.box(gilt,0,.66,.336*d,2.682,.019,.018)
            f.box(0x914022,1.537*d,.976,0,.081,.107,.946,WOOD)
            for(let j=-2;j<=2;j++)f.frame(.457*j,.656,.361*d,d===1?0:PI,f=>lotusBoss(f,0,0,0,.092))
         }
         b.box(0x6b3928,0,.821,0,3.127,.136,.927,WOOD)
         b.box(teal,0,.886,0,3.196,.051,.978)
         f.box(gilt,0,.926,0,3.151,.029,.949)
         f.box(0x8c2a22,0,.946,0,3.094,.024,.906)
         f.box(0x512325,0,.961,0,2.954,.016,.778)
         for(let k=0;k<4;k++){
            const x=(k-1.5)*.728
            f.box(0xd79d4b,x,.969,0,.654,.016,.697)
            f.box(0x225053,x,.981,0,.626,.015,.676)
            l.frame(a.x,y,a.z,a.angle,l=>l.frame(x,.99,0,0,l=>f.frame(x,.99,0,0,f=>figurine(f,l,k+4*i))))
            const at=place(a,x,0)
            buttons[k+4*i].at.set(at[0],y+1.367,at[1])
         }
      }))
   }
   const base=b.draw(null,w.pal.arch);base.name='须弥印案'
   field.share(base,1)
   field.share(f.draw(null,w.pal.arch))
   field.share(l.draw(null,w.pal.light))
}
