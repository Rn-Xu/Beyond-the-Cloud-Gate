const cp=require('node:child_process')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
for(const args of [
 ['dev/build.cjs','--lab'],['dev/build.cjs'],['tests/journey.cjs','--check'],
 ['tests/layout.cjs','--check'],['tests/reach.cjs','--check'],['tests/continuity.cjs'],
 ['tests/scabbard.cjs'],['tests/celestial.cjs'],['tests/dragonpath.cjs','--check'],
 ['tests/walk.cjs'],['tests/release.cjs'],['tests/xr.cjs'],['tests/xr.cjs','--release'],
 ['dev/props.cjs'],['tests/models.cjs'],['dev/jade.cjs'],['tests/jade.cjs']
]){
 console.log('\n>>> node',args.join(' '))
 cp.execFileSync(process.execPath,args,{stdio:'inherit'})
}
console.log('\nAll checks passed.')

