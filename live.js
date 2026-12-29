let access,people=[],rev,hasPin,cycle=0
const areas=['미래지향 발상 배움 분석 수집 전략 지적사고 회고','공정성 복구 성취 심사숙고 정리 집중 책임 체계 신념','사교성 승부 존재감 최상화 커뮤니케이션 행동 자기확신 주도력','개발 개별화 공감 긍정 적응 절친 화합 연결성 포용']
function domain(t){return areas.findIndex(x=>x.split(' ').includes(t))}
async function api(body){
 const r=await window.tiPwa.request(body?{rev,...body}:null)
 if(r.status!==200)throw Object.assign(Error(r.body?.error||({400:'입력값 확인',401:'PIN을 확인하세요.',403:'접근 권한이 없습니다.',409:'새로고침 후 다시 시도하세요.',428:'기존 DB 연결이 필요합니다.',429:'5분 후 다시 시도하세요.',422:'중복 기록 확인'})[r.status]||'서버 연결 실패'),{status:r.status})
 return r.body
}
const idleLimit=180000
let idleTimer,tailTimer,deadline=0,renewing
function checkIdle(){
 if(lock)return
 const remaining=deadline-Date.now()
 clearTimeout(idleTimer)
 if(remaining<=0){secure();render();return}
 idleTimer=setTimeout(checkIdle,remaining)
}
function activity(e){
 if(lock||document.hidden||!e.isTrusted)return
 const now=Date.now()
 if(now>=deadline){checkIdle();return}
 deadline=now+idleLimit
 clearTimeout(tailTimer)
 tailTimer=setTimeout(()=>renew(deadline),1200)
 if(access&&access.until-now<=150000)renew(deadline)
}
function renew(target){
 if(lock||!access||document.hidden||target<=Date.now()||access.until>=target)return
 if(renewing)return
 const current=cycle,old=access
 renewing=api({op:'activity',...old}).then(grant=>{
 if(current===cycle&&!lock&&access===old)access=grant
 }).catch(err=>{
 if(current===cycle&&access===old&&err.status===403){secure();render()}
 }).finally(()=>{if(current===cycle)renewing=null})
}
for(const event of ['pointerdown','pointerup','touchstart','touchmove','keydown','input','change','click','wheel','scroll']){
 document.addEventListener(event,activity,{capture:true,passive:true})
}
function setSensitive(data){
 access={until:data.until,proof:data.proof}
 periods=data.periods
 if(lock||!periods.includes(year))year=periods[0]
 for(const p of people)Object.assign(p,data.people.find(d=>d.id===p.id))
}
function secure(){
 document.querySelectorAll('dialog.appMessage[open]').forEach(d=>d.close('no'))
 clearTimeout(idleTimer);clearTimeout(tailTimer);renewing=null;deadline=0
 $('entryPin')?.close();access=null;cycle++;lock=true;returnToPerson=null
 for(const p of people){delete p.discipline;delete p.pay;delete p.eval}
 $('dlg').close();$('dlg').innerHTML=''
}
async function sync(){
 if(lock)secure()
 const current=cycle
 try{
 const data=await api()
 if(current!==cycle)return
 let sensitive
 if(!lock&&access){
 await renewing
 if(current!==cycle)return
 try{sensitive=await api({op:'resume',rev:data.rev,...access})}catch{secure()}
 if(current!==cycle&&sensitive)return
 }
 if(document.hidden)return
 people=data.people;rev=data.rev;hasPin=data.hasPin
 if(sensitive&&!lock)setSensitive(sensitive)
 $('dlg').close();$('dlg').innerHTML='';render()
 }catch(e){if(current!==cycle)return;secure();$('main').textContent=e.message}
}
let returnToPerson;function pin(change=false){
 if(!lock&&!change){secure();render();return}
 openPad(hasPin,change)
}
async function verify(change,v,next,pad){
 const current=cycle
 if(!hasPin&&v!==next)throw Error('두 PIN이 다릅니다.')
 const data=await api({op:'unlock',pin:v,next:change?next:null,setup:!hasPin})
 if(current!==cycle||!$('dlg').open||!pad.isConnected)return
 setSensitive(data)
 deadline=Date.now()+idleLimit
 hasPin=true;lock=false;$('dlg').close();$('dlg').innerHTML='';render();if(returnToPerson){detail(returnToPerson);returnToPerson=null}
 checkIdle()
}
async function applyEdit(id){
 const base=$('ey').value?Number($('ey').value):null
 if(base!==null&&(!Number.isInteger(base)||base<0||base>60))return appMessage('연차는 0~60으로 입력하세요.')
 const wedding=$('wed').value.trim().replace(/^(\d{2})[./-]?(\d{2})$/,'$1-$2')
 if(wedding&&(!/^\d{2}-\d{2}$/.test(wedding)||!Number.isFinite(Date.parse('2000-'+wedding))||new Date('2000-'+wedding).toISOString().slice(5,10)!==wedding))return appMessage('유효한 월일을 숫자 4자리로 입력하세요. 예시 0521')
 try{await saveEdits({...collectRecords(),op:'edit',id,base,wedding,grade:$('eg').value,group:groups.indexOf($('egroup').value)})}catch(e){appMessage(e.message)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){secure();$('main').innerHTML=''}else sync()})
window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
setInterval(async()=>{
 if(document.hidden||!lock||$('dlg').open||!rev)return
 const current=cycle
 try{const data=await api();if(current===cycle&&lock&&!$('dlg').open&&data.rev>rev){people=data.people;rev=data.rev;hasPin=data.hasPin;render()}else if(current===cycle&&lock)hasPin=data.hasPin}catch{}
},60000)
function todayKR(){return new Date(Date.now()+32400000).toISOString().slice(0,10)}
function upcoming(ps,today=todayKR()){
 const events=[],y=Number(today.slice(0,4))
 for(const p of ps)for(const [label,md] of [['생일',p.bday],['결혼기념일',p.wedding]]){
 if(!md)continue
 for(let i=y;i<=y+1;i++){
 const date=i+'-'+md,dateMs=Date.parse(date)
 if(!Number.isFinite(dateMs)||new Date(dateMs).toISOString().slice(0,10)!==date)continue
 const d=(dateMs-Date.parse(today))/86400000
 if(d>=0&&d<=365){events.push({d,md,p,label});break}
 }
 }
 return events.sort((a,b)=>a.d-b.d)
}
function agenda(ps){
 const rows=upcoming(ps),soon=rows.filter(e=>e.d<=30)
 const row=({d,md,p,label})=>`<button class="event" onclick="detail('${p.id}')"><b>${d?'D-'+d:'오늘'}</b><span>${md.replace('-','.')}</span><span>${esc(p.name)}</span><span class="position">${esc(p.position||'—')}</span><small>${label}</small></button>`
 return card('다가오는 기념일 · 30일', (soon.map(row).join('')||'<p>30일 이내 기념일이 없습니다.</p>')+'<details><summary>이후 1년 이내 일정</summary>'+rows.slice(soon.length).map(row).join('')+'</details><small>결혼기념일은 조직 → 그룹별 구성 → 구성원 → 수정에서 등록할 수 있습니다.</small>')
}
let periods=[2025,2024,2023,2022,2021]
function gradeRow(name,vs){
 return '<div class="cells" style="grid-template-columns:55px repeat('+vs.length+',minmax(38px,1fr))"><small>'+esc(name)+'</small>'+vs.map(v=>'<span class="cell" style="background:'+(ratings.includes(v)?rc[ratings.indexOf(v)]+';color:#152032;font-weight:750':'var(--line)')+'">'+(v||'—')+'</span>').join('')+'</div>'
}
function experience(p){
 return [['교육 이력',p.courses],['자격 기록',p.certs]].map(([title,items])=>'<details><summary>'+title+' · '+(items?.length||0)+'건</summary>'+((items||[]).map(x=>'<p>'+esc(x)+'</p>').join('')||'확인된 기록이 없습니다.')+'</details>').join('')
}
function profile(p){
 const fmt=v=>/^\d{8}$/.test(v)?v.slice(0,4)+'.'+v.slice(4,6)+'.'+v.slice(6):'미등록'
 const field=(k,v)=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`
 const degrees=[...(p.degrees||[])].sort((a,b)=>b[0].localeCompare(a[0])),best=degrees.filter(a=>a[4]==='졸업').sort((a,b)=>['전문학사','학사','석사','박사'].indexOf(b[3])-['전문학사','학사','석사','박사'].indexOf(a[3]))[0]
 const school=a=>a.slice(1,4).map(esc).join(' · ')
 const rows=(title,items)=>`<details><summary>${title}<small>${items?items.length+'건':'미연결'}</small></summary>${items?.map(x=>'<p>'+esc(x)+'</p>').join('')||'<p>확인된 기록이 없습니다.</p>'}</details>`
 const protectedBlock=lock?`<button class="unlock" onclick="returnToPerson='${p.id}';pin()">징계 · 평가 잠금 해제</button>`:rows('징계',p.discipline)+`<details><summary>평가 이력</summary><div class="wideGrades">${gradeRow('연도',periods.map(y=>String(y).slice(2)+'년'))+gradeRow('역량',p.eval.map(v=>v?.[1]))+gradeRow('업적',p.eval.map(v=>v?.[0]))}</div></details>`
 return `<article class="profile"><h2>${esc(p.name)}</h2><small>${esc(groups[p.group])} · ${esc(p.duty||'직무 미등록')}</small>
 <dl>${field('사번',p.id)+field('직급',p.grade+(p.base==null?' · 연차 미등록':', '+gy(p)+'년차'))+field('나이','만 '+p.age+'세')+field('생년월일',fmt(p.birth))+field('입사일',fmt(p.hire))+field('결혼기념일',p.wedding?.replace('-','.')||'미등록')}</dl>
 <div class="education"><small>최종 학력</small><p>${best?school(best):'미등록'}</p>${degrees.filter(a=>a[4]==='재학').map(a=>'<small>'+school(a)+' 재학</small>').join('')}</div>
 ${degrees.length>1?rows('학력 이력',degrees.map(a=>[a[0],a[1],a[2],a[3],a[4]].filter(Boolean).join(' · '))):''}
 ${rows('어학',p.languages?.map(([date,test,score,level])=>date+' · '+test.replace('_',' ')+' · '+score+' / '+level))}
 ${rows('포상',p.awards)}${protectedBlock}
 <details><summary>개인 강점 Top 5</summary>${p.str.length?'<div class="tops">'+p.str.map((t,i)=>`<span style="background:${tc[domain(t)]}44"><b>${i+1}</b>${esc(t)}</span>`).join('')+'</div>':'미실시'}</details>
 ${experience(p)}</article>`
}
const schemas={
 degrees:['최종 학력',['졸업·입학 월 (선택)','month'],['학교'],['전공'],['학위',['학사','석사','박사','전문학사']],['상태',['졸업','재학']]],
 languages:['어학',['응시 월','month'],['시험명'],['점수 (선택)'],['등급 (선택)']],
 awards:['포상',['포상일','date'],['포상명 및 내용']],
 discipline:['징계',['처분일','date'],['징계명 및 내용']],
 evaluation:['평가',['연도','number'],['업적',ratings],['역량',ratings]],
 courses:['교육 이력',['교육일','date'],['과정명 및 교육기관']],
 certs:['자격 기록',['취득일','date'],['자격명 및 발급기관']]
}
function editor(p){
 const choices=areas.map((v,i)=>'<optgroup label="'+['전략적 사고','실행','영향력','관계 구축'][i]+'">'+opts(v.split(' '),'')+'</optgroup>').join('')
 return '<div class="records"><details onchange="this.nextElementSibling.textContent=String()"><summary>강점 진단 · Top 5</summary>'+Array.from({length:5},(_,i)=>`<label class="rank">${i+1}순위<select class="trait"><option value="">선택</option>${choices.replace('>'+p.str[i]+'</option>',' selected>'+p.str[i]+'</option>')}</select></label>`).join('')+'<div class="editActions"><button type="button" onclick="this.closest(\'details\').nextElementSibling.textContent=String();document.querySelectorAll(\'.trait\').forEach(el=>el.value=\'\')">미실시로 변경</button><button type="button" class="on" onclick="applyTraits(this)">적용</button></div></details><small id="traitState" role="status"></small><h3>기록 추가</h3><div class="addTypes">'+Object.entries(schemas).map(([key,[title]])=>`<button type="button" onclick="addEntry('${key}')">＋ ${title}</button>`).join('')+'</div><p class="notice">적용 후 하단의 저장을 누르면 변경사항이 저장됩니다. 징계·평가 저장 시 PIN 인증이 필요합니다.</p><div id="newRows"></div></div>'
}
function addEntry(key){
 const [title,...fields]=schemas[key]
 const box=document.createElement('fieldset')
 box.dataset.key=key
 box.innerHTML='<legend>'+title+'</legend>'+fields.map(([name,type])=>'<label>'+name+(Array.isArray(type)?'<select required><option value="">선택</option>'+opts(type,'')+'</select>':`<input type="${type||'text'}" maxlength="160" ${type==='number'?'min="1900" max="'+todayKR().slice(0,4)+'" value="'+todayKR().slice(0,4)+'"':''} ${name.includes('선택')?'':'required'}>`)+'</label>').join('')+'<div class="editActions"><button type="button" onclick="this.closest(\'fieldset\').remove()">추가 취소</button><button type="button" class="on" onclick="applyEntry(this)">적용</button></div>'
 const summary=document.createElement('button')
 summary.type='button';summary.className='entrySummary';summary.hidden=true
 summary.onclick=()=>{box.classList.remove('applied');summary.hidden=true}
 box.append(summary)
 $('newRows').append(box)
 box.scrollIntoView({block:'nearest'})
}
function readTraits(){
 const str=Array.from(document.querySelectorAll('#dlg .trait'),el=>el.value).filter(Boolean)
 if(str.length&&new Set(str).size!==str.length)throw Error('같은 강점은 두 번 선택할 수 없습니다.')
 if(str.length&&str.length!==5)throw Error('강점 5개를 모두 선택하거나 미실시로 변경해 주세요.')
 return str
}
function readEntry(box){
 const v=[box.dataset.key]
 for(const field of box.querySelectorAll('input,select')){
 if(!field.checkValidity()||field.required&&!field.value.trim())throw Error('필수 항목을 확인하세요.')
 v.push(field.value.trim())
 }
 if(v[0]==='languages'&&!v[3]&&!v[4])throw Error('어학 점수 또는 등급을 입력하세요.')
 return v
}
function collectRecords(){
 return {str:readTraits(),entries:Array.from($('newRows').children,readEntry)}
}
async function saveEdits(payload){
 const sensitive=payload.entries.some(([k])=>k==='discipline'||k==='evaluation')
 const save=async grant=>{
 const btn=$('dlg').querySelector('.profileActions button')
 if(!btn||btn.disabled)return
 btn.disabled=true
 try{await api({...payload,...grant});$('entryPin')?.close();await sync()}
 finally{btn.disabled=false}
 }
 if(!sensitive)return save()
 if(!lock&&renewing)await renewing
 if(!lock&&access?.until>Date.now())return save(access)
 const d=document.createElement('dialog')
 d.id='entryPin';document.body.append(d)
 d.addEventListener('close',()=>d.remove(),{once:true})
 openPad(hasPin,false,d,async(_,v,next,pad)=>{
 if(!hasPin&&v!==next)throw Error('두 PIN이 다릅니다.')
 const data=await api({op:'unlock',pin:v,setup:!hasPin})
 hasPin=true
 if(!d.open||!pad.isConnected)return
 await save({until:data.until,proof:data.proof})
 })
}
function formatWedding(field){
 const raw=field.value, pos=field.selectionStart??raw.length
 const digits=raw.replace(/\D/g,'').slice(0,4)
 const next=digits.length===4?digits.slice(0,2)+'.'+digits.slice(2):digits
 if(next===raw)return
 const n=Math.min(4,raw.slice(0,pos).replace(/\D/g,'').length)
 field.value=next
 const at=n+Number(digits.length===4&&n>2)
 field.setSelectionRange(at,at)
}
function applyTraits(btn){
 try{
 const values=readTraits()
 $('traitState').textContent=(values.length?values.join(' · '):'미실시')+' · 저장 대기'
 btn.closest('details').open=false
 }catch(e){appMessage(e.message)}
}
function applyEntry(btn){
 const box=btn.closest('fieldset')
 try{
 const [key,...values]=readEntry(box)
 const summary=box.querySelector('.entrySummary')
 summary.textContent=(['discipline','evaluation'].includes(key)?values[0]:values.filter(Boolean).join(' · '))+' · 저장 대기 · 수정'
 box.classList.add('applied');summary.hidden=false
 }catch(e){appMessage(e.message)}
}

async function migrationBackup(){
 if(lock||!access){pin();return}
 if(!await appMessage('전체 인사기록을 포함한 이전 전용 JSON을 PC에 저장합니다. 암호화되지 않은 개인 파일이므로 승인된 저장소에서만 사용하고 외부 공유하지 마세요. 계속할까요?',true))return
 if(lock||!access)return
 try{
  if(renewing)await renewing
  if(lock||!access)return
  const snapshot=await api({op:'migrationExport',...access})
  const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='team-insight-migration-private.json'
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }catch(e){appMessage(e.message)}
}

function historyView(){modal('<h2>변경 전 기록</h2>'+people.flatMap(p=>(p.history||[]).map(r=>'<p>'+p.name+' · '+new Date(r.date).toLocaleString('ko-KR')+'<br>'+(r.op?r.op+' · ':'')+groups[r.group]+' · '+r.grade+' · '+r.by+'년 기준 '+r.base+'년차</p>')).reverse().join('')+(people.some(p=>p.history?.length)?'':'수정 기록이 없습니다.'))}
