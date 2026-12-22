import {esc} from './catalog.js'

// Object URLs live only while this panel is in use. No EXIF or device clock is used as an observation time.
export function comparePhotos(panel,rows){
 const names=['Ảnh mốc lúc khô','Ảnh cần kiểm tra']
 const images=[null,null],urls=[null,null]
 const field=(title,i)=>'<div class="photoField"><label>'+title+'<input type="file" data-photo="'+i+'" accept="image/jpeg,image/png,image/webp"></label><label>Giờ chụp tại Việt Nam (nếu biết)<input type="datetime-local" data-time="'+i+'"></label></div>'
 panel.innerHTML='<h3>So sánh ảnh tại cùng một vị trí</h3>'+
  '<p>Chọn hai ảnh có cùng hướng, độ phóng đại và khung hình. Ảnh được xem trên thiết bị và được gỡ khi chuyển mục hoặc đóng bảng. Công cụ không tính độ sâu từ ảnh.</p>'+
  '<label>Địa điểm tham chiếu<select id="photoSite"><option value="">Ngoài danh mục hoặc chưa xác định</option>'+
  rows.map(r=>'<option value="'+r.id+'">'+esc(r.id+' · '+r.name+' · '+r.desc)+'</option>').join('')+'</select></label>'+
  '<div class="photoFields">'+names.map(field).join('')+'</div>'+
  '<div id="photoStatus" role="status"></div><div id="photoView" hidden><div id="comparison"><div></div></div>'+
  '<label id="photoSlider">Kéo để so ảnh<input type="range" min="0" max="100" value="50"></label></div>'+
  '<button class="secondary" id="photoReset">Xóa ảnh và thời gian</button>'
 const $=q=>panel.querySelector(q)
 const status=$('#photoStatus'),view=$('#photoView'),stage=$('#comparison'),slider=$('#photoSlider input')
 const labels=names.map((name,i)=>{
  const tag=document.createElement('span')
  tag.className='photoTag tag'+i
  stage.append(tag)
  return tag
 })
 const wipe=i=>{
  images[i]?.remove();images[i]=null
  if(urls[i])URL.revokeObjectURL(urls[i])
  urls[i]=null
 }
 function update(){
  const ready=images.every(Boolean)
  const times=names.map((n,i)=>$('[data-time="'+i+'"]').value)
  labels.forEach((tag,i)=>{
   const value=times[i]
   tag.textContent=names[i]+(value?' · '+value.slice(11)+' '+value.slice(0,10).split('-').reverse().join('/'):' · Chưa rõ giờ')
  })
  view.hidden=true
  if(!ready){status.textContent='Đã mở '+images.filter(Boolean).length+'/2 ảnh · JPG, PNG hoặc WebP, tối đa 12 MB mỗi ảnh.';return}
  const [a,b]=images.map(img=>img.naturalWidth/img.naturalHeight)
  if(Math.abs(a/b-1)>.005){
   status.textContent='Tỷ lệ hai khung hình khác nhau. Chọn ảnh cùng tỷ lệ để tránh làm lệch vị trí.'
   return
  }
  stage.style.aspectRatio=String(a)
  stage.style.maxWidth=(a*44)+'vh'
  view.hidden=false
  const site=$('#photoSite')
  status.textContent=site.options[site.selectedIndex].text+(times.every(Boolean)&&times[1]<=times[0]?' · Kiểm tra lại thứ tự giờ chụp.':'')
 }
 slider.oninput=()=>stage.style.setProperty('--split',slider.value+'%')
 $('#photoSite').onchange=update
 names.forEach((title,i)=>{
  $('[data-time="'+i+'"]').onchange=update
  $('[data-photo="'+i+'"]').onchange=async e=>{
   const file=e.target.files[0]
   wipe(i);update()
   if(!file)return
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024**2){
    status.textContent='Cần một ảnh JPG, PNG hoặc WebP tối đa 12 MB.';e.target.value='';return
   }
   const url=urls[i]=URL.createObjectURL(file)
   const img=new Image()
   img.alt=title;img.className='compare'+i
   try{
    img.src=url
    await img.decode()
    if(url!==urls[i])return
    images[i]=img
    stage.prepend(img)
    update()
   }catch{
    if(url!==urls[i])return
    wipe(i);status.textContent='Không đọc được ảnh. Vui lòng chọn tệp khác.';e.target.value=''
   }
  }
 })
 function reset(){
  for(let i=0;i<2;i++)wipe(i)
  panel.querySelectorAll('input:not([type=range])').forEach(el=>el.value='')
  slider.value=50;slider.oninput();update()
 }
 $('#photoReset').onclick=reset
 reset()
 return reset
}
