'use strict'
// The labels refer to the game's own cameras and the exported meshes.
const Pear={
 front:['八面梨花','Eight facets','沿着一根乌木灯骨往上看。花枝压在绢面上，铜丝包住相邻两片灯面，顶端扣进卷檐。','Follow one dark rib upwards. Copper wraps the join between the silk panels and hooks into the turned rim.'],
 entrance:['推门见灯','At the threshold','站在门前看两道拱门。灯穗下方留出行走的空间，门外一路通到山径。','Two arched openings line up beneath the tassel. The path continues on the other side.'],
 table:['案边回望','By the tea table','从茶案旁回看。十二根木辐把中心灯座和四盏小灯连在一起。','From the tea table, the twelve timber spokes connect the central socket to the outer lamps.'],
 look:['十二瓣藻井','Looking up','抬头分辨木辐、搭扣和承灯座。最下方是八片嵌在铜盘里的青色叶纹。','Look up at the pegs and spokes. Eight enamel leaves fit beneath the bronze bowl.'],
 nook:['灯下读夜','After dusk'],quiet:['檐下微明','Evening light'],bridge:['远望灯轮','The wheel at night'],
 crown:['双环承灯','Two linked rings','从屋梁到灯盖有两只方向不同的金属环，转个角度能看清它们如何互扣。','Two links hang at right angles. Change viewpoint to see where they cross.'],
 silk:['一针一叶','Silk and leaf','细金线顺着叶片折起的中脉走。织纹随绢面转动，花瓣有各自的弧度。','A couched thread follows the folded ridge of each leaf. Turn the lamp to follow its weave.'],
 leaf:['花影入夜','Night petals'],panel:['绢面特写','Warp and weft'],
 thread:['流苏与绦结','Braided silk','沿着两道朱绳往下看，能看到结心、束口和长短不同的穗线。','Follow the vermilion cord through the central knot and its binding to the tapered strands.'],
 under:['仰观灯底','Under the lamp','灯底的叶片贴着两段斜面展开。转到三维展台，可以单独查看两圈铜箍和底盘。','The enamel follows the change in slope of the base. Isolate the rims to inspect the underside in 3D.'],
 rear:['灯后','From behind'],side:['侧面','In profile'],dusk:['暮色','Dusk']
}
Object.assign(Pear,{
 herbs:['灯下药案','The keeper’s counter','药柜与门洞之间留了一条路。竹篮放在右手边，炉边摊着一把竹扇。','The right-hand counter leaves an open lane between the doorways. A split bamboo fan rests beside the brazier.'],
 stand:['一壶一篮','A pot and a basket','上桌的梨中有一枚能取走。把它带去挂灯的门外，等九秋走来。','One pear can be lifted from the tray. Take it out through the hanging lanterns and wait for Nine Autumns.'],
 tray:['山梨新熟','The fruit tray','七枚贴着篮底，三枚倚在上面，最上方的一枚带着叶子。拿走之后能看见下方三枚梨的空隙。','Seven pears form the base. Three support the one you can pick up. Look for the gap when you lift it.'],
 weft:['竹篾穿经','Over and under','数一数相邻两道竹篾。上一道绕过经条正面，下一道就从背面穿过去。','At each upright, neighbouring strips pass on opposite sides. Trace where the weave closes.'],
 rim:['缠口','A bound rim','看篮沿的细藤绕过竹圈。内壁与外壁的篾片是同一条。','The narrow binding winds around a bamboo hoop. Each strip also has a continuous inside surface.'],
 stalk:['新叶','Along a pear leaf','叶片沿着主脉微折。细脉从中间分出，叶缘带一圈细齿。','See the small folds on either side of the midrib. The finer veins run toward a serrated edge.'],
 skin:['果皮与红晕','Pear skin','果肩偏青，向阳一侧带着红晕。细小的果点顺着果皮分布。','The shoulder is green and one side is flushed. Each small marking sits on a triangle of the curved skin.'],
 slope:['篮耳','The willow ear','低头看把手弯进篮沿的地方。灯下可以分辨沿着把手走的一道浅色竹皮。','Look at the pale fibre following the bend of the handle into the rim.'],
 kettle:['煨梨汤','A pot on the coals','炉子透着一点暖光。青釉壶肩收细，口沿压了一圈赭色。','Embers shine inside the brazier. The shoulder of the celadon pot narrows to an ochre lip.'],
 incise:['青釉刻叶','Leaves on celadon','成对的叶纹沿壶腹弯曲，叶脉收向壶肩。','Paired leaves hug the rounded vessel, tapering toward its shoulder.'],
 lid:['揭盖处','The lid joint','从上面看，盖顶往下分作两坡，盖沿与壶口之间留了一圈暗线。','Two slopes meet at the lip of the lid. A dark groove marks the join.'],
 steam:['灯下薄烟','Last light','夜里的炉火和绢灯照出壶身一层暖色。','After dark the coals and silk lantern bring a warm tint to the pot.']
})
for(let i=0;i<16;i++)Pear['round'+i]=['环看 · '+i*22.5+'°','Orbit · '+i*22.5+'°']
const Light={
 dawn:['云海初日','Above the clouds'],cliffs:['门下山峦','The valley below'],peach:['花下水阶','Peach pool steps'],
 pool:['临池朱桥','The red bridge'],ledge:['星台','The celestial dial'],gate:['天阙宫','Hall of the bell'],
 clouds:['海月门','Moon gate'],market:['千灯铺','Lantern shop'],road:['鳌角之间','Between the horns'],
 letter:['云上远眺','A distant prospect'],swords:['藏剑峰','Peak of swords'],valley:['桃花一岛','A floating garden'],west:['西岭归雁','Western ridge']
}
const objects={
 Pear:['棲霞 · 雪梨灯','Pear blossom lantern','用滑杆拆开灯座、铜箍、绢罩和绦结。点分件名可独看，点「整灯」重新合拢。','Move the slider to separate the socket, rings, panels and tassel. Select a part to isolate it, then choose Whole to reassemble.'],
 Willow:['鹿鸣 · 一篮山梨','A pear for the stag','篮底七枚，往上三枚。把最上面的一枚单独取出，转到叶背看主脉，或从下面看花萼。','Seven pears below, three above and one to offer. Isolate the top pear and turn it over to see the dried calyx.'],
 Seal:['五曜 · 海棠剑璧','Five-light sword seal','翻到背面看青玉和五颗彩石的镶口。入山完成五曜阵后，剑上会留下你的星纹。','Turn the jade seal over to see the settings. In the game your own stroke is carried into the completed seal.'],
 Honey:['月下游 · 桂花蜜','Osmanthus honey','俯看杵落下时的蜜面。七朵桂花和九片散瓣会随涟漪起伏。','Watch the honey ripple under the pestle. Flowers and loose petals rise with it.'],
 Hare:['皮影 · 捣桂','Pounding blossoms','转到侧面看兔臂和木杵各自的转轴。','Turn it sideways to find the pivots in the arm and pestle.'],
 Carp:['皮影 · 衔穗','Tassel carp','从鱼尾看鳍片一前一后的摆动。','Look along the tail to see the separate fins move.'],
 Orrery:['西楼 · 日月石','Sun and moon dial','沿环缘查看转轴，在西楼可以亲手转动它，改变天光。','Follow the moving axes. The West Tower dial changes the light in the world.'],
 Vault:['星台 · 周天仪','Armillary sphere','外环抬升时，另几圈继续沿各自的轴转动。','Watch the inner orbits as the outer ring lifts.'],
 Tapestry:['天阙 · 海天图','Sea and sky relief','展台剖开朝向你的半面。转动模型，从侧面看铜丝起伏。','A cutaway follows your viewing direction. Move sideways to inspect the copper relief.'],
 Gateway:['海月 · 水阶','Tidal steps','拱肋之间留出空隙，台阶通向水面以下。','Look between the arch ribs and follow the steps underwater.'],
 Tide:['海月 · 珠冠','Moon crown','抬高视角看月珠嵌进座中的深度。','Raise the camera to see the setting of the pearl.'],
 Dawn:['西楼 · 芙蓉台','Lotus dais','从上方数一数向中心收拢的层层花瓣。','Look down at the nested petals.'],
 Frost:['东楼 · 霜花台','Frost dais','看外圈铺展开的霜纹和分片。','Inspect the segmentation of the outer rim.'],
 Pedestal:['牌楼 · 须弥座','Gate plinth','从下向上看各层切角的坡度。','View the sloping and stepped edges from below.'],
 Silk:['日月 · 绢书','Bound volumes','两叠绢书在展台上并放。放大可看见书脊穿线和纸页。','Two piles shown together. Zoom in on the thread and paper edges.'],
 Treatise:['风经 · 双耳瓶','Twin-handled vase','沿肩线找到两侧瓶耳之间的孔洞。','Look through the handles where the shoulders narrow.'],
 Peach:['春分 · 梅瓶','Spring vase','转至背面看枝条如何绕过肩部。','Follow the flowering branch over the shoulder.'],
 Lotus:['夏至 · 荷瓶','Summer vase','从瓶口向下看荷纹在弧面上的变化。','Look down over the lotus motif.'],
 Harvest:['秋分 · 瓜棱罐','Autumn jar','俯看器身每一道瓜棱与菊瓣的衔接。','Look down to see the petals follow each lobe.'],
 Snow:['冬至 · 玉壶春','Winter vase','从口沿向下看瓶颈与瓶腹的转折。','Inspect the turn from a narrow neck into the lower bowl.']
}
module.exports={Pear,Light,objects}
