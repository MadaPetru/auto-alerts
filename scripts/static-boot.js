(function () {
  var configEl = document.getElementById('aa-boot-config');
  if (!configEl) return;
  var config = JSON.parse(configEl.textContent || '{}');
  var path = location.pathname.replace(/\/$/, '') || '/';
  if (path.slice(-5) === '.html') path = path.slice(0, -5);

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function hasSession() {
    try {
      return Object.keys(localStorage).some(function (key) {
        return key.indexOf('sb-') === 0 && key.slice(-11) === '-auth-token' && localStorage.getItem(key);
      });
    } catch (e) {
      return false;
    }
  }

  function appShellPath() {
    if (path.indexOf('/vehicle/') === 0) return '/app/vehicle/[id].html';
    return '/app' + path + '.html';
  }

  function loadExpo() {
    if (window.__AA_EXPO_LOADING__) return;
    window.__AA_EXPO_LOADING__ = true;
    fetch(appShellPath())
      .then(function (res) {
        return res.text();
      })
      .then(function (html) {
        document.open();
        document.write(html);
        document.close();
      })
      .catch(function () {
        window.__AA_EXPO_LOADING__ = false;
      });
  }

  function showCookie() {
    var banner = document.getElementById('cookie');
    if (!banner) return;
    if (read('autoalerts.cookie-notice') === 'accepted') return;
    banner.classList.add('show');
    var accept = document.getElementById('cookie-accept');
    if (accept) {
      accept.addEventListener('click', function () {
        write('autoalerts.cookie-notice', 'accepted');
        banner.classList.remove('show');
      });
    }
  }

  function bindLanguage() {
    document.querySelectorAll('.langs a').forEach(function (link) {
      link.addEventListener('click', function () {
        write('autoalerts.locale', link.getAttribute('hreflang') || 'ro');
      });
    });
  }

  function showError(message) {
    var node = document.getElementById('form-error');
    if (node) {
      node.hidden = !message;
      node.textContent = message || '';
    }
    if (message) toast(message, 'err');
  }

  function setBusy(on, message) {
    var overlay = document.getElementById('aa-busy');
    var label = document.getElementById('aa-busy-text');
    if (!overlay) return;
    if (label && message) label.textContent = message;
    overlay.hidden = !on;
    overlay.classList.toggle('show', !!on);
  }

  function toast(message, tone) {
    var node = document.getElementById('aa-toast');
    if (!node || !message) return;
    node.textContent = message;
    node.className = 'toast show ' + (tone === 'err' ? 'err' : 'ok');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () {
      node.className = 'toast';
      node.textContent = '';
    }, 4200);
  }

  function normalize(raw) {
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }

  function bindCheck() {
    var form = document.getElementById('check-form');
    if (!form) return;
    var vignette = path.indexOf('rovinieta') !== -1;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var plate = normalize(document.getElementById('plate') && document.getElementById('plate').value);
      var vin = normalize(document.getElementById('vin') && document.getElementById('vin').value);
      var serial = normalize(document.getElementById('serial') && document.getElementById('serial').value);
      if (!/^[A-Z]{1,2}\d{2,3}[A-Z]{3}$/.test(plate)) {
        showError('Introdu un număr de înmatriculare valid.');
        return;
      }
      if (vignette && !/^[A-HJ-NPR-Z0-9]{5,17}$/.test(vin)) {
        showError('Introdu seria de șasiu pentru verificarea rovinietei.');
        return;
      }
      if (vignette && !serial) {
        showError('Introdu seria certificatului de înmatriculare.');
        return;
      }
      showError('');
      var copyText = [plate, vin, serial].filter(Boolean).join(' ');
      var official = vignette ? 'https://portal.etoll.ro/verificare-rovinieta' : 'https://www.aida.info.ro/polite-rca';
      form.hidden = true;
      var handoff = document.getElementById('handoff');
      handoff.hidden = false;
      handoff.innerHTML =
        '<div class="card">' +
        '<h2>Verificarea se face pe site-ul oficial</h2>' +
        '<p class="muted">' +
        (vignette
          ? 'Auto Alerts nu interoghează eToll automat. Copiază datele, deschide verificarea CNAIR, completează captcha și citește valabilitatea.'
          : 'Auto Alerts nu interoghează AIDA automat. Copiază numărul, deschide AIDA, bifează acordul, treci de CAPTCHA și citește data de expirare.') +
        '</p>' +
        '<p>1. Copiază datele din Auto Alerts.</p>' +
        '<p>2. Deschide site-ul oficial într-o filă nouă.</p>' +
        '<p>3. Completează formularul și CAPTCHA acolo.</p>' +
        '<p>4. Revino aici și confirmă data, dacă vrei alerte.</p>' +
        '<button class="btn ghost" type="button" id="aa-copy">Copiază datele</button>' +
        '<button class="btn primary" type="button" id="aa-open">Deschide site-ul oficial</button>' +
        '<button class="btn ghost" type="button" id="aa-done">Am verificat pe site-ul oficial</button>' +
        '</div>' +
        '<div class="card" id="aa-confirm" hidden>' +
        '<h2>Confirmă ce ai văzut pe site-ul oficial</h2>' +
        '<p class="muted">Creează un cont ca să salvăm data și să te anunțăm.</p>' +
        '<a class="btn primary" href="/register">Creează cont</a>' +
        '<a class="btn ghost" href="/login">Autentificare</a>' +
        '</div>';
      document.getElementById('aa-copy').addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(copyText);
        this.textContent = 'Datele sunt în clipboard';
        toast('Datele sunt în clipboard.');
      });
      document.getElementById('aa-open').addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(copyText);
        setBusy(true, 'Se deschide site-ul oficial…');
        var done = function () {
          setBusy(false);
          toast('Datele sunt în clipboard.');
          document.getElementById('aa-confirm').hidden = false;
          window.open(official, '_blank', 'noopener');
        };
        if (config.supabaseUrl && config.supabaseAnon) {
          fetch(config.supabaseUrl + '/rest/v1/handoff_events', {
            method: 'POST',
            headers: {
              apikey: config.supabaseAnon,
              Authorization: 'Bearer ' + config.supabaseAnon,
              'Content-Type': 'application/json',
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({ kind: vignette ? 'rovinieta' : 'rca' }),
          }).then(done).catch(done);
        } else {
          done();
        }
      });
      document.getElementById('aa-done').addEventListener('click', function () {
        document.getElementById('aa-confirm').hidden = false;
      });
    });
  }

  function saveSession(payload) {
    if (!config.supabaseUrl) return;
    var ref = config.supabaseUrl.replace('https://', '').split('.')[0];
    write('sb-' + ref + '-auth-token', JSON.stringify(payload));
  }

  function authHeaders() {
    return {
      apikey: config.supabaseAnon,
      Authorization: 'Bearer ' + config.supabaseAnon,
      'Content-Type': 'application/json',
    };
  }

  function bindLogin() {
    var form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      setBusy(true, 'Se autentifică…');
      fetch(config.supabaseUrl + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          email: document.getElementById('email').value,
          password: document.getElementById('password').value,
        }),
      })
        .then(function (res) {
          return res.json().then(function (body) {
            if (!res.ok) throw new Error('INVALID');
            saveSession(body);
            toast('Te-ai autentificat.');
            location.href = '/garage';
          });
        })
        .catch(function () {
          setBusy(false);
          if (submit) submit.disabled = false;
          showError('Email sau parolă greșite.');
        });
    });
    var google = document.getElementById('google');
    if (google) {
      google.addEventListener('click', function () {
        write('autoalerts.google', '1');
        loadExpo();
      });
    }
  }

  function bindRegister() {
    var form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var accepted = document.getElementById('accept-legal').checked;
      var marketing = document.getElementById('marketing').checked;
      if (!accepted) {
        showError('Acceptă termenii și politica de confidențialitate ca să creezi contul.');
        return;
      }
      var submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      setBusy(true, 'Se creează contul…');
      fetch(config.supabaseUrl + '/auth/v1/signup', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          email: document.getElementById('email').value,
          password: document.getElementById('password').value,
          data: {
            display_name: document.getElementById('display-name').value,
            locale: 'ro',
            marketing_opt_in: marketing,
          },
        }),
      })
        .then(function (res) {
          return res.json().then(function (body) {
            if (!res.ok) throw new Error('SIGNUP');
            if (body.access_token) saveSession(body);
            write('autoalerts.marketing', marketing ? '1' : '0');
            toast('Contul a fost creat.');
            location.href = '/garage';
          });
        })
        .catch(function () {
          setBusy(false);
          if (submit) submit.disabled = false;
          showError('A apărut o eroare. Încearcă din nou.');
        });
    });
    var google = document.getElementById('google');
    if (google) {
      google.addEventListener('click', function () {
        if (!document.getElementById('accept-legal').checked) {
          showError('Acceptă termenii și politica de confidențialitate ca să creezi contul.');
          return;
        }
        write('autoalerts.marketing', document.getElementById('marketing').checked ? '1' : '0');
        write('autoalerts.google', '1');
        loadExpo();
      });
    }
  }

  function hasAuthCallback() {
    try {
      var query = location.search || '';
      var hash = location.hash || '';
      return /(?:\?|&)(code|error|error_description)=/.test(query) || /access_token=/.test(hash);
    } catch (e) {
      return false;
    }
  }

  if (hasSession() || hasAuthCallback() || read('autoalerts.locale') === 'en') {
    loadExpo();
    return;
  }

  showCookie();
  bindLanguage();
  bindCheck();
  bindLogin();
  bindRegister();
})();
