// Chạy sau khi trang bản đồ đã nạp xong.
(async()=>{
 const $=q=>document.querySelector(q)
 const check=(ok,label)=>{if(!ok)throw Error('FAIL '+label);console.log('OK '+label)}
 const click=q=>$(q).click()
 const until=async fn=>{
  for(let i=0;i<150;i++){if(fn())return;await new Promise(resolve=>setTimeout(resolve,60))}
  throw Error('Timeout '+fn)
 }
 const rows=()=>document.querySelectorAll('.flRow').length
 const search=(q)=>{$('#flSearch').value=q;$('#flSearch').dispatchEvent(new Event('input'))}
 const filter=(v)=>{$('#flFilter').value=v;$('#flFilter').dispatchEvent(new Event('change'))}
 if(!$('#flList'))click('nav [data-action=flood]')
 await until(()=>$('#flList'))
 check(rows()===122,'122 PC08')
 filter('rain');check(rows()===83,'83 rain')
 filter('tide');check(rows()===39,'39 tide')
 filter('all');search('mai chi tho');check(rows()===4,'Mai Chi Tho')
 search('to ngoc van');check(rows()===3,'To Ngoc Van')
 const original=URL.createObjectURL, saveClick=HTMLAnchorElement.prototype.click
 let blob
 try{
  URL.createObjectURL=b=>{blob=b;return original.call(URL,b)}
  HTMLAnchorElement.prototype.click=()=>{}
  click('#flCsv')
  const content=await blob.text()
  check(content.includes('106.75')&&content.trim().split('\n').length===4,'filtered CSV')
 }finally{URL.createObjectURL=original;HTMLAnchorElement.prototype.click=saveClick}
 search('');filter('geo');check(rows()===7,'7 nodes')
 click('#flNodes')
 check(!$('#floodStrip').hidden&&$('#floodBack').textContent.includes('7 giao'),'map nodes')
 click('#floodBack')
 await until(()=>$('#flFilter'))
 click('[data-fpage=street]')
 check(rows()===24&&document.querySelectorAll('[data-show]').length===20,'20/24 names')
 filter('both');check(rows()===8,'8 overlaps')
 click('[data-fpage=guide]')
 check($('.flGuide').innerText.includes('159'),'guide')
 click('[data-case="Nguyễn Văn Hưởng"]')
 check(rows()===1&&$('[data-show=T35]'),'Nguyen Van Huong')
 click('[data-show=T35]')
 await until(()=>!$('dialog').open)
 check($('#floodBack').textContent.includes('Nguyễn Văn Hưởng'),'street overlay')
 check($('header').scrollWidth<=innerWidth,'header width')
})().catch(e=>console.error(e.message))
