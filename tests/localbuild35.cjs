// From a cleanly extracted Source.zip with local dependencies installed,
// run "node tests/localbuild35.cjs". This builds the game and diagnostic
// page again. No browser, existing user data or network access is needed.
'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const crypto=require('node:crypto'),assert=require('node:assert/strict')
const root=fs.realpathSync(path.join(__dirname,'..'))
process.chdir(root)
function inside(file){
   const real=fs.realpathSync(file)
   assert(real.startsWith(root+path.sep),'Dependency or file is outside this copy: '+file)
   return real
}
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(inside(file))).digest('hex')
const lock=JSON.parse(fs.readFileSync(inside('package-lock.json'),'utf8'))
const record={version:lock.version,platform:process.platform,arch:process.arch,node:process.version,
   dependencyLock:digest('package-lock.json'),driver:digest('tests/localbuild35.cjs'),builder:digest('dev/build.cjs'),
   packages:{},products:{},noGlobalSearch:true}
const wanted=['esbuild','three','@esbuild/'+process.platform+'-'+process.arch]
for(let id of wanted){
   const dir='node_modules/'+id
   const info=JSON.parse(fs.readFileSync(inside(dir+'/package.json'),'utf8'))
   assert.equal(info.name,id)
   assert.equal(info.version,lock.packages[dir].version)
   if(!id.startsWith('@'))inside(require.resolve(id))
   record.packages[id]={version:info.version,manifest:digest(dir+'/package.json')}
}
const env={...process.env}
for(const key of Object.keys(env))if(/^(NODE_PATH|NODE_OPTIONS|ESBUILD_BINARY_PATH)$/i.test(key))delete env[key]
for(let [name,args,expected] of [
   ['production/index.html',[],'3132c527131b795465f140a63dd8ae114bb3fd188312f3738cd7919136a6c94a'],
   ['work/lab.html',['--lab'],'e1d44889c410a3161894b715dddd0b3abaedca76eeb147e6882b691f393984f0']
]){
   const r=cp.spawnSync(process.execPath,['--no-global-search-paths','dev/build.cjs',...args],{cwd:root,env,windowsHide:true,encoding:'utf8'})
   assert(!r.error,r.error?.message);assert.equal(r.status,0,r.stderr)
   const sha=digest(name)
   assert.equal(sha,expected,'Not the H35 reference build: '+name)
   record.products[name]={sha,bytes:fs.statSync(name).size}
}
console.log(JSON.stringify(record))
