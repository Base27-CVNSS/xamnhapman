// Chạy khi bảng ngập đang mở. Ảnh hình học tổng hợp chỉ dùng để kiểm tra thanh trượt.
(async()=>{
 const $=q=>document.querySelector(q)
 const check=(ok,label)=>{if(!ok)throw Error('FAIL '+label);console.log('OK '+label)}
 const sample=async(i,w)=>{
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=180
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=i?'#28598a':'#009185';ctx.fillRect(0,0,w,180)
  ctx.fillStyle='#e9f1f6';ctx.fillRect(0,80,w,5)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve))
  const dt=new DataTransfer()
  dt.items.add(new File([blob],'test.png',{type:'image/png'}))
  const input=$('[data-photo="'+i+'"]')
  input.files=dt.files
  await input.onchange({target:input})
 }
 $('[data-fpage=photo]').click()
 check($('#photoSite').options.length===123,'site options')
 await sample(0,320);await sample(1,180)
 check($('#photoView').hidden&&$('#photoStatus').textContent.includes('Tỷ lệ'),'reject unequal aspect ratios')
 await sample(1,320)
 check(!$('#photoView').hidden&&$('#comparison img').naturalWidth===320,'render')
 const slider=$('#photoSlider input')
 slider.value=63;slider.oninput()
 check($('#comparison').style.getPropertyValue('--split')==='63%','slider')
 $('#photoReset').click()
 check(!$('#comparison img')&&$('#photoView').hidden,'reset photos')
 await sample(0,320);await sample(1,320)
 const img=$('#comparison img')
 $('[data-fpage=pc]').click()
 check(!img.parentElement,'release on tab change')
})().catch(e=>console.error(e.message))
