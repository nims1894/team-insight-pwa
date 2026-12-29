self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Do not intercept or cache private API data, tokens, or HR responses.
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request).catch(()=>new Response('네트워크 연결 후 다시 열어 주세요.',{headers:{'Content-Type':'text/plain;charset=utf-8'}})))});
