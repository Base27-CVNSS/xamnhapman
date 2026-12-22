import {levels,icons,mark,groups,catalog,land,esc,num,date,fold,ll,bounds,salt,coord} from './catalog.js'
import {createAtlas,load,unpack} from './atlas.js'
import {stationLabels,measureTools} from './stations.js'
import {floodPanel} from './flood.js'
import {reports} from './reports.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
let toastTimer
function toast(msg,delay=3500){
 clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').hidden=false
 toastTimer=setTimeout(()=>$('#toast').hidden=true,delay)
}
function fail(e){console.error(e);$('#loading').hidden=true;toast('Không thể đọc dữ liệu. Kiểm tra kết nối và tải lại trang. '+e.message,8000)}
async function start(){
 all('[data-icon]').forEach(i=>i.innerHTML=icons(i.dataset.icon))
 for(const el of all('nav button'))if(!el.ariaLabel)el.ariaLabel=el.textContent
 const json=async path=>(await load(path)).json()
 const [manifest,source,iot]=await Promise.all(['layers.json','stations.json','iot.json'].map(json))
 const {forecasts}=source,stations=[...iot,...source.stations]
 for(const run of forecasts)for(const s of run.stations){
  const site=stations.find(z=>z.code===s.manualCode)
  if(site)site.series={run,values:s.values.map(Number),daily:s.dailyValues.map(Number)}
 }
 const report=reports(stations,forecasts,manifest)
 const map=L.map('map',{zoomControl:false,zoomSnap:.1,zoomDelta:.75,minZoom:7,maxZoom:19,zoomAnimation:false,fadeAnimation:false,preferCanvas:true,maxBounds:[[8.8,104.2],[12.7,109]]})
 function home(){
  const {x:w,y:h}=map.getSize()
  const scale=Math.min((w-36)/.73,(h-80)/.80)
  map.setView([w<600?10.745:10.751,w<600?106.695:106.735],Math.min(11.5,Math.log2(Math.max(125,scale)*360/256)),{animate:false})
 }
 home()
 L.control.scale({imperial:false,maxWidth:100}).addTo(map)
 const enabled=new Set(['salt','iot','rain','hydro','meteo','lake','DatSXNN_2020','DiaGioiHCM'])
 const mode={run:null,index:0}
 const atlas=createAtlas(map,manifest,enabled,toast),measure=measureTools(map,$('#measure'),toast)
 const district=$('#district'),dialog=$('#modal'),search=$('#query'),results=$('#results')
 $('#snapshot').textContent='Dữ liệu lưu ngày 22/12/2026'
 const swatch=color=>'<span class="swatch" style="--color:'+color+'"></span>'
 const symbol=k=>manifest[k]?swatch(catalog[k].color):'<span style="color:'+catalog[k].color+'">'+mark(k)+'</span>'
 $('#groups').innerHTML=groups.map(([name,ic,items],i)=>(i===0?'<h2>Dữ liệu chuyên đề</h2>':i===3?'<h2>Dữ liệu nền</h2>':'')+
  '<details '+(i===0?'open':'')+'><summary>'+icons(ic)+name+'<b></b>'+icons('right')+'</summary>'+
  items.map(([k,t])=>'<label class="row">'+symbol(k)+t+'<small>'+num(manifest[k]?.count??stations.filter(s=>s.group===k).length,0)+'</small><input type="checkbox" role="switch" data-key="'+k+'" aria-label="'+t+'"></label>').join('')+
  (i===7?'<label class="opacity">Độ đậm<input type="range" min="0" max="100" value="76" id="opacity"></label>':'')+'</details>').join('')
 $('#opacity').oninput=e=>atlas.opacity(+e.target.value/100)
 const synced=()=>all('input[data-key]').forEach(el=>el.checked=enabled.has(el.dataset.key))
 function legend(){
  synced()
  all('#groups details').forEach(d=>{const count=d.querySelectorAll(':checked').length;d.querySelector('b').textContent=count||''})
  const set=Object.keys(catalog).filter(k=>enabled.has(k))
  const landKey=set.find(k=>manifest[k]?.fields.includes('kihieu1'))
  $('#key').innerHTML=set.filter(k=>k!==landKey).map(k=>'<div>'+symbol(k)+catalog[k].name+'</div>').join('')+
    (landKey?'<b>'+catalog[landKey].name+'</b>'+Object.values(land).slice(0,landKey==='DatSXNN_2020'?9:undefined).map(([c,t])=>'<div>'+swatch(c)+t+'</div>').join(''):'')+
    (!set.length?'Chưa bật lớp nào.':'')
  if(enabled.has('salt')||enabled.has('iot')){
   const t=levels.thresholds
   const summary=t?['Dưới '+num(t[0])+' ‰',...t.map((v,i)=>'Mức '+(i+1)+' từ '+num(v)+' ‰')].map((v,i)=>'<div>'+swatch(levels.colors[i])+v+'</div>').join(''):''
   $('#key').insertAdjacentHTML('afterbegin',summary+'<button class="threshold" data-action="levels">'+(t?'Sửa ngưỡng tự chọn':'Đặt ngưỡng độ mặn')+icons('right')+'</button>')
  }
 }
 function collapseLegend(hide){
  $('#legend').classList.toggle('shrunk',hide)
  $('.title').setAttribute('aria-expanded',!hide)
  $('.title i:last-child').innerHTML=icons(hide?'plus':'minus')
 }
 collapseLegend(innerWidth<=900)
 legend()
 const refresh=stationLabels(map,enabled,stations,mode,s=>{
  pause()
  const f=mode.run&&salt(s)?'<div class="note">Dự báo '+date(mode.run.timeGrid[mode.index],true)+' · '+num(s.series.values[mode.index])+' ‰</div>':''
  popup(ll(s.xy),f+report.preview(s))
 })
 function popup(pos,html){
  L.popup({maxWidth:290,minWidth:Math.min(240,map.getSize().x-95),autoPanPaddingTopLeft:[52,65],autoPanPaddingBottomRight:[15,48],offset:[0,-9]}).setLatLng(pos).setContent(html).openOn(map)
 }
 const indexPromise=unpack(manifest.search)
 Promise.all([atlas.ready,...[...enabled].filter(k=>manifest[k]).map(k=>atlas.get(k))]).then(()=>{atlas.render();refresh();$('#loading').hidden=true}).catch(fail)
 async function toggle(k,state){
  if(state){
   if(manifest[k]?.fields.includes('kihieu1'))for(const key of [...enabled])if(manifest[key]?.fields.includes('kihieu1'))enabled.delete(key)
   enabled.add(k)
  }else enabled.delete(k)
  map.closePopup();legend();refresh()
  try{await atlas.sync(k)}catch(e){enabled.delete(k);legend();fail(e)}
 }
 $('#groups').onchange=e=>{if(e.target.dataset.key)toggle(e.target.dataset.key,e.target.checked)}
 const small=()=>matchMedia('(max-width:900px)').matches
 function side(forceClose=false){
  if(small())document.body.classList.toggle('opened',!forceClose&&!document.body.classList.contains('opened'))
  else document.body.classList.toggle('collapsed')
  map.invalidateSize({pan:true,animate:false});refresh()
 }
 function closeSide(){if(small())side(true)}
 let hitList=[],hitIndex=0,hitPos
 function featurePopup(index){
  const [k,r]=hitList[index];hitIndex=index
  const buttons=hitList.length>1?'<button class="secondary" data-action="next">Đối tượng '+(index+1)+'/'+hitList.length+' · Xem tiếp</button>':''
  popup(hitPos,'<div class="popup">'+atlas.describe(k,r)+buttons+'</div>')
  atlas.highlight(k,r)
 }
 map.on('popupclose',e=>{e.popup.getElement()?.remove();atlas.highlight(null)})
 map.on('click',e=>{
  if(measure.click(e.latlng))return
  hitList=atlas.identify(e.containerPoint);hitPos=e.latlng
  if(hitList.length)featurePopup(0)
 })
 map.on('mousemove',e=>$('#coords').textContent=coord([e.latlng.lng,e.latlng.lat]))
 let geo
 map.on('locationfound',e=>{
  if(geo)geo.remove()
  geo=L.circleMarker(e.latlng,{radius:8,fillColor:'#0881f8',color:'white',fillOpacity:1}).addTo(map)
  map.setView(e.latlng,14);popup(e.latlng,'Vị trí của tôi · Sai số khoảng '+num(e.accuracy,0)+' m')
 }).on('locationerror',()=>toast('Chưa lấy được vị trí. Kiểm tra quyền định vị của trình duyệt.'))
 let timer
 function pause(){clearInterval(timer);timer=null;if($('#play'))$('#play').innerHTML=icons('play')}
 function updateTime(){
  mode.index=+$('#hour').value
  $('#moment').textContent=date(mode.run.timeGrid[mode.index],true)+' · Dự báo (‰)'
  refresh()
 }
 function forecast(index){
  pause();map.closePopup()
  const on=index>=0;mode.run=on?forecasts[index]:null;mode.index=0
  $('#timeline').hidden=!on;$('#stage').classList.toggle('future',on)
  all('[data-mode]').forEach(el=>el.classList.toggle('active',el.dataset.mode===(on?'forecast':'obs')))
  if(!on){refresh();return}
  enabled.add(index===0?'iot':'salt');legend()
  $('#timeline').innerHTML='<select id="run" aria-label="Kỳ dự báo"><option value="0">3 trạm IoT · 22–31/12/2026</option><option value="1">7 điểm đo · 12–21/09/2026 (lưu trữ)</option></select><div><button id="play" aria-label="Phát hoặc tạm dừng">'+icons('play')+'</button><input type="range" id="hour" min="0" max="'+(mode.run.timeGrid.length-1)+'" value="0" aria-label="Thời gian dự báo"></div><div id="moment"></div>'
  $('#run').value=index;$('#run').onchange=e=>forecast(+e.target.value)
  $('#hour').oninput=()=>{map.closePopup();updateTime()}
  $('#play').onclick=()=>{
   if(timer){pause();return}
   map.closePopup();$('#play').innerHTML=icons('pause')
   timer=setInterval(()=>{$('#hour').value=(mode.index+1)%mode.run.timeGrid.length;updateTime()},850)
  }
  updateTime()
 }
 function seeStation(s){
  dialog.close();measure.stop();closeSide();pause()
  if(mode.run&&s.series?.run!==mode.run)forecast(-1)
  enabled.add(s.group);legend()
  map.setView(ll(s.xy),Math.max(12.5,map.getZoom()),{animate:false});refresh()
  popup(ll(s.xy),report.preview(s))
 }
 async function seeFeature(item,areaOnly=false){
  const [,k,i,b]=item
  closeSide();measure.stop()
  const r=(await atlas.get(k))[i]
  if(!areaOnly)await toggle(k,true)
  map.fitBounds(bounds(b),{padding:[48,60],maxZoom:16,animate:false})
  if(!areaOnly){
   hitList=[[k,r]];hitPos=map.getCenter();featurePopup(0)
  }else atlas.highlight(k,r)
 }
 let directory=[],places=[],hits=[],current=-1
 indexPromise.then(list=>{
  places=list.filter(p=>p[1]==='DiaPhanHuyen')
  places.forEach(([title],i)=>district.add(new Option(title,i)))
  directory=[...stations.map(s=>[s.name,s.group,s.code,s.xy,s.code]),...list].map(item=>({item,term:fold(item[0]+' '+(item[4]||''))}))
  if(search.value)lookup()
 }).catch(fail)
 district.onchange=()=>{
  map.closePopup();atlas.highlight(null)
  if(!district.value){home();closeSide();return}
  seeFeature(places[+district.value],true).catch(fail)
 }
 function lookup(){
  const q=fold(search.value)
  current=-1;hits=[]
  if(!q){results.hidden=true;return}
  const words=q.split(' ')
  const matches=directory.filter(d=>words.every(x=>d.term.includes(x)))
  const score=d=>(manifest[d.item[1]]?5:0)+(d.term.startsWith(q)?0:2)+(fold(d.item[0])===q?-8:0)
  matches.sort((a,b)=>score(a)-score(b)||a.term.length-b.term.length)
  hits=matches.slice(0,35).map(d=>d.item)
  results.hidden=false
  results.innerHTML=hits.map(([title,k,id,b,note],i)=>'<button type="button" data-find="'+i+'">'+symbol(k)+'<span>'+esc(title)+'<small>'+catalog[k].name+(note?' · '+esc(note):'')+'</small></span></button>').join('')||'<p>'+(directory.length?'Không tìm thấy. Thử tên ngắn hơn.':'Đang mở chỉ mục…')+'</p>'
 }
 function choose(i){
  const item=hits[i];if(!item)return
  search.value=item[0];results.hidden=true;search.blur()
  if(manifest[item[1]])seeFeature(item).catch(fail)
  else seeStation(stations.find(s=>s.code===item[2]))
 }
 search.oninput=lookup;search.onfocus=lookup
 search.onkeydown=e=>{
  if(!hits.length||!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault();current=(current+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length
  all('[data-find]').forEach((b,i)=>b.classList.toggle('focus',i===current));results.children[current].scrollIntoView({block:'nearest'})
 }
 $('#search').onsubmit=e=>{e.preventDefault();choose(Math.max(0,current))}
 document.addEventListener('keydown',e=>{
  if(dialog.open)return
  if(e.key==='Escape'){search.blur();results.hidden=true;map.closePopup();measure.stop();closeSide()}
  if(e.key==='/'&&e.target!==search){e.preventDefault();search.focus();search.select()}
 })
 function configure(){
  pause()
  $('#dialogTitle').textContent='Ngưỡng độ mặn tự chọn'
  dialog.classList.add('narrow')
  $('#dialogBody').innerHTML='<p>Đặt ba mốc tăng dần để đổi màu ký hiệu, số đo và phân nhóm trong báo cáo. Các mức chỉ phục vụ so sánh trong phiên này. Đây không phải cấp cảnh báo chính thức.</p><form id="limits"><div class="stats">'+[0,1,2].map(i=>'<div><label>Mức '+(i+1)+' (‰)<input aria-label="Mức '+(i+1)+'" type="number" step="0.01" min="0.01" required value="'+(levels.thresholds?.[i]??'')+'"></label></div>').join('')+'</div><p id="warn" role="alert"></p><div class="flex"><button class="primary" type="submit">Áp dụng</button><button class="secondary" type="button" id="noLevel">Bỏ phân mức</button></div></form>'
  dialog.showModal()
  function set(t){levels.thresholds=t;dialog.close();map.closePopup();legend();refresh()}
  $('#limits').onsubmit=e=>{
   e.preventDefault()
   const t=all('#limits input').map(el=>el.valueAsNumber)
   if(!(t[0]<t[1]&&t[1]<t[2])){$('#warn').textContent='Ba mốc phải tăng dần.';return}
   set(t)
  }
  $('#noLevel').onclick=()=>set(null)
 }
 const floods=floodPanel({map,atlas,json,dialog,popup,prepare:()=>{
  pause();measure.stop();closeSide();map.closePopup();atlas.highlight(null);district.value=''
 }})
 const actions={
  flood(){pause();floods.open()},clearFlood:floods.clear,
  levels:configure,
  home(){floods.clear();measure.stop();district.value='';map.closePopup();atlas.highlight(null);home();closeSide()},
  in:()=>map.zoomIn(.75),out:()=>map.zoomOut(.75),side:()=>side(),
  legend(){collapseLegend(!$('#legend').classList.contains('shrunk'));refresh()},
  locate:()=>map.locate({timeout:12000}),line:()=>measure.start('line'),polygon:()=>measure.start('polygon'),
  report:report.quick,news:report.news,data:report.data,help:report.help,close:()=>dialog.close(),
  csv:report.reportCsv,csvAll:report.allCsv,series:report.series,next:()=>featurePopup((hitIndex+1)%hitList.length)
 }
 document.addEventListener('click',async e=>{
  if(!e.target.closest('#search'))results.hidden=true
  const b=e.target.closest('button')
  if(!b)return
  const {action,detail,zoom,export:key,find,base,mode:m}=b.dataset
  if(action){if(dialog.open||["report","news","data","help"].includes(action))pause();actions[action]?.()}
  if(detail){pause();report.detail(detail)}
  if(zoom)seeStation(stations.find(s=>s.code===zoom))
  if(find!=null)choose(+find)
  if(base){atlas.switchBase(base);closeSide()}
  if(m)forecast(m==='obs'?-1:0)
  if(key){
   b.disabled=true;const label=b.innerHTML;b.textContent='Đang xuất…'
   try{await atlas.exportLayer(key)}catch(e){b.textContent='Lỗi tải';console.error(e);return}
   finally{b.disabled=false}
   b.innerHTML=label
  }
 },true)
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 function floodLink(){
  const page=new Map([['#ngap','pc'],['#doi-chieu','guide'],['#so-anh','photo']]).get(location.hash)
  if(page){pause();floods.open(page)}
 }
 window.addEventListener('hashchange',floodLink)
 floodLink()
 window.addEventListener('resize',()=>{map.invalidateSize();refresh()})
}
start().catch(fail)
