// Run one headless browser at a time. No uploads, no external servers.
// Run from a checkout with npm ci and a local Chrome or Playwright browser.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const {createHash}=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const cases=(names,extra='')=>names.trim().split(/\s+/).map(name=>(name+'30 '+extra).trim())
const phones=(items)=>items.flatMap(name=>[name,name+' --mobile'])
const publicPage=cases('release release-stag release-reef release-studios release-boat release-dream release-forge')
const suites={
 quick:['valleyfit30','lockfit30','house30','gesture30','trails30','windpass30','release30','release-stag30 --mobile --en'],
 release:[...publicPage,...publicPage.map(name=>name+' --mobile --en'),'xr --release'],
 // xr.cjs calls spellxr.cjs in the real session. The latter only exports
 // a helper. Launching it by itself runs no check.
 xr:['xr',...cases('walkxr dewxr chartxr clayxr marketxr tinyxr wingxr reefxr shipxr kitexr dreamxr forgexr nestxr stagxr')],
 explore:phones(cases('house actions gesture loft blossoms dial swim wellwalk go pottery lanterns sunroad atlas trails')),
 garden:['valleyfit30','lockfit30 --long','chaplet30','jetfit30 --long',...phones(['grove30','undergrowth30','portal30 --long','rushpool30 --long','windpass30 --long','barkwalk30 --stage=2 --long','roam30 --long','staglegs30 --long'])],
 summit:['foxskin30','baifoot30 --long --check','baiqu30 --long --check','baitail30 --long --check',...phones(['baigaze30 --check','foxpass30 --long','summit30','moon30','actorlod30 --long --check'])],
 crossing:['kunfit30 --long --check','kunornaments30 --long --check',...phones(['kungaze30 --check','kundock30 --long --check','kuncanopy30 --check','ferry30']),'skyride30 crossing-east','skyride30 crossing-west --back','skyride30 crossing-phone --mobile'],
 keeper:['aofit30 --long --check','aojoins30 --long --check','aorelief30 --check','aojoint30 --long --check','aoweld30 --long --check','aowing30 --long --check','aoslope30 --long --check','aoslope30 --long --lip --check',...phones(['aogaze30 --check','aowalk30 --long --check','fins30'])],
 carpentry:['ringdrop30 --long --check',...phones(['doorleaf30 --check','roofclear30 --check','tilefit30 --check','stepmap30 --long','crown30 --long --check','gablefly30 --check','sight30 --check']),'peachfit --check','peachfit --compact --check'],
 flight:['capsule30 --long',...phones(['footing30 --long --check']),'continuity','reach --check','free --check','scabbard --check'],
 festival:['festival30 --direct --gift --wrong --cadence --reload --label=stars','festival30 --mobile --direct --gift --dye --label=starsTouch','publicfestival30 --again --label=publicStars','publicfestival30 --mobile --en --again --label=publicStars','marketxr30 --gift --parcel --loom --blossom --rest --hand-arc --profile --label=giftXR'],
 water:['lilyfit30 --long --check','lilyspan30 --check','lotusheart30 --check','lilycore30 --check','stepbed30 --check','treadtiers30 --check','bankmesh30 --long --check',...phones(['riverflow30 --long --check','wade30 --reeds --check --hd','waterline30 --long --check','wellwalk30','swim30'])],
 starlight:['penfit30 --long --check','lampfit30 --long --check','starloom30 --check --flow --aim --hd --wrong --reverse --wiggle','starloom30 --mobile --check --flow --aim --wiggle --wrong',...phones(['threadfit30 --fast --lamp --fit --long --check']),'marketxr30 --gift --loom --parcel --blossom --rest --blossom-only --label=lampRest','marketxr30 --gift --loom --parcel --blossom --blossom-only --label=lampRaised'],
 handoff:['queue30','offerframe30 --long --check --bounds','parcel30 --long --check','offeringfit30 --long --check',...phones(['entry30 --check']),'follow30 --hints --check --quickcast','follow30 --hints --mobile --first --fps=30 --bias=.073 --check --quickcast'],
 knots:['loomfit30 --check',...phones(['starloom30 --wrong --check --flow --reverse --wiggle']),'marketxr30 --gift --parcel --loom --loom-only --label=loomXR'],
 modelling:['shopforms30 --check','leofit30 --long',...phones(['groundtruth30'])],
 pastry:['riceglow30',...phones(['haregaze30 --check','harefit30 --full --check','kiln30 --long --check','kitchen30'])],
 market:phones(cases('ferry fairdoors borrow halfmoon ritual kitchen puppetry lions placement wish parade')),
 stories:phones(cases('reef fishing studio loom kite sailing skyink inkmaster swordwork swordstep forgecontact')),
 study:['teashape30 --check','teafit30 --long --check','teabird30 --long --check','casketfit30 --long --check','casebird30 --long --check','scholarfit30 --long --check',...phones(['firdeck30 --check','bow30','teaday30 --check','bookpull30','cranestep30 --long --check','cranepass30 --long --check']),'bow30 --mobile --wide'],
 entrance:['chimefit30 --long --links --check',...phones(['chimes30 --check']),'dewfit30 --long --check','wickfit30 --long --check',...phones(['wicks30 --check','bent30 --long --check','court30 --long --check','moonwort30 --check']),'dewxr30'],
 gallery:['gallery30']
}
const option=process.argv[2]?.startsWith('--recheck=')?process.argv[2].slice(10):null
if(option!==null&&!/^[a-zA-Z0-9_-]{1,42}$/.test(option))throw Error('Use a unique recheck name')
const groups=process.argv.slice(option===null?2:3)
if(!groups.length)groups.push('quick')
if(groups.includes('all'))groups.splice(0,groups.length,...Object.keys(suites).filter(k=>!['quick','gallery'].includes(k)))
for(let k of groups)if(!Object.hasOwn(suites,k))throw new Error('Unknown suite '+k+'. Valid groups '+Object.keys(suites).join(', '))
const tests=Array.from(new Set(groups.flatMap(k=>suites[k])))
const label=groups.join('-'),base='work/checks/'+label
const dir=option===null?base:base+'/attempt-'+option
if(option!==null&&fs.existsSync(dir))throw Error('Keep existing recheck results and choose an unused name')
for(let d of [dir,'work/reports','work/probe','work/logs','work/remaster','work/review'])fs.mkdirSync(d,{recursive:true})
const defaults={...process.env,LAB_FILE:'work/lab.html',PROD_FILE:'production/index.html',REVIEW_BUILD:'work/lab.html'}
if(groups.some(k=>k!=='gallery')){
 for(let args of [[],['--lab']]){
    const r=cp.spawnSync(process.execPath,['dev/build.cjs',...args],{stdio:'inherit',env:defaults})
    if(r.status!==0)process.exit(r.status||1)
 }
}
const describe=f=>fs.existsSync(f)?createHash('sha256').update(fs.readFileSync(f)).digest('hex'):null
const report={date:new Date().toISOString(),version:require('../package.json').version,node:process.version,
 page:describe(defaults.PROD_FILE),lab:describe(defaults.LAB_FILE),models:groups.includes('gallery')?describe('production/Cabinet.html'):null,
 results:tests.map(id=>({id,state:'Untested'}))}
if(option!==null){
 const previous=JSON.parse(fs.readFileSync(base+'/report.json','utf8'))
 const assert=require('node:assert/strict')
 assert.equal(report.page,previous.page)
 assert.equal(report.lab,previous.lab)
 assert.equal(report.version,previous.version)
 assert.deepEqual(previous.results.map(x=>x.id),tests)
 assert(previous.results.every(x=>x.state==='Pass'||x.state==='Fail'))
 const pending=previous.results.filter(x=>x.state==='Fail')
 assert(pending.length>0)
 // Never spawn a command taken from a report. Match against the same
 // hard-coded suite definitions and run exactly those missing passes.
 report.results=report.results.filter(x=>pending.some(y=>y.id===x.id))
 report.recheck={name:option,initial:describe(base+'/report.json'),suite:label,
    cases:report.results.map(x=>({id:x.id,driver:describe('tests/'+x.id.split(' ')[0]+'.cjs')}))}
}
for(const item of report.results){
 const [name,...flags]=item.id.split(' '),f='tests/'+name+'.cjs'
 const log=item.id.replaceAll(' --','_').replaceAll('=','-')+'.log'
 const fd=fs.openSync(dir+'/'+log,'w'),then=Date.now()
 const r=cp.spawnSync(process.execPath,[f,...flags],{stdio:['ignore',fd,fd],env:defaults,timeout:600000})
 fs.closeSync(fd)
 item.state=r.status===0?'Pass':'Fail'
 item.elapsed=Date.now()-then;item.log=log;item.code=r.status
 if(r.error)item.error=String(r.error.message)
 console.log(item.id,item.state,(item.elapsed/1000).toFixed(1)+' s',log)
 if(item.state==='Fail')console.error(fs.readFileSync(dir+'/'+log,'utf8').slice(-960))
 fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
}
const bad=report.results.filter(m=>m.state!=='Pass')
console.log('Tests passed',report.results.length-bad.length,'of',report.results.length,'·',dir)
if(bad.length)process.exitCode=1
