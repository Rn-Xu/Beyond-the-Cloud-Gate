// The progress marks correspond to constructed parts of the world.
// Yield a paint at each boundary, including on machines that take several
// seconds to compile the shaders for the first time.
import {mountainWash} from './pass35'
import {starEmblem} from './opening'
const hints=[
 ['五曜入剑　·　把亲手画的星送给云海里的鲲。','Five Stars · Draw a star for the Kun in the clouds.'],
 ['过牌楼往左走。桂月坊的玉兔正等你一起捣米。','Turn left beyond the gate. Help the hare pound rice at the cake shop.'],
 ['捣三杵，等蒸笼打开。把桂花团送到长街尽头的供盘。','Pound three times. Take the cakes from the steamer to the altar at the end of the market.'],
 ['供盘亮起后，隔一盏连一盏，一笔画星回到起点。','At the altar, connect every other light in one stroke. End where you began.'],
 ['星入剑后，走到双角间。朝云海画一笔，莲灯会沿你的笔迹盛开。','When your star joins the sword, step between the horns. Draw a path into the sky.']
]
const stages=[
 ['入山','Arriving'],
 ['铺开云海','Cloud sea'],
 ['筑殿起楼','Halls & towers'],
 ['点亮院灯','Courtyard lamps'],
 ['唤醒玄鳌','Tortoise market'],
 ['接通山径','Footpaths'],
 ['青龙入云','Jade dragon'],
 ['开山门','Opening the gate'],
 ['山门已开','Welcome']
]
export function mountainPass(manual){
 const root=document.getElementById('load')
 const state=root.querySelector('span')
 const clue=root.querySelector('p')
 starEmblem(root)
 mountainWash(root)
 const en=navigator.language?.startsWith('en')||false
 if(en){
    root.querySelector('h2').textContent='Beyond the Cloud Gate'
    root.lang='en'
 }
 const steps=root.querySelector('ol')
 steps.innerHTML=stages.map(()=>'<li></li>').join('')
 return async index=>{
   state.textContent=stages[index][en?1:0]
   clue.textContent=hints[[0,0,1,1,2,2,3,4,4][index]][en?1:0]
   for(let k=0;k<steps.children.length;k++){
     steps.children[k].className=k===index?'now':k<index?'past':''
   }
   steps.setAttribute('aria-valuenow',index)
   if(manual||index===8||document.hidden)return
   // setTimeout leaves the loading path functional in a background tab.
   await new Promise(resolve=>setTimeout(resolve,21))
 }
}
