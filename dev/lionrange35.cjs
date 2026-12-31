'use strict'
// Contract only the single, closed ceramic seat. All other pieces
// (ridge stations, cuffs, ears, etc.) are handled as parametric shells.
const fs=require('fs'),path=require('path'),{reduce}=require('./thin.cjs')
const root=path.resolve(__dirname,'..','assets')
const bytes=fs.readFileSync(path.join(root,'shishi.skin'))
const n=bytes.readUInt32LE(0),m=bytes.readUInt32LE(4)
const p=Float32Array.from({length:3*n},(_,i)=>bytes.readInt16LE(8+10*Math.floor(i/3)+i%3*2)/32000)
const idx=Uint16Array.from({length:m},(_,i)=>bytes.readUInt16LE(8+10*n+2*i))
const levels=reduce(p,idx,[.419,.203],[.892,.812])
const h=Buffer.alloc(8)
h.writeUInt32LE(n);h.writeUInt32LE(levels.length,4)
fs.writeFileSync(path.join(root,'shishi35.skin'),Buffer.concat([h,...levels.map(a=>Buffer.from(a.buffer))]))
