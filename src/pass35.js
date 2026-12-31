// Three ink washes in the opening screen. Distant bluffs and the path
// between halls are tied to the same continuous ridge curves.
export function mountainWash(root){
 const map=root.querySelector('.panorama')
 const {PI,sin,cos,abs,pow}=Math
 let seed=876
 const noise=()=>((seed=seed*48271%2147483647)/2147483647)
 // Summit, elevation and two unequal shoulders for each crag.
 const profiles=[
    [[0,172,66,61],[109,198,88,36],[186,139,25,38],[242,276,45,34],[307,201,26,48],[385,119,41,101],[488,141,35,70],[576,102,33,48],[671,95,30,48],[753,63,45,52],
     [873,59,46,56],[915,91,28,25],[996,137,17,49],[1043,123,35,37],[1144,193,45,33],[1206,161,38,38],[1298,225,37,60],[1374,159,70,27],[1489,232,84,39],[1583,134,30,74]],
    [[32,243,102,67],[139,99,81,41],[213,149,62,39],[354,214,61,28],[411,135,36,71],[505,74,95,48],[580,77,52,62],[626,114,31,44],[716,51,38,103],[805,35,60,41],
     [892,54,15,83],[960,70,29,54],[1044,77,57,17],[1114,126,28,34],[1174,76,60,37],[1234,155,43,80],[1404,207,47,62],[1465,138,88,36],[1575,202,88,75]],
    [[5,169,72,37],[93,134,91,104],[188,100,27,71],[327,170,37,35],[407,69,66,56],[555,57,51,91],[703,19,41,114],[835,26,80,39],[908,31,69,90],
     [1040,79,54,27],[1152,63,77,105],[1327,114,45,61],[1506,130,57,116],[1610,143,71,83]]
 ]
 function curve(k,x){
    let y=0
    for(let [t,r,l,h] of profiles[k]){
       const u=abs(x-t)/(x<t?l:h)
       y=Math.max(y,r/(1+u*u*(1.12+.13*sin(x*.16)+.26*sin(x*.084+k))))
    }
    const relief=.36+y/369
    const f=3.22*sin(x*.43+k)+5.17*sin(x*.134-2*k)+10.01*sin(x*.069+k)+2.41*sin(x*1.21)+1.62*sin(x*1.559+3*k)
    return Math.round((326-y-relief*f)*10)/10
 }
 function pine(X,Y,s,d=1){
    return '<use href="#pin35" transform="translate('+X+' '+Y+') scale('+(s*d).toFixed(2)+' '+s.toFixed(2)+')"/>'
 }
 function hillside(k){
    let prev=-6,path='M-6 332',marks='',trees=''
    const towers=k===1?[213,626,1404]:k===2?[327,1327]:[]
    for(let x=-4;x<=1604;x+=2){
       let y=curve(k,x)
       path+='L'+x+' '+y
       if(y>286||k===0)continue
       if(x>prev+4&&noise()<.092&&!towers.some(n=>abs(x-n)<22)){
          const s=(k===2?.52:.24)+noise()*(k===2?.54:.41)
          trees+=pine(x,y+4,s,x<800?-1:1)
          prev=x
       }
       if(noise()<.154){
          const l=Math.round(noise()*(322-y)*.85)
          marks+='M'+x+' '+(y+2).toFixed(1)+'l-3 '+l+' 5 -'+Math.round(l*.66)
       }
    }
    path+='V332Z'
    let eaves=''
    for(let [i,x] of towers.entries()){
       const y=curve(k,x),s=[.92,1.12,1.31][k]*(x===626||x===213?.75:1)
       eaves+='<g transform="translate('+x+' '+(y+2)+') scale('+s+')">'
       eaves+='<path d="M-21 0 h42 l3 4 -4 2 -2 7 -5 -6 -10 2 -7 10 -10 -9 -10 -4Z" fill="'+(k===1?'#22545b':'#14383d')+'" stroke="none"/>'
       for(let j=0;j<(x===1404?3:x===327||x===626?2:1);j++){
          const g=1-j*.145
          eaves+='<use href="#eave35" transform="translate(0 '+(-j*17)+') scale('+g+')"/>'
       }
       eaves+='</g>'
    }
    return '<g opacity="'+[.39,.79,.96][k]+'"><path d="'+path+'" fill="url(#range35'+k+')" stroke="'+['#407071','#548178','#709485'][k]+'" stroke-width=".79"/><path d="'+marks+'" fill="none" stroke="#93ad83" opacity=".133" stroke-width=".711"/>'+trees+eaves+'</g>'
 }
 map.insertAdjacentHTML('afterbegin',`<defs>
 <linearGradient id="range350" x2="0%" y2="100%"><stop stop-color="#458384"/><stop offset=".84" stop-color="#76968d" stop-opacity=".19"/></linearGradient>
 <linearGradient id="range351" x2="0%" y2="100%"><stop stop-color="#22545b"/><stop offset=".62" stop-color="#21414b"/><stop offset="1" stop-color="#7c9e8b" stop-opacity=".2"/></linearGradient>
 <linearGradient id="range352" x2="0%" y2="100%"><stop stop-color="#123840"/><stop offset="1" stop-color="#071d28"/></linearGradient>
 <g id="eave35" fill="#0b2c33" stroke="#c3ac76" stroke-width=".86">
   <path d="M-17 0v-16h34V0M-23-1h46M-22-3h44M-13-12v10M13-12v10"/>
   <path d="M-27-20 Q-10-15 0-31 Q10-15 27-20 Q21-15 17-13H-17 Q-21-15-27-20ZM0-30v-8M-24-17v4M24-17v4"/>
   <path stroke="#efd897" stroke-width="1.8" d="M-9-10v5M-6-10v5M-3-10v5M3-10v5M6-10v5M9-10v5"/>
 </g>
 <g id="pin35" stroke="#2b4d49" fill="#0c292d" stroke-width=".8">
   <path d="M-2 1 -1-8 -5-14 -4-21 1-29 -1-21 -1-20 5-24 -1-17 -1-13 1-13 10-18 -1-10 1-6 1 1Z"/>
   <path d="M-20-17l3-3 6-1 3-3 8 3 4 5-9-1-1 2ZM-10-25l5-3 4-4 8 2 6 4-7 1-4 2ZM-1-12l8-6 4-1 7 4 3 3-11-1-3 2Z"/>
 </g>
 </defs>`)
 map.insertAdjacentHTML('beforeend',profiles.map((_,i)=>hillside(i)).join('')+
 `<g stroke="#ffe5a8" stroke-width=".77" opacity=".46">
   <use href="#cloudline" x="400" y="221"/><use href="#cloudline" x="74" y="178"/><use href="#cloudline" x="886" y="271"/>
   <use href="#cloudline" x="584" y="256"/><use href="#cloudline" x="1288" y="183"/><use href="#cloudline" x="1083" y="259"/>
 </g>`)
}
