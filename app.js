'use strict';
const $=(q,p=document)=>p.querySelector(q);
const $$=(q,p=document)=>Array.from(p.querySelectorAll(q));
const app=$('#app'),modal=$('#modal');
$$('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const routes={'ban-menh':'Bản mệnh','huong-nha':'Hướng nhà','hop-tuoi':'Hợp tuổi','lich-am':'Lịch âm','cam-nang':'Cẩm nang'};
const key='an-moc-v1';
const dayLabels=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>[pad(d.day),pad(d.month),d.year].join('/')+(d.leap_month?' (nhuận)':'');
const today=()=>PT.fromUTC(new Date(Date.now()+7*3600000));
const range=(length,fn)=>Array.from({length},(_,i)=>fn(i)).join('');
const displaySex=x=>x==='nu'?'Nữ':'Nam';
const normal=()=>({day:'',month:'',year:'',mode:'duong',leap:false,sex:'nam'});
const emptyState=()=>({'ban-menh':normal(),'huong-nha':{year:'',sex:'nam',degree:0},'hop-tuoi':{first:normal(),second:normal()}});
let formData=emptyState(),route='ban-menh',current=null,viewDate=today(),stored=[],messageTimer;
try { const raw=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(raw)) stored=raw.filter(x=>x&&Object.hasOwn(formData,x.route)&&x.data).slice(0,50); } catch{}
function toast(message){
 const t=$('.toast'); t.hidden=false; t.textContent=message;
 clearTimeout(messageTimer);messageTimer=setTimeout(()=>t.hidden=true,3200);
}
function counter(){ $('#count').textContent=stored.length?' ('+stored.length+')':''; }
function setMenu(show){
 $('#menu').classList.toggle('open',show);const b=$('.menuBtn');
 b.setAttribute('aria-expanded',show);b.setAttribute('aria-label',show?'Đóng danh mục':'Mở danh mục');
 b.innerHTML=icon(show?'close':'menu');
}
function dialog(title,content){
 modal.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2><button data-act="close" class="smallBtn" aria-label="Đóng">${icon('close')}</button></div>${content}`;
 if(!modal.open)modal.showModal(); modal.scrollTop=0;
}
function options(a,b,selected,ph='',step=1) {
 let html=ph?`<option value="">${ph}</option>`:'';
 for(let i=a;step>0?i<=b:i>=b;i+=step)html+=`<option value="${i}" ${i===+selected?'selected':''}>${i}</option>`;
 return html;
}
function years(year,ph='Năm'){
 const top=Math.max(1900,Math.min(2100,today().year));
 return options(top,1900,year,ph,-1)+`<optgroup label="Các năm tiếp theo">${options(top+1,2100,year)}</optgroup>`;
}
function radio(name,value,label,choice,prefix=''){
 return `<label><input type="radio" name="${name}" value="${value}" ${choice===value?'checked':''}><span>${prefix}${label}</span></label>`;
}
function dateField(v,pre='',title='Ngày sinh'){
 const l=v.mode==='am';
 return `<fieldset class="datefield">
 <div class="row"><span class="label">${title}</span><div class="radiolist">
 ${radio(pre+'mode','duong','Dương lịch',v.mode)}${radio(pre+'mode','am','Âm lịch',v.mode)}</div></div>
 <div class="dateboxes">
 <select aria-label="Ngày" name="${pre}day">${options(1,l?30:31,v.day,'Ngày')}</select>
 <select aria-label="Tháng" name="${pre}month">${options(1,12,v.month,'Tháng')}</select>
 <select aria-label="Năm" name="${pre}year">${years(v.year)}</select>
 </div>
 <label class="leap" ${l?'':'hidden'}><input type="checkbox" name="${pre}leap" ${v.leap?'checked':''}>Tháng nhuận</label>
 </fieldset>`;
}
function sexField(v){
 return `<fieldset class="sexfield"><legend>Giới tính</legend><div class="segmented">
 ${radio('sex','nam','Nam',v.sex,icon('man',19))}${radio('sex','nu','Nữ',v.sex,icon('woman',19))}
 </div></fieldset>`;
}
function readField(f,pre=''){
 const get=id=>f.elements.namedItem(pre+id).value;
 return {day:+get('day')||'',month:+get('month')||'',year:+get('year')||'',mode:get('mode'),leap:get('mode')==='am'&&f.elements.namedItem(pre+'leap').checked,sex:f.elements.sex?.value||'nam'};
}
function err(f,e){const node=$('.error',f);node.textContent=e.message;node.hidden=false}
const errorBox='<p class="error" role="alert" hidden></p>';
function cta(text,key='compass'){
 return `${errorBox}<button class="primary full" type="submit">${icon(key,22)}${text}</button>`;
}
const cards=[
 ['huong-nha','Hướng nhà','Xem hướng hợp tuổi','home'],
 ['hop-tuoi','Hợp tuổi','Đối chiếu hai tuổi','love'],
 ['lich-am','Lịch âm','Đổi ngày âm dương','calendar']
];
function more(){
 return `<section class="wrap discover"><h2>Khám phá thêm ${ornament}</h2>
 <div class="cards">${cards.map(([url,title,txt,g],i)=>`<a class="tile tile${i}" href="#${url}"><span class="tileIcon">${icon(g,23)}</span><h3>${title}</h3><p>${txt}</p></a>`).join('')}</div></section>`;
}
function home(){
 const v=formData['ban-menh'];
 return `<section class="hero"><div class="wrap heroGrid">
 <div class="heroText">
 <h1>Tra cứu bản mệnh${seal}</h1>
 <p class="intro">Khám phá ngũ hành, cung mệnh, màu sắc và hướng hợp với bạn theo ngày sinh.</p>
 <form id="birth">${dateField(v)}${sexField(v)}${cta('Xem bản mệnh')}</form>
 </div>
 <div class="art">${wheel()}</div>
 </div></section>${more()}`;
}
function subhead(title,txt){
 return `<div class="subhead"><div class="wrap"><h1>${title}${seal}</h1><p>${txt}</p></div></div>`;
}
const wrap=(body)=>`<section class="wrap inner">${body}</section>`;
function tools(){
 const saved=isSaved();
 return `<div class="actions"><button class="light" data-act="edit">${icon('edit',17)}Sửa thông tin</button><button class="light" data-act="print">${icon('print',17)}In / PDF</button><button class="primary" data-act="save">${icon(saved?'check':'bookmark',17)}${saved?'Đã lưu':'Lưu kết quả'}</button></div>`;
}
const heading=(title,small)=>`<div class="row resultHead"><div><h1>${title}</h1><p>${small}</p></div>${tools()}</div>`;
function pair(title,value,sub=''){
 return `<div class="detail"><span>${title}</span><b>${value}</b>${sub?`<small>${sub}</small>`:''}</div>`;
}
function swatches(title,e){
 return `<div class="palette"><h3>${title} <span>${PT.elements[e]}</span></h3><div>${PT.colors[e].map(([name,hex])=>`<div><i style="background:${hex}"></i>${name}</div>`).join('')}</div></div>`;
}
function directions(p,full=false,degree=null){
 return `<div class="directionGrid">${p.directions.slice(0,full?8:4).map((d,i)=>`<div class="dir ${i>3?'dim':''} ${degree!==null&&d===PT.dirIndex(degree)?'current':''}"><span>${PT.dirs[d]}</span><b>${PT.stars[i]}</b><small>${PT.starInfo[i]}</small></div>`).join('')}</div>`;
}
function animalRelations(b){
 const title=i=>PT.chi[i]+' ('+PT.animals[i].toLowerCase()+')';
 const trio=[b%4,b%4+4,b%4+8];
 return `<section class="panel space"><div class="row"><h2>Địa chi của tuổi ${PT.chi[b]}</h2><button class="light" data-act="useMatch">${icon('love')}So với tuổi khác</button></div>
 <div class="three">${pair('Tuổi lục hợp',title((13-b)%12))}${pair('Nhóm tam hợp',trio.map(i=>PT.chi[i]).join(' – '))}${pair('Tuổi lục xung',title((b+6)%12))}</div>
 <p class="note">Các nhóm này chỉ xét địa chi của năm sinh. Bạn có thể nhập thêm ngày sinh của người thứ hai để xem cả thiên can và ngũ hành.</p></section>`;
}
function birthResult(){
 const {p,r}=current;
 return wrap(heading(p.zodiac+' '+p.year,`${displaySex(p.sex)} · ${fmt(r.solar)} dương lịch · ${fmt(r.lunar)} âm lịch`)+`
 <div class="panel summary four">${pair('Con giáp',p.animal,'Tuổi '+PT.chi[p.b])}${pair('Ngũ hành','Mệnh '+p.el,'Theo nạp âm năm sinh') }${pair('Nạp âm',p.name,p.image)}${pair('Cung phi',p.kua+' · '+p.kuaEl,p.group)}</div>
 <section class="panel space"><h2>Màu sắc theo bản mệnh</h2>
 <div class="three">${swatches('Bản mệnh',p.e)}${swatches('Tương sinh',(p.e+4)%5)}${swatches('Khắc bản mệnh',(p.e+3)%5)}</div>
 <p class="note">${PT.elements[(p.e+4)%5]} sinh ${p.el} và ${PT.elements[(p.e+3)%5]} khắc ${p.el} theo vòng ngũ hành. Các nhóm màu này chỉ gợi ý cách phối màu, bạn có thể chọn theo sở thích.</p>
 <p>${PT.practical[p.e]}</p></section>
 <section class="panel space"><div class="row"><h2>Bốn hướng hợp cung ${p.kua}</h2><button class="light" data-act="useHouse">${icon('compass')}Đối chiếu hướng nhà</button></div>
 ${directions(p)}</section>
 ${animalRelations(p.b)}
 <details class="panel space"><summary>Cách tính bản mệnh</summary><p>Ngày ${fmt(r.solar)} tương ứng ngày ${r.lunar.day} tháng ${r.lunar.month}${r.lunar.leap_month?' nhuận':''} năm ${p.zodiac}. Thống Phạm dùng mùng 1 Tết làm mốc đổi năm. Năm ${p.zodiac} có nạp âm ${p.name}, thuộc hành ${p.el}.</p><p>Cung phi được tính riêng theo năm âm lịch và giới tính. Với ${displaySex(p.sex).toLowerCase()} sinh năm ${p.year}, cung ${p.kua} thuộc nhóm ${p.group}. Hai cách tính này có thể cho hai hành khác nhau.</p></details>`);
}
function house(){
 const v=formData['huong-nha'];
 return subhead('Xem hướng nhà','Đối chiếu hướng mặt tiền với cung phi của gia chủ theo Bát trạch.')+
 wrap(`<div class="duo"><form class="panel" id="house"><h2>Thông tin gia chủ</h2>
 <label class="lineLabel">Năm sinh âm lịch<select name="year">${years(v.year,'Chọn năm âm lịch')}</select></label>
 <p class="note">Nếu sinh trước Tết, hãy dùng năm âm lịch trước đó. Bạn có thể <a href="#lich-am">đổi ngày tại đây</a>.</p>
 ${sexField(v)}${degreeFields(v.degree)}${cta('Xem hướng nhà')}</form>
 <div class="panel wheelPanel"><div id="headingWheel">${wheel(v.degree)}</div><h3 id="angleLabel">${angleLabel(v.degree)}</h3><p>Nhập số độ đo bằng la bàn khi nhìn từ trong nhà ra phía mặt tiền. Vòng tròn trên mô phỏng hướng bạn nhập.</p></div></div>`);
}
const angleLabel=n=>PT.dirs[PT.dirIndex(n)]+' · '+String(n).replace('.',',')+'°';
function degreeFields(n){
 return `<div class="angle"><div class="row"><label class="label" for="direction">Hướng nhà</label><label class="degree"><input type="number" name="degree" min="0" max="360" step="0.1" inputmode="decimal" aria-label="Góc hướng nhà" value="${n}" required>°</label></div>
 <select name="direction" id="direction">${PT.dirs.map((name,d)=>`<option value="${45*d}" ${d===PT.dirIndex(n)?'selected':''}>${name}</option>`).join('')}</select>
 <input type="range" name="angle" min="0" max="360" step="0.5" value="${n}" aria-label="Xoay hướng nhà"></div>`;
}
function houseResult(){
 const {p,data}=current,degree=data.degree,i=p.directions.indexOf(PT.dirIndex(degree));
 return wrap(heading('Hướng '+angleLabel(degree),`${displaySex(p.sex)} · ${p.zodiac} ${p.year} · Cung ${p.kua} · ${p.group}`)+`
 <div class="panel angleResult"><div>${wheel(degree)}</div><div><div class="badge">${i<4?'Hướng hợp theo Bát trạch':'Hướng ít được ưu tiên'}</div><h2>${PT.stars[i]}</h2><p>${PT.starInfo[i]} Đây là cách gọi theo truyền thống.</p><p>Khi chọn nơi ở, bạn nên xem trực tiếp ánh sáng, độ thông thoáng, tiếng ồn và sự thuận tiện trong sinh hoạt.</p></div></div>
 <section class="panel space"><h2>Tám hướng của cung ${p.kua}</h2>${directions(p,true,degree)}</section>`);
}
function match(){
 const v=formData['hop-tuoi'];
 return subhead('Xem hợp tuổi','So sánh hai năm sinh theo ngũ hành nạp âm, thiên can và địa chi.')+
 wrap(`<form id="match"><div class="duo">${['first','second'].map((k,i)=>`<div class="panel"><h2>Người thứ ${i?'hai':'nhất'}</h2>${dateField(v[k],k)}</div>`).join('')}</div><div class="middle">${cta('Đối chiếu hai tuổi','love')}</div></form>
 <p class="note center">Các mối liên hệ dân gian chỉ là một góc nhìn văn hóa. Hãy tìm hiểu nhau qua trò chuyện và trải nghiệm thực tế.</p>`);
}
function matchResult(){
 const {people}=current,[a,b]=people.map(x=>x.p);
 return wrap(heading('Đối chiếu hai tuổi',a.zodiac+' và '+b.zodiac)+`
 <div class="duo">${people.map(({p,r},i)=>`<div class="panel"><h2>${p.zodiac} ${p.year}</h2><p>${fmt(r.solar)} dương lịch · ${fmt(r.lunar)} âm lịch</p><div class="two">${pair('Nạp âm',p.name)}${pair('Con giáp',p.animal)}</div></div>`).join('')}</div>
 <section class="panel space">${PT.compare(a,b).map(([title,desc],i)=>`<div class="compare"><div><b>${['Ngũ hành','Thiên can','Địa chi'][i]}</b><p>${[a.el+' và '+b.el,PT.can[a.a]+' và '+PT.can[b.a],PT.chi[a.b]+' và '+PT.chi[b.b]][i]}</p></div><div><h3>${title}</h3><p>${desc}</p></div></div>`).join('')}</section>
 <p class="note">Ba tiêu chí được xét riêng theo năm âm lịch. Chúng không cho biết mức độ hạnh phúc, sự tin cậy hay khả năng hợp tác của hai người.</p>`);
}
const holidays={'1/1':'Tết Nguyên đán','15/1':'Rằm tháng Giêng','10/3':'Giỗ Tổ Hùng Vương','5/5':'Tết Đoan ngọ','15/7':'Rằm tháng Bảy','15/8':'Tết Trung thu','23/12':'Ngày ông Công, ông Táo'};
const holiday=l=>l.leap_month?'':holidays[l.day+'/'+l.month]||'';
const monthLen=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function calendar(){
 const v=viewDate,{year,month}=v,first=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
 const info=PT.lunar(v),l=info.get(),now=today(),length=monthLen(year,month);
 const festival=holiday(l);
 return subhead('Lịch âm Việt Nam','Xem ngày âm dương, Can Chi và giờ hoàng đạo theo lịch Việt Nam.')+
 wrap(`<div class="calWrap">
 <section class="panel cal">
 <div class="row"><div class="calControl"><button class="smallBtn" data-act="prev" aria-label="Tháng trước" ${year===1900&&month===1?'disabled':''}>${icon('left')}</button>
 <select id="month" aria-label="Tháng dương">${range(12,i=>`<option value="${i+1}" ${month===i+1?'selected':''}>Tháng ${i+1}</option>`)}</select>
 <select id="year" aria-label="Năm dương">${options(1900,2100,year)}</select>
 <button class="smallBtn" data-act="next" aria-label="Tháng sau" ${year===2100&&month===12?'disabled':''}>${icon('right')}</button></div>
 <button class="light" data-act="today">Hôm nay</button></div>
 <div class="calgrid">${['T2','T3','T4','T5','T6','T7','CN'].map(s=>`<strong>${s}</strong>`).join('')}
 ${'<span></span>'.repeat(first)}
 ${range(length,i=>{
   const d={day:i+1,month,year},x=PT.lunar(d).get(),isToday=fmt(now)===fmt(d);
   return `<button data-day="${d.day}" aria-pressed="${d.day===v.day}" class="${isToday?'now':''} ${(first+i)%7===6?'sunday':''}" aria-label="${fmt(d)} dương, ${fmt(x)} âm ${holiday(x)}"><b>${d.day}</b><small>${x.day}${x.day===1||i===0?'/'+x.month+(x.leap_month?'N':''):''}</small>${holiday(x)?'<i></i>':''}</button>`;
 })}</div>
 <div class="calNote">Số lớn là ngày dương, số nhỏ là ngày âm. Chữ N chỉ tháng nhuận. Chấm đỏ đánh dấu một số ngày lễ âm lịch.</div></section>
 <aside class="panel calDay"><div class="badge">${dayLabels[PT.dateObj(v).getUTCDay()]}</div><h2>${fmt(v)}</h2><p>Âm lịch <b>${fmt(l)}</b></p>
 ${festival?`<h3>${festival}</h3>`:''}<dl>${[['Ngày',info.getDayName()],['Tháng',info.getMonthName()],['Năm',info.getYearName()]].map(([k,s])=>`<div><dt>${k}</dt><dd>${s}</dd></div>`).join('')}</dl>
 <h3>Giờ hoàng đạo</h3><div class="hours">${info.getLuckyHours().map(h=>`<div><b>${h.name}</b> ${pad(h.time[0])}–${pad(h.time[1])}h</div>`).join('')}</div>
 <button class="primary full" data-act="convert">${icon('calendar')}Đổi ngày âm dương</button>
 <button class="quiet full" data-act="birthday">Dùng làm ngày sinh</button></aside></div>`);
}
function changeMonth(month,year){
 const date=new Date(Date.UTC(year,month-1,1)),m=date.getUTCMonth()+1,y=date.getUTCFullYear();
 if(y<1900||y>2100)return;
 viewDate={year:y,month:m,day:Math.min(monthLen(y,m),viewDate.day)};
 render(false);
}
function converter(){
 dialog('Đổi ngày âm dương',`<form id="convertForm">${dateField({...normal(),...viewDate},'','Ngày cần đổi')}${cta('Đổi ngày','calendar')}<div id="converted" aria-live="polite"></div></form>`);
}
const tips=[
 ['Năm sinh âm lịch và ngày Tết','Thống Phạm lấy mùng 1 Tết làm mốc đổi năm Can Chi. Ví dụ, ngày 16/02/2026 vẫn là năm Ất Tỵ, còn 17/02/2026 đã sang năm Bính Ngọ. Một số trường phái chọn tiết Lập xuân, nên kết quả có thể khác nhau.','Khi nhập ngày sinh dương, bạn cứ chọn đúng ngày ghi trên giấy tờ. Công cụ tự chuyển sang ngày âm. Nếu nhập lịch âm, chỉ đánh dấu tháng nhuận khi đó đúng là tháng nhuận.'],
 ['Nạp âm khác cung phi như thế nào?','Theo vòng 60 năm Can Chi, mỗi hai năm liên tiếp trong cùng một cặp có chung nạp âm. Ví dụ, Giáp Tý và Ất Sửu đều là Hải Trung Kim. Nạp âm không thay đổi theo giới tính.','Cung phi dùng để tra tám hướng. Cùng năm Canh Thìn 2000, nam thuộc cung Ly và nữ thuộc cung Càn. Vì vậy màu sắc và hướng nhà trong công cụ được tra theo hai bảng khác nhau.'],
 ['Chọn màu theo ngũ hành','Vòng tương sinh đi từ Mộc đến Hỏa, Thổ, Kim, Thủy rồi trở về Mộc. Mỗi hành tượng trưng cho một nhóm màu. Bạn có thể chọn màu của chính hành đó làm nền và thêm một ít màu của hành sinh ra nó.','Vòng tương khắc theo thứ tự Mộc, Thổ, Thủy, Hỏa, Kim rồi trở lại Mộc. Cách phân nhóm này mang ý nghĩa biểu tượng. Khi thử màu sơn, hãy quan sát mẫu dưới ánh sáng thật của phòng.'],
 ['Xác định hướng nhà bằng số độ','Đứng nhìn từ trong nhà ra phía mặt tiền và đọc số độ trên la bàn. Hãy thử đo vài lần, tránh đặt thiết bị sát khung sắt hoặc nam châm. Thống Phạm dùng số bạn nhập, không truy cập cảm biến của điện thoại.','Bắc là 0° hoặc 360°, Đông 90°, Nam 180°, Tây 270°. Mỗi hướng chiếm 45°. Ví dụ từ 22,5° đến dưới 67,5° thuộc Đông Bắc. Đo gần ranh giới có thể cho hai hướng khác nhau.'],
 ['Đọc kết quả hợp tuổi','Ngũ hành được so theo nạp âm. Thiên can được xét theo năm cặp ngũ hợp. Với địa chi, công cụ xét cùng chi, lục hợp, lục xung và cùng nhóm tam hợp. Hai người thuộc cùng nhóm tam hợp là hai thành viên trong một bộ ba.','Mỗi tiêu chí phản ánh một quy tắc khác nhau, nên có thể vừa có hợp vừa có khắc. Thống Phạm không gộp chúng thành điểm số. Trong một mối quan hệ, hãy ưu tiên sự tôn trọng và cách cùng giải quyết vấn đề.'],
 ['Dùng lịch âm và giờ hoàng đạo','Chọn một ngày trên lịch tháng để xem Can Chi và sáu khung giờ theo quan niệm dân gian. Giờ Tý từ 23 giờ đến 1 giờ đi qua nửa đêm. Nút Hôm nay lấy ngày hiện tại theo giờ Việt Nam.','Năm có tháng nhuận lặp lại một tháng. Ví dụ 01/06 âm lịch năm 2025 là ngày 25/06 dương lịch, còn 01/06 nhuận là ngày 25/07. Khi đổi lịch, hãy kiểm tra cả nhãn nhuận.']
];
function guide(){
 return subhead('Cẩm nang phong thủy','Cách đọc kết quả và áp dụng các gợi ý vào không gian sống.')+
 wrap(`<div class="articles">${tips.map(([t,a,b],i)=>`<details class="panel" ${i===0?'open':''}><summary>${t}</summary><p>${a}</p><p>${b}</p></details>`).join('')}</div>`);
}
function about(){
 const links=[
  ['Lịch Việt Nam và thư viện chuyển đổi','https://github.com/NghiaCaNgao/LunarDate'],
  ['Cung phi và tám hướng Bát trạch','https://tracuutuvi.com.vn/article/bat-trach-la-gi'],
  ['Bảng nạp âm 60 hoa giáp','https://www.huyenhocvietnam.vn/upload/attach/hhvn2021745224513chx3Bn.pdf#page=62'],
  ['Màu sắc ngũ hành','https://amlichvietnam.vn/kien-thuc/ngu-hanh/mau-hop-menh'],
  ['Ngũ hợp thiên can','https://sonchu.vn/tu-dien/co-so/ngu-hop-thien-can'],
  ['Các nhóm địa chi','https://lichchuan.com/kien-thuc/tam-hop-luc-hop-luc-xung/']
 ];
 dialog('Nguồn và cách tính',`<p>Thống Phạm là công cụ tham khảo văn hóa dân gian. Phong thủy không phải là phương pháp dự đoán có cơ sở khoa học.</p>
 <h3>Lịch và tuổi</h3><p>Công cụ dùng bảng lịch Việt Nam của thư viện lunar_date_vi 2.0.1, dựa trên công trình của Hồ Ngọc Đức. Năm Can Chi đổi vào Tết. Khoảng năm nhập từ 1900 đến 2100.</p>
 <h3>Nạp âm và cung phi</h3><p>Nạp âm tra theo vòng 60 năm, lấy 1984 là Giáp Tý. Với năm âm lịch Y, lấy số dư từ 0 đến 8 của (2 − Y) nếu là nam, (Y + 4) nếu là nữ khi chia cho 9. Số 0 ứng với Ly, số 5 quy về Khôn cho nam và Cấn cho nữ.</p>
 <h3>Tài liệu tham khảo</h3><ul>${links.map(([t,h])=>`<li><a href="${h}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('')}</ul>
 <h3>Dữ liệu của bạn</h3><p>Mọi phép tính chạy trong trình duyệt. Chỉ khi bạn bấm lưu, dữ liệu tra cứu mới được ghi vào bộ nhớ trình duyệt này. Bạn có thể xóa từng kết quả ở mục Đã lưu.</p>`);
}
function person(value) {
 const r=PT.resolve(value);return {r,p:PT.profile(r.lunar.year,value.sex)};
}
function calc(type,data){
 if(type==='ban-menh')return {route:type,data,...person(data)};
 if(type==='huong-nha'){
   if(!Number.isInteger(data.year)||data.year<1900||data.year>2100)throw Error('Hãy chọn năm sinh âm lịch của gia chủ.');
   if(!Number.isFinite(data.degree)||data.degree<0||data.degree>360)throw Error('Góc hướng nhà cần nằm trong khoảng 0° đến 360°.');
   return {route:type,data,p:PT.profile(data.year,data.sex)};
 }
 if(type==='hop-tuoi'){
   const people=[data.first,data.second].map((v,i)=>{try{return person(v)}catch(e){throw Error((i?'Người thứ hai. ':'Người thứ nhất. ')+e.message)}});
   return {route:type,data,people};
 }
 throw Error('Không có kết quả này.');
}
const record=r=>({route:r.route,data:r.data});
const identical=(a,b)=>JSON.stringify(record(a))===JSON.stringify(record(b));
const isSaved=()=>current&&stored.some(x=>identical(x,current));
function persist(next){
 try{localStorage.setItem(key,JSON.stringify(next));stored=next;counter();return true;}
 catch{toast('Không lưu được. Hãy cho phép trình duyệt lưu dữ liệu trên thiết bị.');return false}
}
function save(){
 if(!current)return;
 if(isSaved()){savedList();return}
 if(stored.length>=50){toast('Bạn đã lưu 50 kết quả. Hãy xóa bớt để lưu thêm.');return}
 if(persist([record(current),...stored])){
 $('.actions').outerHTML=tools();toast('Đã lưu kết quả trên thiết bị này.');
 }
}
function savedList(){
 dialog('Kết quả đã lưu',`<p>Danh sách này chỉ có trong trình duyệt hiện tại.</p><div id="history"></div>`);
 if(!stored.length)$('#history').innerHTML='<p class="empty">Bạn chưa lưu kết quả nào. Sau khi tra cứu, chọn <b>Lưu kết quả</b> để xem lại tại đây.</p>';
 stored.forEach((s,i)=>{
   const box=document.createElement('div');box.className='entry';
   let label;
   try{
    const r=calc(s.route,s.data);
    label=r.people?r.people.map(t=>t.p.zodiac+' '+t.p.year).join(' và '):
      r.r?fmt(r.r.solar)+' · '+displaySex(s.data.sex)+' · '+r.p.name:
      r.p.year+' · '+displaySex(s.data.sex)+' · '+angleLabel(s.data.degree);
   }catch{label='Thông tin không còn hợp lệ';}
   box.innerHTML=`<button class="reopen" data-act="open" data-id="${i}"><b>${routes[s.route]}</b><span></span></button><button aria-label="Xóa kết quả ${i+1}" class="smallBtn" data-act="remove" data-id="${i}">${icon('delete')}</button>`;
   $('span',box).textContent=label;
   $('#history').appendChild(box);
 });
}
function render(scroll=true){
 setMenu(false);
 if(modal.open)modal.close();
 $$('#menu a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=routes[route]+' – Thống Phạm';
 const screens=current?{'ban-menh':birthResult,'huong-nha':houseResult,'hop-tuoi':matchResult}:
 {'ban-menh':home,'huong-nha':house,'hop-tuoi':match,'lich-am':calendar,'cam-nang':guide};
 app.innerHTML=screens[route]();
 if(scroll)window.scrollTo(0,0);
}
function go(to,res=null){
 if(!Object.hasOwn(routes,to))to='ban-menh';
 current=res; route=to;
 if(location.hash!=='#'+route){try{history.pushState(null,'','#'+route)}catch{/* Một số trình xem tệp chặn lịch sử cục bộ. */}}
 render();
}
function collect(f){
 const el=f.elements;
 if(f.id==='birth')return readField(f);
 if(f.id==='match')return {first:readField(f,'first'),second:readField(f,'second')};
 if(f.id==='house')return {year:+el.year.value||'',sex:el.sex.value,degree:el.degree.valueAsNumber};
}
let converted=null;
document.addEventListener('submit',event=>{
 event.preventDefault();
 const f=event.target;
 try{
  if(f.id==='convertForm'){
    const r=PT.resolve(readField(f));
    converted=r.solar;
    $('.error',f).hidden=true;
    const canJump=converted.year>=1900&&converted.year<=2100;
    $('#converted').innerHTML=`<div class="summary two">${pair('Dương lịch',fmt(r.solar))}${pair('Âm lịch',fmt(r.lunar))}</div>${canJump?'<button class="light full" data-act="jump" type="button">Xem trên lịch tháng</button>':''}`;
  }else{
    const data=collect(f);formData[route]=data;
    const result=calc(route,data);current=result;render();
  }
 }catch(e){err(f,e)}
});
function onField(e){
 const t=e.target,f=t.form;if(!f)return;
 const error=$('.error',f);if(error)error.hidden=true;
 if(f.id==='convertForm')$('#converted').innerHTML='';
 if(e.type==='change'&&t.name.endsWith('mode')){
   const block=t.closest('fieldset'),l=t.value==='am',d=$('select',block);
   $('.leap',block).hidden=!l;d.innerHTML=options(1,l?30:31,d.value,'Ngày');
   if(!l)$('input[type=checkbox]',block).checked=false;
 }
 if(f.id==='house'&&['direction','degree','angle'].includes(t.name)){
    const v=+t.value,el=f.elements;
    if(!t.value||v<0||v>360)return;
    if(t.name!=='degree')el.degree.value=v;
    if(t.name!=='angle')el.angle.value=v;
    el.direction.value=PT.dirIndex(v)*45;
    $('#angleLabel').textContent=angleLabel(v);
    $('#headingWheel').innerHTML=wheel(v);
 }
 if(f.id!=='convertForm')formData[route]=collect(f);
}
document.addEventListener('input',onField);
document.addEventListener('change',e=>{
 if(['year','month'].includes(e.target.id)&&route==='lich-am')return changeMonth(+$('#month').value,+$('#year').value);
 onField(e);
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){e.preventDefault();go(a.hash.slice(1));return}
 const b=e.target.closest('button');if(!b){if(!e.target.closest('.mast'))setMenu(false);return}
 if(b.dataset.day){viewDate.day=+b.dataset.day;render(false);return}
 const idx=+b.dataset.id;
 switch(b.dataset.act){
  case 'menu':setMenu(!$('#menu').classList.contains('open'));break;
  case 'saved':setMenu(false);savedList();break;
  case 'save':save();break;
  case 'edit':current=null;render();break;
  case 'print':window.print();break;
  case 'open':{
   const item=stored[idx];
   try{const result=calc(item.route,item.data);formData[item.route]=item.data;go(item.route,result)}catch{dialog('Không mở được','<p>Thông tin đã lưu không còn hợp lệ.</p>')}
   break;
  }
  case 'remove':{
    const before=stored;
    if(persist(stored.filter((_,j)=>j!==idx))){
      savedList();
      $('#history').insertAdjacentHTML('afterbegin','<button class="light undo">Đã xóa. Hoàn tác</button>');
      $('.undo').onclick=()=>{if(persist(before)){savedList();if(current)$('.actions').outerHTML=tools()}};
      if(current)$('.actions').outerHTML=tools();
    }
    break;
  }
  case 'close':modal.close();break;
  case 'useMatch':formData['hop-tuoi']={first:{...current.data,sex:'nam'},second:normal()};go('hop-tuoi');break;
  case 'useHouse':{
    const p=current.p;
    if(p.year<1900){toast('Công cụ hướng nhà hỗ trợ năm âm lịch từ 1900.');break}
    formData['huong-nha']={year:p.year,sex:p.sex,degree:p.directions[0]*45};go('huong-nha');break;
  }
  case 'today':viewDate=today();render(false);break;
  case 'next':changeMonth(viewDate.month+1,viewDate.year);break;
  case 'prev':changeMonth(viewDate.month-1,viewDate.year);break;
  case 'convert':converter();break;
  case 'jump':viewDate=converted;render(false);break;
  case 'birthday':formData['ban-menh']={...normal(),...viewDate,sex:formData['ban-menh'].sex};go('ban-menh');break;
  case 'about':about();break;
 }
});
modal.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
function loadRoute(){
 const dest=location.hash.slice(1);
 route=Object.hasOwn(routes,dest)?dest:'ban-menh';current=null;render();
}
window.addEventListener('hashchange',loadRoute);
counter();loadRoute();
