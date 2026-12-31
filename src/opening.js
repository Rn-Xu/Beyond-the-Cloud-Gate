// A small, compositor-only lesson in the altar gesture. Each chord starts
// at the tip of the preceding one, matching gesture.js (4π/5 per vertex).
// The guide and the loading indicator are intentionally independent.
const jewels=['#91faeb','#ebbb62','#cbd7ff','#caf898','#ff9e63']
const outer=`<defs>
 <linearGradient id="bronze35" x1="0" y1="0" x2=".6" y2="1">
    <stop stop-color="#8e602f"/><stop offset=".18" stop-color="#fff1be"/><stop offset=".52" stop-color="#b28247"/>
    <stop offset=".75" stop-color="#f5cd83"/><stop offset="1" stop-color="#77412c"/>
 </linearGradient>
 <radialGradient id="stone35" cx=".32" cy=".29" r=".81">
    <stop stop-color="#68bda7"/><stop offset=".42" stop-color="#206b67"/><stop offset="1" stop-color="#092c38"/>
 </radialGradient>
 <radialGradient id="lake35" cx=".6" cy=".48" r=".53">
    <stop stop-color="#327571"/><stop offset=".73" stop-color="#185556"/><stop offset=".93" stop-color="#124045"/><stop offset="1" stop-color="#082e38"/>
 </radialGradient>
 <g id="leaf35" stroke="url(#bronze35)" stroke-width="1.6">
    <path fill="#12343b" d="M-55.5-76.39 C-41-87-29-82-18-94 Q-5-107 0-106 Q5-107 18-94 C29-82 41-87 55.5-76.39 L42-55 Q0-86-42-55Z"/>
    <path fill="url(#stone35)" d="M10-86 Q23-88 35-77 Q13-75 10-86Z M-10-86 Q-23-88-35-77 Q-13-75-10-86Z"/>
    <path d="M29-83 C47-93 58-68 43-70 C35-71 39-80 44-76 M-29-83 C-47-93-58-68-43-70 C-35-71-39-80-44-76"/>
    <path d="M0-101 Q17-85 0-77 Q-17-85 0-101Z" fill="#502f21" stroke-width="1.84"/>
    <ellipse cx="0" cy="-88" rx="6.1" ry="7.82" fill="currentColor"/>
    <ellipse cx="-1.83" cy="-91" rx="1.36" ry="2.61" fill="white" stroke="none" opacity=".86" transform="rotate(28 -1.8 -91)"/>
    <path d="M-25-87 Q0-103 25-87" fill="none" stroke="#e9c887" stroke-width=".98" stroke-linecap="round" stroke-dasharray=".1,3.1"/>
 </g>
 <g id="arrow35" stroke="#edc892" stroke-width=".81" fill="#a67742">
    <path d="M0-120 L3-114 L0-108 L-3-114Z"/><circle cy="-114" r="1.1" fill="#fff2c7"/>
 </g>
 <g id="arc35">
    <path d="M0-79 C17-69 34-82 46.44-63.91 C35-61 33-72 27-65 M0-79 C-17-69-34-82-46.44-63.91 C-35-61-33-72-27-65" stroke="#ebc072" stroke-width="1.07"/>
 </g>
 </defs>`
export function starEmblem(root){
 // The moon and stars behind the device are static ink, to avoid
 // repainting a full-window surface during mesh construction.
 const sky=document.createElementNS('http://www.w3.org/2000/svg','svg')
 sky.setAttribute('viewBox','0 0 1600 760')
 sky.setAttribute('preserveAspectRatio','xMidYMid slice')
 sky.setAttribute('class','dipper35')
 sky.setAttribute('aria-hidden','true')
 let seed=391
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 let points=''
 for(let i=0;i<334;i++){
    const x=1600*rand(),y=760*rand()
    if(Math.abs(x-800)<266&&y>89)continue
    const r=.38+Math.pow(rand(),5)*1.47,opacity=.106+.609*rand()
    points+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(2)+'" opacity="'+opacity.toFixed(2)+'"/>'
 }
 let links=''
 for(let band of [
    [[114,214],[211,245],[327,219],[405,242],[412,329],[555,366],[575,252],[405,242]],
    [[1087,183],[1148,96],[1257,164],[1304,129],[1382,191],[1478,155]]
 ]){
    links+='<polyline fill="none" stroke="#b1ceb0" opacity=".21" stroke-width=".9" points="'+band.join(' ')+'"/>'
    for(let [i,[x,y]]of band.entries())links+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3?2:3)+'" opacity=".68"/><circle cx="'+x+'" cy="'+y+'" r="'+(i%3?5.5:10)+'" opacity=".12"/>'
 }
 sky.innerHTML='<g fill="#f6dca3">'+points+links+'</g>'
 root.prepend(sky)
 const bezel=document.createElement('div')
 bezel.className='medallion'
 bezel.setAttribute('aria-hidden','true')
 const b=root.querySelector('.passing')
 const set=(name,delta=0)=>jewels.map((c,i)=>'<use href="#'+name+'35" transform="rotate('+(i*72+delta)+')" style="color:'+c+'"/>').join('')
 bezel.innerHTML=`<svg viewBox="-128 -128 256 256">${outer}
 <circle r="124" stroke="#b5b987" stroke-opacity=".25" stroke-width=".84"/>
 <circle r="114" stroke="#c59055" stroke-opacity=".66" stroke-width="1" stroke-dasharray="1.1,4.87"/>
 ${set('arrow')}${set('arrow',36)}
 <circle r="94.39" fill="url(#lake35)" stroke="url(#bronze35)" stroke-width="3"/>
 ${set('leaf')}${set('arc')}
 <circle r="74" stroke="url(#bronze35)" stroke-width="2.35"/>
 <circle r="70" fill="url(#lake35)" stroke="#f8db9e" stroke-width=".688"/>
 <circle r="53.61" stroke="#bdc9a0" stroke-width=".86" stroke-dasharray=".55 4.71" opacity=".47"/>
 <circle r="33" stroke="#cfc694" stroke-width=".62" opacity=".35"/>
 <path d="M0-57 33.504 46.114-54.209-17.614H54.209L-33.504 46.114Z" stroke="#d7d799" stroke-width="1.4" stroke-dasharray="2.68 3.777" opacity=".78"/>
 ${jewels.map((c,i)=>'<g transform="rotate('+144*i+')"><circle cy="-57" r="5.2" fill="#083c3f" stroke="#ecc581" stroke-width="1.1"/><circle cy="-57" r="2.6" fill="'+c+'" stroke="none"/></g>').join('')}
 </svg>
 <div class="trace35">${jewels.map((c,i)=>'<i style="transform:rotate('+(144*i)+'deg)"><b></b></i>').join('')}</div>`
 b.querySelector('svg').replaceWith(bezel)
}
