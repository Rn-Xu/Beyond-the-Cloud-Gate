// Compare construction-time plant roots with unpartitioned Three rays.
'use strict'
const assert=require('node:assert/strict'),fs=require('fs')
const mobile=process.argv.includes('--mobile')
require('./browser.cjs')(async p=>{
   const result=await p.evaluate(()=>window.__checkPlanting)
   fs.mkdirSync('work/reports',{recursive:true})
   fs.writeFileSync('work/reports/planting'+(mobile?'-m':'')+'.json',JSON.stringify(result,null,2))
   console.log(result)
   const all=Object.values(result)
   assert.ok(all.length>=3)
   for(const item of all){
      assert(item.n>0&&item.variants===0)
      assert(item.binned<item.plain*.21)
   }
},{width:mobile?393:1440,height:mobile?852:810,mobile,init:()=>{globalThis.__checkPlanting={}}})
