'use strict'
const views=[
 ['book','案前','The desk','看纸灯映亮的桌面，留意笔架、灯脚和梅瓶下方的阴影。','The scroll sits below the moon window. Look at the light beneath the lamp and at the feet of the brush stand.'],
 ['room','全室','Entire study','从门边望过去，两幅绢画一日一月。书案两旁都能通行。','Sun and moon face each other on either side of the window. Both aisles are open.'],
 ['plum','疏梅','Plum bough','六支木梢从瓶口分出远近，蓓蕾与新叶为盛开的花留白。','Six shoots carry open flowers, leaves and ten buds at different depths.'],
 ['branch','花枝','Flowering spray','斜向伸出的花梗托起萼片和花冠。花瓣有自己的弧度和朝向。','The pedicels support the calyx and curved petals. Look at the flower seen edge-on.'],
 ['anther','花蕊','Stamens','花心保留花丝与花药，瓣缘向外翻卷。','Look into the flower for the filaments and anthers.'],
 ['pot','梅瓶','Celadon','瓶颈、折肩和圈足连成弧面。瓶口敞开，枝条伸入内壁之间。','Look along the neck, shoulder and foot. The branches pass through an open mouth.'],
 ['bronze','香炉','Censer','从三足向上看炉腹与双耳，透雕盖的开口有内壁。','Follow the legs to the bowl and handles. The openings pass through the lid.'],
 ['shoulder','炉耳','Handles','从侧面检查铸件、肩线与透雕盖之间的关系。','View the cast handles and the seam between lid and bowl from the side.'],
 ['wick','炉盖','Openwork lid','盖面十孔，顶钮中央另留一孔，两侧都有厚度。','Ten openings surround the lid. One more passes through the finial.'],
 ['thread','烟缕','Incense smoke','观察香炉上方的烟与月窗外的天光。','Compare the light above the lid with the sky through the moon window.'],
 ['unroll','展卷之前','Before reading','由此俯身看清纸、轴与砚的位置。读卷后，楼阁从这张纸上升起来。','The paper, rollers and inkstone remain in place when the towers emerge.'],
 ['ink','纸面','Silk and ink','靠近摊开的卷子，看手绘文字与纸面起伏。','Lean over the scroll to see the ink and the curved paper.'],
 ['seat','锦垫','Brocade','坐面有鼓度，织边沿着轮廓收紧。','Examine the gathering around each upholstered rim.'],
 ['cushion','绣面','Stitches','沿花瓣纹样看绣线的转折，亦可在下方单独打开绣线层。','The stitchwork can also be inspected separately in the model viewer below.'],
 ['screen','灯影','Desk light','从一侧看纸灯照向笔架、梅瓶和桌面。','The paper lamp casts warm light across the brush rack and vase.'],
 ['west','月下','Moon panel','左幅绢画沿月色展开。','The left painting opens onto a moonlit landscape.'],
 ['east','日升','Sun panel','右幅日出图里可以找到飞鹤。','Look for flying cranes on the sunlit right panel.'],
 ['behind','案后','Behind the desk','可以从两边绕到案后，面向门口。','Walk around either side to look back toward the entrance.'],
 ['kneel','低视角','Low angle','从锦垫高度看书案边缘和两侧的陈设。','Look over the front edge of the writing desk.'],
 ['return','向外','Looking out','回头望向门外，依次看见门扇、瓦面与云海。','Turn from the desk to the doors, roof and distant clouds.'],
 ['threshold','过门','Doorway','经过门扇之间，正前是月窗。','The desk lines up with the moon window on entry.'],
 ['entrance','门前','Approach','一道门洞连接屋檐与书室，正殿的莲台也能到达这一层。','Enter above the eaves or ride the lotus lift from the hall.'],
 ['front','月梁','Moon lintel','上层书室在玉兔月梁上方。','The study is directly above the moon rabbit relief.'],
 ['palace','天阙宫','Palace','从庭院上方看整座天阙宫。近景修改集中在正殿楼上。','From above the court, locate the upper storey of the central building.']
]
const journey=[
 ['map','展图','Map'],['court','庭院','Court'],['air','起飞','Ascend'],['close','月梁','Relief'],
 ['threshold','过门','Door'],['loft','入室','Inside'],['returnArc','回剑','Recall'],['sheathed','入鞘','Sheathe'],
 ['desk','步行','Walk'],['book','看卷','Read'],['ink','墨起','Ink'],['towers','双楼','Towers'],
 ['lead','指路','Guide'],['closed','收卷','Close'],['draw','召剑','Summon'],['outside','出门','Leave'],
 ['approach','返庭','Return'],['chime','叩钟','Bell']
]
const walk=[
 ['entry','门内','Inside'],['prompt0','卷前','Prompt'],['model0','尚未点灯','Unlit'],['edge','桌沿','Edge'],
 ['season-0','西楼 · 春','Spring'],['season-1','西楼 · 夏','Summer'],['prompt3','再读','Read again'],['model3','西楼已明','West lit'],
 ['season-2','东楼 · 秋','Autumn'],['season-3','东楼 · 冬','Winter'],['prompt15','重访','Revisit'],['model15','四季齐明','All lit']
]
const layers=[['梅瓶','Vase'],['枝叶','Bough'],['花冠','Petals'],['炉腹','Bowl'],['炉足与双耳','Casting'],['透雕盖','Lid'],['坐面','Seat'],['绣边','Braid']]
const props={
 Censer:['洞天香炉','Openwork censer','炉身下方一圈二十瓣莲纹，每瓣都有中脊和内缘。抬盖可看透雕开孔，纵剖能看清炉壁厚度。','Each of the twenty petals has a central ridge. Lift the lid to see its eleven openings. Use the section to inspect the walls.','高 40.7 厘米','Height 40.7 cm'],
 Plum:['疏梅青瓷','Plum and celadon','六支木梢共生十三朵梅，另有十枚蓓蕾。把花枝向上抽出，或靠近看花药和萼片。','Six shoots carry thirteen blossoms and ten buds. Lift the cutting from the vase, or zoom in to see the anthers and sepals.','连枝高 1.50 米','Height 1.50 m'],
 Pair:['日月锦垫','Paired brocades','一朱一碧，两片坐面朝书案微微转向。提起绣线层，能看清中间的花样和沿边分布的针脚。','The red and blue seats turn slightly towards the desk. Lift the stitchwork to see the patterns around each rim.','坐面高 15.3 厘米','Cushion height 15.3 cm']
}
const seasons=[['春','Spring'],['夏','Summer'],['秋','Autumn'],['冬','Winter']]
const phases=[
 ['卷上旧字','Before the ink','书卷平摊，先看纸上的插画和题字。','Find the original illustration between the rollers.'],
 ['一痕墨色','First wash','墨色由画心向两边晕开，纸面隐约映出水波。','A dark wash spreads from the illustration towards the rollers.'],
 ['纸上生山','A mountain rises','沿着纸面看远山、岛岸和松树升起来。','Follow the shoreline as ridges and pines rise out of the paper.'],
 ['桥连两岸','Across the water','西阁先起，东阁随后。桥下的阴影一直留在纸面。','The west tower rises first. The east tower follows across the bridge.'],
 ['楼分东西','East and west','左右两阁各有两盏四时灯，位置与摘星楼的两座阁楼对应。','Each tower holds two lights, in the same order as the real ones at Star Pavilion.'],
 ['渡口起星','The guiding spark','金色光点从南渡口出发，指向尚未点亮的楼层。','A spark leaves the south pier and seeks an unlit floor.'],
 ['星停檐下','Under the eaves','',''],
 ['灯照渡口','The way ahead','',''],
 ['楼影渐收','Folding away','楼阁先退回纸内，水中的墨影还在。','The towers fold back, leaving the reflections on the paper.'],
 ['余墨','Last light','纸山伏下，卷上的图文逐渐显出来。','The last ridges recede as the original illustration returns.'],
 ['展卷如初','Read it again','卷面已经恢复。下次再读，灯火会随你的实际进度改变。','Read again after another tower visit and the lights change with your progress.']
]
const guidance=[
 ['先去摘星楼西阁，乘莲台上二层，点春灯。','Ride the west lift at Star Pavilion to the second floor. Light Spring.'],
 ['春灯已明。再上一层，在西阁三层点夏灯。','Spring is lit. Go up once more for Summer on the third floor.'],
 ['西阁两灯已明。下楼去东阁，在二层点秋灯。','Both west lamps are lit. Cross to the east tower and light Autumn on the second floor.'],
 ['只差冬灯。去东阁三层，点亮最后一盏。','Find Winter on the third floor of the east tower.'],
 ['四灯齐明。看金光在渡口画圆，再去摘星楼南渡口照着画，唤来星鲲。','With all four lit, the spark draws a circle at the pier. Trace it at the south pier of Star Pavilion to call the Kun.']
]
const seconds=[.012,.254,.536,.853,1.27,1.859,3.817,5.213,9.075,9.96,10.52]
const trip=[["arch0","过月梁","Moon beam","按 M 去天阙宫，E 召剑，按空格升到二楼。朝玉兔浮雕上方的正门飞。","Press M for the Palace, E for your sword and Space to rise. Fly through the doorway above the hare."],["ready0","读天门志","Chronicle","按 C 落地，等剑绕回脚下，E 归鞘。走近手卷，按 F。","Descend with C. Let the blade circle back, press E to sheathe it, then walk up to the scroll and press F."],["paper0","卷上无灯","First hint","卷上两楼都还未亮。金光停在西阁的第一扇窗。","The spark comes to rest in the first window of the west tower."],["westBridge","绕过星仪","Crossing","M 到摘星楼。沿浑天仪外侧石沿绕到左桥，别径直闯进转环。这里落脚处较窄。","Go to Star Pavilion and follow the narrow outer rim around the turning rings to the left bridge."],["westLift","西楼莲台","West lift","过桥踏到莲花正中，按 F 登楼。","Follow the bridge and stand on the lotus. Press F to go up."],["season0","春桃","Spring","看向二楼灯匣，按 F。第一幅画亮起来。","Look at the painting on the second floor and press F to light Spring."],["season1","夏荷","Summer","留在莲台中心，再按 F 上三楼，点亮夏灯。","Stand on the lotus and press F to go up to Summer. Light the lamp."],["paper2","回读西阁","Two lit","两次点灯都已记在书里。看金光穿过纸桥，指向东阁。","The scroll remembers. Watch the spark cross the paper bridge toward the east."],["eastLift","东楼莲台","East lift","再去摘星楼，这次选右边的桥。","Return to Star Pavilion and take the bridge on the right."],["season2","秋鹿","Autumn","看枫影与鹿的灯画，点亮第三盏。","Find the deer among the maples and light the third lamp."],["season3","冬鹤","Winter","在东阁三层点亮冬灯，天色会暗下来。","Light Winter on the third floor. The sky fades to night."],["paper4","渡口金环","A gold ring","四灯齐亮，卷上的光点移到桥南。记住它画的圆。","With all four lit the spark returns to the pier. Remember the circle it draws."],["call","南渡口","South pier","M 回摘星楼，转身沿直桥走到船灯前。面对云海按 F，按住鼠标画一个圆。","Choose Star Pavilion, turn around and walk to the pier. Press F, hold the mouse and draw a circle."],["rising","云中来客","The Kun","星鲲会从云海升起来。等它转身伏低，再走近。","Wait for the Kun to rise, turn and lower its back."],["board","登上鲲背","Embark","看到「乘鲲去长明洲」时按 F。","Press F when the prompt offers a ride to Lantern Isle."],["cloud","凌云","In flight","坐稳后可以自由环顾。按 E 可中途御剑离开。","Look around as you fly. E leaves the Kun for your sword."],["isle","长明洲","Lantern Isle","下鲲后沿路走向金色银杏。从同一处画圆，可以请它送你回去。","Follow the path to the ginkgo. Draw another circle on the pier for the trip back."],["home","归来","Home","往返抵达摘星楼，行程已写进山行录。","Back at Star Pavilion. The trip is recorded in your journal."]]
module.exports={views,journey,trip,walk,layers,props,seasons,phases,guidance,seconds}
