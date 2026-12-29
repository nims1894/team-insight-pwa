const skills=['시스템 엔지니어링','기계','전기','차량제어 SW','자율주행','FMS/ECS','시험검증','PM']
function competency(ps){return card('역량별 평균 · 5점 기준',skills.map((s,i)=>{let v=ps.reduce((a,p)=>a+p.skills[i],0)/(ps.length||1);return '<p class="row">'+s+'<b>'+v.toFixed(1)+'</b></p><progress max="5" value="'+v+'"></progress>'}).join(''))+card('개인별 역량',ps.map(p=>'<details><summary>'+p.name+'</summary>'+legend(skills,p.skills,skills.map(()=>gc[0]))+'</details>').join(''))}
function pin(change=false){
if(!lock&&!change){lock=true;render();return}
let old=localStorage.tiPin
openPad(!!old,change)
}
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))).join('-')}
async function verify(change,v,next,pad){
const old=localStorage.tiPin
if(old?old!==await hash(v):v!==next)throw Error('PIN이 일치하지 않습니다.')
const digest=change||!old?await hash(next):null
if(!pad.isConnected||!$('dlg').open)return
if(digest)localStorage.tiPin=digest
lock=false;$('dlg').close();render()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){lock=true;$('dlg').close();render()}else render()})
function historyView(){modal('<h2>변경 전 기록</h2>'+people.flatMap(p=>(p.history||[]).map(r=>'<p>'+p.name+' · '+new Date(r.date).toLocaleString('ko-KR')+'<br>'+(r.op?r.op+' · ':'')+groups[r.group]+' · '+r.grade+' · '+r.by+'년 기준 '+r.base+'년차</p>')).reverse().join('')+(people.some(p=>p.history?.length)?'':'수정 기록이 없습니다.'))}
