(function(){
 'use strict';
 let token=null,expiresAt=0,client=null;
 const config=window.TI_PWA_CONFIG||{};
 const configured=typeof config.clientId==='string'&&/^[A-Za-z0-9_.-]+\.apps\.googleusercontent\.com$/.test(config.clientId)&&typeof config.scriptId==='string'&&/^[A-Za-z0-9_-]+$/.test(config.scriptId);
 // Tokens only in volatile memory; the existing PIN stays verified by the server.
 const scope='https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/userinfo.email';
 function status(message){const p=document.getElementById('tiAuthStatus');if(p)p.textContent=message}
 function setUi(connected){const b=document.getElementById('tiSignIn');if(b)b.textContent=connected?'Google 로그아웃':'Google 로그인'}
 function logout(){
  token=null;expiresAt=0;setUi(false);status('Google 계정으로 접속해 주세요.');
  if(typeof secure==='function')secure();
  if(typeof people!=='undefined')people=[];
  const main=document.getElementById('main');if(main)main.textContent='Google 인증이 필요합니다.';
  const nav=document.getElementById('nav');if(nav)nav.replaceChildren();
 }
 function signIn(){
  if(token&&Date.now()<expiresAt){logout();return}
  if(!configured){status('배포 설정이 완료되지 않았습니다.');return}
  if(!window.google?.accounts?.oauth2){status('Google 인증 모듈 로딩 중입니다. 다시 시도하세요.');return}
  client ||= google.accounts.oauth2.initTokenClient({
   client_id:config.clientId,scope,
   callback:r=>{
    if(r.error||!r.access_token){logout();status('Google 인증이 완료되지 않았습니다.');return}
    token=r.access_token;expiresAt=Date.now()+Number(r.expires_in||0)*1000-30000;
    setUi(true);status('Google 계정 연결됨');
    if(typeof sync==='function')sync()
   },
   error_callback:()=>status('Google 인증 창이 닫혔습니다.')
  });
  client.requestAccessToken({prompt:'select_account'})
 }
 async function request(body){
  if(!configured)throw Object.assign(Error('PWA 배포 설정 대기'),{status:503});
  if(!token||Date.now()>=expiresAt){logout();throw Object.assign(Error('Google 계정으로 로그인해 주세요.'),{status:401})}
  const response=await fetch('https://script.googleapis.com/v1/scripts/'+encodeURIComponent(config.scriptId)+':run',{
   method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({function:'teamApi',parameters:[body],devMode:false}),cache:'no-store',credentials:'omit'
  });
  if(response.status===401){logout();throw Object.assign(Error('Google 인증이 만료되었습니다.'),{status:401})}
  if(!response.ok)throw Object.assign(Error('Google API 연결 권한 확인이 필요합니다.'),{status:response.status});
  const result=await response.json();
  if(result.error||!result.response?.result)throw Object.assign(Error('서버 실행 실패 · 다시 시도해 주세요.'),{status:500});
  return result.response.result;
 }
 window.tiPwa={request};
 document.addEventListener('DOMContentLoaded',()=>{
  const box=document.createElement('div');box.className='notice siteNotice';
  const button=document.createElement('button');button.id='tiSignIn';button.type='button';button.textContent='Google 로그인';button.onclick=signIn;
  const label=document.createElement('span');label.id='tiAuthStatus';label.style.marginInlineStart='8px';label.setAttribute('role','status');
  box.append(button,label);document.querySelector('header').after(box);
  status(configured?'Google 계정으로 접속해 주세요.':'배포 설정 대기 · 개인정보 연결 안 됨');
 });
})();
