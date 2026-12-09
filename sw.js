var CACHE = 'dash-shell-v3';
var FILES = ['./', './index.html', './manifest.json', './icon.svg'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k!==CACHE){ return caches.delete(k); } }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(u.origin !== location.origin){ return; }
  if(e.request.method !== 'GET'){ return; }
  var isDoc = e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').indexOf('text/html') > -1;
  if(isDoc){
    e.respondWith(fetch(e.request).then(function(resp){
      var copy = resp.clone();
      caches.open(CACHE).then(function(c){ c.put('./index.html', copy); });
      return resp;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit){ return hit; }
    return fetch(e.request).then(function(resp){ return resp; }).catch(function(){ return caches.match('./index.html'); });
  }));
});
