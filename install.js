let installEvent
const appView=matchMedia('(display-mode: standalone)')
function showInstallState(){
 document.getElementById('installApp').hidden=appView.matches||!!navigator.standalone
}
addEventListener('DOMContentLoaded',showInstallState)
appView.addEventListener('change',showInstallState)
addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installEvent=event
})
addEventListener('appinstalled',()=>{
 installEvent=null
 document.getElementById('installApp').hidden=true
 document.getElementById('dlg').close()
})
async function offerInstall(){
 if(installEvent){
  let evt=installEvent
  installEvent=null
  try{await evt.prompt();await evt.userChoice;return}catch{}
 }
 modal('<h2>Team Insight 설치</h2><p><b>Android · Chrome</b></p><p>오른쪽 위 ⋮ 메뉴에서 홈 화면에 추가 → 설치를 선택하세요. 앱 설치가 보이면 바로 선택하세요.</p><p><b>iPhone · Safari</b></p><p>공유 → 홈 화면에 추가 → 추가를 누르세요.</p><p><b>PC · Chrome 또는 Edge</b></p><p>주소창 오른쪽의 설치 아이콘을 선택하세요.</p><hr><p>설치 메뉴가 없으면 아래 주소를 복사해 일반 브라우저에서 로그인한 뒤 다시 시도하세요.</p><input readonly aria-label="사이트 주소" style="width:100%" onclick="this.select()" value="'+new URL('.',location.href).href+'"><p><button onclick="copyApp(this)">주소 복사</button></p>')
}
async function copyApp(b){
 try{await navigator.clipboard.writeText(new URL('.',location.href).href+'');b.textContent='복사 완료'}catch{b.closest('dialog').querySelector('input').select();b.textContent='선택한 주소를 복사하세요'}
}
