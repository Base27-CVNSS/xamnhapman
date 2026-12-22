import {comparePhotos} from './compare.js'
import {esc,fold,ll,icons,csv} from './catalog.js'
const $=q=>document.querySelector(q)
const sources={
 pc:'https://csgt-congan.hochiminhcity.gov.vn/wps/portal/Home/trang-chu/noi-dung-chi-tiet/tin-tuc-hoat-dong/pc08-tuyentruyen122diemngapnuoc2026',
 streets:'https://ttbc-hcm.gov.vn/159-diem-ngap-o-tp-hcm-ban-do-24-tuyen-ngap-nang-thuong-xuyen-can-luu-y-1022396.html',
 city:'https://thanhnien.vn/tphcm-ngap-o-dau-va-lo-trinh-khac-phuc-ra-sao-185261013100305337.htm',
 summary:'https://smartrealtors.vn/cap-nhat-ban-do-ngap-nuoc-thanh-pho-2020/',
 live:'https://nuoclen.com/',forecast:'https://canhbaongap.net/',cam:'https://floodcam.baonamdts.com/',
 traffic:'https://rin2401.github.io/map/',community:'https://ngapung.live/',
 udi:'https://dost.hochiminhcity.gov.vn/hoat-dong-so-khcn/nhieu-ung-dung-thiet-thuc-phuc-vu-nguoi-dan/',
 research:'https://dost.hochiminhcity.gov.vn/hoat-dong-so-khcn/gan-canh-bao-va-giam-sat-ngap-voi-van-hanh-do-thi-thong-minh/'
}
const link=(k,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[k]+'">'+title+' ↗</a>'
const pad=n=>String(n).padStart(2,'0')
const labels={rain:'Mưa',tide:'Triều',core:'Ngoài Thủ Đức cũ',east:'Thủ Đức cũ'}
const note='<small class="flNote">Danh mục nguy cơ năm 2026 · Chưa có dữ liệu ngập trực tiếp trong WebGIS.</small>'
function guide(names){
 return '<section class="flGuide"><h3>Ba số liệu trả lời ba câu hỏi khác nhau</h3>'+
 '<p><b>122 mục</b> của '+link('pc','Phòng CSGT TP.HCM')+' ngày 10/10/2026 cho biết đường, nút giao và đoạn đường cần lưu ý khi mưa hoặc triều. Mỗi mục giữ riêng phạm vi được mô tả.</p>'+
 '<p><b>159 vị trí</b> là thống kê toàn thành phố sau hợp nhất. Các khu vực TP.HCM cũ, Bình Dương cũ và Bà Rịa – Vũng Tàu cũ lần lượt có 76, 52 và 31 vị trí theo '+link('city','Thanh Niên dẫn Sở Xây dựng')+'. Chưa có đủ tọa độ của 159 vị trí trong bản này.</p>'+
 '<p><b>24 tuyến</b> thuộc nhóm ngập nặng thường xuyên ở TP.HCM cũ, gồm 14 tuyến ngoài Thủ Đức cũ và 10 tuyến ở Thủ Đức cũ. Đối chiếu '+link('streets','Trung tâm Báo chí TP.HCM, 11/10')+' với '+link('summary','SmartRealtors, 30/11')+'. Đơn vị đếm và phạm vi khác nhau nên không cộng các số liệu này.</p>'+
 '<p><b>'+names.length+' tên trùng</b> gồm '+names.map(esc).join(', ')+'. Chỉ so tên đường chính và đường giao trực tiếp. Đường làm mốc đầu hoặc cuối đoạn không tính. Trùng tên chưa chứng minh trùng vị trí.</p>'+
 '<h3>Kiểm tra trên Nước Lên · 22/12/2026</h3>'+
 '<p>Ba kết quả được chọn theo tên đường và phường. '+link('live','Nước Lên')+' không ghi nhận báo ngập trong 1 km quanh mỗi kết quả tại thời điểm tra. Riêng Nguyễn Văn Hưởng có một đoạn hay ngập trong 500 m. Các bán kính chỉ áp dụng quanh điểm tìm kiếm. Tình hình có thể thay đổi.</p>'+
 '<div class="flCases">'+[['Nguyễn Văn Hưởng','An Khánh · Triều, có trong nhóm 24 tuyến.'],['Trần Xuân Soạn','Tân Thuận · Triều, đoạn Huỳnh Tấn Phát đến Lâm Văn Bền.'],['Mai Chí Thọ','An Khánh · Ba mục do mưa và một mục do triều trước New City.']].map(([n,t])=>'<button data-case="'+n+'"><b>'+n+'</b>'+t+'</button>').join('')+'</div>'+
 '<h3>Cách kiểm tra trước khi dùng thông tin</h3>'+
 '<p><b>1. Xác định vị trí.</b> Đối chiếu phường, đường giao và hướng đi. Nét tím hiển thị hình học trùng tên trên lớp giao thông WFS cũ. Lớp có thể thiếu đoạn, có nhiều tuyến cùng tên hoặc tên đã đổi. Chấm viền tím là đỉnh chung duy nhất giữa hai đường trong lớp đã làm tròn. Cả hai chỉ hỗ trợ định vị. Nguồn PC08 không cung cấp tọa độ đo ngập cho các mục trên.</p>'+
 '<p><b>2. Đọc dự báo và quan trắc riêng.</b> '+link('forecast','FloodGIS')+' dùng để tra dự báo. Hãy kiểm tra giờ chạy mô hình và hạn dự báo. '+link('live','Nước Lên')+' có radar mưa, báo ngập và tìm đường thử nghiệm. '+link('community','Ngập Úng')+' cho phép báo tin và chọn loại xe. Tin cộng đồng có thể thiếu, trễ hoặc chưa được xác minh.</p>'+
 '<p><b>3. Kiểm tra hình ảnh.</b> Mở '+link('cam','FloodCAM III')+' hoặc '+link('traffic','bản đồ camera giao thông')+' nếu có hình phù hợp. Xem giờ chụp, hướng nhìn và tình trạng che khuất. Tham khảo '+link('udi','UDI Maps')+' và '+link('research','nghiên cứu camera của TP.HCM')+'. Các liên kết mở ngoài, trang này chưa nhận ảnh hay số đo tự động.</p>'+
 '<h3>Đánh giá WebGIS và ưu tiên phát triển</h3>'+
 '<p>WebGIS có dữ liệu thủy hệ, cống, trạm và lớp địa hình để khảo sát, dùng được cả khi mất mạng nếu mở bản HTML đóng gói. Dữ liệu hiện là bản lưu. Địa giới cũ hạn chế việc tìm tuyến ở khu vực mới. Các kỳ đo mặn khác tháng cần được đọc theo ngày tại từng trạm.</p>'+
 '<p><b>Ưu tiên 1 · Xác minh hiện trường.</b> Tại mỗi nút giao, đặt cạnh nhau ảnh mới và ảnh lúc khô cùng góc nhìn. Ghi thời gian, nguồn, trạng thái mất tín hiệu. Chỉ hiển thị độ sâu khi có thước hoặc cảm biến đã hiệu chuẩn. Làm mờ biển số, khuôn mặt trước khi chia sẻ.</p>'+
 '<p><b>Ưu tiên 2 · Tách nguyên nhân.</b> So lượng mưa (mm), mực triều (m theo cùng mốc cao độ), độ sâu nước trên đường (cm) và độ mặn (‰) theo thời gian. Đối chiếu vận hành cống khi có nhật ký. Chỉ dùng dữ liệu đồng thời và đúng vị trí để kiểm định dự báo.</p>'+
 '<p><b>Ưu tiên 3 · Cảnh báo.</b> Cho phép theo dõi đoạn đường, xác nhận còn ngập hoặc đã rút. Tin quá hạn chuyển về chưa rõ. Chỉ gợi ý đường tránh khi có mạng đường, hướng lưu thông và thông tin phong tỏa đủ mới. Không cam kết an toàn khi thiếu báo cáo.</p></section>'
}
export function floodPanel({map,atlas,json,dialog,popup,prepare}){
 let data,refs,pc,routes,common,loading,tab='pc',query='',filter='all',current=[],generation=0
 let release
 function cleanup(){release?.();release=null}
 dialog.addEventListener('close',()=>{if(!dialog.open)cleanup()})
 const overlay=L.layerGroup().addTo(map),strip=$('#floodStrip')
 const key='GiaoThong_line'
 async function init(){
  ;[data,refs]=await Promise.all([json('flood.json'),json('flood-index.json')])
  const names=[...data.core,...data.east]
  pc=['rain','tide'].flatMap((kind,g)=>data[kind].map(([name,desc,cross],i)=>({
   id:(g?'T':'M')+pad(i+1),kind,name,desc,cross,links:names.filter(n=>n===name||n===cross)
  })))
  routes=names.map((name,i)=>({id:'D'+pad(i+1),name,kind:i<data.core.length?'core':'east',
   desc:'Ngập nặng thường xuyên',links:pc.filter(r=>r.links.includes(name)).map(r=>r.id)}))
  common=routes.filter(r=>r.links.length).map(r=>r.name)
  if(pc.length!==122||routes.length!==24||common.length!==8)throw Error('Danh mục chưa đồng bộ')
 }
 function clear(){generation++;overlay.clearLayers();strip.hidden=true}
 function showLegend(text){
  $('#floodBack').innerHTML=icons('wave')+'<span>'+esc(text)+'<small>Tham chiếu WFS · Không thể hiện mức ngập</small></span>'
  strip.hidden=false
 }
 function point(row){
  const pos=ll(refs.junctions[row.id])
  const title=row.name+' · '+row.desc
  const marker=L.circleMarker(pos,{radius:8,color:'#5b33ba',fillColor:'#fff',weight:4,fillOpacity:1,bubblingMouseEvents:false})
  marker.bindTooltip(esc(title),{direction:'top'}).on('click',()=>popup(pos,'<b>'+esc(title)+'</b><p>Nguy cơ do '+labels[row.kind].toLowerCase()+' · PC08 '+row.id+'</p>Giao lộ suy ra từ WFS. Chưa xác minh hiện trường.'))
  marker.addTo(overlay)
  return pos
 }
 async function locate(rows,all=false){
  clear()
  const version=generation
  const one=rows[0]
  const nodes=rows.filter(r=>refs.junctions[r.id])
  if(!one)return
  const road=!all&&!nodes.length
  const lines=road?(await atlas.get(key)):null
  if(version!==generation||!dialog.open)return
  let box
  if(road){
   const paths=refs.streets[one.name].flatMap(i=>{
    const row=lines[i]
    if(fold(row[3][3])!==fold(one.name))throw Error('Tên đường đã thay đổi')
    return row[2].map(path=>path.map(ll))
   })
   L.polyline(paths,{color:'#fff',weight:8,opacity:.88,interactive:false}).addTo(overlay)
   const line=L.polyline(paths,{color:'#6237bb',weight:4,opacity:.95,interactive:false}).addTo(overlay)
   box=line.getBounds()
  }else box=L.latLngBounds(nodes.map(point))
  prepare();dialog.close()
  map.fitBounds(box,{paddingTopLeft:[60,123],paddingBottomRight:[45,92],maxZoom:15.5,animate:false})
  showLegend(all?nodes.length+' giao lộ trong bộ lọc':one.name+(road?' · Theo tên': ' · '+one.desc))
 }
 function render(){
  const content=$('#flList')
  const q=fold(query).split(' ').filter(Boolean)
  const list=tab==='pc'?pc:routes
  current=list.filter(r=>{
   const s=fold([r.id,r.name,r.desc,...r.links].join(' ')).split(' ')
   return (filter==='all'||r.kind===filter||(filter==='both'&&r.links.length)||(filter==='geo'&&refs.junctions[r.id]))&&q.every(w=>s.some(token=>token.startsWith(w)))
  })
  const num=current.filter(r=>refs.junctions[r.id]).length
  $('#flCount').textContent=current.length+' / '+list.length+(tab==='pc'?' mục':' tuyến')
  $('#flCsv').disabled=!current.length
  $('#flNodes').hidden=!num
  $('#flNodes').textContent='Xem '+num+' giao lộ'
  content.innerHTML=current.map(r=>{
   const node=refs.junctions[r.id],street=refs.streets[r.name]
   const match=r.links.length?'<span class="flMatch">'+(tab==='pc'?'Nhóm 24 · ':'PC08 · ')+r.links.map(esc).join(', ')+'</span>':''
   return '<div class="flRow"><div class="flKind '+r.kind+'">'+esc(labels[r.kind])+'<small>'+r.id+'</small></div>'+
    '<div><strong>'+esc(r.name)+'</strong><small>'+esc(r.desc)+'</small>'+match+'</div>'+
    (node||street?'<button type="button" class="secondary" data-show="'+r.id+'">'+icons('pin')+(node?'Giao lộ':'Tên đường')+'</button>':'<small class="flEmpty">Chưa định vị</small>')+'</div>'
  }).join('')||'<p class="flNothing">Không có kết quả trong bộ lọc này. Thử bỏ bớt từ khóa hoặc chọn Tất cả.</p>'
  content.scrollTop=0
 }
 function download(){
  const ids=tab==='pc'
  csv('ngap-2026-'+(ids?'PC08':'24-tuyen'),[['Mã nội bộ','Nhóm','Tên','Vị trí hoặc loại','Đối chiếu tên','Tham chiếu WFS','Kinh độ giao lộ','Vĩ độ giao lộ','Ngày nguồn','URL','Lưu ý'],
   ...current.map(r=>[r.id,labels[r.kind],r.name,r.desc,r.links.join(' | '),refs.junctions[r.id]?'Đỉnh chung':refs.streets[r.name]?'Tên đường':'Chưa định vị',...(refs.junctions[r.id]||['','']),ids?'2026-10-10':'2026-10-11',ids?sources.pc:sources.streets,'Nguy cơ lịch sử. Tọa độ WFS tham khảo, chưa xác minh ngập.'])])
 }
 function build(){
  cleanup()
  const isPC=tab==='pc'
  const opts=isPC?['rain','tide','both','geo']:['core','east','both']
  const labels2={...labels,both:'Trùng tên',geo:'Có giao lộ WFS'}
  const body=$('#dialogBody')
  body.innerHTML='<div id="floodUI"><div class="flTabs">'+[['pc','122 mục CSGT'],['street','24 tuyến'],['photo','So ảnh'],['guide','Đối chiếu & nguồn']].map(([id,t])=>'<button data-fpage="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>'+
  (tab==='photo'?'<div id="flPhoto"></div>':tab==='guide'?guide(common):
   '<div class="flIntro">'+note+'<div>'+link('live','Nước Lên')+' '+link('forecast','FloodGIS')+' '+link('cam','FloodCAM')+'</div></div>'+
   '<div class="flTools"><input id="flSearch" type="search" aria-label="Tra cứu nguy cơ ngập" placeholder="Tên đường, giao lộ, khu vực…" value="'+esc(query)+'">'+
   '<select id="flFilter" aria-label="Lọc danh mục"><option value="all">Tất cả</option>'+opts.map(k=>'<option value="'+k+'">'+labels2[k]+(data[k]?' · '+data[k].length:'')+'</option>').join('')+'</select>'+
   '<button class="secondary" id="flCsv">'+icons('download')+'CSV</button></div>'+
   '<div class="flMeta"><strong id="flCount" role="status"></strong><button id="flNodes" hidden></button>'+
   (isPC?link('pc','PC08 · 10/10/2026'):link('streets','TTBC · 11/10/2026'))+'</div>'+
   '<div id="flList" tabindex="0" aria-label="Kết quả tra cứu"></div>'+
   '<div class="flFooter">'+(isPC?'83 mục do mưa, 39 do triều.':'20/24 tên có trên bản đồ giao thông cũ.')+' Vị trí WFS chỉ dùng để dò đường. <button data-fpage="guide">Vì sao có 159 vị trí?</button></div>')+'</div>'
  body.scrollTop=0
  const ui=$('#floodUI')
  ui.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   const {fpage,case:sample,show}=b.dataset
   if(fpage||sample){tab=fpage||'pc';filter='all';query=sample||'';build();return}
   if(b.id==='flCsv'){download();return}
   if(show||b.id==='flNodes'){
    b.disabled=true
    try{await locate(show?current.filter(r=>r.id===show):current,!show)}
    catch(err){clear();b.textContent='Lỗi tải, thử lại';console.error(err)}
    finally{b.disabled=false}
   }
  }
  if(tab==='photo')release=comparePhotos($('#flPhoto'),pc)
  else if(tab!=='guide'){
   $('#flSearch').oninput=e=>{query=e.target.value;render()}
   $('#flFilter').value=filter
   $('#flFilter').onchange=e=>{filter=e.target.value;render()}
   render()
  }
 }
 async function open(page){
  cleanup()
  if(page){query='';filter='all';tab=page}
  $('#dialogTitle').textContent='Nguy cơ ngập · TP.HCM 2026'
  dialog.classList.remove('narrow')
  $('#dialogBody').innerHTML='<p id="flWaiting">Đang tải danh mục…</p>'
  if(!dialog.open)dialog.showModal()
  try{await (loading??=init());if(dialog.open&&$('#flWaiting'))build()}
  catch(e){loading=null;if($('#flWaiting'))$('#flWaiting').textContent='Chưa tải được danh mục. Đóng và mở lại để thử lại.';console.error(e)}
 }
 return {open,clear}
}
