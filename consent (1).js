/* famxfb — cookie consent + consent-gated Firebase Analytics + ad slots */
(function () {
  var CFG = window.FAMX_CONFIG || {};
  var KEY = "famxfb_consent_v1";
  var state = null;           // {analytics:bool, ads:bool}
  var fb = null;              // {analytics, logEvent}
  var adsLoaded = false;

  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  /* ---------- analytics ---------- */
  function startAnalytics() {
    var c = CFG.firebase || {};
    if (fb || !c.apiKey || !c.projectId || !c.appId || !c.measurementId) return;
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    Promise.all([import(base + "firebase-app.js"), import(base + "firebase-analytics.js")])
      .then(function (m) {
        var app = m[0].initializeApp(c);
        fb = { analytics: m[1].getAnalytics(app), logEvent: m[1].logEvent };
        fb.logEvent(fb.analytics, "page_view");
      }).catch(function () {});
  }
  // Events carry NO link, title or personal data.
  window.famxTrack = function (name) {
    if (fb && state && state.analytics) { try { fb.logEvent(fb.analytics, name); } catch (e) {} }
  };

  /* ---------- ads ---------- */
  function startAds() {
    var id = CFG.adsenseClient;
    if (adsLoaded || !id) return;
    adsLoaded = true;
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(id);
    document.head.appendChild(s);
    document.querySelectorAll(".ad-slot").forEach(function (el) {
      var slot = el.getAttribute("data-ad-slot");
      if (!slot) return;
      el.innerHTML = '<span class="ad-label">Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="' +
        id.replace(/"/g, "") + '" data-ad-slot="' + slot.replace(/"/g, "") + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      el.classList.add("on");
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  }

  function apply() {
    if (state && state.analytics) startAnalytics();
    if (state && state.ads) startAds();
  }

  /* ---------- banner ---------- */
  function banner() {
    var old = document.getElementById("cc"); if (old) old.remove();
    var d = document.createElement("div");
    d.id = "cc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie settings");
    d.innerHTML =
      '<div class="cc-t"><strong>Cookies on famxfb</strong>' +
      '<p>We use cookies to understand how the site is used (analytics) and to show ads that help keep it free. ' +
      'Essential features work without them. <a href="/privacy.html">Privacy &amp; cookies</a></p></div>' +
      '<div class="cc-o">' +
      '<label><input type="checkbox" id="cc-a" checked> Analytics</label>' +
      '<label><input type="checkbox" id="cc-d" checked> Ads</label></div>' +
      '<div class="cc-b"><button type="button" id="cc-no">Reject all</button>' +
      '<button type="button" id="cc-sv">Save choices</button>' +
      '<button type="button" id="cc-ok" class="p">Accept all</button></div>';
    document.body.appendChild(d);
    function done(a, ads) {
      state = { analytics: a, ads: ads };
      write(state); d.remove(); apply();
    }
    document.getElementById("cc-ok").onclick = function () { done(true, true); };
    document.getElementById("cc-no").onclick = function () { done(false, false); };
    document.getElementById("cc-sv").onclick = function () {
      done(document.getElementById("cc-a").checked, document.getElementById("cc-d").checked);
    };
  }

  /* ---------- init ---------- */
  var css = document.createElement("style");
  css.textContent =
    '#cc{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100;width:min(760px,calc(100% - 24px));' +
    'background:#0f1527;border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:16px 18px;box-shadow:0 30px 70px -20px #000;color:#eef2ff;font:14px/1.5 "DM Sans",system-ui,sans-serif;' +
    'display:grid;grid-template-columns:1fr auto;gap:12px 18px;align-items:center}' +
    '#cc p{color:#9aa4c4;margin-top:2px}#cc a{color:#7cc7ff;text-decoration:underline}' +
    '#cc .cc-o{display:flex;gap:14px;font-size:13px;color:#c9d2ee}#cc label{display:flex;gap:6px;align-items:center;cursor:pointer}' +
    '#cc .cc-b{display:flex;gap:8px;flex-wrap:wrap;grid-column:1/-1;justify-content:flex-end}' +
    '#cc button{padding:10px 16px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#eef2ff;font:600 14px "DM Sans",sans-serif;cursor:pointer}' +
    '#cc button.p{background:linear-gradient(120deg,#2f7bff,#00d4ff);color:#04101f;border:0}' +
    '@media(max-width:620px){#cc{grid-template-columns:1fr}#cc .cc-b button{flex:1}}' +
    '.ad-slot{display:none;margin:22px auto;max-width:728px;min-height:90px;text-align:center}.ad-slot.on{display:block}' +
    '.ad-label{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#6b7595;margin-bottom:4px}';
  document.head.appendChild(css);

  state = read();
  if (state) apply(); else banner();

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest && t.closest("a.dl")) window.famxTrack("download_click");
    if (t.closest && t.closest("[data-cookie-settings]")) { e.preventDefault(); banner(); }
  });
})();
