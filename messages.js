function appMessage(message,confirmAction=false){
 const dlg=document.createElement('dialog')
 dlg.className='appMessage'
 dlg.setAttribute('role','alertdialog')
 dlg.setAttribute('aria-label',confirmAction?'작업 확인':'알림')
 const body=document.createElement('p')
 body.id='notice-'+crypto.randomUUID()
 body.textContent=String(message)
 dlg.setAttribute('aria-describedby',body.id)
 const actions=document.createElement('div')
 function button(label,result){
 const b=document.createElement('button')
 b.type='button'
 b.textContent=label
 if(result==='yes')b.className='on'
 b.onclick=()=>dlg.close(result)
 actions.append(b)
 }
 if(confirmAction)button('취소','no')
 button('확인','yes')
 dlg.append(body,actions)
 document.body.append(dlg)
 return new Promise(resolve=>{
 dlg.addEventListener('close',()=>{dlg.remove();resolve(dlg.returnValue==='yes')},{once:true})
 dlg.showModal()
 })
}
