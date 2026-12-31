// Identical wrist poses in both revisions. Positions are given as offsets
// from the head, in metres. Orientations rotate the IWER joint chain.
module.exports=(ref)=>{
 const still={...ref.pass,pitch:-.315,t:16.3}
 const hand=(x,y,z,tilt=0,yaw=0,roll=0,pinch=0)=>({x,y,z,tilt,yaw,roll,pinch})
 const rest=hand(.213,-.354,-.471)
 const frame=(right,left=rest,pitch=still.pitch,night=false)=>({...still,pitch,night:+night,hands:{left,right}})
 const reach=(pose,margin,right,left=rest)=>{
   const {yaw,pitch}=pose
   const direction=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]
   return {...pose,position:pose.position.map((x,i)=>x-margin*direction[i]),hands:{right,left}}
 }
 const raised=hand(.127,-.069,-.375,.244,.354,-.43)
 const greeting=hand(.164,-.112,-.392,.16,.238,-.329,.692)
 return {
   nearEmerald:reach(ref.talonOther,0,raised),
   catchGold:reach(ref.clawBand,.215,raised),
   crestCuff:reach(ref.fore,.206,hand(.161,-.316,-.451,.312,.321,.111),hand(.197,-.394,-.424)),
   salute:reach(ref.hero,0,greeting,hand(.148,-.123,-.372,.246,.315,-.199)),
   bellReach:reach(ref.peal,0,raised),
   flowerTouch:reach(ref.petals,.112,hand(.114,-.16,-.391,.196,.476,-.24,.633)),
   open:frame(hand(.136,-.176,-.309),hand(.136,-.176,-.309)),
   closeHand:frame(hand(.064,-.105,-.23,.24,.245,-.182)),
   cuff:frame(hand(.118,-.166,-.369,.247,.741,.297),hand(.121,-.138,-.375,.114,.68,.155),-.451),
   palm:frame(hand(.04,-.092,-.268,.518,.441,2.73)),
   twilight:frame(hand(.127,-.146,-.269,.114,.271,.075),hand(.143,-.183,-.318,.11,.416,-.255),-.369,true),
   curl:frame(hand(.082,-.113,-.281,.179,.418,-.297,.58)),
   pinch:frame(hand(.102,-.147,-.257,.184,.617,-.463,1)),
   seal:frame(hand(.152,-.161,-.321,.062,.322,-.33,1),hand(.149,-.164,-.315,.068,.312,-.34,1)),
   freed:frame(hand(.181,-.197,-.324,.086,.061,-.081),hand(.15,-.188,-.339,.067,.439,-.186))
 }
}
