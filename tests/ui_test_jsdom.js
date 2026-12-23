// Kiểm thử giao diện thật bằng jsdom (cập nhật v3.7.1: lưu niên kiểm ở thẻ Năm). Cần: npm install jsdom (một lần), rồi chạy: node tests/ui_test_jsdom.js
// Chạy app thật trong jsdom: nạp index.html + toàn bộ script, mô phỏng thao tác người dùng.
const path=require('path'), fs=require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const APP=require('path').join(__dirname,'..');
const errors=[];
const vc=new VirtualConsole(); vc.on('jsdomError',e=>errors.push('jsdomError: '+(e.message||e))); vc.on('error',e=>errors.push('console.error: '+e));
let html=fs.readFileSync(APP+'/index.html','utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',resources:'usable',url:'file://'+APP+'/index.html',virtualConsole:vc,pretendToBeVisual:true,
  beforeParse(w){ w.history.pushState=()=>{}; w.history.replaceState=()=>{}; w.IntersectionObserver=class{observe(){}disconnect(){}}; w.scrollTo=()=>{}; w.print=()=>{w.__printed=true}; w.matchMedia=()=>({matches:false,addListener(){},removeListener(){}}); w.fetch=()=>Promise.reject(new Error('offline')); }});
const w=dom.window, doc=w.document;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitLoad(){ for(let i=0;i<100;i++){ if(w.MOBILE_STATE&&typeof w.handleViewResult==='function'&&doc.readyState==='complete') return; await sleep(100);} throw new Error('không tải được app'); }
async function xem(o){
  doc.getElementById('m-birth-year').value=o.tuoi??'1993';
  const b2=doc.getElementById('m-birth-year-2'); if(b2) b2.value=o.tuoi2??'';
  doc.getElementById('m-toa-do').value=o.toa??'120';
  doc.getElementById('m-view-year').value=o.nam??'2026';
  doc.getElementById('m-location').value=o.diaDiem??'Hà Nội';
  await w.handleViewResult(); await sleep(50);
}
async function apDung(o){
  const ev=doc.getElementById('m-event'); ev.value=o.viec||''; w.onViecChange();
  const mc=doc.getElementById('muc-chuan'); if(o.muc) mc.value=o.muc;
  for(const id of (o.check||[])){ const el=doc.getElementById(id); el.checked=true; }
  w._userTriggeredApply=true; w.applyAllFilters();
  for(let i=0;i<300;i++){ await sleep(50); if(doc.getElementById('loading-overlay').style.display==='none') break; }
  await sleep(50);
  return { ngay: doc.getElementById('stat-ngay').textContent, gio: doc.getElementById('stat-gio').textContent, html: doc.getElementById('results-container').innerHTML };
}
(async()=>{
  await waitLoad();
  const out=[];
  await xem({});
  // [v3.7] Dòng lưu niên dời từ thẻ Tọa sang thẻ Năm (báo sớm Trụ Năm)
  for(let i=0;i<300&&doc.getElementById('nam-giao-ketluan')&&/Đang/.test(doc.getElementById('nam-giao-ketluan').textContent);i++) await sleep(100);
  out.push(['Thẻ Năm có kết luận giao', /giờ đạt điều kiện giao/.test(doc.getElementById('card-nam').innerHTML)]);
  out.push(['Nhãn Tuổi (Âm lịch)', /Âm lịch/.test(doc.querySelector('label[for=m-birth-year]').textContent)]);
  let r=await apDung({viec:'Nhập trạch (nhà mới)',muc:'chuan'}); out.push(['NT chuẩn 1993/120', r.ngay+' '+r.gio]);
  out.push(['Ẩn ô Tam Tài giao khi có Việc', doc.getElementById('giao-mode-wrap').style.display==='none']);
  out.push(['Có cột hạng A', /tc-hang--A/.test(r.html)]);
  // mở thẻ ngày đầu, chọn ngày, in
  const first=w.MOBILE_STATE.filteredDates[0]; w.toggleDaySelect(null, first.jdn); w.showSelectedList();
  out.push(['Danh sách đã chọn', /m-selected-item/.test(doc.getElementById('selected-list-content').innerHTML)]);
  w.printSelected(); out.push(['In', !!w.__printed && /Danh Sách Ngày Giờ/.test(doc.getElementById('print-selected-content').innerHTML) && /Tuổi xem: 1993/.test(doc.getElementById('print-note-khach').innerHTML)]);
  // Hội chợ, chỉ A
  doc.getElementById('hang-min').value='A';
  r=await apDung({viec:'Hội chợ, triển lãm, bán đấu giá'}); out.push(['Hội chợ chỉ A', r.ngay+' '+r.gio]);
  w.clearAllFilters();
  // Tọa 81 (Cách)
  await xem({toa:'81'}); out.push(['Thẻ Tọa 81 chỉ vẽ Cách', /Cách/.test(doc.getElementById('card-toa').innerHTML) && !/>Ly</.test(doc.getElementById('card-toa').innerHTML)]);
  r=await apDung({viec:'Nhập trạch (nhà mới)',muc:'chuan'}); out.push(['NT chuẩn 1993/81', r.ngay+' '+r.gio]);
  out.push(['Cột TỌA vẽ Cách', /Trạch Hỏa Cách|Hỏa Cách/.test(r.html)]);
  w.clearAllFilters();
  // Không Tọa + Tuổi 2
  await xem({toa:'',tuoi2:'1990'});
  out.push(['Thẻ Tọa: không xét', /Không nhập Tọa/.test(doc.getElementById('card-toa').innerHTML)]);
  out.push(['Thẻ Tuổi có Tuổi 2', /TUỔI XEM 2/.test(doc.getElementById('card-tuoi').innerHTML)]);
  out.push(['Bảng Tránh–Chọn không có Bát Sát', !/Bát Sát/.test(doc.getElementById('tranchon-summary-body').innerHTML)]);
  r=await apDung({viec:'Nhập trạch (nhà mới)',muc:'chuan'}); out.push(['NT chuẩn 1993+1990, không Tọa', r.ngay+' '+r.gio]);
  out.push(['Có cột TUỔI 2, không cột TỌA', /TUỔI 2/.test(r.html) && !/>TỌA</.test(r.html)]);
  out.push(['Ô cách cục có dòng Tuổi 2', /tc-tuoi2/.test(r.html)]);
  w.clearAllFilters();
  // Tọa 180 năm Ngọ: loại sát năm
  await xem({toa:'180'}); r=await apDung({check:['loai-satNamToa']}); out.push(['Tọa 180 + loại sát năm', r.ngay+' '+r.gio+' | chẩn đoán: '+(doc.getElementById('chan-doan-rong')?'có':'không')]);
  await sleep(1500); out.push(['Chẩn đoán rỗng nêu nhóm', (doc.getElementById('chan-doan-rong')||{}).textContent]);
  w.clearAllFilters();
  // Năm Tọa không giao lưu niên: tìm 1 ví dụ
  await xem({toa:'0',nam:'2026'}); for(let i=0;i<300&&doc.getElementById('nam-giao-ketluan')&&/Đang/.test(doc.getElementById('nam-giao-ketluan').textContent);i++) await sleep(100);
  out.push(['Tọa 0° (Phục) năm 2026 lưu niên', /không giao quẻ lưu niên Bính Ngọ \(sách 8\.3\)/.test(doc.getElementById('card-nam').innerHTML)?'không giao (đúng như đo)':'có giao']);
  r=await apDung({viec:'Nhập trạch (nhà mới)',muc:'co-ban'}); out.push(['Tọa 0° NT cơ bản', r.ngay+' '+r.gio+' | '+(/mục 8.3/.test(r.html)?'có báo lưu niên':'không báo')]);
  w.clearAllFilters();
  // [v3.6.2] Hạng con
  await xem({toa:'120'}); doc.getElementById('hang-min').value='A-con';
  r=await apDung({viec:'Nhập trạch (nhà mới)',muc:'chuan'}); out.push(['NT chuẩn 1993/120 chỉ A có hạng con', r.ngay+' '+r.gio+' | nhãn hạng con: '+/tc-hangcon/.test(r.html)]);
  doc.getElementById('hang-min').value='tat';
  console.log(out.map(x=>'- '+x[0]+': '+x[1]).join('\n'));
  console.log('LỖI JS:', errors.length? errors.join('\n'): 'không có');
  process.exit(0);
})().catch(e=>{console.error('TEST LỖI',e); console.log(errors.join('\n')); process.exit(1);});
