const palette=[['#91f8b8','#82c6ff','#ccaafa','#ffb382'],['#007653','#1260b4','#7540ac','#b34d18']]
const system=matchMedia('(prefers-color-scheme: light)')
let theme=JSON.parse(localStorage.getItem('ti-theme')||'null')||[localStorage.getItem('ti-dark')==='false'?1:0,0],choice
function paint([mode,color]){
 const ramp=[["#28746c","#419592","#64b8ad","#a0dfcd"],["#355d97","#5186bb","#83b3dc","#b4d8f6"],["#674990","#8868b0","#ae94d3","#d5c1ed"],["#934a35","#bd7353","#e59d78","#f9c9a2"]][color];ramp.forEach((v,i)=>document.body.style.setProperty("--tone"+(i+1),v))
 const light=mode===1||mode===2&&system.matches
 document.body.classList.toggle('dark',!light)
 document.body.style.setProperty('--accent',palette[+light][color])
 document.querySelector('meta[name="theme-color"]').content=light?'#f3f5f8':'#0c0c12'
}
function settings(){
 choice=[...theme];choose();$('dlg').showModal()
}
function choose(i=0,j=choice[0]){
 choice[i]=j;paint(choice)
 $('dlg').innerHTML='<div id="prefs"><div class="row"><strong>설정</strong><button class="plain" aria-label="닫기" onclick="this.closest(\'dialog\').close()">✕</button></div><h3>화면 모드</h3><div class="modes">'+['다크','라이트','시스템'].map((t,n)=>`<button aria-pressed="${choice[0]===n}" class="${choice[0]===n?'on':''}" onclick="choose(0,${n})">${t}</button>`).join('')+'</div><h3>포인트 색상</h3><div class="modes">'+['민트','블루','라벤더','피치'].map((t,n)=>`<button class="plain" aria-pressed="${choice[1]===n}" onclick="choose(1,${n})"><span class="chip ${choice[1]===n?'chosen':''}" style="background:${palette[0][n]}"></span>${t}</button>`).join('')+'</div><p class="modes"><button class="on" onclick="saveTheme()">적용</button></p></div>'
}
function saveTheme(){theme=[...choice];localStorage.setItem('ti-theme',JSON.stringify(theme));$('dlg').close()}
system.onchange=()=>paint($('dlg').open&&$('prefs')?choice:theme)
$('dlg').addEventListener('close',()=>paint(theme))
paint(theme)
