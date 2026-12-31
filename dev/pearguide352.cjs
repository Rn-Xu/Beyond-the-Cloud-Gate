'use strict'
// A route through the public build. The visitor follows the same buttons
// and can inspect the uncropped frames from both input methods.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const trail=[
 ['basket','在灯下取梨','Under the lantern','按 J 去鹿鸣涧。进树舍，朝右侧竹篮按 F，拿一枚梨。','Press J and choose Visit Stagwood. Inside, face the basket on your right and press F.'],
 ['offer','等九秋靠近','Wait at the door','回到挂灯的前门。站在草坡上等九秋闻香走来，朝它按 F 递梨。','Step outside by the hanging lanterns. Wait for Nine Autumns to catch the scent, then face him and press F.'],
 ['brow','等它低下头','When he bows','等九秋咽下梨，走到它的头侧。出现「轻抚鹿额」时再按 F。','Wait for him to finish eating. Step up beside his head. Press F when you see “Stroke his brow”.'],
 ['trail','循着花走','Follow the flowers','轻抚之后先别急着离开。跟着它走几步，看看鹿蹄踩过的草地。','Stay beside him after the greeting. As he sets off, watch the grass where his hooves touch down.']
]
const style=`
#lantern{margin-bottom:0;padding-bottom:2.2em}
#pearTrail{border-block:1px solid var(--rule);margin-bottom:clamp(3.4em,7vw,6.4em);color:var(--paper)}
#pearTrail summary{display:flex;flex-wrap:wrap;gap:.55em 1.1em;align-items:center;cursor:pointer;list-style:none;padding:1em 0}
#pearTrail summary::-webkit-details-marker{display:none}
#pearTrail summary:after{content:'＋';font:24px/1 Georgia,serif;color:var(--gilt);margin-left:auto}
#pearTrail[open] summary:after{content:'−'}
#pearTrail summary strong{font:clamp(21px,1.63vw,31px)/1.48 var(--kai);letter-spacing:.04em}
#pearTrail summary small{font:14px/1.6 var(--song);color:var(--quiet)}
#pearTrail .stagSamples{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.45em 1.3em;margin:0 0 1.1em}
#pearTrail .stagSamples a{display:flex;align-items:center;font:clamp(14px,1vw,18px)/1.65 var(--song);min-height:48px;color:var(--gilt);border-top:1px solid var(--rule);padding:.68em 0}
#pearTrail .stagSamples a:hover{text-decoration:underline;text-underline-offset:.42em}
@media(max-width:1010px){#pearTrail .stagSamples{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:570px){#pearTrail .stagSamples{grid-template-columns:1fr;gap:0}}
#pearTrail .stagSteps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.5vw,27px);padding:3px 0 1.4em}
#pearTrail img{width:100%;height:auto;display:block;aspect-ratio:16/9;object-fit:cover}
#pearTrail h3{font:clamp(17px,1.35vw,24px)/1.4 var(--kai);margin:.66em 0 .36em}
#pearTrail h3 em{font:15px Georgia;color:var(--gilt);margin-right:.5em}
#pearTrail p{font-size:.92em;line-height:1.83;color:var(--quiet);margin:0}
#pearTrail figcaption>a{font-size:.87em;display:inline-flex;align-items:center;min-height:44px;color:var(--gilt)}
#pearTrail figcaption>a:hover{text-decoration:underline;text-underline-offset:.35em}
#pearTrail figure{margin:0;min-width:0}
#pearTrail figure>a{display:block}
#pearTrail figure>a:hover img{outline:1px solid var(--gilt)}
#pearTrail summary:focus-visible,#pearTrail a:focus-visible{outline:2px solid var(--gilt);outline-offset:3px}
@media(max-width:1010px){#pearTrail .stagSteps{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:570px){#pearTrail summary small{order:3;flex-basis:100%}#pearTrail .stagSteps{grid-template-columns:1fr;gap:1.1em}#pearTrail summary:after{font-size:19px}}
`
const folder='Records/Axis/Stagwood/'
const html=`<details class="wrap" id="pearTrail">
<summary><strong data-en="A pear for Nine Autumns">九秋与一枚梨</strong><small data-en="Four steps on foot · tap the action instead of F on touchscreens">展开四步实走　·　触屏可点动作键代替 F</small></summary>
<div class="stagSteps">`+trail.map(([key,title,en,body,hint],i)=>`
<figure>
<a href="${folder}Desktop/${key}.jpg"><img loading="lazy" alt="${title}" data-alt="${en}" width="1920" height="1080" src="${folder}Desktop/${key}.jpg"></a>
<figcaption><h3><em>0${i+1}</em><span data-en="${en}">${title}</span></h3>
<p data-en="${hint}">${body}</p>
<a href="${folder}Touch/${key}.jpg" data-en="Portrait view ↗">竖屏操作图 ↗</a>
</figcaption></figure>`).join('')+`</div>
<div class="stagSamples">
<a href="五曜留影.html#Willow" data-en="Take the basket apart ↗">拆看整篮山梨 ↗</a>
<a href="五曜留影.html#weft" data-en="Trace the weave ↗">近看竹编 ↗</a>
<a href="五曜留影.html#incise" data-en="Inspect the celadon ↗">看青瓷刻花 ↗</a>
<a href="Records/Axis/Stagwood/Stereo/Current/bond.jpg" data-en="See the greeting in simulated stereo ↗">模拟双眼看九秋 ↗</a>
</div>
</details>`
function validate(root){
 const file=k=>fs.readFileSync(path.join(root,k))
 const header=JSON.parse(file('Records/Trail/Stagwood.json'))
 assert.equal(header.page,sha(file('叩天门.html')))
 const cues=JSON.parse(file('Records/Trail/Cue.json'))
 assert.equal(cues.page,header.page)
 const bond='Records/Axis/Stagwood/Stereo/Current/bond.jpg'
 assert.equal(cues.files[bond],sha(file(bond)))
 assert.deepEqual(header.visits.map(t=>t.name),['Desktop','Touch'])
 for(const x of header.visits){
    const dir=folder+x.name+'/'
    const bytes=file(dir+'report.json'),log=JSON.parse(bytes)
    assert.equal(x.report,sha(bytes))
    assert(log.ok&&log.page===header.page&&!log.errors.length)
    for(const [name]of trail){
       const f=log.rows.find(t=>t.key===name)
       assert.equal(f.sha,sha(file(dir+name+'.jpg')))
    }
 }
}
module.exports={html,style,validate}
