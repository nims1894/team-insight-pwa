function teamGrades(values){
 return bar(values,gc)+gradeKey(values)
}
function gradeKey(values){
 return '<div class="gradeKey">'+grades.map((grade,i)=>`<div><i style="background:${gc[i]}"></i>${grade} ${values?`<b>${values[i]}명</b>`:''}</div>`).join('')+'</div>'
}
function strengthsRadar(values){
 const labels=['전략적 사고','실행','영향력','관계 구축']
 const total=values.reduce((a,b)=>a+b,0)
 if(!total)return '<p>강점 진단을 완료한 구성원이 없습니다.</p>'
 const shares=values.map(n=>n*100/total)
 const max=Math.max(...shares)>50?100:50
 const point=(i,r)=>[[170,147-r],[170+r,147],[170,147+r],[170-r,147]][i]
 const points=rs=>rs.map((r,i)=>point(i,r).join(',')).join(' ')
 const radii=shares.map(x=>x/max*102)
 const info=labels.map((l,i)=>l+' '+values[i]+'건 '+shares[i].toFixed(1)+'%')
 const grid=[1,2,3,4,5].map(n=>`<polygon points="${points(Array(4).fill(n*102/5))}"/>`).join('')
 return `<svg class="radar" viewBox="0 0 340 294" role="img" aria-label="${info.join(', ')}">
 <g fill="none" stroke="var(--line)" stroke-width="1.4">${grid}<path d="M68 147H272 M170 45V249" stroke-dasharray="3 3"/></g>
 <polygon points="${points(radii)}" stroke="var(--accent)" stroke-linejoin="round" stroke-width="2.5" fill="var(--accent)" fill-opacity=".19"/>
 ${labels.map((l,i)=>{const [x,y]=point(i,radii[i]),[tx,ty]=[[170,15],[306,143],[170,270],[34,143]][i]
 return `<circle cx="${x}" cy="${y}" r="5" fill="${tc[i]}" stroke="var(--card)" stroke-width="1.6"/><text x="${tx}" y="${ty}" text-anchor="middle" fill="var(--fg)" font-size="13" font-weight="700">${l}<tspan x="${tx}" dy="17" fill="var(--accent)">${shares[i].toFixed(1)}%</tspan></text>`}).join('')}
 </svg><div class="scale">Top 5 총 ${total}건 · 한 칸 ${max/5}%p · 바깥선 ${max}%</div>${legend(labels,values.map(n=>n+'건'),tc)}`
}
