/* Root & Bloom offline worker */
var CACHE='rb-2.0.0';
var CORE=['./','./index.html','./icon.png'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}));
  }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==self.location.origin)return;
  if(r.mode==='navigate'){
    var net=fetch(r).then(function(res){
      if(res&&res.ok&&!res.redirected){var cp=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp)})}
      return res;
    }).catch(function(){return null});
    e.waitUntil(net.then(function(){}));
    e.respondWith(caches.match('./index.html').then(function(hit){
      if(hit)return hit;
      return net.then(function(res){return res||caches.match('./')}).then(function(res){
        return res||new Response('<p style="font-family:sans-serif;padding:40px">Root &amp; Bloom needs the internet once to install. Please try again when online.</p>',{headers:{'Content-Type':'text/html'}});
      });
    }));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){
    return hit||fetch(r).then(function(res){
      if(res&&res.ok&&!res.redirected){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    });
  }));
});
