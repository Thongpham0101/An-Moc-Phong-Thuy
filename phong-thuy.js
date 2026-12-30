'use strict';
// Tất cả các ngày trong công cụ đều được hiểu là ngày dân sự ở Việt Nam.
const PT = (() => {
  const {SolarDate} = typeof _calendar !== 'undefined' ? _calendar : require('./am-lich.min.js');
  const mod = (n,k) => (n%k+k)%k;
  const can = 'Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' ');
  const chi = 'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ');
  const animals = 'Chuột Trâu Hổ Mèo Rồng Rắn Ngựa Dê Khỉ Gà Chó Lợn'.split(' ');
  const nap = [
    'Hải Trung Kim|Vàng trong biển','Lư Trung Hỏa|Lửa trong lò','Đại Lâm Mộc|Cây trong rừng lớn',
    'Lộ Bàng Thổ|Đất ven đường','Kiếm Phong Kim|Kim loại ở lưỡi kiếm','Sơn Đầu Hỏa|Lửa trên núi',
    'Giản Hạ Thủy|Nước dưới khe','Thành Đầu Thổ|Đất trên thành','Bạch Lạp Kim|Kim loại đang nóng chảy',
    'Dương Liễu Mộc|Gỗ cây dương liễu','Tuyền Trung Thủy|Nước trong suối','Ốc Thượng Thổ|Đất trên mái nhà',
    'Tích Lịch Hỏa|Lửa sấm sét','Tùng Bách Mộc|Gỗ tùng bách','Trường Lưu Thủy|Dòng nước chảy dài',
    'Sa Trung Kim|Vàng trong cát','Sơn Hạ Hỏa|Lửa dưới chân núi','Bình Địa Mộc|Cây trên đồng bằng',
    'Bích Thượng Thổ|Đất trên vách','Kim Bạch Kim|Vàng bạc tinh luyện','Phú Đăng Hỏa|Lửa đèn dầu',
    'Thiên Hà Thủy|Nước trên trời','Đại Trạch Thổ|Đất vùng đầm lớn','Thoa Xuyến Kim|Kim loại làm trang sức',
    'Tang Đố Mộc|Gỗ cây dâu','Đại Khê Thủy|Nước khe lớn','Sa Trung Thổ|Đất pha cát',
    'Thiên Thượng Hỏa|Lửa trên trời','Thạch Lựu Mộc|Gỗ cây lựu','Đại Hải Thủy|Nước biển lớn'
  ].map(s=>s.split('|'));
  // Thứ tự của vòng tương sinh. Hành thứ i khắc hành thứ i+2.
  const elements = ['Mộc','Hỏa','Thổ','Kim','Thủy'];
  const colors = [
    [['Xanh lá','#568257'],['Xanh ngọc','#237969'],['Xanh rêu','#77804c']],
    [['Đỏ son','#bc4537'],['Cam','#db7736'],['Tím','#815587']],
    [['Vàng đất','#d9a44d'],['Nâu','#815037'],['Be cát','#e3c696']],
    [['Trắng','#fffefa'],['Xám','#929694'],['Bạc','#c7cdd0']],
    [['Xanh biển','#35679a'],['Xanh đậm','#1d405a'],['Đen','#242629']]
  ];
  const practical = [
    'Bạn có thể thử vải xanh lá cạnh đồ gỗ sáng. Một chiếc gối xanh đậm giúp tạo chiều sâu mà không cần thay màu cả căn phòng.',
    'Thử một điểm nhấn đỏ son trên nền xanh lá nhạt, như bình gốm bên một chậu cây nhỏ. Giữ phần nền dịu để sắc đỏ không lấn át.',
    'Vải màu cát và gốm nâu hợp với ánh sáng ấm. Nếu thích màu nổi, bạn có thể thêm một bức tranh nhỏ màu cam đất.',
    'Phối nền trắng ngà với gỗ màu nâu sáng. Một chiếc đèn chân kim loại hoặc khung tranh bạc có thể làm điểm nhấn.',
    'Thử sắc xanh biển ở rèm hoặc khăn trải bàn. Vật dụng màu trắng và xám sáng giúp góc phòng trông thoáng hơn.'
  ];
  const dirs=['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'];
  const kuaName=['Ly','Khảm','Khôn','Chấn','Tốn','','Càn','Đoài','Cấn'];
  const kuaEl=['Hỏa','Thủy','Thổ','Mộc','Mộc','','Kim','Kim','Thổ'];
  const stars=['Sinh Khí','Thiên Y','Diên Niên','Phục Vị','Họa Hại','Ngũ Quỷ','Lục Sát','Tuyệt Mệnh'];
  const starInfo=['Thường gắn với sự phát triển và những khởi đầu.','Gợi ý về không gian nghỉ ngơi, chăm sóc bản thân.','Tượng trưng cho sự gắn bó và hài hòa trong gia đình.','Thường gắn với sự yên tĩnh và tập trung.','Tên gọi dân gian gợi những điều chưa thuận.','Theo quan niệm xưa, hướng này tượng trưng cho sự xáo trộn.','Trong Bát trạch, tên này tượng trưng cho sự bất đồng.','Tên cổ chỉ hướng đối nghịch với cung phi. Tên gọi này không dự báo tai họa.'];
  // Mỗi hàng biểu diễn tám hướng tương ứng lần lượt với tám sao ở trên.
  const rows=[
    [2,3,0,4,1,6,5,7],[3,2,4,0,6,1,7,5],[1,6,7,5,2,3,4,0],
    [4,0,3,2,5,7,1,6],[0,4,2,3,7,5,6,1],null,
    [6,1,5,7,3,2,0,4],[7,5,1,6,0,4,3,2],[5,7,6,1,4,0,2,3]
  ];
  function profile(year,sex){
    const c=mod(year-4,60),a=c%10,b=c%12;
    let k=mod(sex==='nam'?2-year:year+4,9);
    if(k===5) k=sex==='nam'?2:8;
    const [name,image]=nap[Math.floor(c/2)];
    const e=elements.findIndex(x=>name.endsWith(x));
    return {year,sex,a,b,animal:animals[b],zodiac:can[a]+' '+chi[b],name,image,e,el:elements[e],
      k,kua:kuaName[k],kuaEl:kuaEl[k],group:([0,1,3,4].includes(k)?'Đông':'Tây')+' tứ mệnh',directions:rows[k]};
  }
  const dirIndex=degrees=>Math.floor((degrees+22.5)/45)%8;
  const fromUTC=d=>({year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()});
  const dateObj=({year,month,day})=>new Date(Date.UTC(year,month-1,day));
  const same=(a,b)=>a.year===b.year&&a.month===b.month&&a.day===b.day;
  const lunar=s=>new SolarDate(s).toLunarDate();
  const monthsCache=new Map();
  // Duyệt các đầu tháng thực tế, tránh để lịch tự sửa ngày âm hoặc tháng nhuận không tồn tại.
  function lunarMonths(y){
    if(monthsCache.has(y)) return monthsCache.get(y);
    const list=[];
    const start=Date.UTC(y,0,1),dayMS=86400000;
    for(let n=0;n<440;){
      const s=fromUTC(new Date(start+n*dayMS)),l=lunar(s).get();
      if(l.day===1){
        if(list.length) list[list.length-1].length=n-list[list.length-1].n;
        if(l.year>y) break;
        if(l.year===y) list.push({month:l.month,leap:!!l.leap_month,begin:start+n*dayMS,n});
      }
      n+=Math.max(1,30-l.day);
    }
    monthsCache.set(y,list);
    return list;
  }
  function resolve(v) {
    let solar={day:+v.day,month:+v.month,year:+v.year};
    const {day,month,year}=solar;
    if(![year,month,day].every(Number.isInteger)||!year||!month||!day) throw Error('Bạn chọn đủ ngày, tháng và năm nhé.');
    if(year<1900||year>2100)throw Error('Vui lòng chọn năm từ 1900 đến 2100.');
    if(v.mode==='am'){
      const m=lunarMonths(year).find(x=>x.month===month&&x.leap===!!v.leap);
      if(!m)throw Error('Năm này không có tháng nhuận đã chọn. Hãy kiểm tra lại tháng sinh.');
      if(day>m.length||day<1)throw Error('Tháng âm này có '+m.length+' ngày. Bạn hãy chọn lại ngày.');
      solar=fromUTC(new Date(m.begin+(day-1)*86400000));
    }else if(!same(solar,fromUTC(dateObj(solar))))throw Error('Ngày dương lịch không tồn tại. Bạn hãy kiểm tra lại tháng và năm.');
    const l=lunar(solar);
    return {solar,lunar:l.get(),info:l};
  }
  function compare(first,second){
    const a=first,b=second;
    let d=mod(b.e-a.e,5),gen=d===1||d===4,rev=d>=3;
    const u=rev?b:a,v=rev?a:b;
    const el=d===0?['Đồng hành','Cả hai cùng mang hành '+a.el+' theo nạp âm của năm sinh.']:
      [gen?'Tương sinh':'Tương khắc',u.el+(gen?' sinh ':' khắc ')+v.el+'. '+(gen?'Theo ngũ hành, đây là mối liên hệ nuôi dưỡng.':'Trong ngũ hành, khắc mang nghĩa tiết chế và giữ cân bằng.')];
    const diff=Math.abs(a.b-b.b);
    const branch=a.b===b.b?['Cùng địa chi','Hai năm cùng thuộc tuổi '+chi[a.b]+'.']:
      mod(a.b+b.b,12)===1?['Lục hợp',chi[a.b]+' và '+chi[b.b]+' là một trong sáu cặp địa chi hợp nhau.']:
      diff===6?['Lục xung',chi[a.b]+' và '+chi[b.b]+' đứng đối diện nhau trên vòng mười hai địa chi.']:
      diff%4===0?['Cùng nhóm tam hợp','Cả hai nằm trong bộ ba '+[chi[a.b%4],chi[a.b%4+4],chi[a.b%4+8]].join(' – ')+'.']:
      ['Không thuộc ba nhóm xét','Cặp này nằm ngoài lục hợp, lục xung và nhóm tam hợp.'];
    const stem=a.a===b.a?['Cùng thiên can','Cả hai năm cùng mang can '+can[a.a]+'.']:
      Math.abs(a.a-b.a)===5?['Ngũ hợp',can[a.a]+' và '+can[b.a]+' là một trong năm cặp thiên can hợp.']:
      ['Ngoài ngũ hợp','Hai thiên can này không tạo thành một cặp trong ngũ hợp.'];
    return [el,stem,branch];
  }
  return {can,chi,animals,nap,colors,elements,practical,dirs,stars,starInfo,profile,dirIndex,fromUTC,dateObj,lunar,lunarMonths,resolve,compare};
})();
if(typeof module!=='undefined')module.exports=PT;
