const paths={
 search:'M20 20l-5-5M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 news:'M5 5H2v14q0 2 3 2h14q2 0 2-2V3H6v15M10 7h7m-7 5h7m-7 5h5',
 db:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 help:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 collapse:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M9 3v18m7-12-3 3 3 3',
 pin:'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M6 6l12 12M18 6 6 18',
 fit:'M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
 target:'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M12 1v5m0 12v5M1 12h5m12 0h5M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
 ruler:'M2 16 16 2l6 6L8 22zM6 12l3 3m1-7 3 3m1-7 3 3',
 polygon:'M6 6l11-2 3 12-9 5-8-8zM4 4h4v4H4zM15 2h4v4h-4zM18 14h4v4h-4zM9 19h4v4H9zM1 11h4v4H1z',
 chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',trend:'M2 18l7-8 5 4 7-9M15 5h6v6',
 wave:'M2 6q3 3 6 0t6 0 8 0M2 12q3 3 6 0t6 0 8 0M2 18q3 3 6 0t6 0 8 0',
 salt:'M12 2S4.5 10.5 4.5 14a7.5 7.5 0 0 0 15 0C19.5 10.5 12 2 12 2Z',
 iot:'M12 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3M12 12v9M8 6a6 6 0 0 0 0 9M16 6a6 6 0 0 1 0 9M5 3a10 10 0 0 0 0 15M19 3a10 10 0 0 1 0 15',
 rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 1 1 0 7zM8 17l-1 3m6-3-1 4m6-4-1 3',
 dam:'M3 18h18M5 18V5h14v13M8 5V2h8v3M10 9v6m4-6v6M2 21h20',
 district:'M4 21V6h9v15M13 10h7v11M2 21h20M7 10h2m-2 4h2m-2 4h2m7-4h1m-1 4h1',
 mountain:'M1 20l9-17 5 9 3-4 5 12zM6 11l4 2 3-3',
 road:'M3 21 8 3m13 18L16 3m-4 1v3m0 4v3m0 4v3',
 tree:'M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',play:'M7 4v16l13-8z',pause:'M8 5v14m8-14v14'
}
export const icons=(name)=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const marks={
 salt:'<path d="'+paths.salt+'" fill="currentColor"/><path d="M8 14q0 3 3 3" fill="none" stroke-width="1.4"/>',
 rain:'<circle cx="12" cy="12" r="6.5" fill="#163552"/>',
 hydro:'<path d="M3 5h18l-9 15Z" fill="#167add"/>',
 meteo:'<path d="M3 19h18L12 4Z" fill="#223044"/>',
 lake:'<circle cx="12" cy="12" r="11" fill="#168dbb"/><path d="'+paths.wave+'" fill="none" transform="translate(3,4) scale(.75)"/>',
 iot:'<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="'+paths.iot+'" fill="none" transform="translate(3,3) scale(.75)" stroke-width="2.3"/>'
}
export function mark(k){return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="white" stroke-width="1.8" stroke-linecap="round">'+marks[k]+'</svg>'}
export const groups=[
 ['Xâm nhập mặn','salt',[
 ['salt','Điểm đo mặn','#09996b'],['iot','Trạm IoT','#7248bc']]],
 ['Khí tượng thủy văn','rain',[
 ['rain','Điểm đo mưa','#163552'],['meteo','Trạm khí tượng','#223044'],['hydro','Trạm thủy văn','#167add'],['lake','Hồ chứa thượng lưu','#168dbb']]],
 ['Công trình thủy lợi','dam',[
 ['CTTL_2023_Cong','Cống, đập 2023','#d45625'],['CTTL_2023_TramBom','Trạm bơm 2023','#ae3689'],['CTTL_2023_DeBao_BoBao','Đê bao, bờ bao 2023','#ac6734'],['CTTL_2023_KenhMuong','Kênh mương 2023','#026cb4'],['CTTL_2030_NoiDong','Nội đồng 2030','#ab4e93'],['CTTL_2030_NongThonMoi','Nông thôn mới 2030','#d06600'],['CTTL_2030_VungThuyLoi','Vùng thủy lợi 2030','#5777ca'],['CTTL_2030_Vung_HeThong','Vùng và hệ thống 2030','#7e47a2']]],
 ['Hành chính','district',[
 ['DiaGioiHCM','Địa giới TP.HCM','#35618b'],['DiaGioiHuyen','Ranh quận, huyện','#626c9b'],['DiaPhanHuyen','Địa phận quận, huyện','#4388c1'],['DiaPhanXa','Địa phận phường, xã','#8277af']]],
 ['Địa hình','mountain',[['DiemDoCao','Điểm độ cao','#a55d27'],['MatCatDiaHinh','Mặt cắt địa hình','#b05397']]],
 ['Giao thông','road',[['GiaoThong_line','Tim đường','#d28624'],['GiaoThong_polygon','Mặt đường','#e59541']]],
 ['Thủy hệ','wave',[['ThuyHe_line','Tuyến sông, rạch','#2691ce'],['ThuyHe_polygon','Mặt nước','#45b5e1']]],
 ['Sử dụng đất','tree',[['DatSXNN_2020','Đất nông nghiệp 2020','#78be69'],['HienTrangSDD_2020','Hiện trạng 2020','#cd987a'],['QuyHoachSDD_2030','Quy hoạch 2030','#a08ab5']]]
]
export const catalog=Object.fromEntries(groups.flatMap(g=>g[2]).map(([key,name,color])=>[key,{name,color}]))
export const land={
 LUC:['#ffdc79','Chuyên trồng lúa nước'],LUA:['#f8c062','Trồng lúa'],CLN:['#f5b28a','Cây lâu năm'],NNL:['#f7de9c','Nông nghiệp khác'],
 NTS:['#7ad9da','Nuôi trồng thủy sản'],LMU:['#eab3cd','Làm muối'],RSX:['#5ca879','Rừng sản xuất'],RPH:['#94d363','Rừng phòng hộ'],RDD:['#41a47c','Rừng đặc dụng'],
 SON:['#75c5ea','Sông, ngòi, kênh, rạch'],ODT:['#ef91a3','Đất ở đô thị'],ONT:['#f2b99d','Đất ở nông thôn'],SKK:['#aa9ed4','Khu công nghiệp'],other:['#c8b5a9','Loại đất khác']
}
export const esc=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]))
export const num=(v,n=2)=>Number(v).toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n})
export const date=(v,clock=false)=>new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',...(clock?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})}).format(new Date(v))
export const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim()
export const coord=([x,y])=>y.toFixed(6)+'° N · '+x.toFixed(6)+'° E'
export const props=p=>'<dl class="props">'+Object.entries(p).filter(([,v])=>v!=null&&String(v).trim()).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'
export const ll=([x,y])=>[y,x]
export const bounds=b=>[[b[1],b[0]],[b[3],b[2]]]
export const salt=s=>s.group==='salt'||s.group==='iot'
export const title=s=>s.name+(s.group==='iot'?' (IoT)':'')
export function save(name,blob){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function csv(name,rows){
 const field=v=>'"'+(/^[=+@\-]/.test(v)&&!Number.isFinite(+v)?"'":'')+String(v??'').replaceAll('"','""')+'"'
 save(name+'.csv',new Blob(['\ufeff',rows.map(row=>row.map(field).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
}
export const levels={
 thresholds:null,
 colors:['#098862','#d99a07','#ef7418','#cf3342'],
 index(value){return this.thresholds?.filter(x=>Number(value)>=x).length??0},
 color(value){return this.colors[this.index(value)]},
 label(value){const i=this.index(value);return i?'Mức '+i:'Dưới ngưỡng'}
}
