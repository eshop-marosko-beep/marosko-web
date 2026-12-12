/* Marosko – butonul „Instalează aplicația” (Android/Chrome/Edge) și instrucțiuni pentru iPhone – versiunea română */
(function () {
  // BiznisWeb vkladá kód do <body>; manifest a ikony musia byť v <head>
  var sel = 'link[rel="manifest"],link[rel="apple-touch-icon"],meta[name="theme-color"],meta[name^="apple-mobile-web-app"],meta[name="mobile-web-app-capable"]';
  Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
    if (el.parentNode !== document.head) document.head.appendChild(el);
  });
})();
(function () {
  var KEY = 'marosko-app-hide';
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || localStorage.getItem(KEY)) return;

  // The cookie dialog (.mainPrivacyModal.active) covers the bottom of the
  // screen, so the bar waits until the visitor has closed it.
  function whenCookiesClosed(show) {
    var open = function () { return document.querySelector('.mainPrivacyModal.active'); };
    if (!open()) return show();
    var timer = setInterval(function () {
      if (!open()) { clearInterval(timer); show(); }
    }, 500);
  }

  function bar(text, actionLabel, onAction) {
    whenCookiesClosed(function () { showBar(text, actionLabel, onAction); });
  }

  function showBar(text, actionLabel, onAction) {
    var el = document.createElement('div');
    el.setAttribute('role', 'dialog');
    el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;display:flex;align-items:center;gap:10px;' +
      'background:#000;color:#fff;padding:10px 12px;border-radius:12px;font:15px/1.35 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3);max-width:520px;margin:0 auto';
    el.innerHTML = '<img src="/files/app/icon-96.png" alt="" width="36" height="36" style="border-radius:8px;flex:none">' +
      '<span style="flex:1">' + text + '</span>';
    if (actionLabel) {
      var b = document.createElement('button');
      b.textContent = actionLabel;
      b.style.cssText = 'background:#fff;color:#000;border:0;border-radius:8px;padding:8px 12px;font-weight:600;cursor:pointer';
      b.onclick = function () { onAction(); el.remove(); };
      el.appendChild(b);
    }
    var x = document.createElement('button');
    x.setAttribute('aria-label', 'Închide');
    x.textContent = '×';
    x.style.cssText = 'background:none;color:#fff;border:0;font-size:22px;cursor:pointer;padding:0 4px';
    x.onclick = function () { localStorage.setItem(KEY, '1'); el.remove(); };
    el.appendChild(x);
    document.body.appendChild(el);
  }

  // Android, Chrome, Edge
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    bar('Instalați aplicația Marosko pe telefon', 'Instalează', function () {
      e.prompt();
      e.userChoice.then(function () { localStorage.setItem(KEY, '1'); });
    });
  });

  // iPhone / iPad v Safari – nemá tlačidlo, ukážeme návod
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        bar('Aplicația Marosko: apăsați <b>Partajare</b> ⬆️ și apoi <b>Adaugă pe ecranul principal</b>');
      }, 4000);
    });
  }
})();
