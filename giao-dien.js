'use strict';
const drawings={
 bookmark:'<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4Z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 check:'<path d="m4 13 5 5 11-12"/>',
 man:'<circle cx="9" cy="15" r="6.2"/><path d="M14 10 21 3m-6 0h6v6"/>',
 woman:'<circle cx="12" cy="8.5" r="6.2"/><path d="M12 15v7m-4-3h8"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.7 7.3-2.85 6.55-6.55 2.85 2.85-6.55z"/><circle cx="12" cy="12" r=".7" fill="currentColor"/>',
 home:'<path d="M2 11 12 2l10 9M5 10v10h14V10M9.5 20v-7h5v7"/>',
 love:'<path d="M12 21C8 17 2 13 2 7a5.5 5.5 0 0 1 10-2 5.5 5.5 0 0 1 10 2c0 6-6 10-10 14Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18M8 15h2m3 0h3"/>',
 edit:'<path d="m3 17 14-14a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L7 21l-5 1ZM15 5l4 4"/>',
 print:'<path d="M6 8V3h12v5M6 18H3V8h18v10h-3m-12-4h12v8H6zm11-3h1"/>',
 delete:'<path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2m0-16-2 2M6 18l-2 2"/>',
 moon:'<path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/>'
};
const icon=(key,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[key]}</svg>`;
const seal=`<svg class="seal" viewBox="0 0 27 35" aria-hidden="true"><rect x="1" y="1" width="25" height="33" rx="4" fill="#b4442c"/><g fill="none" stroke="#ffefcf" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="20" height="28" rx="2"/><path d="M8 8h3l-2 4h3l-3 5v10m-2-8 2-3 3 4M14 8h7m-6 3h5v4h-5zm-1 7h7v9h-7zm0 4.5h7m-3.5-4.5v9"/></g></svg>`;
const ornament=`<svg viewBox="0 0 100 18" class="ornament" aria-hidden="true"><path d="M0 9h14l7-6 7 6-7 6-7-6m7-6 6 6 6-6 6 6-6 6-6-6m12 0h56" fill="none" stroke="currentColor"/><circle fill="currentColor" cx="97" cy="9" r="2"/></svg>`;
// La bàn bát quái Hậu thiên. Bắc ở trên, góc tăng theo chiều kim đồng hồ.
function wheel(active=null){
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const ring=(r,fill='none',stroke='none',w=1)=>`<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const rot=(a,svg)=>`<g transform="rotate(${a})">${svg}</g>`;
 const line=(from,to,w=1,c='#a78041')=>`<path d="M0 -${from} V-${to}" stroke="${c}" stroke-width="${w}"/>`;
 const letter=(txt,y,s,c,flip=false)=>`<text transform="translate(0,-${y}) rotate(${flip?180:0})" dy=".35em" font-size="${s}" fill="${c}">${txt}</text>`;
 const gold='#eacd88',dark='#143d36',red='#ac3925',pale='#fff1ce';
 const oct=['Khảm','Cấn','Chấn','Tốn','Ly','Khôn','Đoài','Càn'];
 const names=['BẮC','ĐÔNG BẮC','ĐÔNG','ĐÔNG NAM','NAM','TÂY NAM','TÂY','TÂY BẮC'];
 const trigrams=['010','100','001','110','101','000','011','111'];
 const hills='Tý Quý Sửu Cấn Dần Giáp Mão Ất Thìn Tốn Tỵ Bính Ngọ Đinh Mùi Khôn Thân Canh Dậu Tân Tuất Càn Hợi Nhâm'.split(' ');
 const selected=active===null?-1:PT.dirIndex(active);
 return `<svg aria-hidden="true" class="wheel" viewBox="-264 -264 528 528" xmlns="http://www.w3.org/2000/svg" font-family="Lora,Georgia,serif" font-weight="600" text-anchor="middle">
 <defs>
 <linearGradient id="brass" x1="0%" x2="100%" y1="0%" y2="90%"><stop stop-color="#805c2b"/><stop offset=".19" stop-color="#ffedaf"/><stop offset=".4" stop-color="#956328"/><stop offset=".65" stop-color="#ffe6a1"/><stop offset=".9" stop-color="#ac7634"/><stop offset="1" stop-color="#fff0c3"/></linearGradient>
 <radialGradient id="jade" cx=".4" cy=".23" r=".86"><stop stop-color="#296452"/><stop offset=".75" stop-color="#113d34"/><stop offset="1" stop-color="#072e27"/></radialGradient>
 <radialGradient id="silk"><stop stop-color="#fffbed"/><stop offset=".9" stop-color="#f9eac5"/><stop offset="1" stop-color="#e7ca91"/></radialGradient></defs>
 ${ring(256,'url(#brass)','#705327',1)}${ring(251,'url(#jade)','#443b1f',1)}
 ${ring(247,'none',gold,1.4)}${ring(241,'none',gold,.6)}
 ${rep(180,i=>rot(i*2,line(240,i%5?234:228,i%5?.8:1.8,gold)))}
 ${ring(226,'none',gold,.8)}${ring(195,'url(#brass)',gold)}
 ${rep(8,i=>rot(45*i,rot(22.5,line(195,227,.8,gold))+
  (selected===i?'<path d="M-85-208A225 225 0 0 1 85 -208L74-181A196 196 0 0 0-74-181Z" fill="#a84027"/>':'')+
  letter(names[i],211,i%2?14:17,i===selected?pale:gold,i>=3&&i<=5)+
  (i%2?'':`<path d="m0-250 7 20-7-3-7 3Z" fill="${i===0?'#cf4829':gold}" stroke="${pale}" stroke-width=".8"/>`)))}
 ${ring(191,'url(#silk)',dark)}${ring(186,'none','#966d2a',.85)}${ring(153,'none','#805626',1)}
 ${rep(24,i=>rot(i*15,rot(7.5,line(153,186,.8,'#916326'))+letter(hills[i],170,16,i%3===0?red:dark,i>6&&i<18)))}
 ${ring(148,'url(#jade)','#735625',1.2)}${ring(144,'none',gold)}${ring(91,'none',gold)}
 ${rep(8,i=>rot(i*45,rot(22.5,line(91,144,1,gold))+
  rep(3,j=>`<path d="M-21 -${133-9*j}${trigrams[i][j]==='1'?'h42':'h17m8 0h17'}" stroke="${pale}" stroke-width="5.3"/>`)+
  letter(oct[i],101,14.5,gold,i>2&&i<6)))}
 ${ring(87,'url(#brass)',gold)}${ring(82,'url(#silk)',dark)}
 ${rep(64,i=>rot(i*5.625,line(81,i%2?76:71,.9,'#a87936')))}
 ${ring(68,'url(#jade)','#85632a',1.5)}${ring(63,'none',gold)}
 ${rot(-27,`<path d="M0-61A61 61 0 0 1 0 61a30.5 30.5 0 0 1 0-61 30.5 30.5 0 0 0 0-61" fill="#fdf3d6"/><circle cy="-30.5" r="8" fill="#fdf3d6"/><circle cy="30.5" r="8" fill="${dark}"/>`)}
 ${active===null?'':rot(active,'<path d="M0-259 11-230 0-233-11-230Z" fill="#ef5436" stroke="white" stroke-width="2"/>')}
 </svg>`;
}
