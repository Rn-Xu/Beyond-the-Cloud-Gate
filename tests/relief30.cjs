// Validate the actual quantised vertices, independently of the field
// baker. Report fold-through of non-adjacent triangles and bad windings.
'use strict'
const T=require('three'),fs=require('node:fs'),es=require('esbuild')
const unpack=es.buildSync({entryPoints:['./src/relief.js'],platform:'node',format:'cjs',bundle:true,write:false,external:['three'],define:{__DEBUG__:'true'}}).outputFiles[0].text
const m={exports:{}}
Function('module','exports','require',unpack)(m,m.exports,require)
const {relief}=m.exports
const check=require('./meshquality.cjs')
const inspect=name=>check.inspect(name,relief(fs.readFileSync('assets/'+name+'.skin')))
const req=process.argv.slice(2).filter(k=>!k.startsWith('-'))
for(const name of req.length?req:['longHorn','longHornLite'])inspect(name)
