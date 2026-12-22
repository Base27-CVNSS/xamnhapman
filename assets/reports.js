import {levels,salt,esc,catalog,icons,num,date,title,props,coord,csv} from './catalog.js'
const $=q=>document.querySelector(q)
const btn=(action,text,ic='download')=>'<button class="secondary" data-action="'+action+'">'+icons(ic)+text+'</button>'
const change=s=>Math.round((s.info.latest_value-s.info.previous_value)*100)/100
const signed=x=>(x>0?'+':'')+num(x)
const stamp=(s,prev=false)=>date(s.info[prev?'previous_date':'latest_date'],s.group==='iot')
const range=values=>num(Math.min(...values))+' – '+num(Math.max(...values))
const details=s=>'<button data-detail="'+s.code+'">'+esc(title(s))+'</button>'
function period(run){return date(run.timeGrid[0])+' – '+date(run.timeGrid.at(-1))}
function chart(values){
 const a=Math.min(...values),b=Math.max(...values),lo=Math.max(0,a-.02),hi=b+.02
 const xy=(v,i)=>[43+496*i/(values.length-1),134-117*(v-lo)/(hi-lo)]
 const line=values.map((v,i)=>xy(v,i).join(',')).join(' ')
 const axis=[0,.5,1].map(t=>'<path d="M43 '+(134-t*117)+'h496" stroke="#d2e2ed"/><text x="3" y="'+(138-t*117)+'">'+num(lo+t*(hi-lo))+'</text>').join('')
 return '<svg class="plot" viewBox="0 0 550 150" role="img" aria-label="Đường dự báo độ mặn theo thời gian" fill="#576e82" font-size="11">'+axis+'<polygon points="43,134 '+line+' 539,134" fill="#1074ca20"/><polyline points="'+line+'" fill="none" stroke="#106eca" stroke-width="2.4" stroke-linejoin="round"/></svg>'
}
export function reports(stations,forecasts,layers){
 const all=stations.filter(salt),lookup=c=>stations.find(s=>s.code===c)
 const modal=$('#modal'),body=$('#dialogBody')
 let chosen,sorted=all,group='all',sort='default'
 function open(name,html,narrow=false){
  $('#dialogTitle').textContent=name;body.innerHTML=html;body.scrollTop=0
  modal.classList.toggle('narrow',narrow)
  if(!modal.open)modal.showModal()
 }
 function quick(){
  sorted=all.filter(s=>group==='all'||s.group===group)
  if(sort==='value')sorted.sort((a,b)=>b.info.latest_value-a.info.latest_value)
  if(sort==='date')sorted.sort((a,b)=>Date.parse(b.info.latest_date)-Date.parse(a.info.latest_date))
  if(sort==='name')sorted.sort((a,b)=>a.name.localeCompare(b.name,'vi'))
  const rows=sorted.map(s=>{
   const delta=change(s)
   return '<tr><td>'+details(s)+'</td><td>'+stamp(s)+'</td><td><b>'+num(s.info.latest_value)+'</b>'+(levels.thresholds?'<br><small style="color:'+levels.color(s.info.latest_value)+'">'+levels.label(s.info.latest_value)+'</small>':'')+'</td><td class="'+(delta>0?'pos':'neg')+'">'+signed(delta)+'</td><td>'+(s.series?range(s.series.values):'Chưa có')+'</td><td>'+(s.series?period(s.series.run):'—')+'</td></tr>'
  }).join('')
  open('Báo cáo nhanh độ mặn','<div class="flex"><select aria-label="Loại trạm" id="reportFilter"><option value="all">Tất cả 12 điểm</option><option value="iot">3 trạm IoT</option><option value="salt">9 điểm đo mặn</option></select><select id="sort" aria-label="Sắp xếp"><option value="default">Thứ tự mặc định</option><option value="value">Độ mặn giảm dần</option><option value="date">Mới nhất trước</option><option value="name">Tên từ A đến Z</option></select>'+btn('csv','Xuất CSV')+'</div>'+
   '<p class="muted">Đơn vị ‰ · '+(levels.thresholds?'Ngưỡng tự chọn '+levels.thresholds.map(x=>num(x)).join(' / ')+' ‰ · ':'')+'Chênh lệch so với lần đo liền trước tại từng trạm. Chọn tên để xem biểu đồ và vị trí.</p>'+
   '<div class="table"><table><thead><tr><th>Điểm quan trắc</th><th>Lần đo cuối</th><th>Độ mặn</th><th>Thay đổi</th><th>Dự báo (‰)</th><th>Kỳ dự báo</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   '<p class="note">Số đo được lưu ở các thời điểm khác nhau. Dự báo tháng 9 là dữ liệu lưu trữ. Kỳ 22–31/12/2026 chỉ có ba trạm IoT.</p>')
  $('#reportFilter').value=group;$('#reportFilter').onchange=e=>{group=e.target.value;quick()}
  $('#sort').value=sort;$('#sort').onchange=e=>{sort=e.target.value;quick()}
 }
 function reportCsv(){
  csv('quan-trac-do-man',[['Mã','Trạm','Loại','Kinh độ','Vĩ độ','Lần đo cuối (VN)','Độ mặn (‰)','Kỳ trước','Giá trị trước (‰)','Chênh lệch (‰)','Kỳ dự báo','Min (‰)','Max (‰)'],...sorted.map(s=>[s.code,s.name,catalog[s.group].name,...s.xy,stamp(s),s.info.latest_value,stamp(s,true),s.info.previous_value,change(s),...(s.series?[period(s.series.run),Math.min(...s.series.values),Math.max(...s.series.values)]:['','',''])])])
 }
 function preview(s){
  const p=s.info
  return '<div class="popup"><h3>'+esc(title(s))+'</h3><small>'+catalog[s.group].name+' · '+s.code+'</small>'+
   (salt(s)?'<div class="big"><strong style="color:'+levels.color(p.latest_value)+'">'+num(p.latest_value)+' ‰</strong> · '+signed(change(s))+' ‰</div><div>Quan trắc · '+stamp(s)+'</div><div class="muted">Kỳ trước '+num(p.previous_value)+' ‰ · '+stamp(s,true)+'</div>':'<p>'+esc(p.YeuTo)+'</p>')+
   '<small>'+coord(s.xy)+'</small><button class="primary" data-detail="'+s.code+'">Xem chi tiết '+icons('right')+'</button></div>'
 }
 function detail(code){
  const s=chosen=lookup(code),p=s.info
  const info=props({'Mã trạm':code,'Tọa độ WGS84':coord(s.xy),'Phân loại':p.PhanLoai||catalog[s.group].name,'Yếu tố':p.YeuTo||(salt(s)?'Độ mặn (‰)':''),'Tần suất':p.TanSuat||p.Tansuat,'Theo dõi từ':p.start_date?date(p.start_date):p.ThoiGian,'Số bản ghi tại nguồn':p.total_records?num(p.total_records,0):null,'Ghi chú':p.Note})
  const summary=salt(s)?'<div class="stats"><div>Lần đo cuối<b>'+num(p.latest_value)+' ‰</b><small>'+stamp(s)+'</small></div><div>Kỳ trước<b>'+num(p.previous_value)+' ‰</b><small>'+stamp(s,true)+'</small></div><div>Thay đổi<b>'+signed(change(s))+' ‰</b><small>So với kỳ trước</small></div></div>':''
  open(title(s),'<div class="flex"><button class="secondary" data-action="report">Báo cáo nhanh</button><button class="primary" data-zoom="'+code+'">'+icons('pin')+'Xem trên bản đồ</button></div>'+summary+
   (s.series?'<div id="graph"></div>':salt(s)?'<p class="note">Chưa có chuỗi dự báo cho điểm này.</p>':'<p class="note">Tệp nguồn cung cấp thông tin trạm và yếu tố theo dõi. Chưa có chuỗi số đo cho trạm này.</p>')+info,true)
  if(!s.series)return
  const {values,run,daily}=s.series
  function draw(day){
   const step=day?12:1,nums=day?daily.filter((v,i)=>i%12===0):values
   $('#graph').innerHTML='<div class="flex"><h3>Dự báo · '+range(nums)+' ‰</h3><select id="step" aria-label="Bước dự báo"><option value="2">2 giờ</option><option value="24">Theo ngày</option></select></div><p class="muted">'+period(run)+' · Giờ Việt Nam</p><div class="chartBox">'+chart(nums)+'<div class="flex"><input style="flex:1" type="range" id="cursor" aria-label="Mốc dự báo" value="0" max="'+(nums.length-1)+'"><b id="reading"></b></div></div><div class="flex">'+btn('series','CSV dự báo')+'<small class="muted">'+nums.length+' mốc · Kéo để đọc giá trị</small></div>'
   $('#step').value=day?'24':'2';$('#step').onchange=e=>draw(e.target.value==='24')
   const read=()=>{const i=+$('#cursor').value;$('#reading').textContent=date(run.timeGrid[i*step],!day)+' · '+num(nums[i])+' ‰'}
   $('#cursor').oninput=read;read()
  }
  draw(false)
 }
 function series(){
  const {values,daily,run}=chosen.series
  csv('du-bao-'+chosen.code,[['Mã','Thời điểm (VN)','Dự báo 2 giờ (‰)','Dự báo ngày (‰)'],...values.map((v,i)=>[chosen.code,date(run.timeGrid[i],true),v,daily[i]])])
 }
 function news(){
  const iot=all.filter(s=>s.group==='iot')
  open('Bản tin xâm nhập mặn','<p class="muted">Tổng hợp từ dữ liệu lưu ngày 22/12/2026 · Giờ Việt Nam</p><h3>Quan trắc lúc 07:00 ngày 22/12</h3><p>Trong ba trạm IoT, Cống Kênh C ghi nhận độ mặn cao nhất (0,76 ‰), giảm 0,27 ‰ so với 06:00. Cống An Hạ giảm 0,06 ‰. Cống Vườn Thơm giữ nguyên ở mức 0,15 ‰.</p><div class="table"><table><thead><tr><th>Trạm</th><th>06:00</th><th>07:00</th><th>Dự báo 10 ngày</th></tr></thead><tbody>'+iot.map(s=>'<tr><td>'+details(s)+'</td><td>'+num(s.info.previous_value)+' ‰</td><td>'+num(s.info.latest_value)+' ‰</td><td>'+range(s.series.values)+' ‰</td></tr>').join('')+'</tbody></table></div><h3>Kỳ dự báo 22–31/12/2026</h3><p>Mỗi trạm có 120 mốc cách nhau 2 giờ, từ 00:00 ngày 22/12 đến 22:00 ngày 31/12. Khoảng trong bảng là giá trị nhỏ nhất và lớn nhất của cả chuỗi dự báo.</p><p class="note">Bản tin do ứng dụng tổng hợp từ dữ liệu lưu trữ. Không dùng để ra quyết định vận hành công trình hoặc lấy nước khi chưa đối chiếu số đo hiện trường.</p><p>Chín điểm đo thủ công có số liệu vào tháng 9/2026 hoặc tháng 11/2025. Xem ngày đo từng điểm trong báo cáo.</p>'+btn('report','Mở báo cáo nhanh','chart'),true)
 }
 function data(){
  const items=Object.entries(layers).filter(([k])=>k!=='search')
  open('Dữ liệu và nguồn tham khảo','<p>Dữ liệu lưu ngày 22/12/2026 từ tệp WFS, phản hồi API do người dùng cung cấp và thẻ trạm công khai trên <a href="https://xamnhapman.opengis.vn/ban-do" target="_blank" rel="noopener">OpenGIS</a>. Bản đồ độc lập, không tự cập nhật theo thời gian thực.</p><p class="note">Địa danh và địa giới theo bộ dữ liệu gốc gồm 22 đơn vị cấp huyện và 273 đơn vị cấp xã. Không sử dụng như bản đồ hành chính hiện hành. Một đối tượng tuyến thủy hệ không có hình học. Hai lớp cấp huyện biểu diễn cùng địa bàn.</p><p>Trạm IoT có số đo lúc 07:00 và giá trị 06:00 tính từ chênh lệch hiển thị. Điểm thủ công có hai lần đo gần nhất. Màu ký hiệu phân biệt loại trạm. Nguồn không cung cấp ngưỡng phân cấp rủi ro trong tệp dữ liệu.</p><p>Nền địa lý khái quát từ WFS và Natural Earth. Các nền trực tuyến sử dụng OpenStreetMap và Esri. Xuất tọa độ theo WGS84, thứ tự kinh độ, vĩ độ. <a href="https://github.com/Base27-CVNSS/xamnhapman" target="_blank" rel="noopener">Mã nguồn và liên hệ</a></p><div class="flex"><h3>21 lớp · '+num(items.reduce((sum,[,v])=>sum+v.count,0),0)+' bản ghi</h3>'+btn('csvAll','CSV độ mặn')+'</div><div class="table"><table><thead><tr><th>Tên lớp</th><th>Mã WFS</th><th>Số bản ghi</th><th>Tải dữ liệu</th></tr></thead><tbody>'+items.map(([k,v])=>'<tr><td>'+catalog[k].name+'</td><td>'+k+'</td><td>'+num(v.count,0)+'</td><td><button data-export="'+k+'">'+icons('download')+' GeoJSON</button></td></tr>').join('')+'</tbody></table></div>')
 }
 function help(){
  open('Hướng dẫn sử dụng','<h3>Tìm địa điểm và trạm</h3><p>Nhấn phím / rồi gõ tên có dấu hoặc không dấu, mã trạm hay mã cống. Dùng phím mũi tên và Enter để chọn. Bấm biểu tượng lớp để mở danh sách và chọn vùng quan tâm.</p><h3>Đọc bản đồ</h3><p>Chọn biểu tượng trạm để xem thời điểm quan trắc. Nhấn Dự báo, chọn kỳ dữ liệu rồi kéo thanh thời gian hoặc nhấn phát. Các điểm thiếu dự báo trong kỳ được ẩn. Mở Báo cáo nhanh để so sánh từng trạm.</p><h3>Đo và xem thuộc tính</h3><p>Chọn thước hoặc đa giác. Bấm các đỉnh rồi chọn Xong. Dùng Chỉnh sửa để kéo đỉnh hoặc Xóa để làm lại. Nhấn Esc để hủy. Chọn một vùng hoặc tuyến trên lớp đang bật để xem thuộc tính. Đơn vị thuộc tính giữ theo nguồn.</p><p>Chọn nút toàn cảnh để trở về phạm vi ban đầu. Định vị chỉ hoạt động khi trình duyệt cho phép.</p>'+btn('data','Nguồn và tải dữ liệu','db'),true)
 }
 return {quick,detail,preview,news,data,help,series,reportCsv,allCsv(){sorted=all;reportCsv()}}
}
