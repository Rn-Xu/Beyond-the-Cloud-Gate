'use strict'
// Only the single public game, on this computer. No directory listing,
// proxy, upload, local file parameters, certificates, browser or OS changes.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),crypto=require('node:crypto')
const addr='127.0.0.1',port=42535
function open(game,listen=port){
 const bytes=fs.readFileSync(game)
 const hash=crypto.createHash('sha256').update(bytes).digest('hex')
 const app=http.createServer((req,res)=>{
   const origin='http://'+addr+':'+app.address().port
   const done=status=>{res.writeHead(status,{'Cache-Control':'no-store','Content-Length':'0'});res.end()}
   if(req.headers.host!==origin.slice(7))return done(403)
   if(req.headers.origin&&req.headers.origin!==origin)return done(403)
   if(req.method!=='GET'&&req.method!=='HEAD')return done(405)
   if(req.url==='/favicon.ico')return done(204)
   if(req.url!=='/'&&req.url!=='/index.html')return done(404)
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8',
     'Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
     'Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"frame-ancestors 'none'",
     'Referrer-Policy':'no-referrer'})
   res.end(req.method==='GET'?bytes:undefined)
 })
 app.requestTimeout=15000;app.headersTimeout=10000;app.keepAliveTimeout=5000
 return new Promise((resolve,reject)=>{
   app.once('error',reject)
   app.listen(listen,addr,()=>{
     const address=app.address()
     const stop=()=>new Promise(done=>{app.close(done);app.closeAllConnections?.()})
     resolve({app,hash,stop,origin:'http://'+addr+':'+address.port})
   })
 })
}
module.exports={open}
if(require.main===module){
 const file=path.basename(__dirname)==='dev'?path.join(__dirname,'..','production','index.html'):path.join(__dirname,'叩天门.html')
 ;(async()=>{
   const server=await open(file)
   console.log('\n叩天门   /   本机 XR   /   H35.2\n')
   console.log('  '+server.origin+'/\n')
   console.log('在这台电脑的浏览器里打开上方地址。进入五曜入剑后选择 VR。')
   console.log('此入口与双击 HTML 分开存档。按 Ctrl+C 关闭。')
   console.log('\nOpen the address on this computer. Press Ctrl+C to stop.\n')
   let closing=false
   const stop=async()=>{if(!closing){closing=true;await server.stop()}}
   process.once('SIGINT',stop)
   process.once('SIGTERM',stop)
 })().catch(err=>{
   console.error(err.code==='EADDRINUSE'?'本机端口已占用。请先检查是否已有本项目在运行。 / Port in use.':'无法启动本地入口，请检查游戏文件。 / Could not start.',err.code||'')
   process.exitCode=1
 })
}
