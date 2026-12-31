// Sculptures extracted from this build, the separately bound dragon
// and the original archive use distinct build paths.
const props=['Kun','Xiaoman','MoonFox','MoonJelly','MemoryVase','GoldenCarp','Clamshell','Furnace','PaperCrane','WishingLamp','StarTablet','LotusLift','Banxia','LittleTheatre','Tongqian','ShadowDragon','Fuchun','Tuanxue','Jindeng','SilkKoi','MoonLion','DawnLion','Jiuqiu','SeaLord','Yantie','Luna','LuanShip','TeaService','Writing','SilkLantern','Qinghe','Moonwort','Lingbi','Chiwen','Xuanniao','Yulu','FoxTile','KunTile','Tianshu','Yuepan','Wuyao','Zhaohua','Huaxin']
const heritage=['Jiguang','CloudScabbard','SwordArray','Lotus','Orrery','TempleBell','CloudPearl','Crane','Couriers']
const all=[...props,'SwordDragon',...heritage]
const chapters=[['volume3','Kun'],['volume4','Banxia'],['volume5','Jiuqiu'],['volume6','Qinghe'],['volume2','SwordDragon']].map(([id,key])=>({id,key,first:all.indexOf(key)}))
chapters.forEach((item,i)=>item.count=(chapters[i+1]?.first??all.length)-item.first)
module.exports={props,heritage,all,chapters}
