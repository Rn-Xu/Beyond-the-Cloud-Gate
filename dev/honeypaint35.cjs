'use strict'
// Original brush drawing for the outside of the osmanthus jar.
// Shapes, washes and repeat divisions are all in this file. Chromium
// is used as a local 2D rasteriser. No fonts, network, photos or filters.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const {createHash}=require('node:crypto')
function paint(){
   const W=2048,H=544,S=2,pi=Math.PI,{cos,sin}=Math
   const page=document.createElement('canvas')
   page.width=W*S;page.height=H*S
   const c=page.getContext('2d',{alpha:false})
   c.scale(S,S);c.lineJoin=c.lineCap='round'
   const white='#ffffff',ink='#133363',indigo='#22467e',deep='#102a54',
      mist='#a6c5d5',blue='#4467a1',sky='#82a7c7',cel='#e4f0ef',
      copper='#c07839',gold='#ecae4c',brown='#9c552c',red='#c75937'
   let seed=90125
   const rand=(l=0,h=1)=>l+(h-l)*(seed=(1664525*seed+1013904223)>>>0)/4294967296
   const gradient=(x,y,a,b,...colors)=>{
      const g=c.createLinearGradient(x,y,a,b)
      colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t))
      return g
   }
   function path(s,fill,stroke,t=1.7){
      const p=typeof s==='string'?new Path2D(s):s
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.lineWidth=t;c.strokeStyle=stroke;c.stroke(p)}
   }
   const line=(s,v=ink,w=1.7)=>path(s,null,v,w)
   function dot(x,y,r,color,edge,width=1.5,ry=r){
      const p=new Path2D()
      p.ellipse(x,y,r,ry,0,0,pi*2)
      path(p,color,edge,width)
   }
   function at(x,y,alpha,h,v,fn){
      c.save();c.translate(x,y);c.rotate(alpha);c.scale(h,v);fn();c.restore()
   }
   function star(x,y,r,brush=gold){
      at(x,y,0,r,r,()=>path('M0 -1.34Q.09 -.18 1 0Q.09 .18 0 1.34Q-.09 .18 -1 0Q-.09 -.18 0 -1.34Z',brush))
   }
   function flower(x,y,a,r){
      at(x,y,a,r,r,()=>{
          for(let j=0;j<4;j++)at(0,0,j*1.571,1,1,()=>{
             path('M-.02 .12 Q-.72 -.36 -.401 -.936 Q-.229 -1.153 .018 -1.011 Q.366 -1.19 .438 -.823 Q.604 -.331 -.02 .12Z',gradient(0,-1,0,0,'#ffe695',gold,copper),brown,.071)
             line('M0 -.14 Q.104 -.384 .051 -.686',copper,.052)
          })
          dot(0,0,.171,brown)
          dot(-.07,-.076,.071,white);dot(.182,.114,.086,white)
      })
   }
   function spray(x,y,a,k,mirror=1){
      at(x,y,a,k,mirror*k,()=>{
         // A raised belly and a narrow point on each brush stroke.
         path('M-5 2 C27 -46 76 -32 102 -21 C68 -19 32 16 -5 2Z',gradient(0,0,93,-28,deep,blue,sky),ink,2.02)
         path('M-1 0 Q39 -13 90 -21 Q53 -19 0 2Z',white)
         for(let j=0;j<4;j++)at(j*13+15,-4-j*2.5,0,1-j*.065,1-j*.065,()=>{
            line('M0 0Q1 -6 12 -13M3 1Q9 4 16 1',cel,1.25)
         })
      })
   }
   function osmanthus(x,y,k,d){
      at(x,y,0,k*d,k,()=>{
         path('M-195 157 C-141 114 -84 44 -49 21 C16 -27 67 -17 131 -69 C151 -83 170 -93 206 -96 C169 -88 154 -84 134 -63 Q91 -27 39 -11 Q-28 13 -84 84 C-111 106 -143 117 -177 157L-166 135Z',gradient(-137,114,192,-95,ink,blue,indigo),ink,1.7)
         path('M-71 57 Q-79 -6 -46 -57 Q-61 -7 -59 38ZM40 -16 Q80 4 147 -12 Q98 7 29 -9ZM77 -36 Q40 -85 53 -127 Q47 -83 87 -39Z',indigo)
         line('M-150 128Q-92 70 -40 32M-21 17Q27 -15 67 -27',mist,2)
         for(let [u,v,a,m,j]of [[-83,68,3.56,.88,-1],[-60,28,-2.42,1.02,1],[-61,3,-1.33,.89,-1],[-46,-51,-2.079,.92,1],[-52,-38,-1.073,.79,1],[53,-114,-2.67,.72,1],[53,-92,-.76,.7,-1],[93,-46,-1.24,.866,1],[126,-65,-.746,.97,1],[148,-10,-.044,.94,-1],[69,-8,.55,.894,-1],[-28,16,1.11,.975,1],[-85,82,1.22,.776,-1],[-123,116,.03,.78,-1]])spray(u,v,a,m,j)
         for(let [u,v,a] of [[-16,-49,.83],[2,-71,.89],[13,-42,.71],[30,-62,.56],[105,-83,.66],[180,-70,.75],[164,-45,.5],[-62,96,.77],[-33,119,.574],[-99,-52,.62],[-107,-81,.82],[12,46,.8],[38,31,.65]]){
            flower(u,v,rand(.04,1.7),a*19.4)
            for(let j=0;j<4;j++)dot(u+rand(13,27)*cos(j*1.79),v+rand(14,25)*sin(j*1.79),rand(1.66,3.19),rand()<.5?copper:gold)
         }
         for(let k=0;k<6;k++)dot(rand(104,168),rand(24,54),rand(.9,2.2),blue)
      })
   }
   function clouds(x,y,k,d,color=indigo){
      at(x,y,0,k*d,k,()=>{
         path('M-117 5 C-46 5 -56 -19 -17 -20 C-12 -42 32 -42 38 -17 C52 -25 68 -10 66 -1 C79 -3 86 0 96 1 C56 7 40 -3 55 -11 C44 -17 33 -4 32 -2 C29 -38 -9 -34 -7 -11 C-14 -12 -27 -12 -36 -8 C-24 -6 -24 3 -46 4Z',color)
         line('M-8 -14C-4 -30 24 -28 24 -8C24 14 -8 12 -5 -1C-2 -10 11 -9 9 0M-79 13L37 13M23 19H60M-28 23H0',color,2.16)
      })
   }
   function moon(x,y,r){
      at(x,y,0,r,r,()=>{
         dot(0,0,1,gradient(-.3,-1,0,.85,'#f5d293','#f8e1b6','#fffaf1'),copper,.025)
         dot(0,0,.923,null,white,.024)
         path('M-.786 -.397 Q-.797 -.163 -.634 -.115 Q-.798 -.11 -.833 .086 Q-.953 -.132 -.786 -.397Z',gold)
      })
   }
   c.fillStyle=white;c.fillRect(0,0,W,H)
   // Repeating ripples at the lower edge. Both hip and shoulder are
   // interruptions in the painted field, leaving bare white beside a band.
   for(let i=-1;i<9;i++)at(256*i,448,0,1,1,()=>{
      path('M0 2 C39 4 79 -95 104 -56 Q107 -46 82 -48 C83 -32 148 -12 256 2 L256 28H0Z',gradient(96,-58,96,26,blue,sky,cel))
      line('M-27 -3C38 19 75 -87 104 -64 C125 -48 97 -34 92 -49 M64 -11 Q88 -19 119 -2 Q138 6 164 7M53 2C93 -18 113 11 145 12 M49 14Q67 2 108 14',ink,2.6)
      line('M49 -6C96 -56 94 -2 184 -5M80 -29Q88 -28 111 -12M46 3L24 12',white,2.83)
      line('M115 -19Q144 -4 186 -24Q210 -36 243 -19M170 -9L221 -9',sky,2)
      for(let [x,y]of [[71,-62],[123,-60],[129,-48],[63,-53]])dot(x,y,3.2,gold)
   })
   // Four-sided continuity. The two flowering branches bridge the pictures.
   osmanthus(503,272,1.07,1)
   osmanthus(1543,260,.969,-1)
   clouds(433,105,.495,1)
   clouds(1441,106,.622,-1)
   clouds(1613,374,.563,1,blue)
   clouds(590,374,.566,-1,blue)
   // The hare leaps beneath the autumn moon, looking up at a falling blossom.
   at(1024,271,-.026,1.016,1.016,()=>{
      moon(56,-58,97)
      clouds(168,-41,.856,-1,sky);clouds(-134,-89,.684,1,blue)
      clouds(33,74,.882,-1,indigo)
      clouds(-149,96,.646,1,sky)
      for(let [x,y,k] of [[-211,-24,11],[-128,-133,7],[-91,46,7],[198,-92,12],[184,18,8],[-181,37,6]])star(x,y,k)
      at(0,10,-.159,1.018,1.018,()=>{
         // Rear feet, bent and stretched; tail before the far haunch.
         const pale=gradient(0,-55,9,86,white,white,cel,sky)
         path('M-42 -24Q-113 -23 -127 10Q-148 20 -183 20C-196 20 -210 33 -186 38Q-166 37 -143 33C-115 33 -112 37 -94 35Q-56 26 -23 13Z',mist,ink,3.2)
         path('M-94 -5C-141 4 -150 -52 -111 -47Q-76 -57 -69 -24Z',pale,indigo,3.4)
         line('M-119 -41Q-135 -35 -122 -26M-127 -12Q-117 -6 -111 -11',blue,2.1)
         path('M80 -2Q104 -3 124 3Q141 6 155 2Q168 0 164 10C151 24 140 19 120 16Q83 10 63 20Z',mist,ink,3.4)
         path('M83 -34 Q57 -88 0 -120 C-20 -132 -19 -106 2 -90 C24 -75 38 -51 67 -37Z',cel,ink,3.3)
         path('M67 -47 Q42 -84 -3 -114Q22 -96 30 -75Z',blue)
         path('M-71 22 C-111 13 -111 -37 -73 -47 C-28 -73 12 -23 48 -50 Q67 -80 92 -68 C112 -63 112 -49 124 -44 Q136 -40 125 -32 C122 -17 100 -12 88 -10 Q82 7 58 19 Q19 46 -33 22 Q-45 49 -89 55 Q-97 54 -128 68 C-149 78 -155 64 -141 55 C-119 43 -96 36 -77 25Z',pale,ink,3.7)
         path('M78 -61 C49 -82 26 -77 -31 -95 C-64 -104 -51 -82 -29 -73 Q6 -61 45 -58 L57 -50',white,ink,3.4)
         path('M61 -61 Q49 -74 4 -80 Q-22 -86 -38 -90 Q-19 -74 61 -61Z',gradient(-41,-89,64,-61,blue,sky,indigo))
         line('M67 -49Q45 -39 63 -27M50 -39Q37 -31 52 -22M93 -17Q100 -31 91 -38',blue,1.7)
         path('M43 -2 Q51 -3 65 2 Q99 17 124 23 Q148 25 134 35 C122 43 90 28 54 29 Q22 29 23 10',pale,ink,3.3)
         line('M123 31Q131 32 131 35M116 33Q121 34 123 37M-144 62L-138 60M-140 68L-134 65',ink,1.72)
         path('M-35 26 Q-14 -11 -42 -19 Q-25 -11 -34 7 Q-42 19 -51 31 Q-39 26 -35 26Z',indigo)
         line('M-79 -37Q-49 -47 -39 -34M-41 9L-54 23M-62 41L-102 50M-8 9Q1 21 13 20M-107 42L-122 49',blue,1.7)
         line('M-75 -33Q-62 -40 -55 -35M-8 5L1 11M0 1L6 7M-34 18L-48 35M-74 32Q-84 37 -91 39',sky,2.36)
         path('M85 -41 Q85 -55 101 -54Q103 -42 85 -41Z',deep,deep,2.67)
         dot(97,-51,2.85,white)
         line('M81 -54Q86 -60 94 -59M121 -31Q113 -28 111 -34M108 -38L148 -43M110 -36L142 -31',ink,1.9)
         dot(126,-40,4.49,red,ink,1.3)
         // A silk collar and one small bell.
         path('M48 -46 Q51 -15 88 -6 L83 1 Q38 -11 42 -43Z',gradient(41,-43,80,1,brown,gold,copper),brown,1.76)
         dot(77,5,7.14,gold,brown,1.6);dot(78,9,2.63,brown)
         dot(74,2,2.09,white)
         line('M45 -34Q9 -71 -48 -53Q-78 -46 -106 -73M45 -37Q1 -59 -69 -54',copper,3.37)
      })
      flower(160,-94,.23,15.717)
      flower(153,-125,-.368,7.86)
      flower(200,48,1.41,14.71)
      // Red seal hidden just above the blue wave curl.
      at(219,73,.08,.92,.92,()=>{
         path('M-14 -18L14 -18L14 17L-14 17Z',red)
         line('M-10 -3H-3V-12H-9V11M2 -12H10V8H7M2 -12V13',white,2)
      })
   })
   // On the far side, the sea is upside down. The whale leaves a
   // falling arc of bubbles and carries the same five stars into the air.
   for(let x0 of [0,W])at(x0,248,.028,1,1,()=>{
      seed=94870 // identical stipple where the two ends meet
      moon(-49,-43,98)
      clouds(-184,32,.76,1);clouds(186,-109,.932,-1,blue)
      clouds(72,99,1.24,1,sky);clouds(-184,106,.68,1,sky)
      for(let [d,x,y]of [[1,-60,39],[-1,56,-2]])at(x,y,0,1,d,()=>{
         line('M-7 -16Q-37 -34 -52 -21M-17 -9Q-44 -18 -52 -7',sky,2.3)
      })
      at(7,0,.213,1.108,1.108,()=>{
         path('M-24 8 C15 -4 -1 -63 70 -105 C37 -67 84 -19 25 5Z',blue,ink,3)
         path('M-49 11 C-7 61 45 69 91 27 C103 16 114 -8 130 -16 C138 -50 158 -71 198 -63 Q152 -57 166 -28 139 -13 Q184 -14 203 29 C141 12 151 39 126 -1 C82 31 65 76 -17 69 Q-60 67 -49 11Z',gradient(68,-61,82,64,sky,indigo,deep),ink,2.92)
         path('M-148 -5 C-139 -47 -45 -77 35 -12 C63 8 57 33 105 5 C56 99 -149 68 -148 -5Z',gradient(0,-49,0,67,indigo,blue,sky),ink,3.4)
         path('M-144 -4 C-82 -3 -76 16 -14 28 Q44 44 89 19 Q40 75 -80 46 Q-132 32 -144 -4Z',cel)
         for(let j=0;j<5;j++)at(0,0,0,1,1,()=>{
            line('M'+(-141+4*j)+' '+(-1+5*j)+' Q'+(-85-10*j)+' '+(5+5*j)+' '+(-42-8*j)+' '+(29+3*j),blue,2.08)
         })
         path('M-42 12 Q34 12 91 123 Q48 93 14 91 Q-33 85 -42 12Z',gradient(-37,27,57,109,deep,blue,sky),ink,3.2)
         line('M-30 29Q-4 57 59 96M-20 29Q22 62 62 98M-35 42Q-24 78 27 87M-16 6Q18 24 65 23',white,2.66)
         line('M-30 20Q33 54 79 110M45 41Q91 39 110 4M49 -72Q34 -50 37 -27',gold,2.68)
         dot(-96,-14,7.16,deep,gold,2.8);dot(-98,-16,2.16,white)
         line('M-124 -19Q-106 -38 -78 -35M-74 -32Q-63 -34 -11 -17M-71 -24L-62 -22',cel,2.1)
         for(let i=0;i<16;i++)dot(rand(-52,9),rand(-12,8),rand(1.28,3.192),rand()<.7?gold:cel)
      })
      for(let i=0;i<5;i++)star(-143+49*i,-128+44*(i%2)-.038*i,8.2+4*(i%2),i%2?gold:indigo)
      for(let i=0;i<8;i++)dot(-144-38*sin(i*.38),-37-8*i,1.1+4*rand(),null,blue,1.76)
      star(-210,-94,9.76);star(227,27,12)
   })
   // Outer border, with twin tooth lines and one irregular stroke per turn.
   for(let i=0;i<32;i++)at(64*i,40,0,1,1,()=>{
      path('M0 0 Q14 -7 32 13 Q49 -7 64 0 L64 9 Q40 9 32 26 Q22 6 0 9Z',indigo)
      line('M0 15Q18 12 32 34Q48 13 64 15',blue,2.5)
      dot(4,26,3.65,copper)
      path('M0 454Q21 461 32 443Q46 464 64 454V464H0Z',blue)
   })
   for(let [y,t,h]of [[24,4.2,ink],[32,1.7,copper],[468,3,ink],[478,1.9,copper],[512,4.4,indigo],[522,1.55,indigo]])
      line('M0 '+y+'H2048',h,t)
   const dest=document.createElement('canvas')
   dest.width=W;dest.height=H
   const d=dest.getContext('2d')
   d.imageSmoothingQuality='high';d.drawImage(page,0,0,W,H)
   const frame=d.getImageData(0,0,W,H),pix=frame.data
   for(let i=0;i<W*H;i++){
      let j=i*4
      if(pix[j]>248&&pix[j+2]>248)continue
      const t=1+.029*sin(.591*(i%W)+.713*Math.floor(i/W))+.043*rand(-1,1)
      for(let k=0;k<3;k++)pix[j+k]=Math.min(255,Math.max(0,Math.round((pix[j+k]*t)/2)*2))
   }
   d.putImageData(frame,0,0)
   return dest.toDataURL('image/png').split(',')[1]
}
async function build(){
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true,args:['--disable-gpu']})
 try{
    const q=await browser.newPage(),bytes=Buffer.from(await q.evaluate(paint),'base64')
    const dst=path.resolve('assets/guihua35.png')
    console.log(browser.version(),dst,bytes.length,createHash('sha256').update(bytes).digest('hex'))
    fs.writeFileSync(dst,bytes)
 }finally{await browser.close()}
}
build().catch(e=>{console.error(e);process.exitCode=1})
