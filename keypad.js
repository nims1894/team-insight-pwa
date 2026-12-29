function openPad(existing,change,target,submit=verify){
 const dialog=target||$('dlg'),two=change||!existing
 const labels=existing?['현재 PIN','새 PIN']:['새 PIN','PIN 재입력']
 let digits='',busy=false
 const limit=two?8:4
 const show=target?html=>{dialog.innerHTML=html+'<p><button onclick="this.closest(\'dialog\').close()">닫기</button></p>';dialog.showModal()}:modal
 show(`<div class="pinpad"><h2>${existing?change?'PIN 변경':'잠금 해제':'PIN 설정'}</h2>
 <div class="pinfields">${labels.slice(0,two?2:1).map(label=>`<div>${label}<strong></strong></div>`).join('')}</div>
 <small role="status"></small><div class="keys">${[1,2,3,4,5,6,7,8,9,0,'지우기'].map(k=>`<button type="button" data-key="${k}">${k}</button>`).join('')}</div></div>`)
 const pad=dialog.querySelector('.pinpad'),msg=pad.querySelector('small')
 function draw(){
 pad.querySelectorAll('strong').forEach((el,i)=>{
 const n=Math.max(0,Math.min(4,digits.length-i*4))
 el.textContent='●'.repeat(n)+'○'.repeat(4-n)
 el.parentElement.classList.toggle('current',i===Number(two&&digits.length>=4))
 })
 msg.textContent=busy?'확인 중…':labels[Number(two&&digits.length>=4)]+' 4자리를 입력하세요.'
 }
 async function press(k){
 if(busy||!dialog.open||!pad.isConnected)return
 if(k==='지우기')digits=digits.slice(0,-1)
 else if(/^\d$/.test(k)&&digits.length<limit)digits+=k
 if(digits.length===limit){
 busy=true;draw()
 try{await submit(change,digits.slice(0,4),digits.slice(4),pad)}
 catch(e){if(dialog.open&&pad.isConnected){digits='';busy=false;draw();msg.textContent=e.message}}
 return
 }
 draw()
 }
 pad.onclick=e=>{if(e.target.dataset.key)press(e.target.dataset.key)}
 function keyboard(e){
 if(!pad.isConnected||e.altKey||e.ctrlKey||e.metaKey)return
 const key=({Backspace:'지우기',Delete:'지우기'})[e.key]||e.key
 if(/^\d$/.test(key)||key==='지우기'){
 e.preventDefault();if(!e.repeat)press(key)
 }
 }
 dialog.addEventListener('keydown',keyboard)
 dialog.addEventListener('close',()=>{digits='';dialog.removeEventListener('keydown',keyboard);pad.remove()},{once:true})
 draw()
}
document.addEventListener('contextmenu',e=>{
 if(!e.target.closest('input,textarea,select,[contenteditable=true],a'))e.preventDefault()
})
