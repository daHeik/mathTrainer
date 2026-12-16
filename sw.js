var CACHE_NAME = "1x1-trainer-v100";
var ASSETS = ["./", "./index.html", "./styles.css?v=100", "./arcade/runtime.js?v=100", "./app.js?v=100", "./blank-paper.js?v=100", "./curriculum.js?v=100", "./arcade/records.js?v=100","./arcade/arcade.css?v=100", "./arcade/arcade-extra.js?v=100", "./arcade/frog-punch.js?v=100", "./arcade/kiosk.js?v=100", "./arcade/kiosk-art.js?v=100", "./kiosk.html", "./frog.html", "./arcade/chicken-shooter.js?v=100", "./chicken.html", "./doodle.html", "./tiles.html", "./maze.html", "./asteroid.html", "./golf.html", "./grab.html", "./pinball.html", "./merge.html", "./harbor.html", "./icons.svg", "./flappy.html", "./tower.html", "./gravity.html", "./brick.html", "./snake.html", "./snow.html", "./runner.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(c){ return c.addAll(ASSETS); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){
        return k.indexOf("1x1-trainer-") === 0 && k !== CACHE_NAME;
      })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

// Resolve relative to this installation, including GitHub Pages project paths.
var assetUrls = new Set(ASSETS.map(function(path){
  return new URL(path, self.registration.scope).href;
}));

self.addEventListener("fetch", function(event){
  var request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  var url = new URL(request.url);
  url.hash = "";
  if (!assetUrls.has(url.href)){
    // A version this worker does not know must come from the network: serving
    // an older script next to newer ones breaks the app.
    if (url.searchParams.has("v")) return;
    url.search = "";
    if (!assetUrls.has(url.href)) return;
  }

  function fallback(response){
    return caches.open(CACHE_NAME).then(function(cache){
      return cache.match(url.href);
    }).catch(function(){ return undefined; }).then(function(hit){
      return hit || response;
    });
  }

  event.respondWith(fetch(request).then(function(response){
    if (response.status >= 500) return fallback(response);
    if (response.status === 200 && !response.redirected && request.url === url.href){
      var copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(function(cache){
        return cache.put(url.href, copy);
      }).catch(function(){ /* A full cache still permits online use. */ }));
    }
    return response;
  }, function(){ return fallback(Response.error()); }));
});
