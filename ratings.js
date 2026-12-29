const combinations=['O/O','O/E E/O','O/M E/E M/O','O/N E/M M/E N/O','O/U E/N M/M N/E U/O','M/N N/M','N/N','나머지']
const bands=['#69a6ff','#75d6cb','#9bd68a','#dcdf8a','#ffda84','#ffaf78','#f68e99','#c4a0ed']
function pairRank(pair){
 if(!Array.isArray(pair)||pair.length!==2||!pair.every(v=>ratings.includes(v)))return -1
 const found=combinations.findIndex(s=>s.split(' ').includes(pair.join('/')))
 return found<0?7:found
}
function evaluations(ps){
 const ys=typeof periods==='undefined'?[2025,2024,2023,2022,2021]:periods
 const totals=ys.map((y,i)=>{
 const counts=bands.map(()=>0)
 for(const p of ps){const rank=pairRank(p.eval[i]);if(rank>=0)counts[rank]++}
 return counts
 })
 const current=totals[ys.indexOf(year)]
 const title='개인별 평가 · 업적 / 역량'
 const grid='<div class="ratingGrid" style="--years:'+ys.length+'"><div class="cells"><small>성명</small>'+ys.map(y=>`<small>${y%100}년</small>`).join('')+'</div>'+ps.map(p=>`<div class="cells"><small>${esc(p.name)}</small>${ys.map((y,i)=>{
 const pair=p.eval[i],rank=pairRank(pair)
 return rank<0?'<span class="cell">—</span>':`<span class="cell rated" style="background:${bands[rank]}" title="${rank+1}등급" aria-label="${pair.join('/')} · ${rank+1}등급">${pair.join('/')}</span>`
 }).join('')}</div>`).join('')+'</div>'
 return card('평가 등급 분포',donut(current,bands)+legend(bands.map((_,i)=>(i+1)+'등급'),current,bands)+'<p><small>기록 없음 <b class="value">'+(ps.length-current.reduce((a,b)=>a+b,0))+'명</b> · 집계 제외</small></p>',sel(ys,year,'year=Number(this.value);render()'))+
 card('연도별 평가 추이',ys.map((y,i)=>y+'년'+bar(totals[i],bands)).join('')+'<details><summary>등급 기준 · 업적 / 역량</summary>'+combinations.map((s,i)=>`<p><b class="band" style="background:${bands[i]}">${i+1}등급</b> ${s.replaceAll(' ',' · ')}</p>`).join('')+'</details>')+card(title,grid)
}

// O/O, E/E, M/M, N/N, U/U
const rc=ratings.map(v=>bands[pairRank([v,v])])
