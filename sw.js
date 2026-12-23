const V='ss-v2';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const LIBS=[FB+'firebase-app.js',FB+'firebase-firestore.js',FB+'firebase-auth.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll([...FILES,...LIBS])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));

const keep=(req,r)=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp))}return r};

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    /* ملفات البرنامج: من النت الأول، ولو مفيش نت من المخزن */
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>keep(e.request,r))
      .catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }else if(u.hostname==='www.gstatic.com'||u.hostname==='cdnjs.cloudflare.com'){
    /* المكتبات: أرقام إصداراتها ثابتة، فمن المخزن الأول */
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>keep(e.request,r))));
  }
});
