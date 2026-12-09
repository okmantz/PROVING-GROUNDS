// Safety net. If the app's scripts cannot load (a missing file, a bad deploy, a
// stale cache), show a clear message with a fix instead of a blank title screen.
// Plain script, not a module, so it still runs when the module graph fails.
(function () {
  var shown = false;

  function show(reason) {
    if (shown || window.__pgReady) return;
    var app = document.getElementById('app');
    if (!app || !app.querySelector('.boot')) return;
    shown = true;
    app.textContent = '';
    var box = document.createElement('div');
    box.className = 'boot-fail';
    var h = document.createElement('h1');
    h.textContent = 'Proving Grounds could not start';
    var p = document.createElement('p');
    p.textContent = reason + ' This is usually a slow connection or an out-of-date saved copy of the app.';
    var row = document.createElement('div');
    row.className = 'boot-actions';
    var a = document.createElement('button');
    a.className = 'btn';
    a.textContent = 'Try again';
    a.addEventListener('click', function () { location.reload(); });
    var b = document.createElement('button');
    b.className = 'btn ghost';
    b.textContent = 'Clear saved app files and reload';
    b.addEventListener('click', function () {
      var jobs = [];
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }));
      }
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      }
      // Accounts and writing live in localStorage / IndexedDB and are not touched.
      Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
    });
    row.appendChild(a);
    row.appendChild(b);
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(row);
    app.appendChild(box);
  }

  // A script that fails to download or parse fires an error event in the capture phase.
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT') show('A part of the app did not load.');
  }, true);
  // Slow or silent failures.
  setTimeout(function () { show('The app is taking too long to start.'); }, 9000);
})();
