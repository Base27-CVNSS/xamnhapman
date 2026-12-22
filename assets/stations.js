import {levels,icons,mark,catalog,esc,salt,title,num,date,ll} from './catalog.js'
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]
export function stationLabels(map,enabled,stations,mode,select){
 const typeColor=(s,v)=>salt(s)&&levels.thresholds?levels.color(v):catalog[s.group].color
 const pane=L.DomUtil.create('div','markerPane leaflet-zoom-hide',map.getPanes().mapPane)
 const leaders=document.createElementNS('http://www.w3.org/2000/svg','svg')
 leaders.classList.add('leaders')
 function refresh(){
  const {x:w,y:h}=map.getSize(),small=w<600
  L.DomUtil.setPosition(pane,map.containerPointToLayerPoint([0,0]))
  pane.replaceChildren(leaders)
  const exclusions=['.toolbar','.report','#legend','#timebar','#measure'].map(q=>document.querySelector(q)).filter(el=>!el.hidden).map(el=>[el.offsetLeft-4,el.offsetTop-4,el.offsetLeft+el.offsetWidth+4,el.offsetTop+el.offsetHeight+4])
  const nodes=[],dots=[]
  for(const s of stations){
   if(!enabled.has(s.group))continue
   const value=mode.run?s.series?.run===mode.run?s.series.values[mode.index]:null:s.info.latest_value
   if(mode.run&&salt(s)&&value==null)continue
   const {x,y}=map.latLngToContainerPoint(ll(s.xy))
   if(x<0||x>w||y<0||y>h)continue
   const label=catalog[s.group].name+' · '+title(s)+(salt(s)?' · '+num(value)+' ‰ · '+date(mode.run?mode.run.timeGrid[mode.index]:s.info.latest_date,!!mode.run||s.group==='iot'):'')
   const el=L.DomUtil.create('button','station '+s.group,pane)
   el.title=label;el.setAttribute('aria-label',label)
   el.style.cssText='--color:'+(typeColor(s,value))+';left:'+x+'px;top:'+y+'px;z-index:'+(salt(s)?3:1)
   el.innerHTML=mark(s.group)+'<span class="tag">'+(small&&salt(s)?'':esc(s.name))+(s.group==='iot'&&!small?'<em>IoT</em>':'')+(salt(s)?'<b style="color:'+levels.color(value)+'">'+num(value)+' ‰</b>':'')+'</span>'
   L.DomEvent.disableClickPropagation(el)
   el.addEventListener('click',e=>{e.stopPropagation();select(s)})
   const tag=el.querySelector('.tag')
   nodes.push({el,s,x,y,tag})
   dots.push([x-10,y-11,x+10,y+11])
  }
  const paths=[],boxes=[...dots,...exclusions]
  const byCode={CAH_IoT:'lt',CVT_IoT:'lb',CKC_IoT:'lb',CKC:'lt',COT:'lb',CRT:'rt',MNB:'rb',PCL:'rb',CTT:'rt',RBL:'rb',KXAH:'lb',KXD2:'lt'}
  const sizes=nodes.map(o=>[o.tag.offsetWidth,o.tag.offsetHeight])
  nodes.forEach(({el,s,x,y,tag},i)=>{
   const [tw,th]=sizes[i],type=salt(s)
   const favorite=byCode[s.code]||'ct'
   let best,minimum=Infinity
   if((type||!small||map.getZoom()>11)&&(!small||map.getZoom()>10.3||s.group==='iot'||['CRT','COT','MNB','PCL','RBL'].includes(s.code))){
    for(const d of [0,16,34,54,80,109,142]){
     if((!type&&d>0)||d>(small?48:85))break
     for(const dr of [favorite,'ct','rt','lt','rb','lb','cb','rm','lm']){
      const right=dr[0]==='r',mid=dr[0]==='c',up=dr[1]==='t',flat=dr[1]==='m'
      const dx=mid?-tw/2:right?12+d*.6:-tw-12-d*.6
      const dy=flat?-th/2:up?-th-15-d:15+d
      const rect=[x+dx-3,y+dy-3,x+dx+tw+3,y+dy+th+3]
      if(rect[0]<3||rect[1]<4||rect[2]>w-4||rect[3]>h-21||boxes.some(b=>overlap(rect,b)))continue
      const endX=x+Math.min(Math.max(0,dx),dx+tw),endY=y+Math.min(Math.max(0,dy),dy+th)
      const blocked=boxes.slice(dots.length).some(b=>[.25,.5,.75].some(t=>{const a=x+(endX-x)*t,c=y+(endY-y)*t;return a>b[0]&&a<b[2]&&c>b[1]&&c<b[3]}))
      if(blocked)continue
      const cost=d+(dr===favorite?0:7)+(mid?3:0)
      if(cost<minimum){minimum=cost;best={rect,dx,dy}}
     }
     if(best)break
    }
   }
   if(!best){tag.hidden=true;return}
   boxes.push(best.rect)
   tag.style.left=(12+best.dx)+'px';tag.style.top=(12+best.dy)+'px'
   if(type){
    const tx=x+Math.min(Math.max(0,best.dx),best.dx+tw)
    const ty=y+Math.min(Math.max(0,best.dy),best.dy+th)
    paths.push('<path d="M'+x+' '+y+' L'+tx+' '+ty+'" stroke="'+typeColor(s,mode.run?s.series.values[mode.index]:s.info.latest_value)+'" stroke-opacity=".74" stroke-width="1.3"/>')
   }
  })
  leaders.innerHTML=paths.join('')
 }
 map.on('moveend resize',refresh)
 document.fonts.ready.then(refresh)
 return refresh
}

export function measureTools(map,box,toast){
 let type,points=[],shape,editing=false,handles=[],active=false
 const layer=L.layerGroup().addTo(map)
 function result(){
  let length=0,sum=0
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],r=Math.PI/180
   if(i+1<points.length||type==='polygon')length+=map.distance(a,b)
   sum+=(b.lng-a.lng)*r*(2+Math.sin(a.lat*r)+Math.sin(b.lat*r))
  }
  if(type==='line')return length>=1000?num(length/1000)+' km':num(length,1)+' m'
  const area=Math.abs(sum)*6371000**2/2
  return area>=1e6?num(area/1e6)+' km²':area>=1e4?num(area/1e4)+' ha':num(area,1)+' m²'
 }
 function render(){
  const polygon=type==='polygon'
  if(shape)layer.removeLayer(shape)
  shape=(polygon?L.polygon:L.polyline)(points,{color:'#175bcb',weight:3,fillOpacity:.18,interactive:false}).addTo(layer)
  box.hidden=false
  box.innerHTML='<b>'+(polygon?'Diện tích':'Khoảng cách')+' · '+result()+'</b><p>'+(active?'Bấm lên bản đồ để thêm đỉnh.':editing?'Kéo các đỉnh để chỉnh sửa.':'Kết quả đo gần đúng.')+'</p><div>'+
   (active?'<button class="secondary" data-m="undo">Hoàn tác</button><button class="primary" data-m="finish">Xong</button>':'<button class="primary" data-m="edit">'+(editing?'Lưu':'Chỉnh sửa')+'</button>')+
   '<button class="secondary" data-m="clear">Xóa</button></div>'
 }
 function handlesAt(){
  handles.forEach(p=>layer.removeLayer(p))
  handles=points.map((latlng,i)=>{
   const handle=L.marker(latlng,{draggable:editing,icon:L.divIcon({html:'',className:'vertex',iconSize:[13,13]})}).addTo(layer)
   handle.on('drag',()=>{points[i]=handle.getLatLng();render()})
   return handle
  })
 }
 function stop(){
  active=editing=false;points=[];layer.clearLayers();handles=[];shape=null;box.hidden=true
  map.doubleClickZoom.enable();map.getContainer().classList.remove('drawing')
  document.querySelectorAll('.toolbar .on').forEach(el=>el.classList.remove('on'))
 }
 function finish(){
  if(points.length<(type==='line'?2:3))return toast('Cần chọn ít nhất '+(type==='line'?2:3)+' đỉnh.')
  active=false;map.doubleClickZoom.enable();map.getContainer().classList.remove('drawing');render();handlesAt()
 }
 box.onclick=e=>{
  const op=e.target.closest('button')?.dataset.m
  if(op==='clear')stop()
  if(op==='undo'){points.pop();render();handlesAt()}
  if(op==='finish')finish()
  if(op==='edit'){editing=!editing;render();handlesAt()}
 }
 map.on('dblclick',()=>{if(active)finish()})
 return {
  start(k){
   if(type===k&&!box.hidden){stop();return}
   stop();type=k;active=true;map.closePopup();map.doubleClickZoom.disable()
   map.getContainer().classList.add('drawing')
   document.querySelector('[data-action="'+k+'"]').classList.add('on');render()
  },
  click(p){
   if(!active)return editing
   if(!points.length||map.distance(points.at(-1),p)>.1)points.push(p)
   handlesAt();render();return true
  },stop
 }
}
