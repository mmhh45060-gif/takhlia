
const CACHE='takhlia-v14-cache';

const FILES=[
 './',
 './index.html',
 './manifest.webmanifest',
 './icon-192.png',
 './icon-512.png'
];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   await cache.addAll(FILES);
  }catch(e){
   console.warn('Cache install:',e);
  }
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();

  await Promise.all(
   keys
    .filter(k=>k.startsWith('takhlia-')&&k!==CACHE)
    .map(k=>caches.delete(k))
  );

  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;

 if(new URL(event.request.url).origin!==self.location.origin)return;

 event.respondWith((async()=>{
  const cached=await caches.match(event.request);

  if(cached)return cached;

  try{
   return await fetch(event.request);
  }catch(e){
   return cached||Response.error();
  }
 })());
});

self.addEventListener('push',event=>{
 let data={};

 try{
  data=event.data?event.data.json():{};
 }catch(e){
  data={
   body:event.data?.text()||'لديك إشعار جديد'
  };
 }

 const title=
  data.title||
  data.notification?.title||
  'تطبيق الخلوة الشرعية';

 const body=
  data.body||
  data.message||
  data.notification?.body||
  'لديك تنبيه جديد في مجموعة الخلوة';

 event.waitUntil(
  self.registration.showNotification(title,{
   body,
   icon:'./icon-192.png',
   badge:'./icon-192.png',
   tag:data.tag||'takhlia-push',
   renotify:true,
   data:{
    url:data.url||'./?view=recipients'
   }
  })
 );
});

self.addEventListener('notificationclick',event=>{
 event.notification.close();

 const target=new URL(
  event.notification.data?.url||'./?view=recipients',
  self.location.origin
 ).href;

 event.waitUntil((async()=>{
  const windows=await clients.matchAll({
   type:'window',
   includeUncontrolled:true
  });

  for(const client of windows){
   if(new URL(client.url).origin===self.location.origin){
    await client.focus();

    if('navigate' in client){
     await client.navigate(target);
    }
    return;
   }
  }

  if(clients.openWindow){
   await clients.openWindow(target);
  }
 })());
});
