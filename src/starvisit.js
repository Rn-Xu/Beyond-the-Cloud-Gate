// Optional itinerary. No ingredients, marks or stars are supplied.
import {vec,abs,max,smooth} from './base'
import {trailGoal} from './trails'
export function starVisit(w){
 const {journey:j,realm:r}=w
 let attending=false,repeat=false,drawing=false,visited=false,received=false,homeAt=null
 const inArea=()=>abs(j.pos.x+84)<34&&j.pos.z<119&&j.pos.z> -27
 const home=()=>homeAt!==null&&attending
 const at=(x,y,z)=>vec(-84+x,26+y,97+z)
 const own=(zh,en,x,y,z,arrival)=>({id:-4,zh,en,chosen:true,pos:at(x,y,z),arrival})
 function stop(){attending=false;repeat=false;drawing=false;visited=received=false;homeAt=null}
 // Track steps on this expedition. A gift left on an earlier visit must
 // never trigger a fresh success notification when returning empty-handed.
 function given(){if(attending)received=true}
 function tick(){
    if(!attending||j.mode!=='play')return
    if(!inArea()){stop();return}
    if(home()){
       if(j.t-homeAt>7.64||j.pos.z>74.96||j.fly||w.ink?.active)stop()
       return
    }
    if(r.openSky===7&&(!j.fly&&j.floor?.petal===6||w.inkroad.reverse))visited=true
    if(!visited||j.fly||j.motion||j.arm||j.floor?.site!==-4)return
    if(j.pos.z>74.96){stop();return}
    homeAt=j.t
    if(received)r.message('五曜入剑 · 星鲲留纹','Five stars · A shared mark',r.has('year')?'游衡记住了这一笔。去摘星楼南渡口，再画五角星唤它。':r.has('annals')?'游衡记住了这一笔。去摘星楼点齐四时灯，在南渡口画星相见。':'游衡记住了这一笔。打开地图去天阙宫，乘莲台到楼上读《天门志》。',r.has('year')?'Draw a star on the south pier at Star Pavilion. The Kun remembers you.':r.has('annals')?'Light the four lamps at Star Pavilion. Draw a star at the south pier.':'Find Cloud Palace on the map. Take the lotus upstairs to read the chronicles.',7.28)
    else r.message('七莲归航','The seven flowers','星路还在。转身沿路再飞，落在最后一朵莲上，便能赠星给游衡。','Your line remains. Turn and fly it again to offer a star on the last blossom.',6.71)
 }
 function steps(){
    if(!attending||!inArea())return null
    return [r.has('buns'),r.has('offering'),r.has('five-blade')&&!repeat,r.openSky===7,received]
 }
 function visit(){
    if(!w.memory.market())return false
    w.sky.set(true,0)
    attending=true;repeat=r.has('offering');drawing=false;visited=received=false;homeAt=null
    if(!r.has('buns'))r.message('五曜入剑 · 鳌背集','Five stars · Night market','先去左边红檐下的桂月坊，帮团雪捣三杵米。','At the red stall on your left, help Tuanxue pound rice three times.',6.951,['mortar','hare','basket'])
    else r.message('五曜入剑 · 重游','Five stars · Returning',repeat?'前往街尾供盘，重新画五角星。原来的剑和航路都还在。':'带着桂花团，去街尾双角前的星台。',repeat?'Trace a new star at the far altar. Your sword and sky route are safe.':'Carry the cakes to the altar at the far end.',6.312,['pentagram','altar'])
    return true
 }
 function lit(){if(attending){repeat=false;drawing=true}}
 function goal(){
    if(!attending||j.mode!=='play')return null
    const x=j.pos.x+84,z=j.pos.z-97,y=j.pos.y-26
    if(!inArea())return null
    if(home())return own(received?'五曜入剑 · 星鲲留纹':'七莲归航',received?'Five stars · Gift received':'Seven flowers · Home',x,y,z)
    if(w.inkroad.piloting||w.inkroad.active&&j.fly)return w.inkroad.goal()
    if(!r.has('buns')){
       if(z>3.18)return own('进牌楼，去左边桂月坊','Enter and turn left',-.36,1.448,2.552,at(-4.613,1.438,.833))
       if(x> -2.72)return own('走到团雪的石臼前','Approach the mortar',-4.613,1.438,.833)
       if(r.has('press-c')&&r.elapsed('press-c')<=2.461){
          const wait=trailGoal(w,'buns')
          return {...wait,zh:'等蒸笼揭盖',en:'Watch the steamer open'}
       }
       const q=trailGoal(w,'buns')
       if(q?.target==='mortar'){
          const count=w.kitchen.count(r)
          return {...q,zh:'捣桂花团　'+count+' / 3',en:'Pound rice  '+count+' / 3'}
       }
       return q
    }
    if(!r.has('offering')||repeat){
       if(abs(x)>3.446)return own('回到长街中央','Return to the street',.098,1.472,-1.641,w.marketRite?.center)
       if(z> -3.673)return own('走到双角前的星台','Find the star altar',0,1.397,-6.147,w.marketRite?.center)
       if(repeat)return own('再画一笔五曜','Trace a new star',0,1.554,-8.218)
       return trailGoal(w,'awaken')
    }
    if(!r.has('awaken')){
       if(w.marketRite?.settling())return own('等团子落盘','Let the cakes settle',x,y,z)
       return trailGoal(w,'awaken')
    }
    if(w.verse.active&&z> -10.3&&z< -4.13){
       if(w.verse.phase<.09)return own('抬头看向双角','Look between the horns',0,3.721,-26.09)
       return own('引星入剑','Receive the stars',0,2.128,-9.818)
    }
    // A manual landing on any of the first six flowers is a rest stop.
    // Keep the destination on the route, even if every wick is already lit.
    if(j.floor?.site===-5||j.fly&&y>5){
       const end=w.inkroad.points?.at(-1)
       if(end){
          if(r.openSky<7)return w.inkroad.goal()
          if(j.fly||j.floor?.site!==-5||j.floor.petal!==6){
             return {pos:end,id:-5,chosen:true,zh:j.fly?'落在第七朵莲上':'循灯前往第七莲',en:j.fly?'Land on the last lotus':'Ride to the last lotus'}
          }
          return w.ferry?.visit?.goal()||{pos:end,id:-5,chosen:true,zh:'沿原路返航',en:'Follow your line home'}
       }
    }
    if(z> -10.014){
       const dx=x<-.05?-1:1
       // The steering point is always beyond its own hand-off. Guide
       // around the rim first, then lead the view down the neck. Both
       // blends reach the next point before its label takes over.
       const flank=(w.marketRite?.center?.z??88.782)-97
       const round=z>flank+.85||z>flank&&abs(x)<1.108
       const q=round?own('从供盘旁边绕过去','Walk around the dish',dx*1.62,1.74,flank)
          :own('沿鳌背走向双角','Go to the horns',dx*1.328,1.359,-10.69)
       if(round){
          const clear=max(smooth(abs(x),.935,1.108),smooth(z,flank+.7,flank))
          q.pos.lerp(at(dx*1.328,1.359,-10.69),clear*smooth(z,flank+2.56,flank+.85))
       }
       const brow=at(0,2.447,-26.884)
       q.pos.lerp(brow,smooth(z,flank-.39,-10.014))
       q.arrival=brow
       return q
    }
    // Share the interaction boundary with the brush. At the sides of
    // the neck a Z threshold alone would send the marker out to sea.
    if(!w.inkroad.onBrow()){
       if(j.fly)return own('落在双角之间','Land between the horns',0,2.447,-26.884)
       return own('走到双角之间','Reach the brow',0,2.447,-26.884)
    }
    if(!w.inkroad.canDraw())return own('背向集市，望向云海','Face away from the market',0,7.581,-48.885)
    if(r.routeInk&&r.openSky<7)return w.inkroad.goal()||own('循墨御剑','Fly your line',0,7.581,-48.885)
    if(r.routeInk&&r.openSky===7)return own(drawing?'画新路，或沿原路再飞':'沿已有星路御剑',drawing?'Redraw or fly again':'Fly your route',0,8.911,-49.824)
    return {...own('朝云海画一条路','Draw a sky path',0,9.333,-49),target:'road-draw'}
 }
 return {visit,lit,stop,goal,tick,steps,given,get home(){return home()},get guiding(){return attending&&drawing},get attending(){return attending}}
}
