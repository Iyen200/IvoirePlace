// Illustrations des annonces d'exemple (reprises de votre maquette).
function palm(x,y,k=1){
 let leaves='';
 for(let a=0;a<9;a++){let angle=(-170+a*20)*Math.PI/180,dx=Math.cos(angle)*58,dy=Math.sin(angle)*34;
 leaves+='<path d="M0 0 Q'+(dx*.55)+' '+(dy-20)+' '+dx+' '+(dy+9)+' Q'+(dx*.55)+' '+(dy-6)+' 0 0" fill="'+(a%2?'#367455':'#57936a')+'"/>';}
 return '<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-5 92 Q4 42 0 0 L5 0 Q11 45 4 92Z" fill="#826b4b"/>'+leaves+'</g>';
}
function scene(style){
 let wall=['#f1debb','#e8e6da','#f0e3d0','#d4c69b','#b8c8ce'][style],roof=['#405361','#6a7980','#354754','#7f9166','#34536a'][style];
 let id='s'+style;
 let base='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 355" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration du bien"><defs><linearGradient id="sky'+id+'" x2=".25" y2="1"><stop stop-color="#91c4db"/><stop offset="1" stop-color="#e3ecdf"/></linearGradient><linearGradient id="win'+id+'" x2="1" y2="1"><stop stop-color="#abcbd1"/><stop offset=".5" stop-color="#496e7d"/><stop offset="1" stop-color="#294956"/></linearGradient><linearGradient id="grass'+id+'" x2=".4" y2="1"><stop stop-color="#88a774"/><stop offset="1" stop-color="#506d49"/></linearGradient></defs><rect width="600" height="355" fill="url(#sky'+id+')"/><circle cx="477" cy="52" r="27" fill="#f5edc8" opacity=".8"/><path d="M0 159 Q85 103 160 146 T320 142 T475 130 T600 135 V230 H0Z" fill="#789c80"/><path d="M0 176 Q95 131 180 163 T365 155 T600 155 V250 H0Z" fill="#5d876d"/><path d="M0 203 Q120 175 230 200 T430 182 T600 186 V355 H0Z" fill="url(#grass'+id+')"/>';
 if(style===3)return base+'<path d="M0 288 600 216 600 245 0 330Z" fill="#b7aa92"/><path d="M110 220 330 166 503 212 276 275Z" fill="#b7a775" stroke="#e9d7a8" stroke-width="3"/>'+palm(80,135,.8)+palm(540,125,.8)+'</svg>';
 if(style===4)return base+'<path d="M0 285 600 228 600 355 H0Z" fill="#9da7a4"/><ellipse cx="305" cy="285" rx="180" ry="20" fill="#394b4f" opacity=".25"/><path d="M133 243 176 221 220 181 340 176 414 211 462 225 479 255 451 268 158 268Z" fill="#58788a" stroke="#304b5c" stroke-width="3"/><path d="m197 215 34-30 102-5 61 31Z" fill="#345363"/><circle cx="199" cy="261" r="23" fill="#29363b"/><circle cx="416" cy="258" r="23" fill="#29363b"/><circle cx="199" cy="261" r="11" fill="#a6b3b8"/><circle cx="416" cy="258" r="11" fill="#a6b3b8"/></svg>';
 if(style===2){
  let glazing='';
  for(let x of [137,193,251,309])for(let y of [133,199]){
   glazing+='<rect x="'+x+'" y="'+y+'" width="38" height="43" rx="2" fill="#384f59"/><rect x="'+(x+4)+'" y="'+(y+4)+'" width="30" height="35" fill="url(#win'+id+')"/><path d="M'+(x+19)+' '+(y+4)+'v35" stroke="#d7dfd7" stroke-width="2"/>';
  }
  return base+'<path d="M60 278 385 244 537 270 211 316Z" fill="#526d50" opacity=".45"/><path d="M222 263 286 260 344 355 170 355Z" fill="#c5b59b"/>'+palm(45,135,1.15)+palm(528,123,1.05)+
   '<path d="M115 123 364 123 364 265 115 265Z" fill="#efe3cf"/><path d="M364 123 486 94 486 228 364 265Z" fill="#b3b7a5"/>'+
   '<path d="M104 119 228 69 488 91 364 129Z" fill="#50636b"/><path d="M104 119 364 129 364 136 104 127Z" fill="#344b55"/><path d="M364 129 488 91 488 99 364 136Z" fill="#40575f"/>'+glazing+
   '<g fill="url(#win'+id+')" stroke="#43585d" stroke-width="3"><path d="m381 142 34-10v38l-34 11Z"/><path d="m432 126 35-10v37l-35 12Z"/><path d="m381 201 34-10v37l-34 12Z"/><path d="m432 185 35-10v38l-35 12Z"/></g>'+
   '<path d="M109 183 H368 L385 177 385 184 367 192 109 190Z" fill="#b6b2a0"/><path d="M126 174 H357 M126 174 V184 M357 174 V184" fill="none" stroke="#5c7174" stroke-width="2"/>'+
   '<g fill="#537e55"><ellipse cx="107" cy="266" rx="33" ry="11"/><ellipse cx="357" cy="270" rx="32" ry="10"/><ellipse cx="479" cy="240" rx="29" ry="10"/></g></svg>';
 }
 let roofshape=style===1?'<path d="M111 151 358 122 484 153 237 183Z" fill="'+roof+'"/><path d="M111 151 237 183 237 192 111 160Z" fill="#354650"/>':'<path d="M102 168 236 91 373 151 249 189Z" fill="'+roof+'"/><path d="M236 91 359 72 489 131 373 151Z" fill="#536571"/><path d="M102 168 236 91 373 151 365 159 236 106 111 177Z" fill="#334650"/>';
 let front=style===1?'<path d="M115 159 237 183 237 258 115 233Z" fill="'+wall+'"/><path d="M237 183 479 154 479 232 237 258Z" fill="#b9c5c0"/>':'<path d="M115 170 236 105 365 158 365 257 115 257Z" fill="'+wall+'"/><path d="M365 158 478 130 478 226 365 257Z" fill="#c1b9a5"/>';
 let windows='';
 let ws=style===1?[[255,191,46,52],[316,183,46,52],[381,174,46,52],[139,177,37,40]]:[[139,188,44,49],[202,190,37,67],[278,183,51,52]];
 for(let [x,y,w,h] of ws){windows+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="#334955"/><rect x="'+(x+4)+'" y="'+(y+4)+'" width="'+(w-8)+'" height="'+(h-8)+'" fill="url(#win'+id+')"/><path d="M'+(x+w/2)+' '+(y+4)+'v'+(h-8)+'" stroke="#c5d1cc" stroke-width="2"/><path d="M'+(x+5)+' '+(y+h*.7)+'l'+(w*.6)+' '+(-h*.58)+'" stroke="#d6e7e3" stroke-opacity=".28" stroke-width="3"/>'}
 return base+'<path d="M87 260 378 241 510 259 229 301Z" fill="#415b43" opacity=".35"/><path d="M175 265 254 255 325 355 135 355Z" fill="#c0b49e"/>'+palm(53,139,.95)+palm(527,151,.75)+front+roofshape+windows+'<path d="M378 172 410 163 410 209 378 218Z M426 158 458 149 458 195 426 204Z" fill="url(#win'+id+')" stroke="#46545a" stroke-width="4"/><path d="M106 258 367 258 480 227 480 234 368 266 106 266Z" fill="#8e9385"/><g fill="#4c7853"><ellipse cx="99" cy="264" rx="28" ry="9"/><ellipse cx="350" cy="265" rx="22" ry="8"/><ellipse cx="476" cy="237" rx="24" ry="9"/></g><path d="M0 324 Q90 301 145 315 M408 325 Q500 300 600 314" fill="none" stroke="#a1b989" stroke-width="5" opacity=".6"/></svg>';
}
