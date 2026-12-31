// Two original papercuts on one piece of silk. In use the paper wraps
// around four lobes of a 3D lamp. Broad seams sit underneath the ribs.
import {PI,tau,sin,cos,canvasMap,rng} from './base'
export function fairSilk(w){
 const dim=w.compact?512:832
 const cloth=canvasMap(2*dim,dim,c=>{
    const amber='#f7a443',shade='#702316',umber='#4f191a',scarlet='#aa3418',light='#fff1bb'
    const path=(s,col,stroke=0)=>{
       const p=new Path2D(s)
       if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke(p)}
       else{c.fillStyle=col;c.fill(p)}
    }
    function oval(x,y,a,b,angle,col){
       c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=col;c.fill()
    }
    function petal(x,y,r,a){
       for(let i=0;i<5;i++){
          const u=i*tau/5+a
          oval(x+r*.48*sin(u),y+r*.48*cos(u),.395*r,.563*r,-u,scarlet)
       }
       oval(x,y,r*.203,r*.21,0,light)
       for(let i=0;i<5;i++)oval(x+r*.439*sin(i*tau/5+a),y+r*.439*cos(i*tau/5+a),r*.047,r*.056,0,amber)
    }
    function cloud(x,y,r,flip,col){
       c.save()
       c.translate(x,y);c.scale(r*flip,r)
       path('M-63 12 Q-31 9 -22 0 Q-9 -15 6 -9 C16 -35 55 -32 61 -13 Q94 -23 106 2 Q126 4 145 13 Z',col)
       path('M-27 8 Q-14 -2 14 -2 C31 -42 68 6 36 1 M72 -3 Q82 -11 93 2',light,2.4)
       c.restore()
    }
    function branch(){
       path('M -4 90 Q14 114 34 118 L75 146 L97 145 L121 163 L162 172 L170 196 L189 209 L169 201 L155 179 L114 170 L97 151 L66 151 L-3 126Z',umber)
       path('M138 174 Q160 164 162 141 L181 115 M152 164 Q150 149 132 132 M92 149 Q99 129 92 101 M101 146 Q105 124 119 113 M50 136 Q72 168 61 197 L75 220',shade,4.7)
       for(let [x,y,a]of [[159,151,.8],[85,158,-1.23],[73,181,-.8],[140,179,-.98],[175,131,.71],[95,132,.87],[65,131,-.91]]){
          oval(x,y,4.2,16.1,a,shade)
       }
       for(let [x,y,r]of [[116,163,17],[162,150,14],[179,116,12],[90,113,10],[72,213,10],[63,167,18],[156,178,8],[191,210,9],[100,183,7],[133,126,9]])petal(x,y,r,x*.085)
    }
    function rabbit(){
       oval(238,219,105,105,0,light)
       oval(238,219,101,101,0,'#ffd776')
       oval(244,221,97,97,0,'#fff7c8')
       cloud(344,175,.468,-1,'#f3ab45')
       cloud(198,270,.597,-1,'#f7b052')
       branch()
       // The tips of the ears and paws open the two sides of the silhouette.
       path('M100 361 C122 345 110 306 160 290 Q177 256 214 261 C192 239 154 226 150 201 C157 174 226 226 231 257 C209 208 185 180 199 157 C220 134 253 225 245 258 Q272 255 285 282 Q301 292 286 303 Q282 313 263 311 L245 321 Q249 344 281 337 Q304 330 318 342 Q327 351 307 356 L258 366 Q251 389 210 393 Q158 406 148 391 L96 414 Q73 417 90 395 L118 371 Q96 385 83 371 Q65 348 91 342 Q110 337 115 353Z',umber)
       path('M228 351 Q206 368 224 383 Q256 400 237 405 Q182 405 177 378 Q171 355 198 346Z',umber)
       path('M212 255 Q199 231 166 209 Q178 230 212 255 M240 247 Q232 196 202 169 Q213 205 240 247',amber)
       path('M123 373 Q172 351 173 382 Q170 395 160 394 M187 299 Q206 274 231 279 M233 321 Q245 327 250 345 M212 342 Q172 358 192 380 L209 388',amber,3.3)
       oval(259,281,8,7,-.16,light);oval(261,281,4,5,0,shade)
       path('M263 298 Q286 292 303 288 M268 296 Q295 297 304 304 M260 300 Q277 310 293 320',shade,1.8)
       path('M224 294 Q218 311 248 323 L252 316 Q233 311 231 288Z',scarlet)
       path('M224 299 C179 263 161 305 127 283 Q130 304 152 303 Q127 306 119 286 Q120 335 184 304 Q200 292 221 307Z',scarlet)
       petal(227,310,10,.2);petal(304,254,12,.5);petal(331,218,7,.7)
       for(let i=0;i<4;i++)oval(315+17*sin(i*4),265+i*14,2,5,.38*i,scarlet)
    }
    function crane(){
       oval(155,193,89,89,0,'#ffed9b')
       oval(155,193,84,84,0,'#da5522')
       oval(155,191,79,80,0,'#e86625')
       for(let i=0;i<18;i++){
          let a=i*tau/18
          oval(155+98*sin(a),193+98*cos(a),1.7,5.9,-a,scarlet)
       }
       cloud(55,177,.57,1,'#ffe494')
       cloud(231,135,.486,1,'#e68430')
       cloud(303,254,.65,-1,'#ffe597')
       c.save()
       c.translate(407,-12);c.scale(-.67,.79);branch()
       c.restore()
       // A red-crowned crane over a shoal. Vary vane lengths on the tips.
       path('M180 323 C149 355 135 398 102 405 L69 408 L120 391 L140 339 M230 328 Q212 372 226 407 L258 413 L211 410 L206 370 L215 337Z',umber)
       path('M101 407 L88 414 M228 406 L245 417',shade,3)
       path('M232 335 Q223 298 256 258 C299 212 304 163 264 162 Q252 166 237 178 L188 178 L237 189 Q274 164 271 190 C275 222 206 241 192 291 Q181 315 176 329Z',umber)
       path('M215 299 Q214 270 253 241 Q296 205 276 178',light,3)
       oval(258,168,11,6,-.46,scarlet);oval(250,176,3.6,3.6,0,light)
       path('M241 304 Q202 276 174 271 Q124 273 72 324 L114 313 L80 335 L126 324 L88 348 L120 347 L100 360 Q166 355 195 344 Q250 350 241 304Z',umber)
       path('M190 317 Q187 268 136 245 Q88 225 59 193 Q65 241 104 249 L68 241 Q73 266 116 270 L81 266 Q98 291 128 290 L108 294 Q123 315 190 317Z',shade)
       path('M199 311 Q148 312 110 277 Q129 292 147 290 Q113 282 99 260 L142 275 Q104 255 95 242 Q170 264 199 311Z',light)
       path('M227 327 Q242 305 243 278 C294 283 308 261 357 219 Q353 252 307 278 L351 267 Q329 296 293 300 L333 295 Q314 315 278 317 L302 320 Q248 340 227 327Z',umber)
       path('M237 323 Q261 311 295 278 M229 324 Q260 316 283 309 M179 327 Q143 324 110 341 M151 316 Q133 309 114 321',amber,2.7)
       cloud(286,376,.873,-1,'#e68332')
    }
    function border(){
       for(let d=0;d<2;d++){
          c.save()
          if(d){c.translate(400,540);c.scale(-1,-1)}
          path('M0 0 H400 V76 Q335 53 283 74 Q200 107 117 74 Q65 53 0 76 Z',shade)
          path('M0 67 Q59 45 125 70 Q200 98 275 70 Q341 45 400 67',amber,4)
          path('M0 84 Q59 62 125 86 Q200 114 275 86 Q341 62 400 84',scarlet,2)
          for(let i=0;i<8;i++){
             c.save();c.translate(25+50*i,42+9*cos((i-3.5)*tau/8))
             path('M-23 1 L-8 -11 V7 H5 V-4 H0 V2 H-3 V-10 H11 V8 L21 0',amber,2.4)
             c.restore()
          }
          path('M0 64 L27 79 L21 381 L26 448 L0 494Z',shade)
          path('M13 114 Q13 230 14 316 L12 400',amber,4)
          c.restore()
       }
    }
    for(let d=0;d<2;d++){
       c.save()
       c.translate(d*dim,0);c.scale(dim/400,dim/540)
       c.beginPath();c.rect(0,0,400,540);c.clip()
       c.lineCap='round';c.lineJoin='round'
       const g=c.createRadialGradient(200,255,10,200,244,314)
       g.addColorStop(0,d?'#ffe596':'#ffedac')
       g.addColorStop(.54,d?'#fcac46':'#ffc15f')
       g.addColorStop(.866,'#d66a27')
       g.addColorStop(1,'#913317')
       c.fillStyle=g;c.fillRect(0,0,400,540)
       if(d)crane()
       else rabbit()
       path('M-3 401 Q48 376 104 423 Q138 430 177 412 T267 414 Q341 390 400 351 V520 H0Z','#b24d20')
       path('M-3 434 Q83 389 153 438 Q230 473 320 399 L402 391 V520 H0Z','#732719')
       for(let i=0;i<4;i++){
          c.save();c.translate(14*i,4*i)
          path('M-41 424 Q47 393 131 427 C232 479 299 378 413 398',i%2?amber:light,1.8)
          c.restore()
       }
       cloud(379,425,.549,-1,'#d7822d')
       border()
       const R=rng(d+5217)
       c.globalAlpha=.15
       for(let j=0;j<266;j++){
          c.fillStyle=j%2?'#491713':'#fffaf0'
          c.fillRect(0,j*2.038,400,.26+.59*R())
       }
       for(let j=0;j<212;j++){
          c.fillStyle=j%2?'#5b1d14':'#ffeeda'
          c.fillRect(j*1.925,0,.48+.542*R(),540)
       }
       c.restore()
    }
 })
 cloth.anisotropy=Math.min(w.renderer.capabilities.getMaxAnisotropy(),4)
 return cloth
}
