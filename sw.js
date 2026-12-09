// Offline support. Network first so a new push to GitHub shows up on next load.
const CACHE = 'pg-v1';
const SHELL = ['./','index.html','manifest.webmanifest','css/app.css','icons/icon.svg','icons/icon-180.png','icons/icon-192.png',
'js/main.js','js/config.js',
'js/lib/dom.js','js/lib/store.js','js/lib/cloud.js','js/lib/auth.js','js/lib/ai.js',
'js/views/ui.js','js/views/auth.js','js/views/today.js','js/views/studio.js','js/views/learn.js','js/views/publish.js','js/views/work.js','js/views/community.js','js/views/progress.js','js/views/portfolio.js','js/views/settings.js','js/views/more.js',
'js/disciplines/registry.js','js/disciplines/writing/pack.js','js/disciplines/writing/practice.js','js/disciplines/writing/directory.js','js/disciplines/writing/analysis.js','js/disciplines/writing/generators.js',
...['_kit','fiction','screen','poetry','nonfiction','copy','stage','revision','business'].map(n => `js/disciplines/writing/courses/${n}.js`)];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  // Account, database, AI and job requests are never cached.
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !fonts)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
