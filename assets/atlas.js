import {catalog,land,esc,props,save,num} from './catalog.js'
const embedded=document.getElementById('atlasData')
const local=embedded?JSON.parse(embedded.textContent):null
embedded?.remove()
export async function load(path){
 if(local){
  if(!Object.hasOwn(local,path))throw Error('Thiếu dữ liệu '+path)
  const raw=atob(local[path]),buffer=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)buffer[i]=raw.charCodeAt(i)
  return new Response(buffer)
 }
 const r=await fetch('./data/'+path)
 if(!r.ok)throw Error(path+' · HTTP '+r.status)
 return r
}
export async function unpack(files){
 const blobs=await Promise.all(files.map(async f=>(await load(f)).blob()))
 const stream=new Blob(blobs).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).json()
}
const places=[
 [106.70,10.802,'TP. HỒ CHÍ MINH',1],[106.485,10.973,'Củ Chi'],[106.576,10.888,'Hóc Môn'],[106.77,10.854,'Thủ Đức'],[106.57,10.665,'Bình Chánh'],[106.731,10.655,'Nhà Bè'],[106.896,10.413,'Cần Giờ'],
 [106.823,10.949,'Biên Hòa',1],[106.651,10.98,'Thủ Dầu Một',1],[106.414,10.535,'Tân An',1],[106.398,10.82,'Đức Hòa'],[106.34,10.91,'Đức Huệ'],[106.489,10.641,'Bến Lức'],[106.605,10.54,'Cần Đước'],[106.667,10.61,'Cần Giuộc'],[106.948,10.748,'Nhơn Trạch'],[107.009,10.79,'Long Thành'],[107.05,10.6,'Phú Mỹ'],[107.081,10.367,'Vũng Tàu',1],[106.67,10.36,'Gò Công'],[106.357,10.36,'Mỹ Tho',1],[106.418,11.081,'Trảng Bàng'],[106.252,10.633,'Thủ Thừa'],[106.599,11.15,'Bến Cát'],[106.701,10.46,'Tân Tập'],[106.301,11.253,'Dầu Tiếng'],[106.953,11.146,'Hồ Trị An',2],[107.006,10.45,'Vịnh Gành Rái',2],[106.86,10.305,'BIỂN ĐÔNG',2],
]
const intersects=(b,v)=>b.length&&b[0]<=v[2]&&b[1]<=v[3]&&b[2]>=v[0]&&b[3]>=v[1]
export function createAtlas(map,manifest,enabled,toast){
 let bg,tiles,mode='atlas',selection,alpha=.76,serial=0
 const datasets=new Map(),pending=new Map(),canvas=L.DomUtil.create('canvas','leaflet-zoom-hide',map.createPane('geo'))
 canvas.style.pointerEvents='none';map.getPane('geo').style.zIndex=350
 const ctx=canvas.getContext('2d')
 const elev='DiemDoCao'
 let scale,origin,visible
 function point(x,y){
  return [scale*(x+180)/360-origin.x,scale*(.5-Math.asinh(Math.tan(y*Math.PI/180))/(2*Math.PI))-origin.y]
 }
 function trace(c){
  if(!c?.length)return
  if(typeof c[0][0]==='number'){
   ctx.moveTo(...point(c[0][0],c[0][1]))
   let prev
   for(let j=1;j<c.length;j++){
    const p=point(c[j][0],c[j][1])
    if(prev&&j<c.length-1&&Math.abs(prev[0]-p[0])+Math.abs(prev[1]-p[1])<.7)continue
    ctx.lineTo(...p);prev=p
   }
  }else for(const child of c)trace(child)
 }
 function paint(c,fill,stroke,width){
  ctx.beginPath();trace(c)
  if(fill){ctx.fillStyle=fill;ctx.fill('evenodd')}
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function base(w,h,z){
  if(!bg||mode!=='atlas')return
  ctx.fillStyle='#abdbef';ctx.fillRect(0,0,w,h)
  for(const p of bg.states)paint(p,'#eff1e9','#c2cbbf',.9)
  for(const p of bg.blocks)paint(p,'#e3e6e4')
  for(const p of bg.parks)paint(p,'#c1e5ab')
  paint(bg.road,null,'#d1d6d2',z>=12?3.3:1.55);paint(bg.road,null,'white',z>=12?2.5:1)
  paint(bg.canals,null,'#9bd0e4',z>=12?1.8:.9)
  paint(bg.rivers,null,'#9bcfe8',Math.min(14,2.5*2**(z-10)))
  for(const p of bg.water)paint(p,'#9ad6ed','#8fcee4',.6)
  paint(bg.main,null,'#e6bd7a',z>=12?5:2.6);paint(bg.main,null,'#fff3cb',z>=12?3.5:1.5)
 }
 function labels(z){
  if(mode!=='atlas'||z>13)return
  ctx.save();ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#ffffffdd'
  for(const [x,y,text,type] of places){
   if(enabled.has("rain")&&["Củ Chi","Bình Chánh","Thủ Đức","Hóc Môn","Cần Giờ"].includes(text)&&z>=10)continue
   if((z<9&&!type)||type===3||(map.getSize().x<560&&z<10&&!type&&y>10.54&&y<10.94))continue
   const pos=point(x,y)
   ctx.fillStyle=type===2?'#367fa1':type?'#52606f':'#637284'
   ctx.font=type===2?'italic 13px Inter':type?'700 13px Inter':'12px Inter'
   if(pos[1]>11&&pos[1]<map.getSize().y-12){ctx.strokeText(text,...pos);ctx.fillText(text,...pos)}
  }
  ctx.restore()
 }
 function draw(key,r,highlight=false,hit=null){
  const meta=manifest[key],poly=meta.type==='MultiPolygon',pt=meta.type==='Point'
  const color=highlight?'#064899':catalog[key].color
  ctx.beginPath()
  if(pt){
   const c=key===elev?r:r[2],p=point(c[0],c[1])
   ctx.arc(...p,key===elev?(map.getZoom()>14?3:1.4):highlight?7:4,0,Math.PI*2)
  }else trace(r[2])
  if(hit){
   ctx.lineWidth=10
   return ((poly&&key!=='DiaGioiHuyen')||pt)&&ctx.isPointInPath(...hit,'evenodd')||ctx.isPointInStroke(...hit)
  }
  if(highlight){
   ctx.strokeStyle=color;ctx.lineWidth=3.5;ctx.fillStyle='#1282ff22'
   if(poly||pt)ctx.fill('evenodd')
   ctx.stroke();return
  }
  if(pt){ctx.fillStyle=color;ctx.fill()
   if(key!==elev){ctx.lineWidth=1;ctx.strokeStyle='white';ctx.stroke()}
   return
  }
  let fill=color
  if(meta.fields.includes('kihieu1')){
   const k=r[3][meta.fields.indexOf('kihieu1')]
   fill=(land[k==='NKH'?'NNL':k]||land.other)[0]
  }
  if(key==='CTTL_2030_VungThuyLoi')fill=['#77c1ee','#c696ea','#6dcb9c'][r[3][2]-1]||color
  if(poly&&key!=='DiaGioiHuyen'){
   ctx.globalAlpha=key.startsWith('Dia')?.14:meta.fields.includes('kihieu1')?alpha:.58;ctx.fillStyle=fill;ctx.fill('evenodd');ctx.globalAlpha=1
  }
  const boundary=key.startsWith('Dia')
  ctx.lineWidth=key==='DiaGioiHCM'?1.8:boundary?1.15:poly?.6:1.7
  ctx.strokeStyle=meta.fields.includes('kihieu1')?'#57553077':color
  if(boundary)ctx.setLineDash(key==='DiaGioiHCM'?[6,3]:[3,3])
  ctx.stroke();if(boundary)ctx.setLineDash([])
 }
 function order(){
  const rank=k=>manifest[k].type==='Point'?3:k.startsWith('Dia')?1:manifest[k].type==='MultiPolygon'?0:2
  return [...enabled].filter(k=>datasets.has(k)).sort((a,b)=>rank(a)-rank(b))
 }
 function render(){
  const {x:w,y:h}=map.getSize(),ratio=Math.min(devicePixelRatio,2),z=map.getZoom()
  const top=map.containerPointToLayerPoint([0,0])
  L.DomUtil.setPosition(canvas,top)
  canvas.width=w*ratio;canvas.height=h*ratio
  canvas.style.width=w+'px';canvas.style.height=h+'px'
  ctx.scale(ratio,ratio);ctx.lineJoin='round';ctx.lineCap='round'
  origin=map.getPixelOrigin().add(top);scale=map.options.crs.scale(z)
  const b=map.getBounds().pad(.02)
  visible=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()]
  base(w,h,z)
  for(const key of order()){
   const rows=datasets.get(key)
   if(key===elev){
    const step=z<11?48:z<13?10:1
    for(let i=0;i<rows.length;i+=step){
     const r=rows[i];if(r[0]<visible[0]||r[0]>visible[2]||r[1]<visible[1]||r[1]>visible[3])continue
     draw(key,r)
    }
   }else for(const r of rows)if(r[2]&&intersects(r[1],visible))draw(key,r)
  }
  if(selection)draw(...selection,true)
  labels(z)
 }
 function identify(pixel){
  const hits=[],delta=map.containerPointToLatLng(pixel.add([7,7])),ll=map.containerPointToLatLng(pixel)
  const v=[2*ll.lng-delta.lng,delta.lat,delta.lng,2*ll.lat-delta.lat]
  ctx.save();ctx.resetTransform()
  for(const key of order().reverse()){
   let closest=Infinity,near
   for(const r of datasets.get(key)){
    if(key===elev){
     if(r[0]<v[0]||r[0]>v[2]||r[1]<v[1]||r[1]>v[3])continue
     const [x,y]=point(...r),d=(x-pixel.x)**2+(y-pixel.y)**2
     if(d<closest){closest=d;near=r}
    }else if(r[2]&&intersects(r[1],v)&&draw(key,r,false,[pixel.x,pixel.y]))hits.push([key,r])
    if(hits.length>=50)break
   }
   if(near)hits.push([key,near])
  }
  ctx.restore()
  return hits
 }
 function feature(k,r){
  if(k===elev)return {type:'Feature',id:k+'.'+r.at(-2),geometry:{type:'Point',coordinates:r.slice(0,-2)},properties:{id:r.at(-2),docao_m:r.at(-1)}}
  const m=manifest[k]
  return {type:'Feature',id:k+'.'+r[0],geometry:r[2]?{type:m.type,coordinates:r[2]}:null,properties:Object.fromEntries(m.fields.map((f,i)=>[f,r[3][i]]))}
 }
 function describe(k,r){
  const f=feature(k,r)
  return '<h3>'+catalog[k].name+'</h3><small>'+esc(f.id)+'</small>'+props(f.properties)
 }
 async function get(k){
  if(!pending.has(k))pending.set(k,unpack(manifest[k].files).then(rows=>{
   if(rows.length!==manifest[k].count)throw Error('Số bản ghi không khớp')
   datasets.set(k,rows);return rows
  }).catch(e=>{pending.delete(k);throw e}))
  return pending.get(k)
 }
 async function sync(k){
  if(enabled.has(k)&&manifest[k]){
   if(!datasets.has(k))toast('Đang tải '+catalog[k].name+'…',1300)
   await get(k)
   if(k===elev&&map.getZoom()<13)toast('Phóng tới mức 13 để xem đầy đủ các điểm độ cao.',4500)
  }
  if(selection?.[0]===k&&!enabled.has(k))selection=null
  render()
 }
 async function exportLayer(k){
  const rows=await get(k),chunks=['{"type":"FeatureCollection","features":[']
  for(let i=0;i<rows.length;i+=2500){
   chunks.push((i?',':'')+rows.slice(i,i+2500).map(r=>JSON.stringify(feature(k,r))).join(','))
   if(i%25000===0)await new Promise(resolve=>setTimeout(resolve,0))
  }
  save(k+'.geojson',new Blob([...chunks,']}'],{type:'application/geo+json'}))
 }
 function switchBase(next){
  if(tiles)map.removeLayer(tiles)
  const id=++serial
  mode=next;render()
  document.querySelectorAll('[data-base]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.base===mode))
  if(mode==='atlas')return
  const sat=mode==='sat'
  tiles=L.tileLayer(sat?'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}':'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   attribution:sat?'Tiles © Esri, Maxar, Earthstar Geographics, GIS User Community':'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
   maxZoom:19,maxNativeZoom:sat?18:19})
  let ok=0,fail=0
  tiles.on('tileload',()=>ok++).on('tileerror',()=>{
   if(++fail>=3&&ok===0&&serial===id){switchBase('atlas');toast('Không tải được nền trực tuyến. Đã dùng nền địa lý cục bộ.')}
  }).addTo(map)
 }
 map.on('moveend resize',render)
 map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
 map.attributionControl.addAttribution('WFS · OpenGIS · Natural Earth')
 const ready=unpack(['context.bin']).then(o=>{bg=o;render()}).catch(()=>toast('Không đọc được bản đồ nền. Hãy mở trang qua HTTP trên trình duyệt mới.'))
 return {ready,sync,get,render,identify,describe,exportLayer,switchBase,highlight:(k,r)=>{selection=k?[k,r]:null;render()},opacity:a=>{alpha=a;render()}}
}
