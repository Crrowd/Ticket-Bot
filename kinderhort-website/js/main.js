/* Kath. Kinder- und Jugendhort Grombühl – Interaktionen */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");
  var K = window.KITA || null;
  var VORFRAGE = "";   /* Frage aus dem Fragen-Helfer, die ins Nachrichtenformular übernommen wird */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Logo: Kreis rollt herein, Wimpel wehen – nur beim ersten Öffnen der Website */
  try {
    var ruhigGespeichert = false; try { ruhigGespeichert = localStorage.getItem("ruhig") === "1"; } catch (e2) {}
    if (!reduced && !ruhigGespeichert && !sessionStorage.getItem("logo-ein")) {
      sessionStorage.setItem("logo-ein", "1"); root.classList.add("logo-ein");
      setTimeout(function () { root.classList.remove("logo-ein"); }, 1800);
    }
  } catch (e) {}
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function svg(path, size) {
    return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }
  var ICON = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
  };
  /* Gummiband: hinter einer Grenze folgt das Element dem Finger mit wachsendem Widerstand */
  function rubber(x, d) { var s = x < 0 ? -1 : 1; x = Math.abs(x); return s * (1 - 1 / (x * 0.55 / d + 1)) * d; }
  var CSSV = getComputedStyle(document.documentElement);
  var EASE_IO = CSSV.getPropertyValue("--ease-in-out").trim() || "cubic-bezier(.65, 0, .35, 1)",
      EASE_OUT = CSSV.getPropertyValue("--ease-out").trim() || "cubic-bezier(.23, 1, .32, 1)";
  /* Zustand in der Adresse (teilen, neu laden, zurück) */
  /* Adresszeile sicher lesen: kaputte %-Zeichen in Links lassen nichts abstürzen */
  /* Fußbereich auf der Sprachen-Seite: Text in der gewählten Sprache (sonst deutsch) */
  var FU = null;
  function fuT(el, key, de) {
    if (!el.closest(".site-footer")) return de;
    el.setAttribute("data-fu", key);
    return (FU && FU[key]) || de;
  }
  function hashText() { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ""; } }
  function getParam(k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } }
  function setParam(k, v) { try { var u = new URL(location.href); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); history.replaceState(history.state, "", u); } catch (e) { /* file:// */ } }
  /* Text sicher in HTML einsetzen */
  function escH(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* nur eigene Seiten als Link zulassen (z. B. „kontakt.html#frag“) */
  function safeHref(u) { return /^(?:[a-z0-9-]+\.html)?(?:#[\w:-]*)?$/i.test(u || "") && u ? u : "index.html"; }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val); } catch (e) { /* privates Fenster */ }
    return null;
  }

  /* ---------- Überlagerungen: „Zurück“ schließt Bildansicht, Suche und Menü ---------- */
  var closeTop = null;
  function overlayOpened(closeFn) { closeTop = closeFn; try { history.pushState({ overlay: true }, ""); } catch (e) { /* file:// */ } }
  function overlayClosed() {
    if (!closeTop) return;
    closeTop = null;
    if (history.state && history.state.overlay) history.back();
  }
  window.addEventListener("popstate", function () {
    if (closeTop) { var f = closeTop; closeTop = null; f(); }
  });

  /* ---------- Kopfbereich ---------- */
  var header = $(".site-header");
  /* Leiste blendet sich beim Runterscrollen aus und kommt beim Hochscrollen zurück */
  var lastY = window.scrollY, travel = 0;
  function busy() {
    return document.body.classList.contains("nav-open") || $(".has-drop.open") || $(".search-panel[open]") ||
      (header && header.matches(":focus-within, :hover")) || ($(".lightbox") && $(".lightbox").classList.contains("open"));
  }
  /* Kopfleiste ein-/ausblenden. Klebende Leisten springen an ihre neue Stelle und gleiten per translate hin
     (läuft auf der Grafikkarte, statt „top“ zu animieren) */
  function kopf(weg) {
    if (!header || header.classList.contains("hide") === weg) return;
    var mit = $$(".subnav, .sticky-title").filter(function (el) { return el.getClientRects().length; }).map(function (el) { return [el, el.getBoundingClientRect().top]; });
    header.classList.toggle("hide", weg);
    document.dispatchEvent(new Event("kopfwechsel"));
    if (reduced) return;
    mit.forEach(function (p) {
      var d = p[1] - p[0].getBoundingClientRect().top;
      /* im selben Takt wie die Kopfleiste selbst, sonst schiebt sich die Leiste unter die noch sichtbare Kopfleiste */
      if (Math.abs(d) > 1 && Math.abs(d) < 200) p[0].animate([{ translate: "0 " + d + "px" }, { translate: "0 0" }], { duration: 500, easing: CSSV.getPropertyValue(weg ? "--ease-kopf-weg" : "--ease-kopf-da").trim(), composite: "add" });
    });
  }
  function onScroll() {
    if (!header) return;
    var y = window.scrollY, dy = y - lastY;
    lastY = y;
    header.classList.toggle("scrolled", y > 8);
    if (y < 120 || busy()) { kopf(false); travel = 0; return; }
    /* erst nach ein paar Pixeln in dieselbe Richtung reagieren – kein Flackern bei kleinen Bewegungen */
    travel = (travel > 0) === (dy > 0) ? travel + dy : dy;
    if (travel > 32) kopf(true);
    else if (travel < -16) kopf(false);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (header) header.addEventListener("focusin", function () { kopf(false); });

  /* Handy-Tastatur: Höhe messen, damit nichts unter ihr verschwindet */
  var vv = window.visualViewport, lastKb = -1, lastVvh = -1;
  function onViewport() {
    var kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), h = Math.round(vv.height);
    if (kb !== lastKb) { lastKb = kb; root.style.setProperty("--kb", kb + "px"); root.classList.toggle("kb-open", kb > 80); }
    if (h !== lastVvh) { lastVvh = h; root.style.setProperty("--vvh", h + "px"); }
    root.style.setProperty("--vvt", Math.max(0, Math.round(vv.offsetTop)) + "px");
  }
  if (vv) { vv.addEventListener("resize", onViewport); vv.addEventListener("scroll", onViewport); onViewport(); }
  /* Handy und iPad: Eingabefeld beim Antippen nach oben holen, damit Feld UND Treffer darunter über der Tastatur stehen */
  var touch = matchMedia("(pointer: coarse)");
  document.addEventListener("focusin", function (e) {
    var el = e.target;
    if (!touch.matches || !/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.closest("dialog")) return;
    /* Im Formular ruhig bleiben: nur so weit schieben, dass Feld und Hinweis über der Tastatur stehen */
    if (el.closest(".sf")) {
      setTimeout(function () {
        if (document.activeElement !== el) return;
        var tippt = el.tagName !== "SELECT" && !/radio|checkbox/.test(el.type), fe = (el.closest(".sf-feld") || el).getBoundingClientRect();
        var obr = vv ? vv.offsetTop : 0, unten = root.classList.contains("kb-open") ? obr + vv.height : window.innerHeight * (tippt ? .55 : 1);
        var o = Math.min(fe.top, el.getBoundingClientRect().top - 30), u = Math.max(el.getBoundingClientRect().bottom, Math.min(fe.bottom, o + 190));
        var d = u > unten - 20 ? u - unten + 20 : 0;
        if (o - d < obr + 92) d = o - obr - 92;
        if (Math.abs(d) > 4) window.scrollBy({ top: d, behavior: reduced || root.classList.contains("calm") ? "instant" : "smooth" });
      }, 380);
      return;
    }
    setTimeout(function () {
      var oben = (vv ? vv.offsetTop : 0) + 72, y = el.getBoundingClientRect().top + window.scrollY - oben - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: reduced ? "auto" : "smooth" });
      if (header) kopf(true);
    }, 320);
  });

  var toggle = $(".nav-toggle");
  function setMenu(open) {
    /* Menü beginnt immer unter dem Schließen-Knopf, egal wie viel Platz das Handy oben braucht */
    if (open) { var tb = toggle.getBoundingClientRect().bottom; if (tb > 0) root.style.setProperty("--nav-top", Math.round(tb + 24) + "px"); }
    /* Wimpelkette im Menü hängt sich nur beim ersten Öffnen pro Besuch auf */
    var mw = $(".k-wimpel-menu");
    if (mw) { if (open) { var erst = true; try { erst = !sessionStorage.getItem("menue-wimpel"); sessionStorage.setItem("menue-wimpel", "1"); } catch (e) {} mw.classList.toggle("k-spiel", erst); } else mw.classList.remove("k-spiel"); }
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  }  /* Handy: Schließen-Knopf unten in Daumennähe */
  $$(".nav-zu").forEach(function (z) { z.addEventListener("click", function () { setMenu(false); closeTop = null; toggle.focus({ preventScroll: true }); }); });

  /* Handy: das Menü kam von rechts und lässt sich mit dem Finger dorthin zurückschieben */
  (function () {
    var nav = $(".main-nav"), ul = nav && $("ul", nav), w0 = null; if (!toggle || !ul) return;
    function lage(dx) { nav.style.transition = ul.style.transition = "none"; nav.style.clipPath = "inset(0 0 0 " + dx + "px)"; ul.style.translate = dx + "px 0"; }
    function frei() { [nav, ul].forEach(function (x) { x.style.transition = ""; }); void nav.offsetWidth; nav.style.clipPath = ""; ul.style.translate = ""; }
    nav.addEventListener("touchstart", function (e) {
      if (w0 && w0.x) frei();
      w0 = e.touches.length === 1 && document.body.classList.contains("nav-open") && getComputedStyle(nav).position === "fixed" ? { a: e.touches[0].clientX, b: e.touches[0].clientY, t: Date.now(), x: 0, achse: null } : null;
    }, { passive: true });
    nav.addEventListener("touchmove", function (e) {
      if (!w0) return; var dx = e.touches[0].clientX - w0.a, dy = e.touches[0].clientY - w0.b;
      if (!w0.achse && Math.abs(dx) + Math.abs(dy) > 10) w0.achse = dx > Math.abs(dy) * 1.3 ? "x" : "y";
      if (w0.achse !== "x") return;
      if (e.cancelable) e.preventDefault();
      w0.x = Math.max(0, dx); lage(w0.x);
    }, { passive: false });
    function ende() {
      var w = w0; w0 = null; if (!w || w.achse !== "x") return;
      var zu = w.x > 110 || w.x > 30 && w.x / (Date.now() - w.t) > .4;
      frei(); if (zu) { setMenu(false); overlayClosed(); toggle.focus({ preventScroll: true }); }
    }
    nav.addEventListener("touchend", ende); nav.addEventListener("touchcancel", ende);
  })();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = !document.body.classList.contains("nav-open");
      setMenu(open);
      if (open) overlayOpened(function () { setMenu(false); }); else overlayClosed();
    });
    $$(".main-nav a").forEach(function (a) {
      a.addEventListener("click", function () { if (document.body.classList.contains("nav-open")) { setMenu(false); closeTop = null; } });
    });
  }
  /* Höhe weich ändern (Klappen, Ein- und Ausblenden); danach wieder frei */
  function hoehe(el, von, bis, ms, ease, fertig) {
    if (el._hoehe) { el._hoehe.onfinish = null; el._hoehe.cancel(); }
    el.style.overflow = "hidden";
    var a = el.animate([{ height: von + "px" }, { height: bis + "px" }], { duration: ms, easing: ease });
    el._hoehe = a;
    a.onfinish = function () { el._hoehe = null; el.style.overflow = ""; if (fertig) fertig(); };
    return a;
  }
  var EIO_ = CSSV.getPropertyValue("--ease-in-out-stark").trim() || "cubic-bezier(.77,0,.175,1)";
  $$(".has-drop").forEach(function (li) {
    var btn = $(".drop-toggle", li), mega = $(".mega", li);
    function origin() {
      if (!mega || !mega.offsetParent) return;
      var b = btn.getBoundingClientRect(), p = mega.offsetParent.getBoundingClientRect();
      mega.style.setProperty("--origin", Math.round(b.left + b.width / 2 - p.left) + "px");
    }
    li.addEventListener("mouseenter", origin);
    li.addEventListener("focusin", origin);
    btn.addEventListener("click", function (e) {
      origin();
      e.stopPropagation();
      var handy = document.body.classList.contains("nav-open") && mega && !reduced;
      if (handy && li.classList.contains("open")) {
        /* zuklappen: erst weich zusammen, dann zu */
        btn.setAttribute("aria-expanded", "false");
        mega.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
        hoehe(mega, mega.offsetHeight, 0, 240, EIO_, function () { li.classList.remove("open"); mega.getAnimations().forEach(function (a) { a.cancel(); }); });
        return;
      }
      var open = li.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (handy && open) {
        hoehe(mega, 0, mega.offsetHeight, 280, EIO_);
        $$(".mega li a, a.mega-title", mega).forEach(function (a, i) { a.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 220, delay: 80 + i * 30, easing: EASE_OUT, fill: "backwards" }); });
      }
    });
  });
  document.addEventListener("click", function () {
    $$(".has-drop.open").forEach(function (li) {
      if (document.body.classList.contains("nav-open")) return;
      li.classList.remove("open");
      $(".drop-toggle", li).setAttribute("aria-expanded", "false");
    });
  });

  /* Bereiche-Menü (Computer): nach Klick auf einen Eintrag schließen, auch wenn die Maus noch darüber ist */
  $$(".has-drop").forEach(function (li) {
    $$(".mega a", li).forEach(function (a) {
      a.addEventListener("click", function () {
        if (document.body.classList.contains("nav-open")) return;
        li.classList.remove("open"); li.classList.add("zu");
        $(".drop-toggle", li).setAttribute("aria-expanded", "false");
        a.blur();
      });
    });
    $(".drop-toggle", li).addEventListener("mouseenter", function () { li.classList.remove("zu"); });
    $(".drop-toggle", li).addEventListener("click", function () { li.classList.remove("zu"); });
  });

  /* ---------- Sprungmarken: aktuellen Abschnitt hervorheben ---------- */
  /* Ein Marker für alle Einträge, der von Punkt zu Punkt gleitet */
  function knobTo(ul, a) {
    var k = $(".subnav-knob", ul), first = !k;
    if (first) { k = document.createElement("li"); k.className = "subnav-knob"; k.setAttribute("aria-hidden", "true"); ul.insertBefore(k, ul.firstChild); }
    if (first) k.style.transition = "none";
    k.style.setProperty("--sw", ul.scrollWidth + "px");
    k.style.setProperty("--kx", a.offsetLeft + "px");
    k.style.setProperty("--ky", a.offsetTop + "px");
    k.style.setProperty("--kw", a.offsetWidth + "px");
    k.style.setProperty("--kh", a.offsetHeight + "px");
    if (first) { void k.offsetWidth; k.style.transition = ""; k.classList.add("on"); }
  }
  window.addEventListener("resize", function () {
    $$(".subnav ul").forEach(function (ul) { var a = $('a[aria-current="true"]', ul), k = $(".subnav-knob", ul); if (a && k) { k.style.transition = "none"; knobTo(ul, a); void k.offsetWidth; k.style.transition = ""; } });
  });
  var subLinks = $$(".subnav a");
  if (subLinks.length) {
    /* Ein Punkt wird erst aktiv, wenn seine Überschrift oben unter der Leiste angekommen ist */
    var pairs = [];
    subLinks.forEach(function (a) {
      var id = a.getAttribute("href").split("#").pop().split(":").pop();
      var sec = (a.closest(".spa-page") || document).querySelector('[id="' + id + '"]');
      if (sec) pairs.push({ sec: sec, a: a, mark: sec.querySelector("h1, h2, .eyebrow, .kicker") || sec });
    });
    var aktiv = null, spyQ = false;
    function setze(a) {
      if (a === aktiv) return; aktiv = a; var ul = a.closest("ul");
      $$("a", ul).forEach(function (l) { l.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "true");
      knobTo(ul, a);
      /* nur verschieben, wenn der aktive Eintrag nicht ganz zu sehen ist – dann mittig */
      if (a.offsetLeft < ul.scrollLeft || a.offsetLeft + a.offsetWidth > ul.scrollLeft + ul.clientWidth)
        ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }
    function spy() {
      spyQ = false;
      var sicht = pairs.filter(function (p) { return p.sec.getClientRects().length > 0; });
      if (!sicht.length) return;
      var nav = sicht[0].a.closest(".subnav"), unten = nav ? nav.getBoundingClientRect().bottom : 120;
      var grenze = Math.max(unten, 0) + 32, wahl = null;
      sicht.forEach(function (p) { if (p.mark.getBoundingClientRect().top <= grenze) wahl = p; });
      /* nach einem Klick in der Leiste bleibt der gewählte Punkt, bis man ein Stück weiterscrollt */
      if (halt) { if (Math.abs(scrollY - halt.y) < 160) { setze(halt.a); return; } halt = null; }
      /* ganz unten angekommen: der letzte sichtbare Abschnitt zählt, auch wenn er nicht bis oben reicht */
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        var last = sicht[sicht.length - 1]; if (last.mark.getBoundingClientRect().top < innerHeight) wahl = last;
      }
      if (wahl) setze(wahl.a); else if (aktiv) loese();
    }
    /* wieder ganz oben, vor dem ersten Abschnitt: kein Punkt ist aktiv, die Leiste beginnt von vorn */
    function loese() {
      var ul = aktiv.closest("ul"), k = $(".subnav-knob", ul); aktiv.removeAttribute("aria-current"); aktiv = null; if (k) ul.removeChild(k);
      ul.scrollTo({ left: 0, behavior: reduced ? "auto" : "smooth" });
    }
    /* Nach Klick: Balken sofort auf den gewählten Punkt, bis das Scrollen zur Ruhe kommt */
    var gesperrt = false, sperrT = 0, halt = null, geklickt = null;
    function frei() { clearTimeout(sperrT); sperrT = setTimeout(function () { gesperrt = false; halt = { a: geklickt, y: scrollY }; }, 180); }
    function plane() { if (gesperrt) { frei(); return; } if (!spyQ) { spyQ = true; requestAnimationFrame(spy); } }
    addEventListener("scroll", plane, { passive: true }); addEventListener("resize", plane);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".subnav a"); if (!a) return;
      setze(a); geklickt = a; halt = null; gesperrt = true; frei();
    });
    spy();
  }

  /* ---------- Kurzmeldungen ---------- */
  var toasts = document.createElement("div");
  toasts.className = "toasts";
  toasts.setAttribute("role", "status");
  toasts.setAttribute("aria-live", "polite");
  document.body.appendChild(toasts);
  function toast(text, undoLabel, undo, thema) {
    var t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<span class="toast-ok">' + svg(ICON.check, 18) + "</span><span></span>";
    t.querySelector("span:not(.toast-ok)").textContent = text;
    function leave() { if (t.classList.contains("leaving")) return; t.classList.add("leaving"); stapel(); setTimeout(function () { t.remove(); }, 200); }
    t._weg = leave;
    /* Mehrere Hinweise liegen wie Karten übereinander: der neueste vorn, ältere schauen oben heraus und warten */
    function stapel() {
      var da = $$(".toast:not(.leaving)", toasts).reverse(), breit = da[0] && da[0].offsetWidth;
      da.forEach(function (x, i) {
        if (i > 2) { x._weg(); return; }
        if (i) { x.setAttribute("data-tiefe", i); x.style.width = breit + "px"; x.inert = true; if (x._halt) x._halt(); }
        else if (x.hasAttribute("data-tiefe")) { x.removeAttribute("data-tiefe"); x.style.width = ""; x.inert = false; if (x._weiter) x._weiter(); }
      });
    }
    if (undo) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = undoLabel;
      b.addEventListener("click", function () { undo(); leave(); });
      t.appendChild(b);
    }
    /* Gleiches Thema (derselbe Termin, derselbe Schalter): der alte Hinweis stimmt nicht mehr und geht */
    if (thema) { $$(".toast:not(.leaving)", toasts).forEach(function (x) { if (x._thema === thema) x._weg(); }); t._thema = thema; }
    toasts.appendChild(t); stapel();
    if (!undo) { setTimeout(leave, 2600); return; }
    /* Mit „Rückgängig“: eine feine Linie zeigt die verbleibende Zeit; Maus oder Finger darauf hält sie an */
    var rest = 7000, seit = Date.now(), uhr = setTimeout(leave, rest);
    t.classList.add("mit-zeit"); t.style.setProperty("--dauer", rest + "ms");
    var halt = function () { if (!uhr) return; clearTimeout(uhr); uhr = null; rest -= Date.now() - seit; t.classList.add("haelt"); };
    var weiter = function () { if (uhr || !t.isConnected || t.classList.contains("leaving") || t.hasAttribute("data-tiefe")) return; seit = Date.now(); uhr = setTimeout(leave, Math.max(rest, 1500)); t.classList.remove("haelt"); };
    t._halt = halt; t._weiter = weiter;
    t.addEventListener("pointerenter", halt); t.addEventListener("pointerleave", weiter);
    t.addEventListener("focusin", halt); t.addEventListener("focusout", weiter);
    t.addEventListener("touchstart", halt, { passive: true }); t.addEventListener("touchend", function () { setTimeout(weiter, 1200); });
  }

  /* ---------- Kopieren mit sofortiger Rückmeldung ---------- */
  $$(".copy-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy"), label = b.getAttribute("data-label");
      /* Rückmeldung sofort zeigen, nicht erst auf die Zwischenablage warten */
      b.classList.add("done");
      setTimeout(function () { b.classList.remove("done"); }, 1200);
      var ok = function () { toast(label + " kopiert"); };
      var fail = function () { toast(label + ": " + text); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail); else fail();
    });
  });

  /* ---------- Rundgang: Pfeile und Zähler ---------- */
  $$(".tour").forEach(function (tour) {
    var track = $(".tour-track", tour), items = $$(".tour-item", track), count = $(".count", tour);
    /* Quer- und Hochformate sind verschieden breit: Anfang jedes Bildes messen */
    function pos(it) { return it.offsetLeft - items[0].offsetLeft; }
    function weiter(dir) {
      var x = track.scrollLeft, z = null;
      items.forEach(function (it) { var p = pos(it); if (dir > 0 ? (z === null && p > x + 8) : p < x - 8) z = p; });
      track.scrollTo({ left: z === null ? (dir > 0 ? track.scrollWidth : 0) : z, behavior: "smooth" });
    }
    /* Ist das erste bzw. letzte Bild schon ganz zu sehen? */
    function atEdge(item, side) {
      var t = track.getBoundingClientRect(), r = item.getBoundingClientRect();
      return side < 0 ? r.left >= t.left - 2 : r.right <= t.right + 2;
    }
    function bounds(dir) {
      if (reduced || !track.animate) return;
      track.animate([{ translate: "0 0" }, { translate: (dir * 18) + "px 0" }, { translate: "0 0" }], { duration: 240, easing: EASE_OUT });
    }
    $(".tour-prev", tour).addEventListener("click", function () {
      if (atEdge(items[0], -1)) bounds(1); else weiter(-1);
    });
    $(".tour-next", tour).addEventListener("click", function () {
      if (atEdge(items[items.length - 1], 1)) bounds(-1); else weiter(1);
    });
    function update() {
      if (!count) return;
      var x = track.scrollLeft, i = 1, d = Infinity;
      items.forEach(function (it, n) { var a = Math.abs(pos(it) - x); if (a < d) { d = a; i = n + 1; } });
      if (x > 2 && atEdge(items[items.length - 1], 1)) i = items.length;
      count.textContent = "Bild " + Math.min(i, items.length) + " von " + items.length;
    }
    track.addEventListener("scroll", update, { passive: true });
    update();
  });

  /* ---------- Bildansicht ---------- */
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Bildansicht");
  lb.innerHTML =
    '<span class="lb-count"></span>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Schließen">' + svg(ICON.x, 22) + "</button>" +
    '<button type="button" class="lb-btn lb-prev" aria-label="Vorheriges Bild">' + svg(ICON.left, 22) + "</button>" +
    '<button type="button" class="lb-btn lb-next" aria-label="Nächstes Bild">' + svg(ICON.right, 22) + "</button>" +
    '<figure><img alt=""><figcaption><strong></strong><span></span></figcaption></figure>' +
    '<div class="lb-reihe" role="group" aria-label="Alle Bilder" hidden></div>' +
    '<div class="lb-hints" aria-hidden="true"><span><kbd>←</kbd> <kbd>→</kbd> blättern</span><span><kbd>Esc</kbd> schließen</span></div>';
  document.body.appendChild(lb);
  var lbFig = $("figure", lb), lbImg = $("img", lb), lbTitle = $("figcaption strong", lb), lbText = $("figcaption span", lb), lbCount = $(".lb-count", lb);
  var group = [], idx = 0, lastFocus = null, flight = null;
  function thumbOf(el) { return el ? (el.querySelector("img") || el) : null; }
  function setSrc(el) {
    /* Sofort das schon geladene Vorschaubild zeigen, das große Bild still nachladen und tauschen */
    var full = el.getAttribute("data-full"), th = el.querySelector("img"), quick = th && th.complete && th.naturalWidth ? (th.currentSrc || th.src) : null;
    lbImg.onload = null;
    if (quick) {
      lbImg.src = quick; lbFig.classList.remove("loading");
      lbImg.style.transition = "none"; lbImg.classList.add("ready"); void lbImg.offsetWidth; lbImg.style.transition = "";
      var hi = new Image();
      hi.onload = function () { if (group[idx] === el) lbImg.src = full; };
      hi.src = full;
    } else {
      lbImg.classList.remove("ready"); lbFig.classList.add("loading");
      lbImg.onload = function () { lbImg.classList.add("ready"); lbFig.classList.remove("loading"); };
      lbImg.src = full;
      if (lbImg.complete && lbImg.naturalWidth) lbImg.onload();
    }
  }
  /* Doppeltipp-Zoom: genau die angetippte Stelle vergrößern, dann verschieben */
  var zoom = { on: false, s: 2.5, tx: 0, ty: 0 }, lastTap = 0, tippZoom = 0, pan = null;
  function zoomApply() { lbImg.style.scale = zoom.on ? zoom.s : ""; lbImg.style.translate = zoom.on ? zoom.tx + "px " + zoom.ty + "px" : ""; lb.classList.toggle("zoomed", zoom.on); }
  function zoomClamp() { var w = lbImg.offsetWidth, h = lbImg.offsetHeight, mx = (zoom.s - 1) * w / 2, my = (zoom.s - 1) * h / 2; zoom.tx = Math.max(-mx, Math.min(mx, zoom.tx)); zoom.ty = Math.max(-my, Math.min(my, zoom.ty)); }
  function zoomReset() { if (!zoom.on) return; zoom.on = false; lb.classList.add("unzoom"); zoomApply(); zoom.s = 2.5; setTimeout(function () { lb.classList.remove("unzoom"); }, 320); }
  function zoomToggle(x, y) {
    if (zoom.on) { zoomReset(); return; }
    var r = lbImg.getBoundingClientRect(), px = x - (r.left + r.width / 2), py = y - (r.top + r.height / 2);
    zoom.on = true; zoom.tx = -px * (zoom.s - 1); zoom.ty = -py * (zoom.s - 1); zoomClamp(); zoomApply();
  }
  /* am Handy meldet der Browser nach dem Doppeltipp zusätzlich einen Doppelklick: der darf nicht gleich wieder verkleinern */
  lbImg.addEventListener("dblclick", function (e) { e.preventDefault(); if (Date.now() - tippZoom < 700) return; zoomToggle(e.clientX, e.clientY); });
  lbImg.addEventListener("mousedown", function (e) { if (!zoom.on) return; e.preventDefault(); pan = { x: e.clientX, y: e.clientY, tx: zoom.tx, ty: zoom.ty }; lb.classList.add("panning"); });
  addEventListener("mousemove", function (e) { if (!pan) return; zoom.tx = pan.tx + e.clientX - pan.x; zoom.ty = pan.ty + e.clientY - pan.y; zoomClamp(); zoomApply(); });
  addEventListener("mouseup", function () { if (pan) { pan = null; lb.classList.remove("panning"); } });
  /* Bilderreihe unten: kleine Vorschaubilder, ein Tipp springt direkt dorthin */
  var reihe = $(".lb-reihe", lb);
  function reiheBauen() {
    reihe.textContent = ""; reihe.hidden = group.length < 4; lb.classList.toggle("mit-reihe", !reihe.hidden);
    if (reihe.hidden) return;
    group.forEach(function (el, i) {
      var k = document.createElement("button"), m = document.createElement("img"), th = el.querySelector("img");
      k.type = "button"; k.setAttribute("aria-label", "Bild " + (i + 1) + (el.getAttribute("data-title") ? ": " + el.getAttribute("data-title") : ""));
      m.alt = ""; m.decoding = "async"; m.src = th ? th.currentSrc || th.src : el.getAttribute("data-full");
      k.appendChild(m); k.addEventListener("click", function () { if (i !== idx) show(i, i > idx ? 1 : -1); }); reihe.appendChild(k);
    });
  }
  function reiheZeig(sanft) {
    if (reihe.hidden) return;
    $$("button", reihe).forEach(function (k, i) { var an = i === idx; k.tabIndex = an ? 0 : -1; if (an) k.setAttribute("aria-current", "true"); else k.removeAttribute("aria-current"); });
    var k = reihe.children[idx];
    reihe.scrollTo({ left: k.offsetLeft + k.offsetWidth / 2 - reihe.clientWidth / 2, behavior: sanft && !reduced ? "smooth" : "auto" });
  }
  /* Wischen wie in einer Fotos-App: das Nachbarbild hängt direkt daneben am Finger */
  var nachbar = null, nachSchub = null;
  function nachbarWeg() { if (nachbar) { nachbar.el.remove(); nachbar = null; } }
  function nachbarHolen(seite) {
    if (nachbar && nachbar.seite === seite) return;
    nachbarWeg();
    var el = group[(idx + seite + group.length) % group.length], n = lbFig.cloneNode(true), m = $("img", n), th = el.querySelector("img");
    n.className = "lb-nachbar"; n.setAttribute("aria-hidden", "true"); n.style.transition = "none"; n.style.width = lbFig.offsetWidth + "px";
    m.className = "ready"; m.removeAttribute("style"); m.alt = "";
    m.src = th && th.complete && th.naturalWidth ? th.currentSrc || th.src : el.getAttribute("data-full");
    $("figcaption strong", n).textContent = el.getAttribute("data-title") || ""; $("figcaption span", n).textContent = el.getAttribute("data-text") || "";
    lb.insertBefore(n, lbFig.nextSibling);
    n.style.setProperty("--lb-text", $("figcaption", n).offsetHeight + "px");
    nachbar = { el: n, seite: seite };
  }
  function schieb(dx) {
    lbFig.style.setProperty("--dx", dx + "px");
    if (nachbar) nachbar.el.style.setProperty("--dx", dx + nachbar.seite * innerWidth + "px");
  }
  /* Nach dem Loslassen: fertig schieben (oder zurück), dann unsichtbar austauschen */
  function gleiten(weiter) {
    var n = nachbar, ms = reduced ? 0 : 280, uhr;
    lbFig.style.transition = n.el.style.transition = ms ? "translate " + ms + "ms " + EASE_OUT : "none";
    void n.el.offsetWidth;
    schieb(weiter ? -n.seite * innerWidth : 0);
    nachSchub = function () {
      clearTimeout(uhr); nachSchub = null;
      lbFig.style.transition = "none"; lbFig.style.removeProperty("--dx");
      if (weiter) { show(idx + n.seite, 0, true); reiheZeig(true); }
      nachbarWeg();
    };
    uhr = setTimeout(nachSchub, ms);
  }
  function show(i, dir, taste) {
    if (nachSchub) nachSchub();
    zoomReset();
    var prev = lbImg.classList.contains("ready") && lb.classList.contains("open") ? lbImg.getBoundingClientRect() : null;
    if (prev && !reduced && !taste) {
      /* Altes und neues Bild überlappen: das alte blendet aus, während das neue einblendet */
      var g = lbImg.cloneNode();
      g.className = "lb-ghost";
      g.style.cssText = "left:" + prev.left + "px;top:" + prev.top + "px;width:" + prev.width + "px;height:" + prev.height + "px";
      lb.appendChild(g);
      g.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + (dir || 0) * -24 + "px)" }], { duration: 200, easing: EASE_OUT, fill: "forwards" }).onfinish = function () { g.remove(); };
    }
    idx = (i + group.length) % group.length;
    var el = group[idx];
    setSrc(el);
    /* per Pfeiltaste: sofort wechseln, nur kurz überblenden – wer schnell blättert, soll nicht warten */
    if (prev && dir && !reduced) lbImg.animate(taste ? [{ opacity: .35 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateX(" + dir * 24 + "px)" }, { opacity: 1, transform: "none" }], { duration: taste ? 120 : 250, easing: EASE_OUT });
    lbImg.alt = el.getAttribute("data-title") || "";
    lbTitle.textContent = el.getAttribute("data-title") || "";
    lbText.textContent = el.getAttribute("data-text") || "";
    lbCount.textContent = group.length > 1 ? (idx + 1) + " / " + group.length : "";
    reiheZeig(dir && !taste);
    /* Langer Text: das Bild macht genau so viel Platz, dass beides über die Bilderreihe passt */
    lbFig.style.setProperty("--lb-text", $("figcaption", lb).offsetHeight + "px");
    $(".lb-prev", lb).hidden = $(".lb-next", lb).hidden = group.length < 2;
    if (group.length > 1) { var pre = new Image(); pre.src = group[(idx + 1) % group.length].getAttribute("data-full"); }
  }
  /* FLIP: Position und Ausschnitt der Vorschau berechnen und das große Bild von dort aus- bzw. dorthin zurückfliegen lassen */
  function flip(el, back) {
    var th = thumbOf(el);
    if (!th || reduced || !lbImg.animate) return null;
    var t = th.getBoundingClientRect(), f = lbImg.getBoundingClientRect();
    if (!t.width || !f.width || t.bottom < 0 || t.top > innerHeight || t.right < 0 || t.left > innerWidth) return null;
    var s = Math.max(t.width / f.width, t.height / f.height);
    var dx = t.left + t.width / 2 - (f.left + f.width / 2), dy = t.top + t.height / 2 - (f.top + f.height / 2);
    var ix = Math.max(0, (f.width - t.width / s) / 2), iy = Math.max(0, (f.height - t.height / s) / 2), r = 18 / s;
    var small = { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", clipPath: "inset(" + iy + "px " + ix + "px round " + r + "px)" };
    var big = { transform: "none", clipPath: "inset(0px 0px round 12px)" };
    return lbImg.animate(back ? [big, small] : [small, big], { duration: back ? 300 : 380, easing: EASE_IO, fill: back ? "forwards" : "backwards" });
  }
  function fadePop(back) {
    if (reduced || !lbImg.animate) return null;
    var a = { opacity: 0, transform: "scale(.95)" }, b = { opacity: 1, transform: "none" };
    return lbImg.animate(back ? [b, a] : [a, b], { duration: back ? 200 : 250, easing: EASE_OUT, fill: back ? "forwards" : "none" });
  }
  function hideLb() {
    var el = group[idx];
    if (nachSchub) nachSchub();
    nachbarWeg(); el = group[idx];
    zoom.on = false; zoomApply(); zoom.s = 2.5; zwei = null;
    if (flight) flight.cancel();
    /* Zurück in die Vorschau: falls sie in der Reihe verborgen ist, erst dorthin scrollen */
    if (el && el.closest(".tour-track")) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    var anim = flip(el, true) || fadePop(true);
    lb.classList.remove("open");
    document.body.style.overflow = "";
    lbFig.style.removeProperty("--drag"); lbFig.style.removeProperty("--dx");
    /* Nach der Landung unsichtbar machen und erst dann zurücksetzen – kein Aufblitzen */
    if (anim) anim.onfinish = function () { lbImg.style.transition = "none"; lbImg.classList.remove("ready"); anim.cancel(); requestAnimationFrame(function () { lbImg.style.transition = ""; }); };
    else lbImg.classList.remove("ready");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function closeLb() { hideLb(); overlayClosed(); }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-full]");
    /* Mehr als Betreuung: auch Tippen auf den Text einer Karte öffnet deren Fotos */
    if (!el && !e.target.closest("a, button")) { var k = e.target.closest(".lp-drei .lp-karte"); if (k) el = k.querySelector(".lp-gross"); }
    if (!el) return;
    e.preventDefault();
    group = $$('[data-full][data-group="' + el.getAttribute("data-group") + '"]').filter(function (x) { return !x.closest("[hidden]"); });
    lastFocus = el;
    lbImg.getAnimations && lbImg.getAnimations().forEach(function (a) { a.cancel(); });
    reiheBauen();
    show(group.indexOf(el));
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    flight = flip(el, false) || fadePop(false);
    $(".lb-close", lb).focus({ preventScroll: true });
    overlayOpened(hideLb);
  });
  lb.addEventListener("click", function () { if (nachSchub) nachSchub(); }, true);
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1, -1); });
  $(".lb-next", lb).addEventListener("click", function () { show(idx + 1, 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") { if (zoom.on) { zoomReset(); return; } closeLb(); }
    if (e.key === "ArrowLeft") show(idx - 1, -1, true);
    if (e.key === "ArrowRight") show(idx + 1, 1, true);
  });
  /* Wischen: Das Bild folgt dem Finger 1:1, ohne Übergang. Nach oben und bei nur einem Bild seitlich: Gummiband */
  var t0 = null, zwei = null;
  /* Zwei Finger auf dem Bild: stufenlos vergrößern, die Stelle zwischen den Fingern bleibt stehen */
  function finger(e) { var a = e.touches[0], b = e.touches[1]; return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 }; }
  lb.addEventListener("touchstart", function (e) {
    if (nachSchub) nachSchub();
    if (e.target.closest(".lb-reihe")) { t0 = null; return; }
    if (e.touches.length > 1) {
      t0 = null; nachbarWeg(); lbFig.style.removeProperty("--drag"); lbFig.style.removeProperty("--dx");
      if (e.touches.length !== 2 || e.touches[0].target !== lbImg || e.touches[1].target !== lbImg) return;
      if (!zoom.on) { zoom.on = true; zoom.s = 1; zoom.tx = zoom.ty = 0; }
      lb.classList.add("panning"); zoomApply();
      var f = finger(e), r = lbImg.getBoundingClientRect();
      zwei = { d: f.d, s: zoom.s, tx: zoom.tx, ty: zoom.ty, cx: r.left + r.width / 2 - zoom.tx, cy: r.top + r.height / 2 - zoom.ty, x: f.x, y: f.y };
      return;
    }
    t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY, axis: null, t: Date.now(), tx: zoom.tx, ty: zoom.ty, multi: e.touches.length > 1 };
    lbFig.style.transition = "none"; if (zoom.on) lb.classList.add("panning");
  }, { passive: true });
  lb.addEventListener("touchmove", function (e) {
    if (zwei && e.touches.length === 2) {
      var f = finger(e), s = Math.max(1, Math.min(4, zwei.s * f.d / zwei.d)), v = s / zwei.s;
      zoom.s = s; zoom.tx = f.x - zwei.cx - (zwei.x - zwei.cx - zwei.tx) * v; zoom.ty = f.y - zwei.cy - (zwei.y - zwei.cy - zwei.ty) * v;
      zoomClamp(); zoomApply(); return;
    }
    if (!t0) return;
    if (zoom.on) { zoom.tx = t0.tx + e.touches[0].clientX - t0.x; zoom.ty = t0.ty + e.touches[0].clientY - t0.y; zoomClamp(); zoomApply(); return; }
    var dy = e.touches[0].clientY - t0.y, dx = e.touches[0].clientX - t0.x;
    if (!t0.axis && Math.abs(dx) + Math.abs(dy) > 8) t0.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (t0.axis === "y") lbFig.style.setProperty("--drag", (dy > 0 ? dy : rubber(dy, 60)) + "px");
    if (t0.axis === "x") {
      if (group.length > 1 && dx) nachbarHolen(dx < 0 ? 1 : -1);
      schieb(group.length > 1 ? dx : rubber(dx, 60));
    }
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (zwei) {
      zwei = null; lb.classList.remove("panning");
      if (zoom.s < 1.15) { zoomReset(); return; }
      /* ein Finger liegt noch: damit gleich weiter verschieben */
      if (e.touches.length === 1) { t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY, axis: null, t: 0, tx: zoom.tx, ty: zoom.ty }; lb.classList.add("panning"); }
      return;
    }
    if (!t0) return;
    var dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y, axis = t0.axis;
    lb.classList.remove("panning");
    /* kurzer Tipp ohne Bewegung: zweimal kurz hintereinander = Zoom */
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - t0.t < 250 && e.target === lbImg) {
      if (Date.now() - lastTap < 320) { tippZoom = Date.now(); zoomToggle(e.changedTouches[0].clientX, e.changedTouches[0].clientY); lastTap = 0; } else lastTap = Date.now();
      t0 = null; lbFig.style.removeProperty("--drag"); lbFig.style.removeProperty("--dx"); return;
    }
    if (zoom.on) { t0 = null; return; }
    /* weit genug oder mit Schwung: weiter; sonst zurück */
    if (axis === "x" && nachbar) { gleiten(dx * nachbar.seite < 0 && (Math.abs(dx) > 70 || Math.abs(dx) > 20 && Math.abs(dx) / (Date.now() - t0.t) > .3)); t0 = null; return; }
    lbFig.style.transition = "translate .3s " + EASE_OUT;
    lbFig.style.removeProperty("--drag"); lbFig.style.removeProperty("--dx");
    if (axis === "y" && dy > 110) closeLb();
    t0 = null;
  });

  /* ---------- Zuletzt angesehen (nur im eigenen Browser) ---------- */
  function recentList() { try { var l = JSON.parse(store("zuletzt") || "[]"); return Array.isArray(l) ? l.filter(function (r) { return r && typeof r.t === "string" && typeof r.u === "string" && safeHref(r.u) === r.u; }) : []; } catch (e) { return []; } }
  function remember(t, sub, u) {
    if (!t || !u) return;
    var l = recentList().filter(function (r) { return r.u !== u; });
    l.unshift({ t: t, s: sub || "", u: u }); store("zuletzt", JSON.stringify(l.slice(0, 6)));
  }
  (function () {
    var page = location.pathname.split("/").pop() || "index.html", h1 = $("main h1");
    if (page === "404.html" || !h1 || $('meta[name="robots"][content*="noindex"]') || safeHref(page) !== page) return;
    var names = { "index.html": "Startseite", "aktuelles.html": "Aktuelles", "downloads.html": "Downloads", "kontakt.html": "Kontakt" };
    remember(names[page] || h1.textContent.replace(/\s+/g, " ").trim(), "Seite", page);
  })();

  /* Aus der Suche zu einer häufigen Frage: genau diese Frage aufklappen */
  function frageAuf() {
    var q = null; try { q = sessionStorage.getItem("frage-auf"); } catch (e) { return; }
    if (!q || !/(^|:)fragen$/.test(hashText())) return;
    var d = $$("details").filter(function (x) { var s = $("summary", x); return s && s.getClientRects().length && s.textContent.replace(/\s+/g, " ").trim().indexOf(q.replace(/\s+/g, " ").trim()) === 0; })[0]; if (!d) return;
    sessionStorage.removeItem("frage-auf"); d.open = true;
    setTimeout(function () { d.scrollIntoView({ block: "center", behavior: "auto" }); $("summary", d).focus({ preventScroll: true }); }, 350);
  }
  addEventListener("load", frageAuf); addEventListener("hashchange", frageAuf);

  /* ---------- Schnellsuche (Strg+K) ---------- */
  var searchBtns = $$(".js-search");
  if (K && K.suche && window.HTMLDialogElement) {
    $$(".search-btn kbd").forEach(function (k) { k.textContent = isMac ? "⌘ K" : "Strg K"; });
    var dlg = document.createElement("dialog");
    dlg.className = "search-panel";
    dlg.setAttribute("aria-label", "Suche");
    dlg.innerHTML =
      '<span class="search-grip" aria-hidden="true"></span>' +
      '<div class="search-head">' + svg(ICON.search, 20) +
      '<input type="text" id="suche" spellcheck="false" role="combobox" aria-expanded="true" aria-haspopup="listbox" aria-autocomplete="list" aria-controls="suchliste" aria-label="Suchbegriff" name="suche" placeholder="' + (matchMedia("(max-width: 600px)").matches ? "Wonach suchen Sie?" : "Wonach suchen Sie? z. B. Ferien, krank, Telefon …") + '" autocomplete="off" autocapitalize="off" enterkeyhint="search">' +
      "<kbd>Esc</kbd></div>" +
      '<ul class="search-list" id="suchliste" role="listbox" aria-label="Treffer"></ul>' +
      '<div class="search-foot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> auswählen</span><span><kbd>↵</kbd> öffnen</span><span><kbd>Esc</kbd> schließen</span></div>';
    document.body.appendChild(dlg);
    var input = $("input", dlg), list = $(".search-list", dlg), sel = 0, hits = [];
    /* großzügig bei der Eingabe: Groß/Klein, Umlaute, ß und kleine Tippfehler spielen keine Rolle */
    var norm = function (s) { return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " "); };
    var near = function (a, b) {
      if (Math.abs(a.length - b.length) > 1) return false;
      var i = 0, j = 0, miss = 0;
      if (a.length === b.length) {   /* Buchstabendreher: „Ferein“ → „Ferien“ */
        for (var k = 0; k < a.length - 1; k++) {
          if (a[k] !== b[k]) return a[k] === b[k + 1] && a[k + 1] === b[k] && a.slice(k + 2) === b.slice(k + 2) || a.slice(k + 1) === b.slice(k + 1);
        }
        return true;
      }
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++miss > 1) return false;
        if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
      }
      return true;
    };
    /* Alle Texte der Seiten (js/wissen.js): erst beim ersten Öffnen der Suche laden */
    var texte = [], geladen = false;
    var FUELL = " der die das den dem des und oder ist sind ein eine einen mein meine meinem ihr ihre unser unsere wir ich sie es zu zum zur in im am an auf bei fuer mit von wie was wann wo wer gibt kann muss darf soll habe hat haben man mich mir auch noch kind kinder ";
    function textIndex() {
      var da = {};
      texte = (window.KITA_WISSEN || []).filter(function (w) { if (!w.x || /^(Impressum|Datenschutz|Leichte Sprache)/.test(w.s) || /^Auch bei uns im Haus/.test(w.h) || da[w.x]) return false; da[w.x] = 1; return true; })
        .map(function (w) { var k = (w.h || "").split(" › ").pop() || w.s; return { t: k, s: w.s, u: k === "Anschrift" ? "kontakt.html#anschrift" : w.u, x: w.x, f: !!w.f, nt: " " + norm(k), nx: " " + norm(w.x), ns: " " + norm(w.s) }; });
    }
    function texteLaden() {
      if (geladen) return; geladen = true;
      if (window.KITA_WISSEN) { textIndex(); return; }
      var m = $('script[src*="js/main.js"]'); if (!m) return;
      var s = document.createElement("script"); s.src = m.getAttribute("src").replace(/main\.js.*$/, "wissen.js");
      s.onload = function () { textIndex(); if (dlg.open && input.value.trim()) render(); };
      document.head.appendChild(s);
    }
    function wortteil(w) { return w.length > 6 ? w.slice(0, -2) : w.length === 6 && /en$/.test(w) ? w.slice(0, 4) : w.length > 4 ? w.slice(0, -1) : w; }
    /* Was Eltern tippen und wie es auf der Seite heißt */
    var AUCH = { essen: ["mittagess", "verpfleg"], mittag: ["mittagess"], schlafen: ["mittagsschl", "schlafraum"], draussen: ["aussengel", "garten"], spielplatz: ["aussengel"] };
    var STATT = { parken: ["parken", "parkpl"], parkplatz: ["parken", "parkpl"], auto: ["parken", "parkpl"], bus: ["haltest"], bahn: ["haltest"], strassenbahn: ["haltest"], tram: ["haltest"] };
    /* Zu den Kosten steht nichts auf der Webseite: das ehrlich sagen, statt das kostenlose Kalender-Abo anzubieten */
    function nachKosten(q) { return /(^| )(was |wie viel |wieviel )?(kost|gebuehr|beitrag|beitraeg|preis|bezahl|essensgeld|elternbeitr)/.test(norm(q)) && !/kostenlos|kalender/.test(norm(q)) && !texte.some(function (d) { return /elternbeitr|gebuehr|monatsbeitr/.test(d.nx + d.nt); }); }
    function kern(q) { var a = norm(q).split(" ").filter(Boolean), k = a.filter(function (w) { return FUELL.indexOf(" " + w + " ") < 0; }); return k.length ? k : a; }
    /* Treffer im Text: jedes Wort muss vorkommen, am Wortanfang; häufige Fragen zählen mehr */
    function textTreffer(q) {
      var ws = kern(q).filter(function (w) { return w.length > 2; }).map(function (w) { return STATT[w] ? STATT[w] : w.length === 3 ? [w + " "] : [wortteil(w)].concat(AUCH[w] || []); }); if (!ws.length) return [];
      return texte.map(function (d) {
        var v = 0;
        for (var i = 0; i < ws.length; i++) {
          var imT = false, n = 0, imS = false;
          ws[i].forEach(function (k) { var lang = k.length >= 6 ? k : " " + k; if ((d.nt + " ").indexOf(lang) >= 0) imT = true; n += (d.nx + " ").split(lang).length - 1; if ((d.ns + " ").indexOf(k.length > 3 ? k : " " + k) >= 0) imS = true; });
          if (!imT && !n && !imS) return null;
          v += (imT ? 3 : 0) + Math.min(n, 3) * .6;
        }
        /* häufige Fragen nach vorn, reine Aufzählungen ohne Sätze nach hinten */
        return v ? { d: d, v: d.f ? v * 1.5 : d.x.split(/[.!?] |[.!?]$/).length - 1 < d.x.length / 140 ? v * .5 : v } : null;
      }).filter(Boolean).sort(function (a, b) { return b.v - a.v; })
        .filter(function (r, i, alle) { return alle.findIndex(function (y) { return y.d.t === r.d.t && (r.d.f || y.d.s === r.d.s); }) === i; })
        .slice(0, 4).map(function (r) { return { t: r.d.t, s: r.d.s, u: r.d.u, x: r.d.x, f: r.d.f, w: [].concat.apply([], ws).map(function (k) { return k.trim(); }) }; });
    }
    /* Ausschnitt rund um das erste gefundene Wort, das Wort selbst hervorgehoben */
    function ausschnitt(ziel, h) {
      var ti = -1, woerter = h.x.split(/(\s+)/), pos = 0, tr = function (w) { var n = norm(w).trim(); return h.w.some(function (k) { return n.indexOf(k) === 0 || (k.length >= 6 && n.indexOf(k) > 0) || n.split(" ").some(function (z) { return z.indexOf(k) === 0; }); }); };
      for (var i = 0; i < woerter.length; i++) if (woerter[i].trim() && tr(woerter[i])) { ti = i; break; }
      var von = 0;
      if (ti > 0) { for (von = ti, pos = 0; von > 0 && pos < 46; von--) { pos += woerter[von].length; if (von < ti && /[.!?…]$/.test(woerter[von - 1] || "")) break; } if (!woerter[von].trim()) von++; }
      var n = 0; if (von > 0) ziel.appendChild(document.createTextNode(/[.!?…]$/.test(woerter[von - 2] || "") ? "" : "… "));
      for (i = von; i < woerter.length && n < 125; i++) { n += woerter[i].length; if (woerter[i].trim() && tr(woerter[i])) { var m = document.createElement("mark"); m.textContent = woerter[i]; ziel.appendChild(m); } else ziel.appendChild(document.createTextNode(woerter[i])); }
      if (i < woerter.length) ziel.appendChild(document.createTextNode(" …"));
    }
    var index = K.suche.map(function (it) {
      var t = norm(it.t), all = norm(it.t + " " + it.s + " " + it.k);
      return { it: it, t: t, all: all, words: all.split(" ") };
    });
    var search = function (q) {
      var tokens = kern(q);
      if (!tokens.length) {
        /* ohne Eingabe: zuerst die zuletzt angesehenen Seiten, dann die am häufigsten gebrauchten Wege */
        var here = location.pathname.split("/").pop() || "index.html";
        var zuletzt = recentList().filter(function (r) { return r.u !== here; }).slice(0, 3).map(function (r) { return { t: r.t, s: r.s, u: r.u, recent: true }; });
        var oft = ["Kind krankmelden", "Kontakt & Durchwahlen", "Aktuelle Termine", "Schließtage", "Platz anfragen", "Downloads"];
        var basis = oft.map(function (t) { return index.filter(function (e) { return e.it.t === t && !/^Kinder/.test(e.it.s); })[0]; }).filter(Boolean).map(function (e) { return e.it; });
        return zuletzt.concat(basis.filter(function (b) { return !zuletzt.some(function (z) { return z.u === b.u; }); })).slice(0, 8);
      }
      if (nachKosten(q)) return [];
      var tief = textTreffer(q);
      var seiten = index.map(function (e) {
        var score = 0;
        for (var n = 0; n < tokens.length; n++) {
          var tk = tokens[n];
          if ((" " + e.t).indexOf(" " + tk) >= 0) score += 3.5;
          else if (tk.length > 3 && e.t.indexOf(tk) >= 0) score += 1.8;
          else if (e.words.indexOf(tk) >= 0) score += 2.4;
          else if ((" " + e.all).indexOf(" " + tk) >= 0) score += 2;
          else if (tk.length > 3 && e.all.indexOf(tk) >= 0) score += 1.6;
          else if (tk.length >= 4 && e.t.split(" ").some(function (w) { return near(w.slice(0, tk.length), tk) || near(w, tk); })) score += 1.5;
          else if (tk.length >= 4 && e.words.some(function (w) { return near(w.slice(0, tk.length + 1), tk) || near(w, tk); })) score += 1;
          else return null;
        }
        return { it: e.it, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.it; });
      /* Ohne gültigen Plan nicht zum leeren Speiseplan führen, außer man sucht genau danach */
      if (!K.speiseplanBis || K.speiseplanBis < iso(new Date())) { if (norm(q).indexOf("speisep") < 0) seiten = seiten.filter(function (h) { return !/#speiseplan$/.test(h.u); }); }
      if (!tief.length) return seiten.slice(0, 8);
      /* Steht die Antwort schon da, braucht es den allgemeinen Verweis auf „Häufige Fragen“ nicht */
      if (tief.some(function (h) { return h.f; })) seiten = seiten.filter(function (h) { return !/#fragen$/.test(h.u); });
      return seiten.slice(0, 4).concat(tief);
    };
    /* „Meinten Sie …?“: Wörter, die so nirgends vorkommen, gegen den Wortschatz der Suche prüfen */
    var abst = function (a, b) {
      var prev = [], cur, i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
      for (i = 1; i <= a.length; i++) { cur = [i]; for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1) - (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? 1 : 0)); prev = cur; }
      return prev[b.length];
    };
    var wortschatz = {};
    K.suche.forEach(function (it) { (it.t + " " + it.k).split(/[\s,&·–-]+/).forEach(function (w) { var n = norm(w).trim(); if (n.length >= 4 && n.indexOf(" ") < 0 && !wortschatz[n]) wortschatz[n] = w.replace(/[^\wäöüÄÖÜß-]/g, ""); }); });
    var korr = function (q) {
      var ws = norm(q).split(" ").filter(Boolean), out = [], neu = false;
      ws.forEach(function (w) {
        if (w.length < 4 || index.some(function (e) { return e.all.indexOf(w) >= 0; }) || texte.some(function (d) { var k = " " + wortteil(w); return d.nx.indexOf(k) >= 0 || d.nt.indexOf(k) >= 0; })) { out.push(w); return; }
        var best = null, bd = w.length >= 8 ? 3 : 2;
        Object.keys(wortschatz).forEach(function (k) { var d = Math.min(abst(w, k), k.length > w.length ? abst(w, k.slice(0, w.length)) + .5 : 99); if (d < bd || (d === bd && best && k.length < best.length)) { bd = d; best = k; } });
        if (best && bd <= (w.length >= 8 ? 2.5 : 1.5)) { var vw = wortschatz[best]; out.push(vw.charAt(0).toUpperCase() + vw.slice(1)); neu = true; } else out.push(w);
      });
      return neu ? out.join(" ") : null;
    };
    var meant = null;
    var bindMeant = function () { var b = $(".sr-meant button", list); if (b) b.addEventListener("click", function () { input.value = b.textContent; render(); input.focus(); }); };
    var render = function () {
      hits = search(input.value);
      var kosten = nachKosten(input.value);
      meant = input.value.trim() && !kosten ? korr(input.value) : null;
      var meantLi = meant ? '<li role="presentation" class="sr-meant"><p>Meinten Sie: <button type="button">' + escH(meant) + "</button>?</p></li>" : "";
      sel = 0;
      input.setAttribute("aria-expanded", hits.length ? "true" : "false");
      if (hits.length) input.setAttribute("aria-activedescendant", "treffer-0"); else input.removeAttribute("aria-activedescendant");
      if (!hits.length) {
        /* Entwurf D: erst Vorschläge zum Antippen, dann direkt fragen */
        var VORSCHLAG = ["Ferien", "Krankmelden", "Speiseplan", "Öffnungszeiten", "Anmeldung"];
        list.innerHTML = meantLi + '<li role="presentation" class="sl-leer"><p class="sl-t">' + (kosten ? "Zu den Kosten steht nichts auf unserer Webseite" : "Zu „" + escH(input.value.trim()) + "“ haben wir nichts gefunden") + "</p>" +
          '<p class="sl-s">' + (kosten ? "Rufen Sie uns gern an oder schreiben Sie uns. Oder suchen Sie nach:" : "Prüfen Sie die Schreibweise oder probieren Sie:") + '</p><div class="sl-chips">' +
          VORSCHLAG.map(function (v) { return '<button type="button" class="sl-chip">' + v + "</button>"; }).join("") + "</div>" +
          '<p class="sl-s sl-frag">Lieber direkt fragen?</p><div class="sl-zwei">' +
          '<a class="sl-btn" href="tel:+4993127898920">' + svg(ICON.phone, 18) + " Anrufen</a>" +
          '<a class="sl-btn sl-hell" href="kontakt.html#frag">' + svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>', 18) + " Frage stellen</a></div></li>";
        $$(".sl-chip", list).forEach(function (c) { c.addEventListener("click", function () { input.value = c.textContent; render(); input.focus(); }); });
        bindMeant(); return;
      }
      /* Beim Tippen gleiten nur Treffer ein, die neu dazukommen; gleiche Treffer bleiben ruhig stehen */
      var vorher = {}; $$("a[role=option]", list).forEach(function (a) { vorher[a.getAttribute("href") + "|" + $("span", a).textContent.replace(/^Zuletzt/, "")] = 1; });
      var hatteTreffer = $$("a[role=option]", list).length > 0 || $(".sl-leer", list);
      list.innerHTML = hits.map(function (h, i) {
        return '<li role="presentation"><a role="option" id="treffer-' + i + '" href="' + escH(h.u) + '" aria-selected="' + (i === 0) + '"><span></span><small></small></a></li>';
      }).join("");
      $$("li", list).forEach(function (li, i) { li.style.setProperty("--n", i); });
      if (hatteTreffer && !reduced) { var k = 0; $$("li", list).forEach(function (li, i) { if (!vorher[hits[i].u + "|" + hits[i].t]) { li.classList.add("neu"); li.style.setProperty("--k", Math.min(k++, 5)); } }); }
      $$("a[role=option]", list).forEach(function (a, i) {
        $("span", a).textContent = hits[i].t; $("small", a).textContent = hits[i].s;
        if (hits[i].x) {
          a.classList.add("sr-text"); var aus = document.createElement("em"); ausschnitt(aus, hits[i]); a.appendChild(aus);
          if (!i || !hits[i - 1].x) { var kopfz = document.createElement("li"); kopfz.className = "sr-kopf"; kopfz.setAttribute("role", "presentation"); kopfz.textContent = "Direkt von unserer Webseite"; a.parentNode.before(kopfz); }
          a.addEventListener("click", function () { if (hits[i].f) { try { sessionStorage.setItem("frage-auf", hits[i].t); } catch (e) { /* dann eben nur zum Abschnitt */ } setTimeout(frageAuf, 60); } });
        }
        if (hits[i].recent) { var tg = document.createElement("span"); tg.className = "recent-tag"; tg.textContent = "Zuletzt"; $("span", a).prepend(tg); }
        a.addEventListener("click", function () { remember(hits[i].t, hits[i].s, hits[i].u); });
      });
      if (meantLi) { list.insertAdjacentHTML("afterbegin", meantLi); bindMeant(); }
    };
    var mark = function (n) {
      var as = $$("a[role=option]", list);
      if (!as.length) return;
      sel = (n + as.length) % as.length;
      as.forEach(function (a, i) { a.setAttribute("aria-selected", i === sel); });
      as[sel].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", "treffer-" + sel);
    };
    var openSearch = function (ev, perTaste) {
      if (dlg.open) return;
      /* per Tastenkürzel ohne Einblenden: sofort tippen können */
      dlg.classList.toggle("sofort", !!perTaste);
      if (perTaste) requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.remove("sofort"); }); });
      if (document.body.classList.contains("nav-open")) { setMenu(false); closeTop = null; }
      /* Das Suchfenster wächst aus dem Knopf, der es geöffnet hat */
      var src = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget : $(".search-btn");
      if (innerWidth > 700 && src) {
        var r = src.getBoundingClientRect(), w = Math.min(620, innerWidth - 32), left = (innerWidth - w) / 2, top = innerHeight * 0.12;
        dlg.style.setProperty("--origin", Math.round(r.left + r.width / 2 - left) + "px " + Math.round(r.top + r.height / 2 - top) + "px");
      } else dlg.style.removeProperty("--origin");
      /* Handy: das Suchfeld wächst aus der Lupe in der Kopfleiste (und schrumpft beim Schließen dorthin zurück) */
      var lupe = $(".header-inner > .search-btn"), lr = lupe && lupe.getBoundingClientRect(), handy = matchMedia("(pointer: coarse)").matches;
      var ausLupe = handy && lr && lr.width > 0 && lr.top >= 0 && lr.bottom < innerHeight;
      dlg.classList.toggle("aus-lupe", !!ausLupe);
      if (ausLupe) {
        var pb = Math.min(620, innerWidth - 16), pl = (innerWidth - pb) / 2, pt = (vv ? vv.offsetTop : 0) + 8;
        dlg.style.setProperty("--l1", Math.max(0, lr.left - pl) + "px"); dlg.style.setProperty("--l2", Math.max(0, lr.right - pl) + "px");
        dlg.style.setProperty("--o1", Math.max(0, lr.top - pt) + "px"); dlg.style.setProperty("--o2", Math.max(0, lr.bottom - pt) + "px");
      }
      input.value = ""; texteLaden();
      list.classList.add("fresh");
      setTimeout(function () { list.classList.remove("fresh"); }, 500);
      render();
      dlg.showModal();
      input.focus();
      overlayOpened(function () { dlg.close(); });
    };
    dlg.addEventListener("close", function () { dlg.style.removeProperty("--drag"); overlayClosed(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) { closeTop = null; dlg.close(); } });
    list.addEventListener("mousemove", function (e) { var a = e.target.closest("a[role=option]"); if (a) mark($$("a[role=option]", list).indexOf(a)); });
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); mark(sel + 1); }
      if (e.key === "ArrowUp") { e.preventDefault(); mark(sel - 1); }
      if (e.key === "Enter") { var a = $$("a[role=option]", list)[sel]; if (a) { e.preventDefault(); a.click(); } else if (meant) { e.preventDefault(); input.value = meant; render(); } }
    });
    searchBtns.forEach(function (b) { b.addEventListener("click", openSearch); });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (dlg.open) dlg.close(); else openSearch(null, true); }
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !dlg.open) { e.preventDefault(); openSearch(null, true); }
    });
    /* Handy: Blatt nach unten wischen zum Schließen */
    var s0 = null;
    dlg.addEventListener("touchstart", function (e) { s0 = list.scrollTop <= 0 || !e.target.closest(".search-list") ? e.touches[0].clientY : null; if (s0 !== null) dlg.style.transition = "none"; }, { passive: true });
    dlg.addEventListener("touchmove", function (e) { if (s0 === null) return; var dy = e.touches[0].clientY - s0; dlg.style.setProperty("--drag", (dy > 0 ? dy : rubber(dy, 40)) + "px"); }, { passive: true });
    dlg.addEventListener("touchend", function (e) {
      if (s0 === null) return;
      var dy = e.changedTouches[0].clientY - s0;
      dlg.style.transition = "";
      if (dy > 120) dlg.close(); else dlg.style.removeProperty("--drag");
      s0 = null;
    });
  } else {
    searchBtns.forEach(function (b) { b.hidden = true; });
  }

  /* ---------- Zitat-Karten (Gruß, Leitgedanken, Elternstimmen, Hort-Zahlen) erscheinen einmal ---------- */
  (function () {
    var gr = $$(".zk-gruppe");
    if (!gr.length) return;
    gr.forEach(function (g) { $$(".zk-zitat", g).forEach(function (z) { $$(".ls-w", z).forEach(function (w, i) { w.style.setProperty("--i", i); }); }); });
    if (reduced || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.remove("ls-warten"); e.target.classList.add("ls-lauf"); });
    }, { threshold: .3 });
    gr.forEach(function (g) { g.classList.add("ls-warten"); io.observe(g); });
  })();

  /* ---------- Startseite: Leitsatz-Karte erscheint einmal (Karte, Kreis, Wörter, Marker, Schild) ---------- */
  (function () {
    var leit = $(".lp-leit[data-leitsatz]");
    if (!leit) return;
    $$(".ls-w", leit).forEach(function (w, i) { w.style.setProperty("--i", i); });
    if (reduced || !("IntersectionObserver" in window)) return;
    leit.classList.add("ls-warten");
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      leit.classList.remove("ls-warten"); leit.classList.add("ls-lauf");
    }, { threshold: .35 });
    io.observe(leit);
  })();

  /* ---------- Startseite am Handy (Entwurf K): Abschnitte spielen einmal beim Erscheinen ---------- */
  (function () {
    if (!document.body.classList.contains("start") || reduced || root.classList.contains("calm") || store("ruhig")) return;
    if (!("IntersectionObserver" in window) || !matchMedia("(max-width: 760px)").matches) return;
    var ziele = $$(".lp-eltern, #bereiche .lp-karten, .lp-schritte, .lp-drei, .lp-rosehell");
    ziele.forEach(function (z) {
      z.classList.remove("reveal"); $$(".reveal", z).forEach(function (r) { r.classList.remove("reveal"); });
      z.classList.add("k-warte");
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        e.target.classList.remove("k-warte"); e.target.classList.add("k-los");
        /* nach dem Auftritt Animationen entfernen, damit Antippen-Rückmeldungen frei wirken */
        var z = e.target; setTimeout(function () { z.classList.remove("k-los"); z.classList.add("k-fertig"); }, 2600);
      });
    }, { rootMargin: "0px 0px -15% 0px" });
    ziele.forEach(function (z) { io.observe(z); });
  })();

  /* ---------- Startseite am Handy: kleine Rückmeldungen beim Antippen (1A, 2B, 4A, 5B, 7B) ---------- */
  (function () {
    if (!document.body.classList.contains("start") || !Element.prototype.animate) return;
    function aus() { return reduced || root.classList.contains("calm") || !matchMedia("(max-width: 760px)").matches; }
    function frei(el) { el.getAnimations().forEach(function (a) { if (!(typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation)) a.cancel(); }); }
    /* 1A Wimpel: der angetippte schwingt, die Nachbarn schwächer */
    $$(".k-wimpel").forEach(function (svgEl) {
      var ws = $$(".w", svgEl);
      svgEl.addEventListener("pointerdown", function (e) {
        if (aus()) return;
        var best = 0, bd = 1e9;
        ws.forEach(function (w, i) { var r = w.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - e.clientX); if (d < bd) { bd = d; best = i; } });
        ws.forEach(function (w, i) {
          var d = Math.abs(i - best); if (d > 2) return;
          var a = 26 * Math.pow(.5, d); frei(w);
          w.animate([{ rotate: "0deg" }, { rotate: a + "deg" }, { rotate: -a * .5 + "deg" }, { rotate: a * .2 + "deg" }, { rotate: "0deg" }], { duration: 800, delay: d * 30, easing: "ease-out" });
        });
      });
    });
    /* 2B Aufkleber lösen sich kurz und kleben wieder fest */
    $$(".k-sticker").forEach(function (s) {
      s.addEventListener("pointerdown", function () {
        if (aus()) return; frei(s);
        s.animate([{ transform: "none" }, { transform: "translateY(-6px) rotate(7deg) scale(1.08)", boxShadow: "0 14px 20px -10px rgb(0 0 0 / .4)", offset: .35 }, { transform: "none" }], { duration: 600, easing: EASE_OUT });
      });
    });
    /* 4A Kacheln „Schon bei uns?“: jedes Symbol bewegt sich auf seine Art */
    var SYM = [
      [{ rotate: "0deg" }, { rotate: "-14deg" }, { rotate: "14deg" }, { rotate: "-14deg" }, { rotate: "14deg" }, { rotate: "-14deg" }, { rotate: "0deg" }],
      [{ translate: "0 0" }, { translate: "5px 0", offset: .35 }, { translate: "-2px 0", offset: .7 }, { translate: "0 0" }],
      [{ transform: "perspective(120px) rotateX(0deg)" }, { transform: "perspective(120px) rotateX(360deg)" }],
      [{ translate: "0 0" }, { translate: "0 -6px", offset: .4 }, { translate: "0 1px", offset: .7 }, { translate: "0 0" }]];
    $$(".lp-eltern-links a").forEach(function (a, i) {
      a.addEventListener("pointerdown", function () {
        if (aus()) return;
        $$("svg > *", a).forEach(function (c) {
          c.style.transformBox = "view-box"; c.style.transformOrigin = "center"; frei(c);
          c.animate(SYM[i % 4], { duration: i === 0 ? 600 : 500, easing: i === 0 ? "ease-in-out" : EASE_OUT });
        });
      });
    });
    /* 5B Briefumschlag im Knopf „Platz anfragen“ hüpft */
    var brief = $(".lp-hero .lp-btn svg");
    if (brief) brief.parentNode.addEventListener("click", function () {
      if (aus()) return; frei(brief);
      brief.animate([{ translate: "0 0" }, { translate: "0 -6px", offset: .4 }, { translate: "0 1px", offset: .7 }, { translate: "0 0" }], { duration: 450, easing: EASE_OUT });
    });
    /* 7B Leitsatz: Wörter hüpfen nacheinander, der Marker wischt mit (erst nach dem ersten Auftritt) */
    var karte = $(".lp-leit .ls-karte"), mark = karte && $(".ls-mark", karte);
    if (karte && mark) karte.addEventListener("click", function () {
      if (aus() || $(".lp-leit").classList.contains("ls-warten")) return;
      if (mark.getAnimations().some(function (a) { return a.playState === "running"; })) return;
      $$(".ls-w", karte).forEach(function (w, i) {
        w.animate([{ transform: "none" }, { transform: "translateY(-6px)", offset: .4 }, { transform: "translateY(1px)", offset: .7 }, { transform: "none" }], { duration: 450, delay: i * 70, easing: EASE_OUT });
      });
      mark.animate([{ backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%" }], { duration: 600, easing: "cubic-bezier(.77, 0, .175, 1)" });
    });
  })();

  /* Bereichskarten der Startseite: nach dem Einblenden schnelle Rückmeldung ohne Versatz */
  $$(".start #bereiche .lp-karte-link").forEach(function (k) {
    if (reduced || root.classList.contains("calm")) { k.classList.add("k-da"); return; }
    k.addEventListener("transitionend", function (e) { if (e.target === k && e.propertyName === "opacity") k.classList.add("k-da"); });
  });

  /* ---------- Sanftes Einblenden beim Scrollen ---------- */
  var reveals = $$(".reveal");
  function shown(el) {
    el.classList.add("visible");
    setTimeout(function () { el.classList.remove("reveal"); el.style.removeProperty("--i"); }, 1100);
  }
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.setProperty("--i", Math.min(n++, 5));
        shown(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Datum ---------- */
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var DF = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  function fmt(d) { return DF.format(d); }
  function fmtLong(d) { return TAGE[d.getDay()] + ", " + fmt(d); }
  var heute = iso(new Date());

  /* Vergangene Termine ausblenden, auf der Startseite nur die nächsten zeigen */
  $$(".event-list").forEach(function (ul) {
    var max = +ul.getAttribute("data-max") || 99, left = 0;
    $$(".event[data-ende]", ul).forEach(function (ev) {
      if (ev.getAttribute("data-ende") < heute || left >= max) ev.hidden = true; else left++;
    });
    var empty = ul.parentNode.querySelector(".events-empty");
    if (empty && !left) empty.hidden = false;
    /* keine kommenden Termine: auch kein „Alle in den Kalender“ */
    if (!left) $$(".js-ics-all", ul.closest("section") || document).forEach(function (a) { a.hidden = true; });
    /* lange Liste: erst 12 zeigen, Rest auf Wunsch */
    var shown = $$(".event[data-ende]", ul).filter(function (ev) { return !ev.hidden; });
    if (!ul.hasAttribute("data-max") && shown.length > 12) {
      var rest = shown.slice(12); rest.forEach(function (ev) { ev.hidden = true; ev.classList.add("more-later"); });
      var more = document.createElement("button"); more.type = "button"; more.className = "btn btn-ghost more-events";
      more.textContent = "Alle " + shown.length + " Termine anzeigen";
      ul.after(more);
      more.addEventListener("click", function () { rest.forEach(function (ev, i) { ev.hidden = false; ev.classList.remove("reveal");
        if (!reduced && ev.animate) ev.animate([{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0" }], { duration: 250, delay: Math.min(i, 7) * 40, easing: EASE_OUT, fill: "backwards" }); }); more.remove(); rest[0].querySelector("button, a") && rest[0].querySelector("button, a").focus(); });
    }
  });

  /* ---------- Heute geöffnet / nächste Schließzeit ---------- */
  function closedReason(d) {
    var s = iso(d);
    for (var i = 0; i < K.feiertage.length; i++) if (K.feiertage[i].datum === s) return K.feiertage[i].name;
    for (var j = 0; j < K.schliesszeiten.length; j++) {
      var z = K.schliesszeiten[j];
      if (s >= z.von && s <= z.bis) return "Schließzeit " + z.name;
    }
    /* zuletzt: In den Ferien ist die Schließzeit der eigentliche Grund, nicht das Wochenende */
    if (d.getDay() === 0 || d.getDay() === 6) return "Wochenende";
    return null;
  }
  function nextOpen(from) {
    var d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
    for (var i = 0; i < 60 && closedReason(d); i++) d.setDate(d.getDate() + 1);
    return d;
  }
  function status() {
    var now = new Date(), reason = closedReason(now);
    var hm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    var open = !reason && hm >= K.oeffnung && hm < K.schluss, today, sub;
    if (open) {
      today = "Jetzt geöffnet – heute bis " + K.schluss + " Uhr";
      sub = "Krippe und Kindergarten bis 16:30 Uhr, Hort und Spätdienst bis 18:00 Uhr.";
    } else if (!reason && hm < K.oeffnung) {
      today = "Heute geöffnet ab " + K.oeffnung.replace(/^0/, "") + " Uhr";
      sub = "Krippe und Kindergarten bis 16:30 Uhr, Hort bis 18:00 Uhr.";
    } else {
      today = reason ? "Heute geschlossen (" + reason + ")" : "Für heute geschlossen";
      sub = "Wir sind wieder da am " + fmtLong(nextOpen(now)) + " ab " + K.oeffnung.replace(/^0/, "") + " Uhr.";
    }
    var next = "Der Ferienplan für das nächste Kita-Jahr folgt in Kürze.";
    for (var i = 0; i < K.schliesszeiten.length; i++) {
      var z = K.schliesszeiten[i];
      if (z.bis < heute) continue;
      var v = parse(z.von), b = parse(z.bis);
      next = (heute >= z.von ? "Aktuelle Schließzeit: " : "Nächste Schließzeit: ") + z.name + ", " +
             (z.von === z.bis ? fmtLong(v) : fmt(v) + " – " + fmt(b)) + " (" + z.tage + (z.tage === 1 ? " Schließtag)" : " Schließtage)");
      break;
    }
    /* Vorwarnung: Ist morgen zu, steht das schon heute da – damit niemand vor verschlossener Tür steht */
    var mo = null;
    if (!reason) {
      var mt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), mr = closedReason(mt);
      if (mr) { mo = "Morgen geschlossen (" + mr + "). Wieder da am " + fmtLong(nextOpen(mt)) + "."; sub += " " + mo; }
    }
    return { open: open, today: today, sub: sub, next: next, morgen: mo };
  }
  if (K) {
    var st = status();
    ["status", "status-kontakt"].forEach(function (id) {
      var box = document.getElementById(id);
      if (!box) return;
      $(".status-today", box).textContent = st.today;
      $(".status-sub", box).textContent = st.sub;
      var nx = $(".status-next span", box);
      if (nx) nx.textContent = st.next;
      box.classList.toggle("is-closed", !st.open);
      box.hidden = false;
    });
  }

  /* ---------- Wichtiger Hinweis (daten/dringend.csv): oben auf jeder Seite und in der Status-Anzeige ---------- */
  /* Telefonnummern, E-Mail- und Internetadressen in Tabellentext antippbar machen, ohne innerHTML (08.12.2026) */
  function verlinke(el, text) {
    var re = /(https?:\/\/[^\s<]+[^\s<.,;:!?)])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?:\+49|0)\d[\d \/-]{5,}\d)/g, m, pos = 0;
    el.textContent = "";
    while ((m = re.exec(text))) {
      if (m.index > pos) el.appendChild(document.createTextNode(text.slice(pos, m.index)));
      var a = document.createElement("a");
      a.href = m[1] ? m[1] : m[2] ? "mailto:" + m[2] : "tel:" + m[3].replace(/[^\d+]/g, "");
      if (m[1]) a.rel = "noopener noreferrer";
      if (m[2]) { /* nach dem @ umbrechen, nicht am Bindestrich von „t-online“ */
        var at = m[2].indexOf("@"), dom = document.createElement("span"); dom.className = "nw"; dom.textContent = m[2].slice(at + 1);
        a.append(m[2].slice(0, at + 1), document.createElement("wbr"), dom);
      } else a.textContent = m[0];
      el.appendChild(a); pos = m.index + m[0].length;
    }
    if (pos < text.length) el.appendChild(document.createTextNode(text.slice(pos)));
  }
  var dringend = K && K.dringend ? K.dringend.filter(function (x) { return x.von <= heute && x.bis >= heute; })[0] : null;
  if (dringend) {
    var dBand = document.createElement("div"); dBand.className = "dringend"; dBand.setAttribute("role", "status");
    dBand.innerHTML = '<div class="container dringend-in"><span class="dringend-ic" aria-hidden="true">!</span><p><strong>Wichtiger Hinweis:</strong> <span></span></p></div>';
    verlinke($("p span", dBand), dringend.text);
    var mainEl = document.querySelector("main"); if (mainEl) mainEl.prepend(dBand);
    /* langer Hinweis: auf schmalen Bildschirmen drei Zeilen, Rest hinter „Weiterlesen“ */
    var dP = $("p", dBand);
    requestAnimationFrame(function () {
      if (dP.scrollHeight <= dP.clientHeight + 2) return;
      var mehr = document.createElement("button"); mehr.type = "button"; mehr.className = "dringend-mehr"; mehr.textContent = "Weiterlesen"; mehr.setAttribute("aria-expanded", "false");
      mehr.addEventListener("click", function () { var von = dP.offsetHeight, auf = dBand.classList.toggle("offen"); mehr.textContent = auf ? "Weniger" : "Weiterlesen"; mehr.setAttribute("aria-expanded", String(auf));
        if (!reduced) dP.animate([{ height: von + "px" }, { height: dP.offsetHeight + "px" }], { duration: auf ? 220 : 190, easing: EIO_ }); });
      $(".dringend-in", dBand).appendChild(mehr);
    });
    ["status", "status-kontakt"].forEach(function (id) { var bx = document.getElementById(id); if (!bx) return; var sub = $(".status-sub", bx); if (sub) { verlinke(sub, dringend.text); sub.classList.add("ist-dringend"); } });
  }

  /* ---------- Hinweis auf den nächsten Termin, ausblendbar mit „Rückgängig“ ---------- */
  var note = document.getElementById("hinweis");
  if (note && K && K.termine) {
    var nextEv = K.termine.filter(function (t) { return t.bis >= heute; })[0];
    /* das Band nur, wenn der nächste Termin in höchstens 3 Tagen ist; sonst steht er schon unter „Termine & Unterlagen“ */
    if (nextEv && (parse(nextEv.von) - new Date()) / 864e5 > 3) nextEv = null;
    var bandKopf = "Nächster Termin:", bandZiel = "aktuelles.html#termine", bandLink = "Alle Termine", bandText = null;
    /* während einer Schließzeit: wann wir wieder da sind (08.12.2026) */
    var lSz = K.schliesszeiten && K.schliesszeiten.filter(function (z) { return heute >= z.von && heute <= z.bis; })[0];
    if (lSz) {
      var wDa = nextOpen(new Date());
      nextEv = { titel: lSz.name, von: iso(wDa), bis: iso(wDa) };
      bandKopf = lSz.name + ":"; bandText = "Wir sind ab " + fmtLong(wDa) + " wieder für Sie\u00a0da"; bandZiel = "aktuelles.html#ferienplan"; bandLink = "Alle Schließtage";
    }
    /* kein Termin in Sicht: dann die nächste Schließzeit, wenn sie in höchstens 14 Tagen beginnt (08.12.2026) */
    if (!nextEv && K.schliesszeiten) {
      var nSz = K.schliesszeiten.filter(function (z) { return z.von > heute; })[0];
      if (nSz && (parse(nSz.von) - new Date()) / 864e5 <= 14) {
        nextEv = { titel: nSz.name, von: nSz.von, bis: nSz.bis };
        bandKopf = "Nächste Schließzeit:"; bandZiel = "aktuelles.html#ferienplan"; bandLink = "Alle Schließtage";
      }
    }
    if (nextEv) {
      var key = "hinweis-aus", id = nextEv.von + nextEv.titel;
      var a = parse(nextEv.von), b2 = parse(nextEv.bis);
      note.innerHTML = '<div class="container announce-inner">' + svg(ICON.calendar, 20) +
        '<p><strong></strong> <span></span></p><a href="' + bandZiel + '"></a>' +
        '<button type="button" class="icon-btn" aria-label="Hinweis ausblenden">' + svg(ICON.x, 18) + "</button></div>";
      $("strong", note).textContent = bandKopf;
      $(".announce-inner > a", note).textContent = bandLink;
      $("p span", note).textContent = bandText || nextEv.titel + " – " + (nextEv.von === nextEv.bis ? fmtLong(a) : fmt(a) + " bis " + fmt(b2));
      var jetzt = new Date();
      var dleft = Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate())) / 864e5);
      if (dleft > 0) {
        var when = document.createElement("span"); when.className = "announce-in";
        when.innerHTML = '(in <span class="roll"></span> ' + (dleft === 1 ? "Tag" : "Tagen") + ")";
        $("p", note).appendChild(when);
        var rl = $(".roll", when); roll(rl, 0);
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { setTimeout(function () { roll(rl, dleft); }, 400); o.disconnect(); } }).observe(note);
        else roll(rl, dleft);
      }
      note.hidden = store(key) === id;
      if (!note.hidden) root.classList.remove("no-hint");
      $("button", note).addEventListener("click", function () {
        store(key, id);
        var weg = function () { note.hidden = true; note.getAnimations().forEach(function (a) { a.cancel(); }); };
        if (reduced) weg();
        else { note.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .98 }], { duration: 180, fill: "forwards" }); hoehe(note, note.offsetHeight, 0, 250, EIO_, weg); }
        toast("Hinweis ausgeblendet", "Rückgängig", function () {
          note.hidden = false; store(key, null);
          if (!reduced) { hoehe(note, 0, note.offsetHeight, 250, EIO_); note.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 80, fill: "backwards" }); }
        });
      });
    }
  }
  if (note && !note.firstChild) note.hidden = true;

  /* ---------- Termine merken: Datum fliegt im Bogen zum Zähler, gemerkte als Kalenderdatei ---------- */
  var SAVED_KEY = "gemerkt";
  function savedList() { try { return JSON.parse(store(SAVED_KEY) || "[]"); } catch (e) { return []; } }
  function setSaved(list) { store(SAVED_KEY, JSON.stringify(list)); }
  function calTarget() {
    var m = $('.main-nav a[href="aktuelles.html"]') || $('.main-nav a[href="#aktuelles"]');
    if (m && m.getBoundingClientRect().width) return m;
    return $(".nav-toggle") || m;   /* Handy: Menü zu – der Zähler sitzt am Menü-Knopf */
  }
  /* Zahl rollt: alte nach oben weg, neue von unten (beim Weniger-Werden umgekehrt) – Übergang 2, 12.12.2026 */
  function rollen(el, n) {
    n = String(n); var alt = el.hasAttribute("data-n") ? el.getAttribute("data-n") : el.textContent;
    el.setAttribute("data-n", n);
    if (el._roll) { el._roll.forEach(function (x) { x.cancel(); }); el._roll = null; }
    if (alt === n) { el.textContent = n; return; }
    if (reduced || root.classList.contains("calm") || !el.animate || alt === "" || n === "" || !el.getClientRects().length) { el.textContent = n; return; }
    var y = +n > +alt ? "0.9em" : "-0.9em";
    el.innerHTML = '<span class="zahl-roll"><span>' + alt + "</span><span>" + n + "</span></span>";
    var s = $$(".zahl-roll > span", el);
    el._roll = [
      s[0].animate([{ transform: "none", opacity: 1 }, { transform: "translateY(calc(" + y + " * -1))", opacity: 0, filter: "blur(2px)" }], { duration: 200, easing: EASE_OUT, fill: "forwards" }),
      s[1].animate([{ transform: "translateY(" + y + ")", opacity: 0, filter: "blur(2px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], { duration: 250, easing: EASE_OUT })
    ];
    el._roll[1].onfinish = function () { el._roll = null; el.textContent = n; };
  }
  function refreshSaved(pulse) {
    var list = savedList();
    $$(".nav-badge").forEach(function (b) {
      if (b.hasAttribute("data-n")) rollen(b, list.length ? list.length : ""); else { b.textContent = list.length ? list.length : ""; b.setAttribute("data-n", b.textContent); }
      b.classList.toggle("show", list.length > 0);
      if (pulse) { b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse"); }
    });
    /* je Terminliste zählen, wie viele ihrer Termine gemerkt sind */
    $$(".saved-row").forEach(function (row) {
      var n = $$(".event[data-von]", row.closest("section") || document).filter(function (li) { return list.indexOf($(".save", li).getAttribute("data-key")) >= 0 && !li.hidden; }).length;
      var war = row.hidden ? 0 : +$(".saved-n", row).textContent || 0, zahl = $(".saved-n", row);
      var weich = row.dataset.bereit && !reduced && row.animate && row.closest("section") && row.closest("section").getClientRects().length;
      row.dataset.bereit = "1";
      if (!weich) { row.hidden = !n; zahl.textContent = n; return; }
      if (n && !war) {
        /* erscheint: Platz weich öffnen, Knöpfe kurz nacheinander */
        row.hidden = false; zahl.textContent = n;
        if (row._zu) { row._zu = false; row.getAnimations().forEach(function (a) { a.cancel(); }); }
        hoehe(row, 0, row.offsetHeight, 260, EIO_);
        $$(".btn", row).forEach(function (b, i) { b.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 220, delay: 60 + i * 50, easing: EASE_OUT, fill: "backwards" }); });
      } else if (!n && war) {
        /* verschwindet: weich zuklappen */
        row._zu = true;
        row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
        hoehe(row, row.offsetHeight, 0, 220, EIO_, function () { if (row._zu) { row.hidden = true; row._zu = false; } row.getAnimations().forEach(function (a) { a.cancel(); }); });
      } else if (n !== war) {
        /* Zahl ändert sich: rollt */
        rollen(zahl, n);
      }
    });
  }
  $$(".event .save").forEach(function (btn) {
    var key = btn.getAttribute("data-key"), li = btn.closest(".event"), title = li.getAttribute("data-titel");
    function paint(on) {
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", title + (on ? " gemerkt – nicht mehr merken" : " merken"));
    }
    paint(savedList().indexOf(key) >= 0);
    btn.addEventListener("click", function () {
      var list = savedList(), on = list.indexOf(key) < 0;
      if (on) list.push(key); else list.splice(list.indexOf(key), 1);
      setSaved(list);
      paint(on);   /* sofort umschalten, erst danach die Flug-Animation */
      /* kleine Pünktchen springen aus dem Knopf (nur beim Merken) */
      if (on && !reduced && btn.animate) {
        var farben = ["#C9A49E", "#2D6A6A", "#D4B5B0", "#1E3B44"];
        for (var fi = 0; fi < 10; fi++) {
          var fu = document.createElement("span"); fu.className = "merk-funke"; fu.setAttribute("aria-hidden", "true");
          fu.style.background = farben[fi % 4]; btn.appendChild(fu);
          var w = fi / 10 * Math.PI * 2 + Math.random() * .4, r = 30 + Math.random() * 14;
          fu.animate([{ opacity: 1, translate: "0 0", scale: 1 }, { opacity: 0, translate: (Math.cos(w) * r * 1.5) + "px " + (Math.sin(w) * r) + "px", scale: .4 }], { duration: 550, easing: EASE_OUT, fill: "forwards" })
            .onfinish = (function (x) { return function () { x.remove(); }; })(fu);
        }
      }
      var t = calTarget(), date = $(".date", li);
      if (on && t && !reduced && date.animate) {
        var a = date.getBoundingClientRect(), b = t.getBoundingClientRect();
        var f = date.cloneNode(true);
        f.className = "date flyer";
        f.style.cssText = "left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px";
        document.body.appendChild(f);
        var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
        /* Bogen: Mittelpunkt liegt höher als die direkte Linie */
        f.animate([
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: "translate(" + dx * 0.5 + "px," + (dy * 0.5 - 90) + "px) scale(.7)", opacity: 1, offset: .5 },
          { transform: "translate(" + dx + "px," + dy + "px) scale(.2)", opacity: .2 }
        ], { duration: 600, easing: EASE_IO }).onfinish = function () { f.remove(); refreshSaved(true); };
      } else refreshSaved(on);
      toast(on ? "Termin gemerkt" : "Nicht mehr gemerkt", "Rückgängig", function () { btn.click(); }, btn);
    });
  });
  refreshSaved(false);
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  $$(".js-saved-ics").forEach(function (b) {
    b.addEventListener("click", function () {
      var list = savedList(), stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
      var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kinderhort Grombuehl//Webseite//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
      var seen = {};
      $$(".event[data-von]", b.closest("section") || document).forEach(function (li, i) {
        var k = $(".save", li).getAttribute("data-key");
        if (list.indexOf(k) < 0 || seen[k]) return;
        seen[k] = 1;
        var von = li.getAttribute("data-von").replace(/-/g, ""), bis = parse(li.getAttribute("data-ende"));
        bis.setDate(bis.getDate() + 1);
        lines.push("BEGIN:VEVENT", "UID:gemerkt-" + von + "-" + i + "@kinderhort-grombuehl.de", "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + von, "DTEND;VALUE=DATE:" + iso(bis).replace(/-/g, ""),
          "SUMMARY:" + icsEsc(li.getAttribute("data-titel")), "DESCRIPTION:" + icsEsc(li.getAttribute("data-text")),
          "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Morgen: " + icsEsc(li.getAttribute("data-titel")), "TRIGGER:-PT6H", "END:VALARM", "END:VEVENT");
      });
      lines.push("END:VCALENDAR");
      var url = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar" }));
      var a = document.createElement("a"); a.href = url; a.download = "gemerkte-termine.ics"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast("Kalenderdatei erstellt");
    });
  });

  /* ---------- Schließtage: erst die Antwort (heute offen? wann als Nächstes zu?), dann die Liste (Entwurf 3, 02.12.2026) ---------- */
  /* Mehrsprachig für die Seite „Leichte Sprache“: Sprache kommt vom nächsten lang-Attribut */
  var SZ_T = {
    en: { auf: "Open today", zu: "Closed today", jetzt: "Closed right now", next: "Next closure", wieder: "Open again: ", keine: "No more closures this Kita year.", vorbei: " (past)",
          tage: { one: "day until then", other: "days until then" },
          n: { Herbstferien: "Autumn holidays", Weihnachten: "Christmas", Fasching: "Carnival (Fasching)", Ostern: "Easter", Pfingsten: "Whitsun", "Brückentag nach Fronleichnam": "Bridge day after Corpus Christi", Sommerferien: "Summer holidays" } },
    tr: { auf: "Bugün açık", zu: "Bugün kapalı", jetzt: "Şu an kapalı", next: "Bir sonraki kapalı dönem", wieder: "Tekrar açık: ", keine: "Bu Kita yılında başka kapalı gün yok.", vorbei: " (geçti)",
          tage: { other: "gün kaldı" },
          n: { Herbstferien: "Sonbahar tatili", Weihnachten: "Noel", Fasching: "Karnaval (Fasching)", Ostern: "Paskalya", Pfingsten: "Pentekost", "Brückentag nach Fronleichnam": "Fronleichnam bayramından sonraki köprü günü", Sommerferien: "Yaz tatili" } },
    ar: { auf: "مفتوحة اليوم", zu: "مغلقة اليوم", jetzt: "مغلقة الآن", next: "الإغلاق القادم", wieder: "تفتح مجددًا: ", keine: "لا توجد أيام إغلاق أخرى في هذا العام.", vorbei: " (انتهى)",
          tage: { one: "يوم متبقٍ", two: "يومان متبقيان", few: "أيام متبقية", many: "يومًا متبقيًا", other: "يوم متبقٍ" },
          n: { Herbstferien: "عطلة الخريف", Weihnachten: "عيد الميلاد", Fasching: "الكرنفال (Fasching)", Ostern: "عيد الفصح", Pfingsten: "عيد العنصرة", "Brückentag nach Fronleichnam": "يوم عطلة بعد عيد الجسد (Fronleichnam)", Sommerferien: "العطلة الصيفية" } },
    uk: { auf: "Сьогодні відкрито", zu: "Сьогодні зачинено", jetzt: "Зараз зачинено", next: "Наступного разу зачинено", wieder: "Знову відкрито: ", keine: "Цього року більше немає днів, коли Kita зачинена.", vorbei: " (минуло)",
          tage: { one: "день до того", few: "дні до того", many: "днів до того", other: "дня до того" },
          n: { Herbstferien: "Осінні канікули", Weihnachten: "Різдво", Fasching: "Карнавал (Fasching)", Ostern: "Великдень", Pfingsten: "Трійця", "Brückentag nach Fronleichnam": "Вихідний після свята Fronleichnam", Sommerferien: "Літні канікули" } },
    ru: { auf: "Сегодня открыто", zu: "Сегодня закрыто", jetzt: "Сейчас закрыто", next: "Следующее закрытие", wieder: "Снова открыто: ", keine: "В этом году больше нет дней, когда Kita закрыта.", vorbei: " (прошло)",
          tage: { one: "день до этого", few: "дня до этого", many: "дней до этого", other: "дня до этого" },
          n: { Herbstferien: "Осенние каникулы", Weihnachten: "Рождество", Fasching: "Карнавал (Fasching)", Ostern: "Пасха", Pfingsten: "Троица", "Brückentag nach Fronleichnam": "Выходной после праздника Fronleichnam", Sommerferien: "Летние каникулы" } },
    ro: { auf: "Azi deschis", zu: "Azi închis", jetzt: "Acum închis", next: "Următoarea închidere", wieder: "Din nou deschis: ", keine: "Anul acesta nu mai sunt zile de închidere.", vorbei: " (trecut)",
          tage: { one: "zi până atunci", few: "zile până atunci", other: "de zile până atunci" },
          n: { Herbstferien: "Vacanța de toamnă", Weihnachten: "Crăciunul", Fasching: "Carnavalul (Fasching)", Ostern: "Paștele", Pfingsten: "Rusaliile", "Brückentag nach Fronleichnam": "Zi liberă după sărbătoarea Fronleichnam", Sommerferien: "Vacanța de vară" } },
    pl: { auf: "Dziś otwarte", zu: "Dziś zamknięte", jetzt: "Teraz zamknięte", next: "Następne zamknięcie", wieder: "Znów otwarte: ", keine: "W tym roku nie ma już dni zamknięcia.", vorbei: " (minęło)",
          tage: { one: "dzień do tego czasu", few: "dni do tego czasu", many: "dni do tego czasu", other: "dnia do tego czasu" },
          n: { Herbstferien: "Ferie jesienne", Weihnachten: "Boże Narodzenie", Fasching: "Karnawał (Fasching)", Ostern: "Wielkanoc", Pfingsten: "Zielone Świątki", "Brückentag nach Fronleichnam": "Dzień wolny po Bożym Ciele", Sommerferien: "Wakacje letnie" } },
    fa: { auf: "امروز باز است", zu: "امروز بسته است", jetzt: "الان بسته است", next: "تعطیلی بعدی", wieder: "دوباره باز: ", keine: "امسال دیگر روز تعطیلی نداریم.", vorbei: " (گذشته)",
          tage: { other: "روز مانده" },
          n: { Herbstferien: "تعطیلات پاییزی", Weihnachten: "کریسمس", Fasching: "کارناوال (Fasching)", Ostern: "عید پاک", Pfingsten: "عید پنجاهه (Pfingsten)", "Brückentag nach Fronleichnam": "روز تعطیل بعد از Fronleichnam", Sommerferien: "تعطیلات تابستانی" } }
  };
  /* Datumsformat: immer westlicher Kalender und westliche Ziffern, damit die Daten zum Ferienplan passen */
  var SZ_LOC = { en: "en-GB", ar: "ar-u-ca-gregory-nu-latn", fa: "fa-u-ca-gregory-nu-latn" };
  if (K && K.schliesszeiten && K.schliesszeiten.length) {
    var WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
    var escS = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    $$("[data-yearline]").forEach(function (box) {
      var lw = box.closest("[lang]"), sp = ((lw && lw.getAttribute("lang")) || "de").slice(0, 2), T = SZ_T[sp];
      var kurzDat = T ? function (d) { return d.toLocaleDateString(SZ_LOC[sp] || sp, { weekday: "short", day: "numeric", month: sp === "ar" || sp === "fa" ? "long" : "numeric" }); }  /* von rechts gelesen wäre „24/12“ missverständlich */
                      : function (d) { return WT[d.getDay()] + " " + d.getDate() + "." + (d.getMonth() + 1) + "."; };
      var langDat = T ? function (d) { return d.toLocaleDateString(SZ_LOC[sp] || sp, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } : fmtLong;
      var nm = function (z) { return T && T.n[z.name] ? T.n[z.name] : z.name; };
      var zeitraum = function (z) { var a = '<bdi>' + kurzDat(parse(z.von)) + '</bdi>'; return z.von === z.bis ? a : a + " – " + '<bdi>' + kurzDat(parse(z.bis)) + '</bdi>'; };
      var tageWort = function (n) { if (!T) return n === 1 ? "Tag" : "Tage"; var f = "other"; try { f = new Intl.PluralRules(sp).select(n); } catch (e) {} return T.tage[f] || T.tage.other; };
      var jetzt = new Date(), h = iso(jetzt), grund = closedReason(jetzt);
      var laeuft = null, naechste = null;
      K.schliesszeiten.forEach(function (z) { if (h >= z.von && h <= z.bis) laeuft = z; if (!naechste && z.von > h) naechste = z; });
      /* nach 18 Uhr nicht mehr „Heute geöffnet“, passend zur Kontaktseite */
      var spaet = !grund && String(jetzt.getHours()).padStart(2, "0") + ":" + String(jetzt.getMinutes()).padStart(2, "0") >= K.schluss;
      var html = '<div class="sz-status"><p class="sz-heute"><i class="' + (grund || spaet ? "zu" : "offen") + '" aria-hidden="true"></i>' +
        (T ? (grund ? T.zu : spaet ? T.jetzt : T.auf) : (grund ? "Heute geschlossen" + (laeuft ? "" : " (" + escS(grund) + ")") : spaet ? "Für heute geschlossen" : "Heute geöffnet")) + "</p>";
      if (laeuft) {
        html += '<div class="sz-naechst"><small>' + (T ? T.jetzt : "Gerade Schließzeit") + '</small><b>' + escS(nm(laeuft)) + '</b><span class="nw">' + zeitraum(laeuft) + "</span><br><span>" + (T ? T.wieder : "Wieder offen: ") + langDat(nextOpen(parse(laeuft.bis))) + "</span></div>";
      } else if (naechste) {
        var n = Math.round((parse(naechste.von) - parse(h)) / 864e5);
        html += '<div class="sz-naechst"><small>' + (T ? T.next : "Als Nächstes geschlossen") + '</small><b>' + escS(nm(naechste)) + '</b><span class="nw">' + zeitraum(naechste) + "</span><br><span>" + (T ? T.wieder : "Wieder offen: ") + langDat(nextOpen(parse(naechste.bis))) + "</span>" +
          '<p class="sz-zaehler"><span class="roll"></span><span>' + tageWort(n) + (T ? "" : " bis dahin") + "</span></p></div>";
      } else {
        html += '<div class="sz-naechst"><span>' + (T ? T.keine : "In diesem Kita-Jahr stehen keine Schließzeiten mehr an. Danach gilt der neue Ferienplan.") + "</span></div>";
      }
      html += "</div>";
      if (box.hasAttribute("data-liste")) {
        html += '<ul class="sz-liste">' + K.schliesszeiten.map(function (z) {
          var vorbei = z.bis < h;
          return "<li" + (vorbei ? ' class="vorbei"' : "") + '><span class="sz-an">' + escS(nm(z)) + (vorbei ? '<span class="visually-hidden">' + (T ? T.vorbei : " (vorbei)") + "</span>" : "") + "</span><time>" + zeitraum(z) + "</time></li>";
        }).join("") + "</ul>";
      }
      box.innerHTML = html;
      var r = $(".roll", box); if (r && naechste && !laeuft) roll(r, Math.round((parse(naechste.von) - parse(h)) / 864e5));
    });
  }

  /* ---------- Sprachen-Seite: eine Sprache zeigen (Adresse #tr, sonst Handy-Sprache, sonst Englisch) ---------- */
  (function () {
    var teile = $$("[data-lsp]"); if (!teile.length) return;
    var codes = teile.map(function (d) { return d.getAttribute("data-lsp"); });
    function wahl() {
      var h = hashText().replace(/^sprachen[:-]/, "");
      if (codes.indexOf(h) > -1) return h;
      if (aktuell) return aktuell;
      var nav = (navigator.language || "").slice(0, 2);
      return codes.indexOf(nav) > -1 ? nav : "en";
    }
    var aktuell = null, fuAlle = {};
    try { fuAlle = JSON.parse($("[data-fu-texte]").getAttribute("data-fu-texte")) || {}; } catch (e) {}
    function fuSprache(c) {
      FU = fuAlle[c] || null;
      var fuss = $(".site-footer"); if (!fuss || !FU) return;
      fuss.setAttribute("lang", c); fuss.setAttribute("dir", FU.dir || "ltr");
      $$("[data-fu]", fuss).forEach(function (el) { var k = el.getAttribute("data-fu"); if (FU[k]) el.textContent = FU[k]; });
    }
    function zeige() {
      var c = aktuell = wahl();
      teile.forEach(function (d) { d.hidden = d.getAttribute("data-lsp") !== c; });
      $$(".ue-auf-seite a[data-sprache]").forEach(function (a) { if (a.getAttribute("data-sprache") === c) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      fuSprache(c);
      var knopf = $(".ue-auf-seite .ue-knopf span"); if (knopf) knopf.innerHTML = "Übersetzen · <span lang=\"en\">Translate</span> · <b lang=\"" + c + "\">" + $("[data-sprache='" + c + "'] .ue-n").textContent + "</b>";
    }
    zeige();
    addEventListener("hashchange", function () { var h = hashText().replace(/^sprachen[:-]/, ""); if (codes.indexOf(h) > -1 && h !== aktuell) { zeige(); scrollTo(0, 0); } });
  })();

  /* ---------- Fragen durchsuchen: Treffer rücken weich zusammen ---------- */
  $$(".faq").forEach(function (faqBox) {
    var input = $("#faq-suche", faqBox);
    if (!input) return;
    var items = $$("details", faqBox), count = $(".faq-count", faqBox), empty = $(".faq-empty", faqBox);
    var norm = function (s) { return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"); };
    items.forEach(function (d) { var sm = $("summary", d); sm.setAttribute("data-q", sm.textContent); });
    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.preventDefault(); input.value = ""; input.dispatchEvent(new Event("input")); } });
    input.addEventListener("input", function () {
      var v = input.value.trim(), nv = norm(v), before = new Map(), shown = 0;
      items.forEach(function (d) { if (!d.hidden) before.set(d, d.getBoundingClientRect()); });
      items.forEach(function (d) {
        var sm = $("summary", d), q = sm.getAttribute("data-q"), hay = norm(q + " " + $("div", d).textContent);
        var hit = !nv || nv.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
        d.hidden = !hit;
        if (hit) shown++;
        var at = nv ? norm(q).indexOf(nv) : -1;
        /* Umlaute ändern die Länge nicht, wenn wir im Original suchen; sonst nur ohne Markierung */
        var raw = v ? q.toLowerCase().indexOf(v.toLowerCase()) : -1;
        sm.innerHTML = raw >= 0 ? esc(q.slice(0, raw)) + "<mark>" + esc(q.slice(raw, raw + v.length)) + "</mark>" + esc(q.slice(raw + v.length)) : esc(q);
        if (at < 0 && raw < 0) sm.innerHTML = esc(q);
      });
      empty.hidden = shown > 0;
      count.textContent = nv ? shown + (shown === 1 ? " Frage" : " Fragen") : "";
      if (reduced) return;
      items.forEach(function (d) {
        if (d.hidden) return;
        var a = before.get(d), b = d.getBoundingClientRect();
        if (!a) d.animate([{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 250, easing: EASE_OUT });
        else if (Math.abs(a.top - b.top) > 1) d.animate([{ transform: "translateY(" + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 300, easing: EASE_IO });
      });
    });
  });

  /* ---------- Suchfelder: ✕ zum Leeren, die Wörter lösen sich kurz auf (Übergang 11, 12.12.2026) ---------- */
  $$(".faq-search input, .dial-field input").forEach(function (inp) {
    var x = document.createElement("button");
    x.type = "button"; x.className = "feld-x"; x.setAttribute("aria-label", "Eingabe leeren"); x.tabIndex = -1;
    x.innerHTML = svg('<path d="M6 6l12 12M18 6L6 18"/>', 18);
    inp.insertAdjacentElement("afterend", x);
    function zeig() { var da = !!inp.value; x.classList.toggle("da", da); x.tabIndex = da ? 0 : -1; }
    inp.addEventListener("input", zeig); zeig();
    x.addEventListener("click", function () {
      var v = inp.value; if (!v) return;
      var leer = function () { inp.value = ""; inp.style.color = ""; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus(); };
      if (reduced || root.classList.contains("calm") || !document.body.animate) { leer(); return; }
      var r = inp.getBoundingClientRect(), cs = getComputedStyle(inp), st = document.createElement("div");
      st.className = "feld-staub"; st.setAttribute("aria-hidden", "true");
      st.style.cssText = "left:" + (r.left + parseFloat(cs.paddingLeft)) + "px;top:" + r.top + "px;height:" + r.height + "px;font:" + cs.font + ";color:" + cs.color;
      v.split("").forEach(function (c) { var s = document.createElement("span"); s.textContent = c === " " ? "\u00a0" : c; st.appendChild(s); });
      document.body.appendChild(st); inp.style.color = "transparent"; x.classList.remove("da");
      var sp = $$("span", st), n = Math.min(sp.length, 30);
      sp.forEach(function (s, i) { s.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translate(" + ((i % 3) - 1) * 3 + "px, -8px) scale(.9)", filter: "blur(3px)" }], { duration: 220, delay: Math.min(i, 30) * 12, easing: EASE_OUT, fill: "forwards" }); });
      setTimeout(function () { st.remove(); leer(); }, 220 + n * 12);
    });
  });

  /* ---------- Lesefortschritt und „Nach oben“ ---------- */
  (function () {
    var prog = document.createElement("div");
    prog.className = "read-progress";
    prog.setAttribute("aria-hidden", "true");
    document.body.appendChild(prog);
    var up = document.createElement("button");
    up.type = "button";
    up.className = "to-top";
    up.setAttribute("aria-label", "Nach oben");
    up.innerHTML = '<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/></svg>' + svg('<path d="M6 14l6-6 6 6"/>', 20);
    document.body.appendChild(up);
    var ring = $(".ring circle", up), C = 2 * Math.PI * 22;
    ring.style.strokeDasharray = C;
    function upd() {
      var doc = document.documentElement, max = doc.scrollHeight - innerHeight;
      var long = doc.scrollHeight > innerHeight * 2.2, p = max > 0 ? Math.min(1, scrollY / max) : 0;
      prog.style.scale = (long ? p : 0) + " 1";
      ring.style.strokeDashoffset = C * (1 - p);
      up.classList.toggle("show", long && p > 1 / 3);
    }
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
    up.addEventListener("click", function () {
      scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      /* Tastatur-Nutzer landen wieder am Seitenanfang */
      var brand = $(".brand"); if (brand) setTimeout(function () { brand.focus({ preventScroll: true }); }, reduced ? 0 : 450);
    });
  })();

  /* ---------- Seitenwechsel bei langsamer Verbindung ---------- */
  /* unter 1 s nichts zeigen, ab 1 s Ladebalken, ab 10 s ein Hinweis */
  (function () {
    var t1 = null, t2 = null;
    function reset() { clearTimeout(t1); clearTimeout(t2); document.body.classList.remove("nav-loading"); }
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      reset();
      /* nur wenn der Klick wirklich eine neue Seite lädt (kein anderer Teil der Seite hat ihn abgefangen) */
      t1 = setTimeout(function () { if (!e.defaultPrevented) document.body.classList.add("nav-loading"); }, 1000);
      t2 = setTimeout(function () { if (e.defaultPrevented) return; toast("Die Verbindung ist gerade langsam – die Seite lädt noch."); }, 10000);
      setTimeout(function () { document.body.classList.remove("nav-loading"); }, 15000);   /* spätestens dann wieder weg */
    });
    addEventListener("pageshow", reset); addEventListener("hashchange", reset); addEventListener("popstate", reset);
    addEventListener("pagehide", function () { clearTimeout(t2); });
  })();

  /* ---------- Rollende Ziffern (Zählwerk) ---------- */
  function roll(el, n) {
    var s = String(Math.max(0, n)), cols = $$(".roll-col", el);
    /* Vorleser bekommen die Zahl als Text, die Ziffernwalzen sind nur Optik */
    var sr = $(".visually-hidden", el);
    if (!sr) { sr = document.createElement("span"); sr.className = "visually-hidden"; el.appendChild(sr); }
    sr.textContent = s; el.dataset.value = s;
    while (cols.length < s.length) {
      var d = document.createElement("span"); d.className = "roll-digit"; d.setAttribute("aria-hidden", "true");
      var c = document.createElement("span"); c.className = "roll-col";
      for (var k = 0; k < 10; k++) { var x = document.createElement("span"); x.textContent = k; c.appendChild(x); }
      var g = document.createElement("span"); g.className = "roll-ghost"; g.textContent = "0"; /* hält die Schriftlinie */
      d.appendChild(g); d.appendChild(c); el.insertBefore(d, el.firstChild); cols.unshift(c);
    }
    while (cols.length > s.length) { el.firstChild.remove(); cols.shift(); }
    cols.forEach(function (c, i) { c.style.setProperty("--i", i); c.style.translate = "0 " + (-s[i] * 1.2) + "em"; });
  }

  /* ---------- Überschriften steigen Wort für Wort auf ---------- */
  if (!reduced && "IntersectionObserver" in window) {
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); hio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $$(".section-head h2").forEach(function (h) {
      var n = 0, label = h.textContent.replace(/\s+/g, " ").trim();
      (function wrap(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(" ")); return; }
              var o = document.createElement("span"), i = document.createElement("span");
              o.className = "hw"; i.textContent = w; i.style.setProperty("--w", n++); o.appendChild(i); frag.appendChild(o);
            });
            c.replaceWith(frag);
          } else if (c.nodeType === 1) wrap(c);
        });
      })(h);
      h.setAttribute("aria-label", label);
      $$(".hw", h).forEach(function (w) { w.setAttribute("aria-hidden", "true"); });
      h.classList.add("words");
      hio.observe(h);
    });
  }

  /* ---------- Zahlen zählen hoch ---------- */
  (function () {
    var els = $$(".stat b");
    if (!els.length || reduced || !("IntersectionObserver" in window)) return;
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, final = el.textContent, parts = final.split(/(\d+(?:,\d+)?)/), t0 = null, from = el.getAttribute("data-from");
        el.setAttribute("aria-label", final);
        el.style.minWidth = el.offsetWidth + "px";
        function frame(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1200), k = 1 - Math.pow(1 - p, 4);
          el.textContent = parts.map(function (tok, i) {
            if (i % 2 === 0) return tok;
            var dec = (tok.split(",")[1] || "").length, to = parseFloat(tok.replace(",", ".")), f = from !== null ? parseFloat(from) : 0;
            var v = (f + (to - f) * k).toFixed(dec).replace(".", ",");
            if (/:$/.test(parts[i - 1])) v = v.padStart(tok.length, "0");   /* Uhrzeit: 6:05 statt 6:5 */
            return v;
          }).join("");
          if (p < 1) requestAnimationFrame(frame); else { el.textContent = final; el.style.minWidth = ""; }
        }
        requestAnimationFrame(frame);
      });
    }, { threshold: .6 });
    els.forEach(function (el) { cio.observe(el); });
  })();

  /* ---------- Tagesablauf zeichnet sich einmal (Linie, dann Punkte und Zeiten nacheinander) ---------- */
  (function () {
    var tls = $$(".timeline");
    if (!tls.length || reduced || !("IntersectionObserver" in window)) return;
    tls.forEach(function (t) { $$("li", t).forEach(function (li, i) { li.style.setProperty("--i", Math.min(i, 9)); }); t.classList.add("tl-warte"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        e.target.classList.remove("tl-warte"); e.target.classList.add("tl-lauf");
        setTimeout(function () { e.target.classList.remove("tl-lauf"); }, 2400);
      });
    }, { threshold: 0, rootMargin: "0px 0px -20% 0px" });
    tls.forEach(function (t) { io.observe(t); });
  })();

  /* ---------- Gruppen-Symbole spielen beim Antippen (auch am Handy) ---------- */
  $$(".group-chip").forEach(function (c) {
    var ic = $(".group-ic", c); if (!ic) return;
    c.addEventListener("click", function () {
      if (reduced || document.documentElement.classList.contains("calm")) return;
      ic.classList.remove("los"); void ic.offsetWidth; ic.classList.add("los");
    });
    ic.addEventListener("animationend", function () { ic.classList.remove("los"); });
  });


  /* ---------- Fachbegriffe: Erklärung wächst aus dem Wort ---------- */
  (function () {
    var terms = $$(".term");
    if (!terms.length || !K || !K.glossar) return;
    var pop = document.createElement("div");
    pop.className = "term-pop"; pop.id = "begriff"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Erklärung");
    pop.innerHTML = "<strong></strong><p></p>";
    document.body.appendChild(pop);
    var open = null;
    function close(back) { if (!open) return; var t = open; open = null; pop.classList.remove("open"); t.setAttribute("aria-expanded", "false"); if (back) t.focus(); }
    terms.forEach(function (t) {
      t.setAttribute("aria-expanded", "false"); t.setAttribute("aria-controls", "begriff");
      t.addEventListener("click", function (e) {
        e.stopPropagation();
        if (open === t) { close(); return; }
        close();
        var key = t.getAttribute("data-term");
        $("strong", pop).textContent = key; $("p", pop).textContent = K.glossar[key] || "";
        var r = t.getBoundingClientRect(), w = Math.min(300, innerWidth - 32);
        var left = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width / 2 - w / 2));
        var below = r.bottom + 10, top = below + 160 > innerHeight && r.top > 180 ? r.top - 10 : below;
        pop.style.width = w + "px"; pop.style.left = (left + scrollX) + "px";
        pop.classList.toggle("above", top !== below);
        pop.style.top = (top + scrollY) + "px";
        pop.style.transformOrigin = (r.left + r.width / 2 - left) + "px " + (top !== below ? "100%" : "0");
        void pop.offsetWidth;
        pop.classList.add("open"); t.setAttribute("aria-expanded", "true"); open = t;
      });
    });
    document.addEventListener("click", function (e) { if (open && !pop.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) close(true); });
    addEventListener("resize", function () { close(); });
  })();

  /* ---------- Gemeinsam: Durchwahlen der Seite und unscharfes Suchen ---------- */
  function normDe(s) { return String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  /* Tippfehler verzeihen: Abstand höchstens 1 (ab 4 Buchstaben) bzw. 2 (ab 8) */
  function nah(a, b) {
    if (a === b) return true;
    var max = b.length >= 10 ? 2 : b.length >= 4 ? 1 : 0; if (!max || Math.abs(a.length - b.length) > max) return false;
    /* Abstand mit vertauschten Nachbarbuchstaben („Ferein“ → „Ferien“ zählt als ein Fehler) */
    var pp = [], prev = [], cur, i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { cur = [i]; for (j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1); } pp = prev; prev = cur; }
    return prev[b.length] <= max;
  }
  /* passt ein getipptes Wort zu einem Schlüsselwort? (Anfang oder kleiner Tippfehler) */
  function passt(w, k) { return k.indexOf(w) === 0 || (w.length >= 4 && (nah(w, k) || nah(w, k.slice(0, w.length)))); }
  var DW_ALIAS = { kiga: "kindergarten", garten: "kindergarten", kita: "", krabbel: "kinderkrippe", krippe: "kinderkrippe", hort: "kinderhort", schule: "kinderhort", hausaufgaben: "kinderhort",
    zentrale: "allgemein", buero: "allgemein", verwaltung: "allgemein", leitung: "allgemein", anmeldung: "allgemein", haupt: "allgemein", sonne: "sonnengruppe", stern: "sternengruppe", sterne: "sternengruppe",
    baer: "baerengruppe", baeren: "baerengruppe", biene: "bienengruppe", bienen: "bienengruppe", spatz: "spatzengruppe", spatzen: "spatzengruppe" };
  function durchwahlen() {
    var dir = [];
    $$(".phone-card").forEach(function (card) {
      var area = $("h3", card).textContent.trim();
      $$(".phone-list li", card).forEach(function (li) {
        var a = $("a", li); if (!a || !/^tel:/.test(a.getAttribute("href"))) return;
        var label = $("span", li).textContent.trim(), num = a.textContent.replace(/\s+/g, " ").trim(), endung = num.split(" ").pop();
        dir.push({ li: li, label: label, area: area, num: num, href: a.getAttribute("href"), endung: endung,
          keys: normDe(label + " " + area + " " + label.replace(/gruppe$/i, "") + (/allgemein/i.test(label) ? " zentrale buero leitung" : "")).split(" ") });
      });
    });
    return dir;
  }
  function suche(dir, q) {
    var ws = normDe(q).split(" ").filter(Boolean).map(function (w) { return DW_ALIAS[w] !== undefined ? DW_ALIAS[w] : w; }).filter(Boolean);
    if (!ws.length) return [];
    var exakt = normDe(q).split(" ").filter(Boolean).map(function (w) { return DW_ALIAS[w] !== undefined; });
    return dir.filter(function (d) { return ws.every(function (w, i) { if (exakt[i]) return d.keys.some(function (k) { return k.indexOf(w) === 0; }); return /^\d+$/.test(w) ? d.endung === w || d.num.replace(/\D/g, "").slice(-w.length) === w : d.keys.some(function (k) { return passt(w, k); }); }); });
  }

  /* ---------- Durchwahl finden: Treffer im Kasten, die Listen darunter treten zurück ---------- */
  (function () {
    var inp = $("#durchwahl");
    if (!inp) return;
    var box = inp.closest(".dial"), out = $(".dial-out", box), timer = null, last = "", wrap = box.parentNode;
    var dir = durchwahlen();
    function show(html) {
      if (html === last) return; last = html;
      if (reduced) { out.innerHTML = html; return; }
      out.classList.add("swap");
      setTimeout(function () { out.innerHTML = html; out.classList.remove("swap"); }, 120);
    }
    function row(h) { return '<p><a href="' + escH(h.href) + '">' + escH(h.num).replace(/ /g, "&nbsp;") + "</a><span>" + escH(h.label + " · " + h.area) + "</span></p>"; }
    inp.addEventListener("input", function () {
      clearTimeout(timer); inp.parentNode.classList.remove("err");
      var v = inp.value.trim();
      wrap.classList.toggle("dial-searching", !!v);
      if (!v) { show(""); dir.forEach(function (d) { d.li.hidden = false; }); $$(".phone-card", wrap).forEach(function (c) { c.hidden = false; }); return; }
      var hits = suche(dir, v);
      /* Treffer bleiben in ihrem türkisen Kasten, alles andere tritt zurück */
      dir.forEach(function (d) { d.li.hidden = hits.indexOf(d) < 0; });
      $$(".phone-card", wrap).forEach(function (c) { c.hidden = !$$(".phone-list li", c).some(function (li) { return !li.hidden && $('a[href^="tel:"]', li); }); });
      if (hits.length) { show(""); return; }
      timer = setTimeout(function () {
        inp.parentNode.classList.add("err");
        if (!reduced) { inp.parentNode.classList.remove("shake"); void inp.parentNode.offsetWidth; inp.parentNode.classList.add("shake"); }
        show('<p><span>Keine Gruppe gefunden – die Zentrale verbindet Sie gern:</span><a href="tel:+4993127898920">0931&nbsp;2789892&nbsp;0</a></p>');
      }, 500);
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Escape" && inp.value) { inp.value = ""; inp.dispatchEvent(new Event("input")); } });
  })();

  /* ---------- Rundgang als Geschichte ---------- */
  (function () {
    var openers = $$(".story-open");
    if (!openers.length) return;
    var view = document.createElement("div");
    view.className = "story-view"; view.setAttribute("role", "dialog"); view.setAttribute("aria-modal", "true"); view.setAttribute("aria-label", "Rundgang als Geschichte");
    view.innerHTML = '<div class="story-card"><div class="story-bars"></div><div class="story-imgs"></div>' +
      '<div class="story-cap"><strong></strong><span></span></div><span class="story-paused">Pause</span>' +
      '<button type="button" class="story-close lb-btn" aria-label="Schließen">' + svg(ICON.x, 22) + "</button>" +
      '<button type="button" class="story-zone prev" aria-label="Vorheriges Bild"></button><button type="button" class="story-zone next" aria-label="Nächstes Bild"></button></div>';
    document.body.appendChild(view);
    var card = $(".story-card", view), barsEl = $(".story-bars", view), imgsEl = $(".story-imgs", view), cap = $(".story-cap", view);
    var items = [], fills = [], imgs = [], i = 0, p = 0, last = null, hold = false, active = false, DUR = 5000, opener = null;
    function show(n) {
      if (n >= items.length) { closeStory(); return; }
      i = Math.max(0, n); p = 0;
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      fills.forEach(function (f, k) { f.style.width = k < i ? "100%" : "0"; });
      $("strong", cap).textContent = items[i].title; $("span", cap).textContent = items[i].text;
      if (imgs[i + 1] && !imgs[i + 1].src) imgs[i + 1].src = items[i + 1].full;
    }
    function frame(t) {
      if (!active) return;
      if (last !== null && !hold && !reduced) {
        p += (t - last) / DUR;
        if (p >= 1) show(i + 1); else fills[i].style.width = (p * 100) + "%";
      }
      last = t; requestAnimationFrame(frame);
    }
    function hideStory() {
      active = false; view.classList.remove("open"); document.body.style.overflow = "";
      if (opener) opener.focus({ preventScroll: true });
    }
    function closeStory() { hideStory(); overlayClosed(); }
    openers.forEach(function (b) {
      b.addEventListener("click", function () {
        opener = b;
        var els = $$('[data-full][data-group="' + b.getAttribute("data-group") + '"]');
        items = els.map(function (el) { var th = el.querySelector("img"); return { full: el.getAttribute("data-full"), quick: th && th.complete && th.naturalWidth ? th.currentSrc || th.src : "", title: el.getAttribute("data-title"), text: el.getAttribute("data-text") }; });
        barsEl.innerHTML = ""; imgsEl.innerHTML = ""; fills = []; imgs = [];
        items.forEach(function (it, k) {
          var bar = document.createElement("i"), f = document.createElement("b"); bar.appendChild(f); barsEl.appendChild(bar); fills.push(f);
          var im = document.createElement("img"); im.alt = ""; if (k < 2) im.src = it.quick || it.full;
          if (it.quick) { var hi = new Image(); hi.onload = function () { if (im.src) im.src = it.full; }; hi.src = it.full; }
          imgsEl.appendChild(im); imgs.push(im);
        });
        /* Die Geschichte wächst aus dem Knopf heraus */
        var r = b.getBoundingClientRect();
        view.style.setProperty("--ox", (r.left + r.width / 2) + "px"); view.style.setProperty("--oy", (r.top + r.height / 2) + "px");
        show(0); active = true; last = null; hold = false;
        view.classList.add("open"); document.body.style.overflow = "hidden";
        requestAnimationFrame(frame);
        $(".story-close", view).focus({ preventScroll: true });
        overlayOpened(hideStory);
      });
    });
    $(".story-close", view).addEventListener("click", closeStory);
    /* kurz tippen = blättern, gedrückt halten = Pause (der Balken steht sofort) */
    var downAt = 0;
    $$(".story-zone", view).forEach(function (z) {
      z.addEventListener("pointerdown", function () { hold = true; downAt = performance.now(); card.classList.add("hold"); });
      z.addEventListener("pointerup", function () { hold = false; card.classList.remove("hold"); if (performance.now() - downAt < 250) show(i + (z.classList.contains("next") ? 1 : -1)); });
      z.addEventListener("pointerleave", function () { hold = false; card.classList.remove("hold"); });
      z.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i + (z.classList.contains("next") ? 1 : -1)); } });
    });
    view.addEventListener("click", function (e) { if (e.target === view) closeStory(); });
    document.addEventListener("keydown", function (e) {
      if (!view.classList.contains("open")) return;
      if (e.key === "Escape") closeStory();
      if (e.key === "ArrowRight") show(i + 1);
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === " " && e.target === document.body) { e.preventDefault(); hold = !hold; card.classList.toggle("hold", hold); }
    });
  })();

  /* ---------- Tagesablauf: „Jetzt“ markiert den laufenden Abschnitt (nur an Öffnungstagen) ---------- */
  (function () {
    var sec = $("#tagesablauf"); if (!sec || !K) return;
    function zuMin(t) { var m = /(\d{1,2}):(\d{2})/.exec(t); return m ? +m[1] * 60 + +m[2] : null; }
    function geschlossen(d) {
      var s = iso(d), wd = d.getDay(); if (wd === 0 || wd === 6) return true;
      return K.feiertage.some(function (f) { return f.datum === s; }) || K.schliesszeiten.some(function (z) { return s >= z.von && s <= z.bis; });
    }
    function gilt(label, wd) {
      if (!label || /täglich/i.test(label)) return true;
      if (/montag bis donnerstag/i.test(label)) return wd >= 1 && wd <= 4;
      if (/freitag/i.test(label)) return wd === 5;
      return true;
    }
    function markieren() {
      $$(".tl-jetzt", sec).forEach(function (li) { li.classList.remove("tl-jetzt"); var c = $(".jetzt-chip", li); if (c) c.remove(); });
      var jetzt = new Date(); if (geschlossen(jetzt)) return;
      var m = jetzt.getHours() * 60 + jetzt.getMinutes(), wd = jetzt.getDay(), label = "", punkte = [];
      $$(".timeline, .timeline-sub", sec).forEach(function (el) {
        if (el.classList.contains("timeline-sub")) { label = el.textContent; return; }
        if (!gilt(label, wd)) return;
        $$("li", el).forEach(function (li) {
          var t = ($("time", li) || {}).textContent || "", teile = t.split(/[–-]/), von = zuMin(teile[0]), bis = teile.length > 1 ? zuMin(teile[1]) : null;
          if (von !== null) punkte.push({ li: li, von: von, bis: bis });
        });
      });
      punkte.sort(function (a, b) { return a.von - b.von; });
      var treffer = null;
      punkte.forEach(function (p, i) {
        var ende = p.bis !== null ? p.bis : (punkte[i + 1] ? punkte[i + 1].von : p.von);
        if (m >= p.von && m < ende) treffer = p;   /* spätere Abschnitte gewinnen bei Überschneidung */
      });
      if (!treffer) return;
      treffer.li.classList.add("tl-jetzt");
      var body = $(".tl-body", treffer.li);
      if (body) body.insertAdjacentHTML("afterbegin", '<span class="jetzt-chip"><i aria-hidden="true"></i>Jetzt</span>');
    }
    markieren(); setInterval(markieren, 60000);
    /* einmal ein sanfter Ring um den Punkt „Jetzt“, wenn die Zeile ins Bild kommt */
    if (!reduced && !root.classList.contains("calm")) { var jl = $(".tl-jetzt", sec); if (jl) seen([jl], function (li) { li.classList.add("ring"); }); }
  })();

  /* ---------- Ganze Seite drucken: alle Antworten bei den Fragen mitdrucken, danach wieder schließen ---------- */
  (function () {
    var auf = [];
    addEventListener("beforeprint", function () { auf = $$(".faq details:not([open]), details.lp-gruss-mehr:not([open])"); auf.forEach(function (d) { d.open = true; }); });
    addEventListener("afterprint", function () { auf.forEach(function (d) { d.open = false; }); auf = []; });
  })();

  /* ---------- Tastatur: Fokus bleibt in offenen Fenstern, Esc schließt (Tastatur-Check 02.12.2026) ---------- */
  (function () {
    function fokusbar(box) {
      return $$('a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])', box)
        .filter(function (x) { if (!x.getClientRects().length) return false; var c = getComputedStyle(x); return c.visibility !== "hidden" && !x.closest("[hidden], [inert]"); });
    }
    /* Tab und Umschalt+Tab laufen innerhalb von box im Kreis */
    function fangen(e, box) {
      if (e.key !== "Tab") return;
      var f = fokusbar(box); if (!f.length) return;
      var erst = f[0], letzt = f[f.length - 1], a = document.activeElement;
      if (!box.contains(a)) { e.preventDefault(); (e.shiftKey ? letzt : erst).focus(); return; }
      if (e.shiftKey && a === erst) { e.preventDefault(); letzt.focus(); }
      else if (!e.shiftKey && a === letzt) { e.preventDefault(); erst.focus(); }
    }
    /* Menü am Handy: der Menü-Knopf verschwindet beim Öffnen, also Fokus auf den ersten Eintrag */
    var nav = $(".main-nav"), knopf = $(".nav-toggle");
    if (nav && knopf) {
      knopf.addEventListener("click", function () {
        if (!document.body.classList.contains("nav-open")) return;
        setTimeout(function () { var f = fokusbar(nav); if (f.length && !nav.contains(document.activeElement)) f[0].focus({ preventScroll: true }); }, 30);
      });
      document.addEventListener("keydown", function (e) {
        if (!document.body.classList.contains("nav-open")) return;
        if (e.key === "Escape") {
          setMenu(false); overlayClosed();
          setTimeout(function () { knopf.focus({ preventScroll: true }); }, 30);
          return;
        }
        fangen(e, nav);
      });
    }
    /* Bereiche-Menü am Computer: Esc schließt, Fokus zurück auf „Bereiche“; Verlassen mit Tab schließt es auch */
    $$(".has-drop").forEach(function (li) {
      var btn = $(".drop-toggle", li); if (!btn) return;
      function zu() { li.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
      li.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || document.body.classList.contains("nav-open") || !li.classList.contains("open")) return;
        e.stopPropagation(); zu(); btn.focus({ preventScroll: true });
      });
      li.addEventListener("focusout", function (e) {
        if (document.body.classList.contains("nav-open")) return;
        if (e.relatedTarget && !li.contains(e.relatedTarget) && li.classList.contains("open")) zu();
      });
    });
    /* Fotoansicht: Tab bleibt in der Ansicht */
    var lb = $(".lightbox");
    if (lb) document.addEventListener("keydown", function (e) { if (lb.classList.contains("open")) fangen(e, lb); });
    /* Rundgang als Geschichte: Tab bleibt ebenfalls drin (Tastatur-Durchgang 09.12.2026) */
    var sv = $(".story-view");
    if (sv) document.addEventListener("keydown", function (e) { if (sv.classList.contains("open")) fangen(e, sv); });
  })();

  /* ---------- Wischreihen auf dem Handy: Punkte, Bedienhilfe, einmaliger Hinweis (Durchsicht 02.12.2026) ---------- */
  (function () {
    var reihen = $$(".wisch");
    if (!reihen.length) return;
    var mq = matchMedia("(max-width: 760px)");
    reihen.forEach(function (r) {
      var karten = [].slice.call(r.children), punkte = document.createElement("div");
      punkte.className = "wisch-punkte"; punkte.setAttribute("aria-hidden", "true");
      punkte.innerHTML = karten.map(function (_, i) { return '<i' + (i ? "" : ' class="an"') + '></i>'; }).join("");
      r.after(punkte);
      var ps = [].slice.call(punkte.children), offen = false;
      function welche() {
        var mitte = r.scrollLeft + r.clientWidth / 2, best = 0, abst = Infinity;
        karten.forEach(function (k, i) { var d = Math.abs(k.offsetLeft - r.offsetLeft + k.offsetWidth / 2 - mitte); if (d < abst) { abst = d; best = i; } });
        ps.forEach(function (p, i) { p.classList.toggle("an", i === best); });
      }
      function modus() {
        if (mq.matches) { r.setAttribute("role", "region"); r.setAttribute("aria-label", r.dataset.wisch + ", zum Weiterwischen"); r.tabIndex = 0; welche(); }
        else { r.removeAttribute("role"); r.removeAttribute("aria-label"); r.removeAttribute("tabindex"); }
      }
      r.addEventListener("scroll", function () { if (!offen) { offen = true; requestAnimationFrame(function () { offen = false; welche(); }); } }, { passive: true });
      r.addEventListener("animationend", function (e) { if (e.target === r) r.classList.remove("stups"); });
      if (mq.addEventListener) mq.addEventListener("change", modus); else mq.addListener(modus);
      modus();
    });
    if (reduced || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (mq.matches && !root.classList.contains("calm") && e.target.scrollLeft < 4) e.target.classList.add("stups");
      });
    }, { threshold: .6 });
    reihen.forEach(function (r) { io.observe(r); });
  })();

  /* ---------- Speiseplan: heute hervorheben, alte Woche ausblenden (02.12.2026) ---------- */
  (function () {
    /* Leichte Sprache und Fremdsprachen: „Essen von dieser Woche“ nur zeigen, solange der Plan gilt */
    $$("a[data-sp-bis]").forEach(function (a) {
      var b = new Date(a.getAttribute("data-sp-bis") + "T00:00:00"); b.setDate(b.getDate() + 3);
      if (new Date() >= b) (a.closest("p") || a).hidden = true;
    });
    var woche = $(".sp-woche"); if (!woche) return;
    var jetzt = new Date(), h = jetzt.getFullYear() + "-" + String(jetzt.getMonth() + 1).padStart(2, "0") + "-" + String(jetzt.getDate()).padStart(2, "0");
    /* Ist die Woche vorbei (ab Montag danach), verschwindet der Abschnitt samt Eintrag im Untermenü */
    var bis = new Date(woche.getAttribute("data-bis") + "T00:00:00"); bis.setDate(bis.getDate() + 3);
    if (jetzt >= bis) {
      var sec = woche.closest("section");
      /* Kommt jemand gezielt zum Speiseplan (/essen, Suche, Link), steht statt der alten Woche ein kurzer Hinweis (07.12.2026) */
      if (sec && location.hash === "#speiseplan") {
        woche.hidden = true;
        var kopf = $(".section-head p", sec); if (kopf) kopf.hidden = true;
        var hin = document.createElement("p"); hin.className = "sp-folgt";
        hin.textContent = "Der Speiseplan für diese Woche ist noch nicht eingetragen. Bitte schauen Sie später noch einmal vorbei.";
        woche.after(hin);
        return;
      }
      if (sec) sec.hidden = true;
      $$('a[href="#speiseplan"]').forEach(function (a) { var li = a.closest("li"); (li || a).hidden = true; });
      return;
    }
    $$(".sp-tag", woche).forEach(function (t) {
      var dd = t.getAttribute("data-datum");
      if (dd === h) { t.classList.add("ist-heute"); $(".sp-heute", t).hidden = false; t.setAttribute("aria-current", "date"); }
      else if (dd < h) t.classList.add("vorbei");
    });
  })();

  /* ---------- Übersetzen · Translate: Sprachliste im Stil des Handy-Menüs ---------- */
  $$(".js-ue").forEach(function (b) {
    var p = document.getElementById(b.getAttribute("aria-controls")); if (!p) return;
    function zu() { p.hidden = true; b.setAttribute("aria-expanded", "false"); p.style.translate = ""; }
    /* Am Handy ist die Liste ein Blatt von unten: es gleitet beim Schließen hinaus, der dunkle Hintergrund blendet aus */
    var blatt = function () { return matchMedia("(max-width: 600px)").matches && getComputedStyle(p).position === "fixed"; };
    function zuSanft(von) {
      if (p.hidden) return;
      if (reduced || !blatt() || !p.animate) { zu(); return; }
      b.setAttribute("aria-expanded", "false");
      var dim = p.parentElement;
      try { dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards", pseudoElement: "::before" }); } catch (x) {}
      p.animate([{ translate: "0 " + (von || 0) + "px" }, { translate: "0 100%" }], { duration: 220, easing: "cubic-bezier(.32, .72, 0, 1)", fill: "forwards" }).onfinish = function () {
        zu(); p.getAnimations().forEach(function (an) { an.cancel(); }); try { dim.getAnimations({ subtree: true }).forEach(function (an) { an.cancel(); }); } catch (x) {}
      };
    }
    /* Am Griff nach unten ziehen schließt das Blatt; kurzes Wischen reicht (Tempo zählt), sonst federt es zurück */
    var w0 = null;
    p.addEventListener("touchstart", function (e) { if (!blatt() || reduced || p.scrollTop > 0) { w0 = null; return; } w0 = { y: e.touches[0].clientY, t: Date.now(), zieht: false, dy: 0 }; }, { passive: true });
    p.addEventListener("touchmove", function (e) {
      if (!w0) return; var dy = e.touches[0].clientY - w0.y;
      if (!w0.zieht) { if (dy > 8) { w0.zieht = true; w0.y += 8; dy -= 8; } else if (dy < -4) { w0 = null; return; } else return; }
      w0.dy = Math.max(0, dy); p.style.translate = "0 " + w0.dy + "px";
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    p.addEventListener("touchend", function () {
      if (!w0 || !w0.zieht) { w0 = null; return; }
      var dy = w0.dy, tempo = dy / Math.max(1, Date.now() - w0.t); w0 = null;
      if (dy > 90 || tempo > .11) { zuSanft(dy); return; }
      p.style.translate = ""; p.animate([{ translate: "0 " + dy + "px" }, { translate: "0 0" }], { duration: 200, easing: EASE_OUT });
    });
    b.addEventListener("click", function () { var auf = p.hidden; if (!auf) { zuSanft(); return; } p.hidden = !auf; b.setAttribute("aria-expanded", auf ? "true" : "false"); if (auf) p.classList.add("ue-neu"); });
    p.addEventListener("animationend", function () { p.classList.remove("ue-neu"); });
    $$("a", p).forEach(function (a) { a.addEventListener("click", zu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) { zuSanft(); b.focus(); } });
    document.addEventListener("click", function (e) { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) zuSanft(); });
  });

  /* ---------- Druckblätter im Salbei-Stil (Tagesablauf, Ferienplan, Neu bei uns, Telefonliste) ---------- */
  (function () {
    var DRUCK = '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>';
    function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }
    function txt(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
    function wimpel() {
      var F = ["#A8C5C0", "#D4B5B0", "#1E3B44"], n = 11, st = 300 / n, out = "";
      for (var i = 0; i < n; i++) { var x0 = i * st + 3, x1 = x0 + st - 6, xm = (x0 + x1) / 2, y = function (x) { return 3 + 32 * (x / 300) * (1 - x / 300); };
        out += '<path d="M' + x0.toFixed(1) + " " + y(x0).toFixed(1) + " L" + x1.toFixed(1) + " " + y(x1).toFixed(1) + " L" + xm.toFixed(1) + " " + ((y(x0) + y(x1)) / 2 + 20).toFixed(1) + 'Z" fill="' + F[i % 3] + '"/>'; }
      return '<svg class="tb-wimpel" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3 Q150 19 300 3" fill="none" stroke="#C9A49E" stroke-width=".8"/>' + out + "</svg>";
    }
    /* baut ein A4-Blatt, verkleinert die Schrift nur so weit wie nötig und druckt es */
    function drucken(ueber, titel, inhalt, kuerze) {
      var alt = $(".tagesblatt"); if (alt) alt.remove();
      var bl = document.createElement("div"); bl.className = "tagesblatt"; bl.setAttribute("aria-hidden", "true");
      bl.innerHTML = '<div class="tb-innen">' + wimpel() + '<p class="tb-ueber">' + ueber + '</p><h2 class="tb-titel">' + titel + '</h2><div class="tb-inhalt">' + inhalt + '</div>' +
        '<div class="tb-fuss"><span>kinderhort-grombuehl.de</span><span>Lindleinstraße 20 · 97080 Würzburg</span><span>0931 2789892 0</span></div></div>';
      document.body.appendChild(bl);
      var innen = $(".tb-innen", bl), ih = $(".tb-inhalt", bl), fu = $(".tb-fuss", bl), gr = 10.5;
      var zuVoll = function () { return innen.scrollHeight > innen.clientHeight + 1 || fu.offsetTop - (ih.offsetTop + ih.offsetHeight) < 16; };
      bl.classList.add("messen");
      while (zuVoll() && gr > (kuerze ? 9 : 7.5)) { gr -= .25; bl.style.setProperty("--tb-gr", gr + "pt"); }
      /* passt es trotz kleinster Schrift nicht, nimmt kuerze() Einträge vom Ende weg */
      if (kuerze) while (zuVoll() && kuerze(bl)) {}
      bl.classList.remove("messen");
      document.body.classList.add("print-tagesblatt");
      var weg = function () { document.body.classList.remove("print-tagesblatt"); removeEventListener("afterprint", weg); };
      var los = function () { addEventListener("afterprint", weg); window.print(); setTimeout(weg, 1000); };
      var bilder = $$("img", bl).filter(function (i) { return !i.complete; });
      if (!bilder.length) return los();
      var offen = bilder.length, fertig = false, eins = function () { if (--offen <= 0 && !fertig) { fertig = true; los(); } };
      bilder.forEach(function (i) { i.addEventListener("load", eins); i.addEventListener("error", eins); });
      setTimeout(function () { if (!fertig) { fertig = true; los(); } }, 1500);
    }
    function qrbox(datei, titel, text) {
      return '<div class="db-qrb"><img src="img/' + datei + '" alt="" width="96" height="96"><p><b>' + titel + "</b><br>" + text + "</p></div>";
    }
    /* QR-Bilder schon vorab in den Zwischenspeicher holen */
    function vorladen(datei) { var i = new Image(); i.src = "img/" + datei; }
    function knopf(text, ort, nachher) {
      var k = document.createElement("button"); k.type = "button"; k.className = "tb-knopf no-print";
      k.innerHTML = svg(DRUCK, 18) + "<span>" + text + "</span>";
      if (nachher) ort.parentNode.insertBefore(k, ort.nextSibling); else ort.appendChild(k);
      return k;
    }

    /* Tagesablauf (Krippe, Kindergarten, Hort) */
    var sec = $("#tagesablauf");
    if (sec && $(".timeline", sec)) vorladen("qr-" + (location.pathname.split("/").pop() || "").replace(".html", "") + ".svg");
    if (sec && $(".timeline", sec)) knopf("Als Blatt drucken", $(".section-head", sec)).addEventListener("click", function () {
      var titel = txt($(".page-hero h1")), gruppe = txt($(".page-hero .eyebrow")), z = "";
      $$(".timeline, .timeline-sub", sec).forEach(function (el) {
        if (el.classList.contains("timeline-sub")) { z += '<li class="tb-zw">' + esc(txt(el)) + "</li>"; return; }
        $$("li", el).forEach(function (li) { z += "<li><time>" + esc(txt($("time", li)).replace(/\s*Uhr$/, "")) + "</time><span>" + esc(txt($(".tl-body", li)).replace(/^Jetzt\s*/, "")) + "</span></li>"; });
      });
      var seite = (location.pathname.split("/").pop() || "").replace(".html", "");
      drucken(esc(titel) + (gruppe ? " · " + esc(gruppe) : ""), "So sieht unser <mark>Tag</mark> aus", '<ul class="tb-liste">' + z + "</ul>" +
        qrbox("qr-" + seite + ".svg", "Mehr über " + (titel === "Kinderkrippe" ? "die " : titel === "Kindergarten" ? "den " : "den ") + esc(titel), "kinderhort-grombuehl.de/" + seite));
    });

    /* Ferienplan (Aktuelles) */
    if ($(".js-print-plan")) vorladen("qr-abo.svg");
    $$(".js-print-plan").forEach(function (b) {
      b.addEventListener("click", function () {
        var fp = $("#ferienplan"); if (!fp) return;
        var z = "", summe = 0;
        $$("table.plan tbody tr", fp).forEach(function (tr) {
          var c = tr.children; if (c.length < 6) return;
          var name = txt(c[0]).replace(/\s*(in \d+ Tagen?|morgen|heute|jetzt)$/i, "");
          var von = txt(c[2]).replace(/\s*\(.*\)/, ""), bis = txt(c[3]).replace(/\s*\(.*\)/, ""), t = parseInt(txt(c[5]), 10) || 0;
          summe += t;
          var zeit = von === bis ? von : von.slice(0, 6) + " – " + bis;
          var h1 = (txt(c[2]).match(/\((.*)\)/) || [])[1], h2 = (txt(c[3]).match(/\((.*)\)/) || [])[1], hw = [];
          if (h1) hw.push(von.slice(0, 6) + " " + h1);
          if (h2 && bis !== von) hw.push(bis.slice(0, 6) + " " + h2);
          z += '<li><span class="fp-name">' + esc(name) + "</span><time>" + esc(zeit) + '</time><span class="fp-wieder">wieder offen ab ' + esc(txt(c[4]).slice(0, 6)) + '</span><span class="fp-tage">' + t + (t === 1 ? " Tag" : " Tage") + "</span>" + (hw.length ? '<small class="fp-hinweis">' + esc(hw.join(" · ")) + "</small>" : "") + "</li>";
        });
        var jahr = (txt($(".section-head h2", fp)).match(/\d{4}\/\d{2,4}/) || [""])[0].replace(/\/(\d\d)(\d\d)$/, "/$2");
        var stand = txt($(".stand-chip", fp));
        drucken("Krippe · Kindergarten · Kinderhort", "Unsere <mark>Schließtage</mark> " + esc(jahr),
          '<p class="fp-intro">In allen Abteilungen des Hauses haben wir an denselben Tagen geschlossen.</p><ul class="fp-liste">' + z + '</ul><p class="fp-summe">Zusammen <b>' + summe + " Schließtage</b>" + (stand ? " · " + esc(stand) : "") + "</p>" +
          qrbox("qr-abo.svg", "Schließtage im Handy-Kalender", "Code mit der Handy-Kamera scannen und das kostenlose Abo antippen. Neue oder geänderte Tage kommen von selbst."));
      });
    });

    /* Termine + Schließzeiten (Aktuelles) */
    var MK = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
    var MLANG = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    var BER = { krippe: "Krippe", kiga: "Kindergarten", hort: "Hort" };
    /* **fett** aus den Tabellen auch auf dem Blatt fett */
    function fett(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*\*/g, ""); }
    function isoD(s) { var t = s.split("-"); return new Date(+t[0], +t[1] - 1, +t[2]); }
    function zz(n) { return (n < 10 ? "0" : "") + n; }
    var tsec = $("#termine");
    var tk = tsec && $(".js-termine-druck", tsec);
    if (tk && K) tk.addEventListener("click", function () {
      var heute = iso(new Date()), liste = [];
      $$(".event[data-von]", tsec).forEach(function (ev) {
        if ((ev.getAttribute("data-ende") || ev.getAttribute("data-von")) < heute) return;
        var v = isoD(ev.getAttribute("data-von")), e2 = isoD(ev.getAttribute("data-ende") || ev.getAttribute("data-von"));
        var mehrM = +e2 !== +v && (e2.getMonth() !== v.getMonth() || e2.getFullYear() !== v.getFullYear());
        var tag = mehrM ? zz(v.getDate()) + "." + zz(v.getMonth() + 1) + ".–" + zz(e2.getDate()) + "." + zz(e2.getMonth() + 1) + "." : zz(v.getDate()) + (+e2 !== +v ? ".–" + zz(e2.getDate()) + "." : "");
        liste.push({ d: ev.getAttribute("data-von"), tag: tag, lang: mehrM, mon: mehrM ? MK[v.getMonth()] + " – " + MK[e2.getMonth()] + " " + e2.getFullYear() : MK[v.getMonth()] + " " + v.getFullYear(), titel: ev.getAttribute("data-titel"), text: ev.getAttribute("data-text") || "", ber: ev.getAttribute("data-bereich") || "", zu: false });
      });
      K.schliesszeiten.forEach(function (z) {
        if (z.bis < heute) return;
        var v = isoD(z.von), b2 = isoD(z.bis), gleich = z.von === z.bis;
        var tag = gleich ? zz(v.getDate()) + "." : v.getMonth() === b2.getMonth() ? zz(v.getDate()) + ".–" + zz(b2.getDate()) + "." : zz(v.getDate()) + ".";
        liste.push({ d: z.von, tag: tag, mon: MK[v.getMonth()] + " " + v.getFullYear(), titel: z.name, text: (gleich ? "Geschlossen" : "Geschlossen bis " + zz(b2.getDate()) + "." + zz(b2.getMonth() + 1) + "." + b2.getFullYear()) + " · alle Bereiche", ber: "", zu: true });
      });
      liste.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      var stand = txt($(".stand-chip", tsec));
      drucken("Für die Pinnwand", "Was bei uns <mark>ansteht</mark>",
        '<ul class="t-liste">' + liste.map(function (x) {
          var ber = x.ber.split(/\s+/).filter(Boolean).map(function (b) { return "<i>" + esc(BER[b] || b.charAt(0).toUpperCase() + b.slice(1)) + "</i>"; }).join("");
          return '<li class="' + (x.zu ? "zu" : "") + '"><span class="t-kachel' + (x.lang ? " lang" : "") + '"><b>' + esc(x.tag) + "</b><small>" + esc(x.mon) + '</small></span><span class="t-text"><b>' + esc(x.titel) + "</b>" + (ber ? '<span class="t-ber">' + ber + "</span>" : "") + (x.text ? "<small>" + fett(x.text) + "</small>" : "") + "</span></li>";
        }).join("") + '</ul><p class="t-mehr" hidden></p><p class="t-leg"><span class="lz"></span> rosé = an diesem Tag geschlossen' + (stand ? " · " + esc(stand) : "") + "</p>" +
        qrbox("qr-abo.svg", "Alle Termine im Handy-Kalender", "Scannen und das kostenlose Abo antippen. Neue Termine kommen von selbst."),
        function (bl) {
          /* späteste Termine zuerst weglassen, Schließzeiten bleiben möglichst stehen */
          var alle = $$(".t-liste li", bl), opfer = alle.filter(function (li) { return !li.classList.contains("zu"); }).pop() || alle[alle.length - 1];
          if (!opfer || alle.length < 4) return false;
          opfer.parentNode.removeChild(opfer); bl.weg = (bl.weg || 0) + 1;
          var m = $(".t-mehr", bl); m.hidden = false;
          m.textContent = "… und " + (bl.weg === 1 ? "ein weiterer Termin" : bl.weg + " weitere Termine") + " unter kinderhort-grombuehl.de/aktuelles.html";
          return true;
        });
    });

    /* Jahresposter: alle zwölf Monate mit Schließ- und Feiertagen */
    $$(".js-poster").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!K) return;
        var ende = isoD(K.planEnde), y1 = ende.getFullYear() - 1, feier = {}, h = "";
        K.feiertage.forEach(function (f) { feier[f.datum] = f.name; });
        for (var k = 0; k < 12; k++) {
          var y = k < 4 ? y1 : y1 + 1, m = (8 + k) % 12, off = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
          var g = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(function (w) { return '<span class="wd">' + w + "</span>"; }).join("");
          for (var i = 0; i < off; i++) g += "<span></span>";
          for (var d = 1; d <= n; d++) {
            var dt = new Date(y, m, d), s = iso(dt), we = dt.getDay() === 0 || dt.getDay() === 6;
            var zu = !we && K.schliesszeiten.some(function (z) { return s >= z.von && s <= z.bis; });
            g += '<span class="' + (we ? "we" : feier[s] ? "f" : zu ? "z" : "") + '"' + (feier[s] ? ' title="' + esc(feier[s]) + '"' : "") + ">" + d + "</span>";
          }
          h += '<div class="mo"><b>' + MLANG[m] + " <small>" + y + '</small></b><div class="g">' + g + "</div></div>";
        }
        var total = K.schliesszeiten.reduce(function (a, z) { return a + z.tage; }, 0);
        var st = $(".stand-chip"), stand = st ? txt(st) : "";
        drucken("Krippe · Kindergarten · Kinderhort", "Unser Kita-Jahr <mark>" + y1 + "/" + String(y1 + 1).slice(2) + "</mark>",
          '<div class="p-monate">' + h + '</div><div class="p-unten"><p class="p-leg"><span><i class="z"></i>Schließtag</span><span><i class="f"></i>Feiertag</span><span><b>' + total + "</b>&nbsp;Schließtage im Kita-Jahr</span>" + (stand ? "<span>" + esc(stand) + "</span>" : "") + "</p>" +
          qrbox("qr-abo.svg", "Schließtage im Handy", "Scannen, Abo antippen, fertig.") + "</div>");
      });
    });

    /* Neu bei uns */
    $$(".js-druck-blatt").forEach(function (b) {
      b.addEventListener("click", function () {
        var drei = $$(".nb-karte").map(function (k) {
          return "<section><h3>" + esc(txt($("h3", k))) + "</h3><ul>" + $$("li", k).map(function (li) { return "<li>" + esc(txt(li)) + "</li>"; }).join("") + "</ul></section>";
        }).join("");
        var alle = $$(".nb-alle a").map(function (a) { var bb = $("b", a), rest = txt(a).replace(txt(bb), "").trim(); return "<div><b>" + esc(txt(bb)) + "</b><span>" + esc(rest) + "</span></div>"; }).join("");
        drucken("Für Familien, die neu bei uns sind", "Schön, dass Sie <mark>da</mark> sind",
          '<p class="fp-intro">Was in den ersten Wochen wichtig ist, je nach Bereich.</p><div class="db-drei">' + drei + '</div><h3 class="db-zw">Für alle Bereiche</h3><div class="db-alle">' + alle + "</div>" +
          '<div class="db-qr"><img src="img/qr-neu-bei-uns.svg" alt="" width="100" height="100"><p><b>Alles online:</b><br>kinderhort-grombuehl.de/neu<br>E-Mail: kinderhort.grombuehl@t-online.de<br>Krankmelden: kinderhort-grombuehl.de/krank<br>Ferienplan: kinderhort-grombuehl.de/ferien</p></div>');
      });
    });

    /* Telefonliste (Kontakt) */
    var karten = $$(".phone-card");
    if (karten.length) vorladen("qr-kontakt.svg");
    if (karten.length) knopf("Telefonliste drucken", karten[karten.length - 1], true).addEventListener("click", function () {
      var mail = ($('a[href^="mailto:"]') || {}).getAttribute ? $('a[href^="mailto:"]').getAttribute("href").replace(/^mailto:/, "").split("?")[0] : "";
      var drei = karten.map(function (k) {
        return "<section><h3>" + esc(txt($("h3", k))) + "</h3>" + $$(".phone-list li", k).map(function (li) {
          var a = $('a[href^="tel:"]', li); if (!a) return ""; return '<div class="db-z"><span>' + esc(txt(li).replace(txt(a), "").trim()) + "</span><b>" + esc(txt(a)) + "</b></div>";
        }).join("") + "</section>";
      }).join("");
      drucken("Zum Aufhängen", "So erreichen Sie <mark>uns</mark>",
        '<div class="db-zentrale"><span>Zentrale</span><b>0931 2789892 0</b><span>' + esc(mail) + '</span></div><div class="db-krank"><b>Kind krank?</b> Bitte bei der Gruppe anrufen oder eine E-Mail schreiben.</div>' +
        '<div class="db-gruppen">' + drei + '</div><div class="db-unten"><div class="db-notiz"><span>Name Ihres Kindes und Gruppe:</span><i></i><i></i></div>' +
        qrbox("qr-kontakt.svg", "Alle Nummern ins Handy", "Scannen, dann „Kontakt hinzufügen“.") + "</div>");
    });
    /* „Als Kontakt speichern“ neben „Telefonliste drucken“ */
    var dk = karten.length && karten[karten.length - 1].nextElementSibling;
    if (dk && dk.classList.contains("tb-knopf")) {
      var reihe = document.createElement("div"); reihe.className = "tb-reihe no-print";
      dk.parentNode.insertBefore(reihe, dk); reihe.appendChild(dk);
      var ka = document.createElement("a"); ka.className = "tb-knopf"; ka.href = "downloads/kinderhort-grombuehl.vcf"; ka.setAttribute("download", "");
      ka.title = "Legt den Kinderhort mit allen Durchwahlen im Adressbuch an.";
      ka.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/></svg><span>Als Kontakt speichern</span>';
      reihe.appendChild(ka);
    }
  })();
  (function () {
    var w = getParam("druck"); if (!w) return;
    var k = { tagesablauf: "#tagesablauf .tb-knopf", ferienplan: ".js-print-plan", neu: ".js-druck-blatt", telefon: ".contact-grid .tb-knopf", termine: ".js-termine-druck", poster: ".js-poster" }[w];
    setParam("druck", null);
    var b = k && $(k); if (!b) return;
    var los = function () { setTimeout(function () { b.click(); }, 300); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(los); else los();
  })();


  /* =====================================================================
     Ideenkatalog 3 – eingebaute Ideen
     ===================================================================== */

  /* ---------- Termin teilen ---------- */
  $$(".event .share").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.closest(".event"), t = li.getAttribute("data-titel"), v = parse(li.getAttribute("data-von")), bis = parse(li.getAttribute("data-ende"));
      var when = li.getAttribute("data-von") === li.getAttribute("data-ende") ? fmtLong(v) : fmt(v) + " – " + fmt(bis);
      var url = new URL("aktuelles.html#termine", location.href).href, text = "Kinderhort Grombühl: " + t + ", " + when;
      function ok(msg) { b.classList.add("done"); setTimeout(function () { b.classList.remove("done"); }, 1800); toast(msg); }
      if (navigator.share) { navigator.share({ title: t, text: text, url: url }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text + " – " + url).then(function () { ok("Link zum Termin kopiert"); }, function () { ok("Link: " + url); });
      else ok("Link: " + url);
    });
  });

  /* ---------- Schalter in der Fußzeile: Knopf streckt sich unterwegs und staucht sich beim Ankommen ---------- */
  document.addEventListener("click", function (e) {
    var z = e.target.closest && e.target.closest(".fs-z"), k = z && $(".schalter > span", z);
    if (!k || !k.animate) return;
    setTimeout(function () {
      if (reduced || root.classList.contains("calm")) return;
      k.animate([{ scale: "1 1" }, { scale: "1.4 .82", offset: .3 }, { scale: ".86 1.1", offset: .66 }, { scale: "1 1" }], { duration: 340, easing: "ease-out" });
    }, 0);
  });

  /* ---------- Gleitender Knopf in Umschaltern ---------- */
  function slideKnob(group, btn, anim) {
    var k = $(".vs-knob", group); if (!k || !btn) return;
    if (!anim || reduced) k.style.transition = "none";
    /* Elastisch: Die vordere Kante läuft voraus, die hintere zieht nach */
    var l = btn.offsetLeft, r = l + btn.offsetWidth; k.classList.toggle("nach-links", l < (k._l || 0)); k._l = l;
    k.style.setProperty("--vx", l + "px"); k.style.setProperty("--vr", r + "px");
    if (!anim || reduced) { void k.offsetWidth; k.style.transition = ""; }
  }

  /* Derselbe gleitende Knopf für weitere Umschalter (Termine nach Bereich, Tagesablauf), solange alles in einer Zeile steht */
  function gleitKnopf(box) {
    if (!window.MutationObserver) return;
    var k = document.createElement("span"); k.className = "vs-knob"; k.setAttribute("aria-hidden", "true"); box.insertBefore(k, box.firstChild);
    function setz(anim) {
      var bs = $$("button", box), b = $('[aria-pressed="true"]', box), eine = b && b.offsetWidth && bs[0].offsetTop === bs[bs.length - 1].offsetTop;
      box.classList.toggle("mit-knopf", !!eine); if (eine) slideKnob(box, b, anim);
    }
    new MutationObserver(function () { setz(box.classList.contains("mit-knopf")); }).observe(box, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    setz(false); addEventListener("resize", function () { setz(false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setz(false); });
  }
  $$(".ev-filter").forEach(gleitKnopf);

  /* ---------- Termine als Liste oder Kalender (mit Schließtagen) ---------- */
  (function () {
    var sw = $(".view-switch"), cal = $(".month-cal");
    if (!sw || !cal || !K) return;
    var host = sw.closest("section") || document, list = $(".event-list", host), extra = [$(".events-empty", host)];
    var MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), end = parse(K.planEnde), maxI = end.getFullYear() * 12 + end.getMonth(), minI = y * 12 + m;
    K.termine.forEach(function (t) { var d = parse(t.bis); maxI = Math.max(maxI, d.getFullYear() * 12 + d.getMonth()); });
    function evOn(s) { return K.termine.filter(function (t) { return s >= t.von && s <= t.bis && (BEREICH === "alle" || !t.bereich || !t.bereich.length || t.bereich.indexOf(BEREICH) >= 0); }); }
    document.addEventListener("bereich", function () { if (!cal.hidden) render(0); });
    function feierName(s) { for (var i = 0; i < K.feiertage.length; i++) if (K.feiertage[i].datum === s) return K.feiertage[i].name; return null; }
    function render(dir) {
      var first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), cells = "";
      for (var i = 0; i < off; i++) cells += "<span></span>";
      for (var d = 1; d <= n; d++) {
        var dt = new Date(y, m, d), s = iso(dt), wd = dt.getDay(), why = closedReason(dt), evs = evOn(s), cls = [], fe = feierName(s);
        if (wd === 0 || wd === 6) cls.push("we"); if (fe) cls.push("fe"); else if (why && wd !== 0 && wd !== 6) cls.push("zu");
        if (s === heute) cls.push("today");
        var label = d + ". " + MON[m] + (fe ? ", Feiertag: " + fe : why && wd !== 0 && wd !== 6 ? ", geschlossen (" + why + ")" : "") + (evs.length ? ", " + evs.map(function (e) { return e.titel; }).join(", ") : "");
        if (evs.length) cells += '<button type="button" class="ev ' + cls.join(" ") + '" data-d="' + s + '" aria-pressed="false" aria-label="' + escH(label) + '">' + d + "</button>";
        else cells += '<span class="' + cls.join(" ") + '" aria-label="' + escH(label) + '"' + (fe ? ' title="' + escH(fe) + '"' : "") + ">" + d + "</span>";
      }
      var mPre = y + "-" + String(m + 1).padStart(2, "0"), feM = K.feiertage.filter(function (f) { return f.datum.slice(0, 7) === mPre; });
      var i0 = y * 12 + m, zu = K.schliesszeiten.filter(function (z) { var a = z.von.slice(0, 7), b = z.bis.slice(0, 7), c = y + "-" + String(m + 1).padStart(2, "0"); return a <= c && b >= c; });
      cal.innerHTML = '<div class="mc-head"><button type="button" class="mc-prev" aria-label="Voriger Monat"' + (i0 <= minI ? " disabled" : "") + ">" + svg(ICON.left, 20) + "</button><b aria-live=\"polite\">" + MON[m] + " " + y +
        '</b><button type="button" class="mc-next" aria-label="Nächster Monat"' + (i0 >= maxI ? " disabled" : "") + ">" + svg(ICON.right, 20) + "</button></div>" +
        '<div class="mc-wd" aria-hidden="true"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div><div class="mc-grid">' + cells + "</div>" +
        '<div class="mc-legend"><span><i class="lg-ev"></i>Termin</span><span><i class="lg-zu"></i>geschlossen</span><span><i class="lg-fe"></i>Feiertag</span></div>' +
        '<p class="mc-note" aria-live="polite">' + zu.map(function (z) { return "<b>" + escH(z.name) + ": " + fmt(parse(z.von)) + (z.von === z.bis ? "" : " – " + fmt(parse(z.bis))) + "</b>"; }).join("") +
        feM.map(function (f) { return '<span class="mc-fe">' + escH(f.name) + ": " + fmtLong(parse(f.datum)) + "</span>"; }).join("") + "</p>";
      $(".mc-prev", cal).addEventListener("click", function () { step(-1); });
      $(".mc-next", cal).addEventListener("click", function () { step(1); });
      $$(".ev", cal).forEach(function (b) { b.addEventListener("click", function () {
        $$(".ev", cal).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var mn = $(".mc-note", cal);
        mn.innerHTML = evOn(b.getAttribute("data-d")).map(function (e) { var a = parse(e.von); return "<b>" + escH(e.titel) + "</b>" + (e.von === e.bis ? fmtLong(a) : fmt(a) + " – " + fmt(parse(e.bis))); }).join("");
        if (!reduced && mn.animate) mn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      }); });
      if (dir && !reduced) $(".mc-grid", cal).animate([{ opacity: 0, translate: (dir * 24) + "px 0" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" });
    }
    function step(dd) { var i = y * 12 + m + dd; if (i < minI || i > maxI) return; y = Math.floor(i / 12); m = i % 12; render(dd); var f = $(dd > 0 ? ".mc-next" : ".mc-prev", cal); if (f && !f.disabled) f.focus(); else $(dd > 0 ? ".mc-prev" : ".mc-next", cal).focus(); }
    /* Wischen: das Monatsraster folgt dem Finger, loslassen blättert oder federt zurück */
    var sx = null, sy = 0, drag = false;
    cal.addEventListener("pointerdown", function (e) { if (e.target.closest(".mc-head")) return; sx = e.clientX; sy = e.clientY; drag = false; });
    cal.addEventListener("pointermove", function (e) {
      if (sx === null) return; var dx = e.clientX - sx, g = $(".mc-grid", cal);
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) { drag = true; try { cal.setPointerCapture(e.pointerId); } catch (x) {} }
      if (drag && g && !reduced) { var i = y * 12 + m + (dx < 0 ? 1 : -1), edge = i < minI || i > maxI; g.style.translate = (edge ? dx * .25 : dx * .9) + "px 0"; g.style.opacity = 1 - Math.min(.5, Math.abs(dx) / 400); }
    });
    function endDrag(e) {
      if (sx === null) return; var dx = e.clientX - sx, g = $(".mc-grid", cal); sx = null;
      if (!drag) return; drag = false;
      var go = Math.abs(dx) > 50 && !(e.type === "pointercancel");
      var i = y * 12 + m + (dx < 0 ? 1 : -1);
      if (go && i >= minI && i <= maxI) { if (g) { g.style.translate = ""; g.style.opacity = ""; } step(dx < 0 ? 1 : -1); return; }
      if (g) { if (!reduced && g.animate) g.animate([{ translate: g.style.translate || "0 0", opacity: g.style.opacity || 1 }, { translate: "0 0", opacity: 1 }], { duration: 260, easing: EASE_OUT }); g.style.translate = ""; g.style.opacity = ""; }
    }
    cal.addEventListener("pointerup", endDrag); cal.addEventListener("pointercancel", endDrag);
    function show(v, anim) {
      var showCal = v === "cal", out = showCal ? list : cal, inn = showCal ? cal : list;
      if (showCal) render(0);
      var swap = function () { out.hidden = true; inn.hidden = false; extra.forEach(function (x) { if (x && showCal) x.dataset.wasHidden = x.hidden, x.hidden = true; else if (x && x.dataset.wasHidden) x.hidden = x.dataset.wasHidden === "true"; }); };
      if (!anim || reduced || !out.animate) { swap(); return; }
      out.animate([{ opacity: 1 }, { opacity: 0, scale: .98 }], { duration: 120, easing: EASE_OUT }).onfinish = function () { swap(); inn.animate([{ opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1 }], { duration: 240, easing: EASE_OUT }); };
    }
    var btns = $$("button", sw);
    btns.forEach(function (b) { b.addEventListener("click", function () {
      if (b.getAttribute("aria-pressed") === "true") return;
      btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); slideKnob(sw, b, true); show(b.getAttribute("data-view"), true); store("termine-ansicht", b.getAttribute("data-view")); setParam("ansicht", b.getAttribute("data-view") === "cal" ? "kalender" : null);
    }); });
    var want = getParam("ansicht"), pref = (want ? want === "kalender" : store("termine-ansicht") === "cal") ? btns[1] : btns[0];
    btns.forEach(function (x) { x.setAttribute("aria-pressed", x === pref); });
    requestAnimationFrame(function () { slideKnob(sw, pref, false); });
    if (pref === btns[1]) show("cal", false);
    addEventListener("resize", function () { slideKnob(sw, $('[aria-pressed="true"]', sw), false); });
  })();

  /* ---------- Elternbriefe durchsuchen ---------- */
  (function () {
    var inp = document.getElementById("brief-suche"); if (!inp) return;
    var briefe = $$(".brief"), cnt = $(".brief-search .faq-count"), empty = $(".brief-empty");
    function norm(t) { return t.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u"); }
    briefe.forEach(function (b) { b._orig = $("div", b).innerHTML; b._t = $(".brief-t", b).textContent; });
    function mark(html, q) {
      if (!q) return html;
      return html.replace(/>([^<]+)</g, function (m0, txt) {
        var n = norm(txt), out = "", i = 0, k;
        while ((k = n.indexOf(q, i)) >= 0) { out += txt.slice(i, k) + "<mark>" + txt.slice(k, k + q.length) + "</mark>"; i = k + q.length; }
        return ">" + out + txt.slice(i) + "<";
      });
    }
    inp.addEventListener("input", function () {
      var q = norm(inp.value.trim()), n = 0;
      briefe.forEach(function (b) {
        var hit = !q || norm(b._t + " " + $("div", b).textContent).indexOf(q) >= 0;
        b.hidden = !hit; if (hit) n++;
        $("div", b).innerHTML = mark(b._orig, q); if (q && hit) b.open = true;
      });
      empty.hidden = n > 0; cnt.textContent = q ? n + (n === 1 ? " Brief" : " Briefe") : "";
    });
  })();

  /* ---------- Einblicke: Fotos nach Bereich filtern (weiches Umsortieren) ---------- */
  (function () {
    var chips = $$(".gal-chips button"), grid = $(".gal-grid"); if (!grid) return;
    var items = $$(".gal-item", grid), wechsel = 0;
    chips.forEach(function (c) { c.addEventListener("click", function () {
      if (c.getAttribute("aria-pressed") === "true") return;
      /* ein neuer Klick mitten in der Bewegung lenkt einfach um: Positionen von jetzt messen, dann neu starten */
      clearTimeout(wechsel);
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c); });
      var cat = c.getAttribute("data-cat"), keep = function (f) { return cat === "alle" || f.getAttribute("data-cat") === cat; };
      var first = new Map(); items.forEach(function (f) { if (!f.hidden) first.set(f, f.getBoundingClientRect()); });
      items.forEach(function (f) { f.getAnimations().forEach(function (a) { a.cancel(); }); f.classList.remove("leave"); });
      var leaving = items.filter(function (f) { return !f.hidden && !keep(f); });
      if (reduced || !grid.animate) { items.forEach(function (f) { f.hidden = !keep(f); }); return; }
      leaving.forEach(function (f) { f.classList.add("leave"); });
      wechsel = setTimeout(function () {
        items.forEach(function (f) { f.classList.remove("leave"); f.hidden = !keep(f); });
        items.forEach(function (f) {
          if (f.hidden) return; var a = first.get(f), b = f.getBoundingClientRect();
          if (a) f.animate([{ translate: (a.left - b.left) + "px " + (a.top - b.top) + "px" }, { translate: "0 0" }], { duration: 280, easing: EASE_OUT });
          else f.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 220, delay: 40, easing: EASE_OUT, fill: "backwards" });
        });
      }, leaving.length ? 120 : 0);
    }); });
  })();

  /* ---------- Downloads: „neu“ 30 Tage lang ---------- */
  $$(".dl-link .new[data-neu]").forEach(function (n) {
    var a = parse(n.getAttribute("data-neu")), until = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 30);
    n.hidden = new Date() > until;
  });

  /* ---------- Knopf mit Rückmeldung bei Downloads ---------- */
  $$('a[download], .js-saved-ics').forEach(function (a) {
    a.addEventListener("click", function () {
      if (a.classList.contains("got")) return;
      var ic = a.classList.contains("dl-link") ? $(".ficon", a) : null, old = ic ? ic.textContent : null, sv = !ic && $("svg", a), oldSvg = sv ? sv.outerHTML : null;
      a.classList.add("got");
      if (ic) ic.textContent = "✓"; else if (sv) sv.outerHTML = svg(ICON.check, 20);
      setTimeout(function () { a.classList.remove("got"); if (ic) ic.textContent = old; else if (oldSvg) { var s2 = $("svg", a); if (s2) s2.outerHTML = oldSvg; } }, 2200);
    });
  });

  /* ---------- Kalender-Abo: Gerät wählen (Reiter) ---------- */
  (function () {
    var tl = $(".abo-tabs"); if (!tl) return;
    var tabs = $$('[role="tab"]', tl);
    function pick(t, focus, anim) {
      var alt = $$('[role="tab"][aria-selected="true"]', tl).map(function (x) { return document.getElementById(x.getAttribute("aria-controls")); })[0], von = alt && !alt.hidden ? alt.offsetHeight : 0;
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      var neu = document.getElementById(t.getAttribute("aria-controls"));
      if (anim && !reduced && von && neu !== alt && Math.abs(neu.offsetHeight - von) > 2) hoehe(neu, von, neu.offsetHeight, 200, EASE_OUT);
      slideKnob(tl, t, anim); if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t, false, true); setParam("abo", t.textContent.trim().toLowerCase().split(/\s|\//)[0]); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (j === null) return; e.preventDefault(); pick(tabs[(j + tabs.length) % tabs.length], true, true);
      });
    });
    var wantTab = getParam("abo"), byParam = wantTab && tabs.filter(function (t) { return t.textContent.trim().toLowerCase().indexOf(wantTab) === 0; })[0];
    var ua = navigator.userAgent, start = byParam ? byParam : /Android/i.test(ua) ? tabs[1] : /iPhone|iPad|Macintosh/.test(ua) ? tabs[0] : /Windows/.test(ua) ? tabs[2] : tabs[0];
    requestAnimationFrame(function () { pick(start, false, false); });
    addEventListener("resize", function () { slideKnob(tl, $('[aria-selected="true"]', tl), false); });
  })();

  /* ---------- Fragen-Helfer: erst eigene Daten (Zeiten, Schließtage, Durchwahlen, Termine …), dann die häufigen Fragen ---------- */
  (function () {
    var box = $(".ask"); if (!box || !K || !K.faq) return;
    var log = $(".ask-log", box), inp = $("#ask-in", box), F = K.faq, dir = durchwahlen();
    var STOP = " der die das und ist ein eine einen mein meine meinem kind kinder wir ich sie es zu in im fuer mit auch noch wie was gibt muss muessen kann koennen hat haben den dem des von auf an bei oder ihr ihre unser unsere wann wo wer sind bitte mir mich man welche welcher welches wieviel wieviele viele viel euch eure euer ihnen hallo frage fragen wissen sagen kein keine keinen keiner wenn dass weil aber als nur sehr ganz alle alles nach vor ueber unter durch ohne gegen sich sein seine seinen ihrem ihren war waren wurde gibts gab nun mal ob eigentlich genau ungefaehr ungefahr momentan jetzt gerade dort hier dann denn schon immer etwas einfach vielleicht wirklich nochmal weiss moechte moechten wuerde wuerden duerfen darf sollen soll werden wird gerne gern einem einer eines tochter sohn sohnes tochters ";
    function stems0(t) { return normDe(t).split(" ").filter(function (w) { return w.length > 2 && STOP.indexOf(" " + w + " ") < 0; }).map(function (w) { return w.length > 5 ? w.slice(0, -2) : w; }); }
    /* Wörter, die Eltern oft anders sagen als die Fragen: jedes Wort einer Gruppe findet auch die anderen */
    var SYN = [["essen", "mittagess", "brotzeit", "fruehstue", "verpflegu", "kueche", "mahlzeit", "snack"], ["schlaf", "mittagssch", "ruhezeit", "ausruh", "muede"],
      ["kost", "gebueh", "beitra", "preis", "bezahl", "geld"], ["windel", "wickel", "toilett", "topf"], ["abhol", "abholzei", "holen"], ["bring", "bringzei", "morgens"],
      ["hausaufga", "lernen", "schule"], ["eingewoeh", "anfang", "erste tag", "start"], ["medikame", "medizin", "tablett", "arznei"], ["allergi", "unvertraeg", "vegetar", "schweine"],
      ["leitung", "leiterin", "leiter", "chefin", "einrichtungsleit", "verantwortlich"], ["anschrift", "adresse", "lindlein", "anfahrt"], ["musik", "musizier", "singen", "lieder", "musikalis"], ["getauft", "taufe", "katholisc", "kirche", "konfession", "zugehoerig"], ["team", "personal", "erzieher", "fachkraft", "paedagog"],
      ["bewerb", "stelle", "job", "praktikum"], ["garten", "draussen", "spielplatz", "aussengelaen", "aussenbere"], ["ausflug", "ausflueg", "freitagsausfl", "aktion"], ["englisch", "english"], ["gymnas", "realschul", "mittelschul", "foerderschul", "schulform", "grundschul"],
      ["raeume", "zimmer", "turnraum", "gruppenraum"], ["konzept", "paedagogik", "schwerpunkt"], ["koch", "kuech", "regional", "frisch"]];
    function stems(t) {
      var st = stems0(t), plus = [];
      st.forEach(function (w) { SYN.forEach(function (g) { if (g.some(function (x) { return w.indexOf(x) === 0 || (x.indexOf(w) === 0 && w.length >= 5 && x.length - w.length <= 2); })) g.forEach(function (x) { if (st.indexOf(x) < 0 && plus.indexOf(x) < 0) plus.push(x); }); }); });
      return st.concat(plus);
    }
    function trifft(s, text) { if (text.indexOf(" " + s) >= 0 || text.indexOf(s) === 0) return 1; if (s.length >= 6 && text.indexOf(s) >= 0) return .6; if (s.length < 5) return 0;   /* kurze Wörter nur am Wortanfang: „komme“ steckt nicht in „bekommen“ */ return text.split(" ").some(function (w) { return w.length >= s.length - 1 && (nah(s, w.slice(0, s.length)) || nah(s, w.slice(0, s.length + 1)) || (w.length === s.length - 1 && nah(s, w))); }) ? .7 : 0; }   /* kleine Tippfehler: ein Buchstabe zu viel oder zu wenig */
    /* Alles, was auf der Webseite steht: häufige Fragen und die Texte aller Seiten (js/wissen.js) */
    var DOCS = F.map(function (f) { return { faq: true, t: f.q, x: f.a, u: f.u, s: f.b }; })
      .concat((window.KITA_WISSEN || []).map(function (w) { return { faq: !!w.f, t: w.h || w.s, x: w.x, u: w.u, s: w.s }; }));
    DOCS.forEach(function (d) { d.nt = normDe(d.t); d.nx = normDe(d.x); });
    function rang(q) {
      var st = stems(q);
      var idf = st.map(function (s) { var df = DOCS.filter(function (d) { return trifft(s, d.nt + " " + d.nx) > 0; }).length; return df ? Math.log(1 + DOCS.length / df) : 0; });
      var nq = normDe(q), ber = /krippe/.test(nq) ? "Kinderkrippe" : /garten|kiga/.test(nq) ? "Kindergarten" : /hort|schulkind/.test(nq) ? "Kinderhort" : "";
      return DOCS.map(function (d) {
        var v = 0, k = 0;
        st.forEach(function (s, n) { var h = 2 * trifft(s, d.nt) + trifft(s, d.nx); if (h) { k++; if (s.length >= 5) h += .5 * Math.max(0, Math.min(2, d.nx.split(s).length - 2)); } v += idf[n] * h; });   /* kommt ein seltenes Wort öfter vor, geht es dort wirklich darum */
        if (st.length > 1 && k > 1) v *= 1 + .25 * (k - 1);   /* mehrere Wörter der Frage im selben Abschnitt zählen mehr */
        if (ber && v && d.s === ber) v *= 1.6;
        if (d.faq) v *= 1.15;
        if (v && !d.faq) { var bs = teile(d.x).filter(function (z) { var nz = normDe(z); return st.some(function (s) { return trifft(s, nz) > 0; }); }); if (bs.length && bs.every(function (z) { return z.length < 60 && !/[.!?…]$/.test(z.trim()); })) v *= .7; }
        return { f: d, v: v };
      }).filter(function (x) { return x.v >= 1; }).sort(function (a, b) { return b.v - a.v; })
        .filter(function (x, i, all) { return all.findIndex(function (y) { return y.f.x === x.f.x; }) === i; });
    }
    /* aus einem langen Abschnitt nur die Sätze, die zur Frage passen */
    /* Text in Sätze teilen – Abkürzungen wie „z. B.“ oder „e. V.“ beenden keinen Satz */
    function teile(x) { return x.replace(/\b(z|u|d|o|e)\. (B|a|h|ä|V)\. ?/g, "$1.\u00a0$2.\u00a0").replace(/\b(ggf|bzw|ca|usw|etc|Nr|Str)\. /g, "$1.\u00a0").replace(/([.!?…]) +(?=[A-ZÄÖÜ„\d])/g, "$1\n").split("\n"); }
    function saetze(d, q) {
      if (d.faq || d.x.length <= 180) return d.x;
      var st = stems(q), ss = teile(d.x);
      var wert = ss.map(function (z) { var nz = normDe(z), w = st.reduce(function (a, s) { return a + trifft(s, nz); }, 0); return /[.!?…:]$/.test(z.trim()) || z.length > 60 ? w : w * .4; });   /* angehängte Zwischenüberschriften sind keine Antwort */
      var b = wert.indexOf(Math.max.apply(null, wert));
      if (wert[b] <= 0) b = 0;
      var out = ss[b];
      if (ss[b + 1] && (out.length < 70 || (out.length < 160 && wert[b + 1] > 0))) out += " " + ss[b + 1];   /* nur ein passender Gedanke, kein ganzer Block */
      if (b > 0 && out.length < 60 && !/[.!?…]$/.test(out)) out = ss[b - 1] + " " + out;
      return out;
    }
    function quelle(d) { return d.faq ? "Aus: „" + d.t + "“ (" + d.s + ")" : "Mehr dazu: " + d.s + (d.t && d.t !== d.s ? " · " + d.t.split(" › ").pop() : ""); }
    function el(tag, text, attrs) { var e = document.createElement(tag); if (text) e.textContent = text; for (var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
    function link(text, href) { return el("a", text, { href: href }); }
    function z(d) { return fmt(parse(d)); }
    /* Antworten aus den Daten der Seite */
    function planEnde0() { return K.schliesszeiten.reduce(function (a, s) { return s.bis > a ? s.bis : a; }, ""); }   /* bis wann der Ferienplan reicht */
    /* Öffnungszeit passend zum Bereich, nach dem gefragt wurde */
    function zeitenFuer(n) { var ab = "ab " + K.oeffnung.replace(/^0/, "") + " Uhr"; return /krippe/.test(n) ? ab + ", Kinderkrippe bis 16:30 Uhr." : /garten|kiga/.test(n) ? ab + ", Kindergarten bis 16:30 Uhr." : /hort/.test(n) ? ab + ", Hort bis 18:00 Uhr." : ab + "; Krippe und Kindergarten bis 16:30 Uhr, Hort bis 18:00 Uhr."; }
    /* Tagesablauf einer Seite als Liste: Uhrzeit und was dann passiert */
    function ablauf(seite) {
      var tx = (window.KITA_WISSEN || []).filter(function (w) { return w.u === seite + "#tagesablauf"; }).map(function (w) { return /[.!?…:]$/.test(w.x) ? w.x : w.x + "."; }).join(" ");
      var re = /((?:ab )?\d{1,2}:\d{2}(?: – \d{1,2}:\d{2})? Uhr)\. /g, m, st2 = [], out = [];
      while ((m = re.exec(tx))) st2.push({ zeit: m[1], von: m.index + m[0].length, ab: m.index });
      st2.forEach(function (s, i) { var txt = tx.slice(s.von, i + 1 < st2.length ? st2[i + 1].ab : tx.length).trim(); out.push({ zeit: s.zeit, txt: teile(txt)[0].replace(/\.$/, "") }); });
      return out;
    }
    /* Kommt ein Wort (auch über Synonyme) nirgends auf der Webseite vor? */
    function istFremd(w) {
      if (w.length < 5) return false; var wk = [w]; SYN.forEach(function (g) { if (g.some(function (x) { return w.indexOf(x) === 0 || x.indexOf(w) === 0; })) wk = wk.concat(g); });
      return !DOCS.some(function (d) { return wk.some(function (s) { return trifft(s, d.nt + " " + d.nx) > 0; }); });
    }
    /* die Wörter der Frage, so wie getippt, die auf der Webseite nicht vorkommen (z. B. „Kuscheltier“) */
    function fremdWorte(q) { return String(q).split(/[^A-Za-zÄÖÜäöüß-]+/).filter(function (roh) { var st = stems0(roh); return roh.length >= 5 && st.length === 1 && istFremd(st[0]); }); }
    /* Knopf: die Frage gleich ins Nachrichtenformular mitnehmen */
    var mitText = "";
    function mitKnopf() {
      var fr = document.createDocumentFragment(); fr.appendChild(el("br"));
      var mit = link("Diese Frage per E-Mail stellen", "kontakt.html#nachricht"); mit.className = "ask-mit";
      var text = mitText;
      mit.addEventListener("click", function (e) {
        if (!$("#nachricht")) return;
        e.preventDefault(); VORFRAGE = text.slice(0, 500);
        if (location.hash === "#nachricht") dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = "nachricht";
      });
      fr.appendChild(mit); return fr;
    }
    function eigene(q) {
      var n = " " + normDe(q) + " ", f = document.createDocumentFragment();
      function line(t) { f.appendChild(document.createTextNode(t)); }
      function br() { f.appendChild(el("br")); }
      /* Gruppen im Satz finden: jedes Wort einzeln, Füllwörter zählen nicht */
      var gruppen = dir.filter(function (d) { return !/allgemein/i.test(d.label) && normDe(q).split(" ").filter(function (w) { return STOP.indexOf(" " + w + " ") < 0; }).some(function (w) { var a = DW_ALIAS[w]; if (a) return /gruppe$/.test(a) && d.keys.some(function (k) { return k.indexOf(a) === 0; }); var gi = w.indexOf("gru"), w2 = gi >= 4 ? w.slice(0, gi) : w; return w2.length >= 4 && d.keys.some(function (k) { return /gruppe$/.test(k) && passt(w2, k.replace(/gruppe$/, "")); }); }); });
      if (/^ ?(hallo|hi|hey|guten (tag|morgen|abend)|servus|gruess gott|moin)\b/.test(n) && n.trim().split(" ").length <= 3) { line("Hallo! Fragen Sie gern, zum Beispiel nach Öffnungszeiten, Ferien, Essen, der Anmeldung oder einer Telefonnummer."); return f; }
      /* Frage auf Englisch: zur englischen Seite führen statt „nichts gefunden“ */
      if (n.trim().split(" ").filter(function (w) { return /^(the|do|does|you|your|is|are|my|child|kid|when|how|what|where|open|opening|hours|closed|speak|english|have|can|sick|food|much|and|please|there|son|daughter|call)$/.test(w); }).length >= 2) {
        var en = el("span"); en.lang = "en"; en.appendChild(document.createTextNode("This question box only understands German. The most important information is also available in English: ")); en.appendChild(link("Our Kita – simply explained", "sprachen.html#en")); f.appendChild(en); return f;
      }
      if (/^ ?(danke|vielen dank|dankeschoen)/.test(n)) { line("Gern geschehen! Bei allem anderen hilft Ihnen das Team unter "); f.appendChild(link("0931 2789892 0", "tel:+4993127898920")); line(" weiter."); return f; }
      /* Leitung: Name so, wie er auf der Webseite steht (Gruß auf der Startseite) */
      if (/ (leitung|leiterin|leiter|chefin|chef|einrichtungsleit)| (leitet|leiten) /.test(n) && !/ bewerb/.test(n)) {
        var lw = (window.KITA_WISSEN || []).map(function (w) { var m = /([A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß-]+)\.? Einrichtungsleit/.exec(w.x); return m ? m[1] : null; }).filter(Boolean)[0];
        if (lw) { line("Unsere Einrichtungsleitung ist " + lw + "."); br(); f.appendChild(link("Ihr Gruß auf der Startseite", "index.html#gruss")); return f; }
      }
      /* Text aus den Seiten holen, der ein Stichwort enthält – so steht in der Antwort nur, was auf der Webseite steht */
      function aus(re) { return (window.KITA_WISSEN || []).filter(function (w) { return re.test(w.x); })[0]; }
      function satz(w, re) { var s = teile(w.x).filter(function (x) { return re.test(x); })[0]; return (s || w.x).trim(); }
      /* Arbeiten bei uns: Bewerbung, Stellen, Praktikum, Ausbildung */
      if (/ bewerb| such(t|en) (ihr|sie) .*(erzieher|kinderpfleger|personal|mitarbeit|verstaerkung|kolleg|fachkr)| offene stelle| stellenang| stellen frei| freie stelle| job| praktik| ausbildung| arbeiten bei| bei euch arbeiten| bei ihnen arbeiten| mitarbeit| erzieher(in)? werden/.test(n) && !/ krank/.test(n)) {
        var bw = aus(/ohne Ausschreibung/);
        if (bw) { line(satz(bw, /ohne Ausschreibung/) + " " + satz(bw, /Praktika/)); br(); var an = /per E-Mail an ([^:]+):/.exec(bw.x); line("Ihre Bewerbung schicken Sie bitte per E-Mail" + (an ? " an " + an[1] : "") + ": "); f.appendChild(link("kinderhort.grombuehl@t-online.de", "mailto:kinderhort.grombuehl@t-online.de?subject=Bewerbung")); br(); f.appendChild(link("Arbeiten bei uns", "kontakt.html#arbeiten")); return f; }
      }
      /* Alter: für wen die Kita ist */
      if (/ alter| wie alt| jahre alt| monate alt| bis (zur? )?(welche[mn]?|wie viel(ten)?) (klasse|jahr)| ab wie ?viel(en)? (jahren|monaten)| ab welche(m|n)? alter| ab wann (darf|kann|nehmt|nehmen) .*(krippe|kindergarten|kiga|hort|aufgenommen|kommen)| fuer welche kinder| bis wann (darf|kann) .*bleib/.test(n)) {
        if (/hort/.test(n)) { var ah = aus(/so lange besuchen, wie es möchte/); if (ah) { line(satz(ah, /besuchen Kinder ab der Einschulung/) + " " + satz(ah, /so lange besuchen/)); br(); f.appendChild(link("Mehr zum Kinderhort", "kinderhort.html")); return f; } }
        if (/garten|kiga/.test(n)) { var ag3 = aus(/Den Kindergarten besuchen Kinder im Alter von 3 Jahren/); if (ag3) { line(satz(ag3, /Den Kindergarten besuchen/)); br(); f.appendChild(link("Mehr zum Kindergarten", "kindergarten.html")); return f; } }
        if (/krippe/.test(n)) { var ak = aus(/besuchen Kinder ab dem Alter/); if (ak) { line(satz(ak, /besuchen Kinder ab dem Alter/)); br(); f.appendChild(link("Mehr zur Kinderkrippe", "kinderkrippe.html#ueberblick")); return f; } }
        var al = aus(/Kinder von 11 Monaten bis 16 Jahren/);
        if (al) { line(satz(al, /11 Monaten bis 16 Jahren/) + " Krippe ab 11 Monaten, danach Kindergarten und für Schulkinder der Hort."); br(); f.appendChild(link("Unsere drei Bereiche", "index.html#bereiche")); return f; }
      }
      /* Garten: „garten“ allein steckt auch in „Kindergarten“, deshalb eigene Antwort */
      if (/ (garten|aussengelaende?|aussenbereich|spielplatz)( |$)| draussen (spielen|sein)| an der frischen luft/.test(n)) {
        var ag = aus(/Sehr großes Außengelände mit altem Baumbestand/);
        if (ag) { line(satz(ag, /Außengelände/)); br(); f.appendChild(link("Mehr dazu: Startseite", "index.html")); return f; }
      }
      /* Welche Gruppen es gibt – so, wie sie auf der Webseite heißen */
      if (/ (wie viele|welche|wieviele) gruppen| gruppen (gibt|habt|haben)| gruppennamen/.test(n)) {
        var gx = (window.KITA_WISSEN || []).map(function (w) { return w.x; }).join(" "), gk = /Kinderkrippe: ([^.]*?gruppe)/.exec(gx), gg = /Kindergarten: ([^.]*?gruppe)/.exec(gx);
        var nurK = /krippe/.test(n), nurG = /garten|kiga/.test(n), nurH = /hort/.test(n);
        if (gk && gg) {
          if (!nurG && !nurH) { line("Kinderkrippe: " + gk[1] + "."); }
          if (!nurK && !nurH) { if (!nurG) br(); line("Kindergarten: " + gg[1] + "."); }
          if (!nurK && !nurG) { if (!nurH) br(); line("Kinderhort: abgesehen von der Hausaufgabenzeit keine festen Gruppen – die Kinder suchen sich Spielbereiche und Spielpartner selbst."); }
          br(); f.appendChild(link("Alle Durchwahlen der Gruppen", "kontakt.html#durchwahl-finden")); return f;
        }
      }
      /* Bring- und Abholzeiten, wie sie auf den Bereichsseiten stehen (Hort: nach der Schule, daher dort nicht) */
      if (/ (frueher|eher|vorzeitig|frueh) (ab)?holen/.test(n)) {
        line("Ob und wie Sie Ihr Kind ausnahmsweise früher abholen können, steht nicht auf unserer Webseite – sagen Sie am besten kurz in der Gruppe Bescheid. Was dort steht:"); br();
        var fa1 = aus(/Abholen ab 14:00 Uhr/);
        if (fa1 && !/garten|kiga|hort/.test(n)) { line("Kinderkrippe: " + satz(fa1, /Abholen ab 14:00 Uhr/)); br(); }
        if (!/krippe|hort/.test(n)) { line("Kindergarten: erste Abholzeit ab 12:00 Uhr, je nach gebuchten Stunden."); br(); }
        f.appendChild(link("Durchwahl der Gruppe", "kontakt.html#durchwahl-finden")); f.mit = 1; return f;
      }
      if (/ bringzeit| bringen| abholzeit| (wann|ab wann|bis wann) .*(abholen|bringen)/.test(n) && !/ hort/.test(n)) {
        var kr = "Kinderkrippe: Bringzeit von 6:45 bis 9:00 Uhr, Abholen ab 14:00 Uhr entsprechend der gebuchten Stunden.", kg = "Kindergarten: Bringzeit bis 9:00 Uhr (ab 6:45 Uhr Frühbetreuung), erste Abholzeit ab 12:00 Uhr, je nach gebuchten Stunden.";
        if (/krippe/.test(n)) line(kr); else if (/garten|kiga/.test(n)) line(kg); else { line(kr); br(); line(kg); }
        br(); f.appendChild(link("Tagesablauf ansehen", /garten|kiga/.test(n) ? "kindergarten.html#tagesablauf" : "kinderkrippe.html#tagesablauf")); return f;
      }
      /* Hausaufgaben im Hort: wie es abläuft */
      if (/hausaufgab/.test(n) && !/ keine| nicht| fertig| roter| zettel| abhol/.test(n)) {
        var ha = aus(/Von Montag bis Donnerstag erledigt jedes Kind seine Hausaufgaben/), hb = aus(/helfen bei Bedarf und erklären/);
        if (ha && hb) { line(satz(ha, /Von Montag bis Donnerstag/) + " " + satz(ha, /Von 14:00 bis 15:00/) + " " + satz(hb, /helfen bei Bedarf/) + " " + satz(hb, /auf Vollständigkeit und Richtigkeit/)); br(); f.appendChild(link("Mehr zu den Hausaufgaben", "kinderhort.html#paedagogik")); return f; }
      }
      /* Hort in den Ferien */
      if (/ hort/.test(n) && /ferien/.test(n) && !/ wann sind| welche ferien| ferienplan/.test(n)) {
        var hf = aus(/In den Schulferien hat der Hort/);
        if (hf) { line(satz(hf, /In den Schulferien hat der Hort/) + " " + satz(hf, /Schließtage des Hortes/)); br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f; }
      }
      /* Anfahrt: Parken und Straßenbahn, so wie es auf der Kontaktseite steht */
      if (/ park| auto( |$)| strassenbahn| tram| bus( |$)| haltestelle| oeffentlich/.test(n)) {
        var pk = aus(/Eigene Parkplätze/);
        if (pk) { if (/ park| auto/.test(n)) line("Parken: " + satz(pk, /In der Straße möglich/) + " " + satz(pk, /Eigene Parkplätze/)); else line("Mit der Straßenbahn: " + satz(pk, /Linie 5/)); br(); f.appendChild(link("Anschrift und Route", "kontakt.html#anschrift")); return f; }
      }
      /* Träger: so, wie es im Impressum steht */
      if (/ traeger| verein | betreiber| wer betreibt| wer steht hinter/.test(n)) {
        line("Unser Träger ist der Verein Kath. Kinder- und Jugendhort Grombühl e. V. in der Lindleinstraße 20 in Würzburg – eine katholische Einrichtung."); br();
        f.appendChild(link("Impressum", "impressum.html")); return f;
      }
      /* Einzelne Feiertage und besondere Tage: Datum ausrechnen und im Ferienplan nachsehen */
      var tagName = [["rosenmontag", "Rosenmontag", -48], ["faschingsdienstag", "Faschingsdienstag", -47], ["aschermittwoch", "Aschermittwoch", -46], ["gruendonnerstag", "Gründonnerstag", -3],
        ["karfreitag", "Karfreitag", -2], ["ostermontag", "Ostermontag", 1], ["himmelfahrt", "Christi Himmelfahrt", 39], ["pfingstmontag", "Pfingstmontag", 50], ["fronleichnam", "Fronleichnam", 60],
        ["heiligabend", "Heiligabend", "12-24"], ["heilig abend", "Heiligabend", "12-24"], ["silvester", "Silvester", "12-31"], ["neujahr", "Neujahr", "01-01"], ["heilige drei koenige", "Heilige Drei Könige", "01-06"], ["dreikoenig", "Heilige Drei Könige", "01-06"],
        ["tag der arbeit", "Tag der Arbeit", "05-01"], ["1 mai", "1. Mai", "05-01"], ["maria himmelfahrt", "Mariä Himmelfahrt", "08-15"], ["mariae himmelfahrt", "Mariä Himmelfahrt", "08-15"], ["deutschen einheit", "Tag der Deutschen Einheit", "10-03"],
        ["allerheiligen", "Allerheiligen", "11-01"], ["nikolaus", "Nikolaus", "12-06"], ["martinstag", "St. Martin", "11-11"], ["st martin", "St. Martin", "11-11"], ["buss und bettag", "Buß- und Bettag", "bb"]]
        .filter(function (x) { return n.indexOf(" " + x[0]) >= 0 && (x[0] !== "himmelfahrt" || !/maria|mariae/.test(n)); })[0];
      if (tagName && !/ (fest|feier|termin|veranstalt)/.test(n)) {
        var jetzt = new Date(); jetzt.setHours(12, 0, 0, 0);
        var amTag = function (jahr) {
          var r = tagName[2];
          if (typeof r === "number") { var a = jahr % 19, b = Math.floor(jahr / 100), c = jahr % 100, dd = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433), mon = Math.floor((h + l - 7 * m + 90) / 25), tg = (h + l - 7 * m + 33 * mon + 19) % 32; var os = new Date(jahr, mon - 1, tg, 12); os.setDate(os.getDate() + r); return os; }
          if (r === "bb") { var x = new Date(jahr, 11, 24, 12); x.setDate(x.getDate() - ((x.getDay() + 7) % 7 || 7) - 28); while (x.getDay() !== 3) x.setDate(x.getDate() - 1); return x; }
          return new Date(jahr, +r.slice(0, 2) - 1, +r.slice(3), 12);
        };
        var td = amTag(jetzt.getFullYear()); if (td < jetzt) td = amTag(jetzt.getFullYear() + 1);
        var tr = closedReason(td), twann = tagName[1] + " (" + TAGE[td.getDay()] + ", " + fmt(td) + ")";
        if (!tr && iso(td) > planEnde0()) { line(twann + ": Der Ferienplan für diese Zeit steht noch nicht fest."); br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f; }
        line(tr ? twann + ": geschlossen – " + (tr === tagName[1] || K.feiertage.some(function (f) { return f.name === tr; }) ? "gesetzlicher Feiertag" : tr) + "." : twann + ": ganz normal geöffnet, " + zeitenFuer(n));
        br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f;
      }
      /* Ein Monat: Schließzeiten in diesem Monat */
      var MON = ["januar", "februar", "maerz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], monM = n.match(/ (januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)( |$)/);
      if (monM && / zu( |$)| offen| geoeffnet| geschlossen| schliess| ferien| urlaub| betreu/.test(n) && !/ (1|erste[mn]?) mai/.test(n)) {
        var mi = MON.indexOf(monM[1]), jt = new Date(), mj = jt.getFullYear() + (mi < jt.getMonth() ? 1 : 0), mvon = iso(new Date(mj, mi, 1)), mbis = iso(new Date(mj, mi + 1, 0)), mName = monM[1] === "maerz" ? "März" : monM[1].charAt(0).toUpperCase() + monM[1].slice(1);
        var mz = K.schliesszeiten.filter(function (s) { return s.von <= mbis && s.bis >= mvon; }), mf = K.feiertage.filter(function (x) { return x.datum >= mvon && x.datum <= mbis; });
        var planEnde = K.schliesszeiten.reduce(function (a, s) { return s.bis > a ? s.bis : a; }, "");
        if (!mz.length && mvon > planEnde) { line("Der Ferienplan für " + mName + " " + mj + " steht noch nicht fest."); br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f; }
        if (mz.length) mz.forEach(function (s, i) { if (i) br(); line(s.name + ": geschlossen " + (s.von === s.bis ? "am " + z(s.von) : "vom " + z(s.von) + " bis " + z(s.bis)) + "."); });
        else line("Im " + mName + " " + mj + " haben wir laut Ferienplan keine Schließzeit" + (mf.length ? " – nur an Feiertagen ist zu (" + mf.map(function (x) { return x.name + ", " + z(x.datum); }).join("; ") + ")." : "."));
        br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f;
      }
      /* Wie viele Kinder, wie groß die Gruppen: steht nicht auf der Webseite – ehrlich sagen */
      if (/ wie viele kinder| wieviele kinder| wie gross (sind|ist) (die |eine )?gruppe| gruppengroesse| betreuungsschluessel| wie viele (erzieher|betreuer|fachkraefte|mitarbeiter)/.test(n)) {
        var fq = aus(/Fachkraftquote beträgt 100 Prozent/);
        line(/erzieher|betreuer|fachkraefte|mitarbeiter/.test(n) ? "Wie viele Fachkräfte bei uns arbeiten, steht nicht auf unserer Webseite – das sagen wir Ihnen gern persönlich." + (fq ? " Im Hort gilt: " + satz(fq, /Fachkraftquote/) : "") : "Wie viele Kinder bei uns sind und wie groß die Gruppen sind, steht nicht auf unserer Webseite – das sagen wir Ihnen gern persönlich."); br();
        f.appendChild(link("0931 2789892 0", "tel:+4993127898920")); f.mit = 1; return f;
      }
      /* Essen: nur, was die Webseite dazu sagt */
      if (/ (halal|muslim|islam|religioes|religion)| schwein/.test(n) && / (ess|kost|fleisch|schwein|mittag|speise)/.test(n)) {
        var rl = aus(/Rücksicht auf die Besonderheiten anderer Religionen/);
        if (rl) { line("Beim Essen nehmen wir Rücksicht auf die Besonderheiten anderer Religionen. Sprechen Sie Wünsche gern direkt bei uns an."); br(); f.appendChild(link("Mittagessen aus der eigenen Küche", "kinderhort.html#paedagogik")); return f; }
      }
      if (/ vegetar| vegan| kein(en)? fleisch| ohne fleisch| fleischlos/.test(n)) {
        var fl = aus(/Speisen mit Fleisch/);
        if (fl) { line("Unser Speiseplan im Monat: " + satz(fl, /Gemüse oder Salat/).replace(/\.$/, "") + ", " + satz(fl, /Speisen mit Fleisch/).replace(/\.$/, "") + ". Ob es für Ihr Kind ein fleischloses Essen gibt, besprechen Sie am besten direkt mit uns."); br(); f.appendChild(link("0931 2789892 0", "tel:+4993127898920")); return f; }
      }
      if (/ allergi| unvertraeg| zoeliak| laktose| gluten| nuss/.test(n)) {
        var al2 = aus(/ärztlich nachgewiesene Lebensmittelunverträglichkeiten/), al3 = aus(/Allergene werden ausgewiesen/);
        if (al2) { line("Wir nehmen Rücksicht auf ärztlich nachgewiesene Lebensmittelunverträglichkeiten." + (al3 ? " Allergene werden ausgewiesen." : "") + " Bitte sprechen Sie die Unverträglichkeit Ihres Kindes vorher mit uns ab."); br(); f.appendChild(link("Mittagessen aus der eigenen Küche", "kinderhort.html#paedagogik")); return f; }
      }
      if (/ bio( |$)|biolog|oeko/.test(n) && / (ess|lebensmittel|kost|kuech|koch)/.test(n)) {
        var rg = aus(/Lebensmittel überwiegend aus regionalem Anbau/);
        if (rg) { line("Ob Bio, steht nicht auf unserer Webseite. Dort steht: " + satz(rg, /regionalem Anbau/).replace(/\.?$/, ".") + " Zwei Köchinnen kochen jeden Tag frisch."); br(); f.appendChild(link("Mittagessen aus der eigenen Küche", "kinderhort.html#paedagogik")); f.mit = 1; return f; }
      }
      /* Was mitbringen? – so, wie es auf „Neu bei uns“ steht */
      if (/ mitbring| mitnehm| mitgeb| einpack| erste(n)? tag| dabei haben| wechselkleid| hausschuh| matsch/.test(n) && !/ medikament/.test(n)) {
        var mk = aus(/Bitte Windeln, Feuchttücher/), mg = aus(/Für Frühstück und Nachmittag: Brotzeit/);
        var nurK2 = /krippe/.test(n), nurG2 = /garten|kiga/.test(n), nurH2 = /hort|schul/.test(n);
        if (mk && mg) {
          var unb = fremdWorte(q).filter(function (w) { return !/^(mitbring|mitnehm|mitgeb|einpack)/i.test(normDe(w)); });
          if (unb.length) { line("Ob Sie „" + unb.join("“ und „") + "“ mitbringen sollen oder dürfen, steht nicht auf unserer Webseite – fragen Sie am besten in der Gruppe nach. Was dort zum Mitbringen steht:"); br(); f.mit = 1; }
          else if (/wechselkleid|hausschuh|matsch/.test(n)) { line("Dazu steht auf unserer Webseite nichts Genaues – fragen Sie am besten in der Gruppe nach. Was dort steht:"); br(); f.mit = 1; }
          if (!nurG2 && !nurH2) { line("Kinderkrippe: " + satz(mk, /Bitte Windeln/)); }
          if (!nurK2 && !nurH2) { if (!nurG2) br(); line("Kindergarten: " + satz(mg, /Für Frühstück und Nachmittag/)); }
          if (nurH2) line("Kinderhort: Mittagessen gibt es im Bistro. Für den Nachmittag ist eine Brotzeit und eine Trinkflasche mit Wasser ratsam.");
          br(); f.appendChild(link("Neu bei uns: die ersten Wochen", "neu-bei-uns.html")); return f;
        }
      }
      /* Uhrzeiten aus dem Tagesablauf: „Wann gibt es Mittagessen im Kindergarten?“ */
      if (/(^| )wann | um wie ?viel uhr| uhrzeit| um welche zeit/.test(n) && !/ offen| geoeffnet| schliess| zu( |$)| macht| ferien| bring| abhol| oeffn|weihnacht|oster|pfingst|sommerferien|fasching|herbst|silvester|neujahr|zwischen den jahren|anmeld|platz|geburtstag/.test(n)) {
        var BER = [["kinderkrippe.html", "Kinderkrippe", /krippe/], ["kindergarten.html", "Kindergarten", /garten|kiga/], ["kinderhort.html", "Kinderhort", /hort|schul/]];
        var welche = BER.filter(function (b) { return b[2].test(n); }); if (!welche.length) welche = BER;
        var such = stems0(q).filter(function (w) { return w.length >= 4 && !/^(krippe|kinderkrip|kindergart|kinderho|kinder|kiga|hort|kita|gibt|wann|uhrzei|zeit|mach|macht|find|findet|statt|beginn|anfa)$/.test(w); }).map(function (w) { return w === "essen" ? "mittagess" : w; });
        var funde = [];
        if (such.length) welche.forEach(function (b) {
          ablauf(b[0]).forEach(function (s) { if (such.some(function (w) { return trifft(w, normDe(s.txt)) > 0; })) funde.push({ b: b, zeit: s.zeit, txt: s.txt }); });
        });
        if (funde.length) {
          funde.slice(0, 4).forEach(function (x, i) { if (i) br(); line((welche.length > 1 ? x.b[1] + ", " : "") + x.zeit + ": " + x.txt + "."); });
          br(); f.appendChild(link("Ganzer Tagesablauf", funde[0].b[0] + "#tagesablauf")); return f;
        }
      }
      /* Schlafen und Ruhezeit je Bereich */
      if (/schlaf|ruhezeit|mittagsruhe|ausruh|hinlegen/.test(n) && !/ (wann|uhr)/.test(n)) {
        var sk = (window.KITA_WISSEN || []).filter(function (w) { return w.f && /zum Schlafen/.test(w.h); })[0], sz = ablauf("kinderkrippe.html").filter(function (x) { return /Mittagsschlaf/.test(x.txt); })[0];
        var gz = ablauf("kindergarten.html").filter(function (x) { return /Entspannung/.test(x.txt); })[0];
        if (/garten|kiga/.test(n) && gz) { line("Im Tagesablauf des Kindergartens steht nach dem Mittagessen: " + gz.zeit + " " + gz.txt + "."); br(); f.appendChild(link("Tagesablauf des Kindergartens", "kindergarten.html#tagesablauf")); return f; }
        if (/hort/.test(n)) { var wr = aus(/Zum Ausruhen gibt es den Weißen Raum/); if (wr) { line(satz(wr, /Zum Ausruhen/)); br(); f.appendChild(link("Mehr zum Hort", "kinderhort.html#paedagogik")); return f; } }
        if (sk) { line((/krippe/.test(n) ? "" : "In der Kinderkrippe: ") + teile(sk.x)[0] + (sz ? " Mittagsschlaf ist ab " + sz.zeit.replace(/^ab /, "") + "; die Kinder dürfen schlafen, solange sie möchten." : "")); br(); f.appendChild(link("Tagesablauf der Kinderkrippe", "kinderkrippe.html#tagesablauf")); return f; }
      }
      /* Küche und Mittagessen */
      if (/ (wer kocht|koch|kueche|frisch gekocht|mittagessen|essen)( |$)| was gibt es (zu|zum) (essen|mittag)/.test(n) && !/ kost| preis| bezahl| geld| gebuehr/.test(n) && !/ (allergi|vegetar|vegan|halal|bio|schwein|fleisch|brotzeit|fruehstueck|mitbring|wann|uhr|uhrzeit)/.test(n)) {
        var ku = aus(/Als eine der wenigen Kitas in Bayern haben wir eine hauseigene Küche/), sp = aus(/Aktuelle Speisepläne hängen/);
        if (ku) { line(satz(ku, /hauseigene Küche/) + " " + satz(ku, /Was morgens gekocht wird/) + (sp && /was gibt|speiseplan|heute/.test(n) ? " " + satz(sp, /Aktuelle Speisepläne/).replace(/\.?$/, ".") : "")); br(); f.appendChild(link("Mittagessen aus der eigenen Küche", "kinderhort.html#paedagogik")); return f; }
      }
      /* Ausflüge */
      if (/ ausfl| exkursion/.test(n)) {
        var af = aus(/Freitag ist Freizeittag ohne Hausaufgaben/), ag2 = aus(/Tägliche Aktionen, z\. B\. Schwimmbad/), ak = aus(/Exkursionen \(Feuerwehrbesuch/);
        if (/garten|kiga/.test(n) && ak) { line("Kindergarten: " + satz(ak, /Exkursionen/).replace(/\.?$/, ".")); br(); f.appendChild(link("Mehr zum Kindergarten", "kindergarten.html")); return f; }
        if (af) { line("Hort: " + satz(af, /Freitag ist Freizeittag/) + (ag2 ? " In den Schulferien: " + satz(ag2, /Tägliche Aktionen/).replace(/\.?$/, ".") : "")); if (!/hort/.test(n) && ak) { br(); line("Kindergarten: " + satz(ak, /Exkursionen/).replace(/\.?$/, ".")); } br(); f.appendChild(link("Mehr zum Hort", "kinderhort.html#paedagogik")); return f; }
      }
      /* Platz kündigen: steht nicht auf der Webseite */
      if (/ kuendig| (kind|sohn|tochter|platz) .*abmeld| abmeld.* (platz|kita|hort|krippe|kindergarten|ganz|endgueltig)| platz .*(aufgeben|beenden)/.test(n) && !/krank|fieber|heute|morgen|fehlt/.test(n)) {
        line("Wie Sie den Platz Ihres Kindes kündigen, steht nicht auf unserer Webseite. Bitte sprechen Sie uns direkt an: "); f.appendChild(link("0931 2789892 0", "tel:+4993127898920")); br();
        line("Ist Ihr Kind nur krank oder einige Tage nicht da? "); f.appendChild(link("Kind krankmelden oder Abwesenheit melden", "kontakt.html#krank")); f.mit = 1; return f;
      }
      if (/datenschutz|dsgvo| meine daten| daten (speicher|schutz)/.test(n)) { line("Wie wir mit Ihren Daten umgehen, steht in unserer Datenschutzerklärung."); br(); f.appendChild(link("Datenschutzerklärung", "datenschutz.html")); return f; }
      if (/impressum| verantwortlich fuer (die|diese) (webseite|seite)/.test(n)) { line("Für diese Webseite verantwortlich ist der Kath. Kinder- und Jugendhort Grombühl e. V., Lindleinstraße 20, 97080 Würzburg."); br(); f.appendChild(link("Impressum", "impressum.html")); return f; }
      /* Zu spät abholen: steht nicht auf der Webseite */
      if (/ (zu )?spaet (komm|abhol|dran|da)| verspaet| stau /.test(n)) {
        line("Was beim verspäteten Abholen gilt, steht nicht auf unserer Webseite. Bitte rufen Sie in diesem Fall kurz in der Gruppe an. Krippe und Kindergarten schließen um 16:30 Uhr, der Hort um 18:00 Uhr."); br();
        f.appendChild(link("Durchwahl der Gruppe", "kontakt.html#durchwahl-finden")); return f;
      }
      /* Krankheit: wie lange zu Hause – steht nicht auf der Webseite */
      if (/ magen| durchfall| erbrech| spuck| ansteckend| laeuse| windpocken| scharlach| wie lange .*(zu hause|zuhause|daheim)/.test(n)) {
        line("Wie lange Ihr Kind bei einer Krankheit zu Hause bleiben muss, steht nicht auf unserer Webseite – bitte fragen Sie direkt in der Gruppe nach."); br();
        f.appendChild(link("Kind krankmelden: Gruppe anrufen oder E-Mail", "kontakt.html#krank")); f.mit = 1; return f;
      }
      if (/krank|fieber|abmeld| fehlt| nicht kommen|ausfall/.test(n)) {
        line("Bitte melden Sie Ihr Kind möglichst früh am Morgen ab – am schnellsten telefonisch direkt in der Gruppe oder per E-Mail mit unserer Vorlage."); br();
        f.appendChild(link("Kind krankmelden: Gruppe anrufen oder E-Mail", "kontakt.html#krank")); return f;
      }
      if (/medikament|medizin|tablette|arznei|salbe|zaepfchen|notfallmedi/.test(n)) {
        line("Medikamente dürfen wir nur geben, wenn eine unterschriebene Medikamentenvereinbarung vorliegt."); br();
        f.appendChild(link("Medikamentenvereinbarung (PDF)", "downloads/Medikamentenvereinbarung.pdf")); return f;
      }
      if ((/(oma|opa|nachbar|freund|tante|onkel|babysitter|andere person|jemand anders|jemand anderes|abholperson|bruder|schwester|geschwister|papa|vater|mama|mutter|wer darf)/.test(n) && /abhol|holt|holen/.test(n))) {
        line("Das geht – sagen Sie uns vorher kurz Bescheid, wer Ihr Kind abholt. Diese Person bringt bitte einen Ausweis mit."); br();
        f.appendChild(link("Abholung ankündigen", "kontakt.html#abholung")); return f;
      }
      if (/ abwesen| verreis| (im|in den|in) urlaub (ist|sind|fahren|faehrt)| (nicht da|fehlt) (ist|von|vom|bis)| (kind|tochter|sohn) .*(urlaub|verreis|nicht da)/.test(n)) {
        line("Sagen Sie uns kurz Bescheid, von wann bis wann Ihr Kind nicht da ist – dann können wir Personal und Essen planen."); br();
        f.appendChild(link("Abwesenheit melden", "kontakt.html#abwesenheit")); return f;
      }
      var tagM = n.match(/ (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag) /), datM = String(q).match(/(\d{1,2})\.\s?(\d{1,2})\.?(\d{2,4})?/);
      if ((tagM || datM) && / offen| geoeffnet| geschlossen| zu | auf | betreu| auf hat| zu hat| kommen/.test(n)) {
        var d = new Date(); d.setHours(12, 0, 0, 0);
        if (datM) { var jj = datM[3] ? +datM[3] : d.getFullYear(); if (jj < 100) jj += 2000; var d2 = new Date(jj, +datM[2] - 1, +datM[1], 12); if (!datM[3] && d2 < d) d2.setFullYear(jj + 1); d = d2; }
        else { var ziel = TAGE.map(normDe).indexOf(tagM[1]); var plus1 = (ziel - d.getDay() + 7) % 7; if (plus1 === 0 && / naechst/.test(n)) plus1 = 7; d.setDate(d.getDate() + plus1); }
        var grund = closedReason(d), wann = TAGE[d.getDay()] + ", " + fmt(d);
        if (!grund && iso(d) > planEnde0()) { line(wann + ": Der Ferienplan für diese Zeit steht noch nicht fest."); br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f; }
        line(grund ? wann + ": geschlossen – " + grund + "." : wann + ": ganz normal geöffnet, " + zeitenFuer(n)); return f;
      }
      if (/ kost|gebuehr|beitraeg| beitrag| preis| bezahl/.test(n)) {
        line("Zu den Elternbeiträgen beraten wir Sie gern persönlich – rufen Sie uns an oder schreiben Sie uns."); br();
        f.appendChild(link("0931 2789892 0", "tel:+4993127898920")); line(" · "); f.appendChild(link("E-Mail schreiben", "mailto:kinderhort.grombuehl@t-online.de")); return f;
      }
      if (gruppen.length || (/ telef| tel( |$)| nummer| anruf| durchwahl| erreich/.test(n) && !/e ?mail/.test(n))) {
        var bArea = /krippe/.test(n) ? "Kinderkrippe" : /garten|kiga/.test(n) ? "Kindergarten" : /hort/.test(n) ? "Kinderhort" : "";
        var hs = gruppen.length ? gruppen : bArea ? dir.filter(function (d) { return d.area === bArea; }) : dir.filter(function (d) { return /allgemein/i.test(d.label); });
        hs.slice(0, 4).forEach(function (d, i) { if (i) br(); line(d.label + " (" + d.area + "): "); f.appendChild(link(d.num, d.href)); });
        if (!gruppen.length) { br(); f.appendChild(link("Alle Durchwahlen", "kontakt.html#durchwahl-finden")); }
        return f;
      }
      if (/ silvester| neujahr| zwischen den jahren| jahreswechsel| heiligabend/.test(n) && !/weihnacht/.test(n)) n += " weihnachten ";
      if (/ferien|schliess|schliest|geschlossen|urlaub|weihnacht|oster|pfingst|sommer|fasching|herbst/.test(n) && !/ferienbetreu|ferienprogramm|ferienfreizeit|schulferien|ferien .*(betreu|offen|geoeffnet|programm|machen)|fest|feier/.test(n) && !/wann (schliesst|macht)|um wie ?viel uhr|bis wie ?viel uhr/.test(n)) {
        var zs = K.schliesszeiten.filter(function (s) { return s.bis >= heute; }), named = zs.filter(function (s) { return n.indexOf(" " + normDe(s.name).split(" ")[0].slice(0, 5)) >= 0; });
        var vorbei = K.schliesszeiten.filter(function (s) { return s.bis < heute && n.indexOf(" " + normDe(s.name).split(" ")[0].slice(0, 5)) >= 0; });
        if (!named.length && vorbei.length) { var vb = vorbei[vorbei.length - 1]; line("Die Schließzeit „" + vb.name + "“ war in diesem Kita-Jahr schon (" + (vb.von === vb.bis ? z(vb.von) : z(vb.von) + " bis " + z(vb.bis)) + "). Der Ferienplan für das nächste Kita-Jahr steht noch nicht fest."); br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f; }
        var pick = named.length ? named : zs.slice(0, 2);
        /* „Letzter Tag vor …“ / „Wann geht es wieder los?“: offener Tag direkt davor bzw. danach */
        var vorTag = / letzte[nr]? (kita)?tag| letzte[nr]? oeffnungstag| vor (den |der )?(weihnacht|oster|pfingst|sommer|fasching|herbst|ferien)/.test(n), nachTag = / wieder (offen|auf|los|geoeffnet|da)| erste[nr]? (kita)?tag (nach|im)| nach (den |der )?(weihnacht|oster|pfingst|sommer|fasching|herbst|ferien)/.test(n);
        if (pick.length && (vorTag || nachTag)) {
          var sz = pick[0], t0 = parse(nachTag && !vorTag ? sz.bis : sz.von), schritt = nachTag && !vorTag ? 1 : -1;
          for (var gx = 0; gx < 14; gx++) { t0.setDate(t0.getDate() + schritt); if (t0.getDay() % 6 && !closedReason(t0)) break; }
          line((schritt < 0 ? "Letzter offener Tag vor „" + sz.name + "“: " : "Nach „" + sz.name + "“ sind wir wieder da am ") + TAGE[t0.getDay()] + ", " + fmt(t0) + ". Geschlossen ist " + (sz.von === sz.bis ? "am " + z(sz.von) : "vom " + z(sz.von) + " bis " + z(sz.bis)) + ".");
          br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f;
        }
        if (!pick.length) { line("Der Ferienplan für das nächste Kita-Jahr folgt in Kürze."); return f; }
        pick.forEach(function (s, i) { if (i) br(); line(s.name + ": geschlossen " + (s.von === s.bis ? "am " + z(s.von) : "vom " + z(s.von) + " bis " + z(s.bis)) + " (" + s.tage + (s.tage === 1 ? " Schließtag)." : " Schließtage).")); });
        br(); f.appendChild(link("Ganzer Ferienplan", "aktuelles.html#ferienplan")); return f;
      }
      if (/ (heute|morgen|jetzt|gerade|ihr|sie) zu( |$)|^ ?zu( |$)| (hat|habt|haben|macht|ist) .*auf( |$)| offen| geoeffnet| oeffnungszeit| bis wann| ab wann| uhrzeit| auf hat| zu hat| wann (schliesst|macht)| um wie ?viel uhr| bis wie ?viel uhr/.test(n) && !/offenen tuer| anmeld| platz| plaetze| aufnahme| aufgenommen| eingewoehn| bewerb/.test(n)) {
        if (/ morgen /.test(n) && !/ (am|jeden) morgen /.test(n)) { var m = new Date(); m.setDate(m.getDate() + 1); var r = closedReason(m); line(r ? "Morgen (" + TAGE[m.getDay()] + ") ist geschlossen – " + r + "." : "Morgen (" + TAGE[m.getDay()] + ") haben wir ganz normal geöffnet: " + zeitenFuer(n)); return f; }
        var st = status();
        if (/ oeffnungszeit| bis wann| ab wann| uhrzeit| wann (schliesst|macht)| wie ?viel uhr| wie lang(e)? | morgens | (am|jeden) morgen /.test(n) && !/ heute| jetzt| gerade/.test(n)) { line("Wir öffnen um " + K.oeffnung.replace(/^0/, "") + " Uhr. " + (/krippe/.test(n) ? "Die Kinderkrippe hat bis 16:30 Uhr geöffnet." : /garten|kiga/.test(n) ? "Der Kindergarten hat bis 16:30 Uhr geöffnet." : /hort/.test(n) ? "Der Hort hat bis 18:00 Uhr geöffnet, auch in den Schulferien." : "Krippe und Kindergarten bis 16:30 Uhr, Hort bis 18:00 Uhr.")); br(); line(st.today + "."); return f; }
        if (/krippe|garten|kiga|hort/.test(n) && !closedReason(new Date()) && new Date().getDay() % 6) { line("Heute geöffnet " + zeitenFuer(n)); return f; }
        line(st.today + ". " + st.sub); return f;
      }
      if (/besichtig|kennenlern|anschauen|ansehen|vorbeikommen|reinschauen/.test(n) && !/offenen tuer/.test(n)) {
        line("Gern zeigen wir Ihnen unser Haus und beantworten Ihre Fragen. Nennen Sie uns einfach Tage, die Ihnen passen."); br();
        f.appendChild(link("Kennenlernen vereinbaren", "kontakt.html#kennenlernen")); return f;
      }
      if (/platz|plaetze|anmeld|aufnahme|warteliste| melde(n)? (ich |wir )?(mein |unser |unsere )?(kind|sohn|tochter|kinder) an( |$)/.test(n)) {
        var ber = /krippe/.test(n) ? ["Kinderkrippe", "kinderkrippe.html"] : /garten|kiga/.test(n) ? ["Kindergarten", "kindergarten.html"] : /hort/.test(n) ? ["Kinderhort", "kinderhort.html"] : null;
        if (/ frei| wie viele| noch (ein|was)/.test(n)) line("Wie viele Plätze gerade frei sind, steht nicht auf unserer Webseite. ");
        else if (/warteliste/.test(n)) line("Zu einer Warteliste steht nichts auf unserer Webseite. ");
        line("Schreiben Sie uns, ab wann Sie einen Platz suchen – gern zeigen wir Ihnen vorher unser Haus."); br();
        f.appendChild(link(ber ? "Platz anfragen: " + ber[0] : "So bekommen Sie einen Platz", ber ? ber[1] + "#anmeldung" : "kinderkrippe.html#anmeldung")); return f;
      }
      /* Geburtstag feiern: so, wie es auf den Seiten steht */
      if (/geburtstag/.test(n)) {
        var gb = DOCS.filter(function (d) { return /eigenen Geburtstag feiern|Geburtstagsfeiern/.test(d.x); });
        if (gb.length) {
          var gk = gb.filter(function (d) { return /eigenen Geburtstag feiern/.test(d.x); })[0];
          var gAnd = gb.filter(function (d) { return d !== gk; }).map(function (d) { return d.s; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
          if (gAnd.length) line("In " + gAnd.join(" und ") + " gehören Geburtstagsfeiern zum Tagesablauf. ");
          if (gk && /Spiel- und Gesprächskreis/.test(gk.x)) line("Im Hort darf jedes Kind im Spiel- und Gesprächskreis seiner Hausaufgabengruppe (Montag bis Donnerstag, 13:45 – 14:00 Uhr) seinen eigenen Geburtstag feiern. ");
          line("Was Sie dafür mitbringen können, besprechen Sie am besten in der Gruppe.");
          br(); f.appendChild(link("Tagesablauf: " + (gk || gb[0]).s, (gk || gb[0]).u)); f.mit = 1; return f;
        }
      }
      /* Fahrrad: steht nicht auf der Webseite */
      if (/fahrrad|radl|laufrad|roller/.test(n) && / (abstell|parken|stellen|mitbring|wohin|wo )/.test(n)) {
        line("Ob es Abstellplätze für Fahrräder oder Roller gibt, steht nicht auf unserer Webseite. Kinderwagen können tagsüber im Eingangsbereich der Krippe abgestellt werden."); f.mit = 1; return f;
      }
      /* E-Mail-Adresse */
      if (/e ?mail|mailadresse/.test(n) && !/krank|abmeld|bewerb|abwesen|urlaub/.test(n)) {
        line("Unsere E-Mail-Adresse: "); f.appendChild(link("kinderhort.grombuehl@t-online.de", "mailto:kinderhort.grombuehl@t-online.de")); br();
        line("Oder nutzen Sie unser Formular – es bereitet die E-Mail für Sie vor: "); f.appendChild(link("Nachricht schreiben", "kontakt.html#nachricht")); return f;
      }
      if (/termin|elternabend|fest( |$)|feier|veranstalt| naechst|offenen tuer/.test(n)) {
        var ts = K.termine.filter(function (t) { return t.bis >= heute; }), gesucht = /elternabend/.test(n) ? /elternabend/i : /offenen tuer/.test(n) ? /offenen T(ü|ue)r/i : /fest( |$)|feier/.test(n) ? /fest|feier/i : null, treffer = gesucht ? ts.filter(function (t) { return gesucht.test(t.titel); }) : [];
        if (treffer.length) ts = treffer; ts = ts.slice(0, 3);
        if (!ts.length) { line("Aktuell stehen keine weiteren Termine an."); br(); f.appendChild(link("Alle Termine", "aktuelles.html#termine")); return f; }
        line(gesucht && !treffer.length ? "Dazu steht gerade kein Termin im Kalender. Die nächsten Termine:" : "Die nächsten Termine:"); ts.forEach(function (t) { br(); line("• " + z(t.von) + (t.von !== t.bis ? "–" + z(t.bis) : "") + ": " + t.titel); });
        br(); f.appendChild(link("Alle Termine", "aktuelles.html#termine")); return f;
      }
      if (/ adresse| anfahrt| wo (ist|sind|liegt|seid|finde ich) (die kita|ihr|eure|euer|ihre|sie|der hort|die krippe|der kindergarten|die einrichtung|das haus)( |$)| wo (seid ihr|sind sie)| bus | strassenbahn| lindlein/.test(n)) {
        line("Lindleinstraße 20, 97080 Würzburg-Grombühl."); br(); f.appendChild(link("Anschrift und Route", "kontakt.html#anschrift")); return f;
      }
      return null;
    }
    function add(cls, node) { var m = document.createElement("div"); m.className = "msg " + cls; if (typeof node === "string") m.textContent = node; else m.appendChild(node); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
    function antwort(d, q, mehr) {
      var frag = document.createDocumentFragment();
      frag.appendChild(document.createTextNode(saetze(d, q)));
      frag.appendChild(el("br")); frag.appendChild(link(quelle(d), d.u));
      if (mehr && mehr.length) {
        var s2 = el("div", "", { class: "sugg" });
        mehr.forEach(function (x) { var b = el("button", titel(x.f), { type: "button" }); b.addEventListener("click", function () { ask(b.textContent, x.f); }); s2.appendChild(b); });
        frag.appendChild(el("p", "Auch passend:", { class: "also" })); frag.appendChild(s2);
      }
      return frag;
    }
    function titel(d) { return d.faq ? d.t : d.s + ": " + d.t.split(" › ").pop(); }
    /* Rückfragen verstehen: „Und in der Krippe?“ oder „Und am Montag?“ beziehen sich auf die letzte Frage */
    var letzte = "";
    var WORT = null;
    function verbessere(q) {
      if (!WORT) { WORT = {}; DOCS.forEach(function (d) { (d.nt + " " + d.nx).split(" ").forEach(function (w) { if (w.length >= 4) WORT[w] = 1; }); });
        "oeffnungszeiten oeffnungszeit geoeffnet leitung leiterin telefon telefonnummer nummer durchwahl krankmelden krank abholen bringen ferien schliesstage schliesstag geschlossen anmelden anmeldung bewerbung kosten beitrag parken adresse eingewoehnung mittagessen allergie vegetarisch spielplatz garten sommer sommerferien weihnachten weihnachtsferien ostern osterferien pfingsten pfingstferien fasching faschingsferien herbstferien winterferien abmelden abmeldung kuendigen kuendigung anschauen besuchen hospitieren musik musizieren singen datenschutz impressum frueher abholzeit bringzeit".split(" ").forEach(function (w) { WORT[w] = 1; }); }
      var liste = Object.keys(WORT);
      return String(q).split(/(\s+)/).map(function (roh) {
        var w = normDe(roh); if (w.length < 5 || /\d/.test(w) || WORT[w] || STOP.indexOf(" " + w + " ") >= 0) return roh;
        /* Zusammengesetzte Wörter (z. B. „Sprachförderung“) in zwei bekannte Teile zerlegen */
        if (w.length >= 10) { var vorn = function (t) { return liste.some(function (k) { return k.indexOf(t) === 0; }); };
          for (var ti = 5; ti <= w.length - 5; ti++) { var ta = w.slice(0, ti), tb = w.slice(ti), tb2 = tb.charAt(0) === "s" ? tb.slice(1) : ""; if (vorn(ta)) { if (vorn(tb)) return ta + " " + tb; if (tb2.length >= 5 && vorn(tb2)) return ta + " " + tb2; } } }
        if (liste.some(function (k) { return k.length > w.length && k.indexOf(w) === 0; })) return roh;
        var best = null; liste.forEach(function (k) { if (!best && k[0] === w[0] && Math.abs(k.length - w.length) <= 2 && nah(w, k)) best = k; });
        return best || roh;
      }).join("");
    }
    function rueckfrage(q) {
      var nq = normDe(q);
      if (!letzte || nq.split(" ").length > 6 || !/^(und|aber|auch|wie|was|ist|gilt)?\b/.test(nq)) return q;
      var rest = nq.replace(/^(und|aber|auch)\s+/, "").replace(/^(wie|was) (ist es |sieht es aus )?(mit |bei )?/, "").replace(/^(ist|gilt) (das|es) (auch )?/, "").trim();
      var istBer = /^((in der|im|in den|beim|bei der|fuer den|fuer die|fuer|mit dem|mit der|der|die|den|dem) )?(kinderkrippe|krippe|kindergarten|kiga|kinderhort|hort)( auch)?$/.test(rest);
      var istTag = /^((am|an|fuer) )?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|heute|uebermorgen)$|^((am|an) )?\d{1,2}\.\s?\d{1,2}\.?(\d{2,4})?$/.test(rest) || /^((am|an) )?\d{1,2}\.\s?\d{1,2}\.?(\d{2,4})?\??$/.test(String(q).replace(/^(und|aber)\s+/i, "").trim());
      if (!istBer && !istTag) return q;
      var basis = letzte.replace(/[?!.]+$/, "");
      if (istBer) basis = basis.replace(/\s*\b(in der |im |in den |beim |bei der |für den |für die |für |der |die |den |dem )?(Kinderkrippe|Krippe|Kindergarten|Kiga|Kinderhort|Hort)\b/gi, "");
      if (istTag) basis = basis.replace(/\s*\b(am |an |für )?(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|morgen|heute|übermorgen)\b/gi, "").replace(/\s*\b(am |an )?\d{1,2}\.\s?\d{1,2}\.?(\d{2,4})?/g, "");
      var zusatz = String(q).replace(/^(und|aber|auch)\s+/i, "").replace(/^(wie|was) (ist es |sieht es aus )?(mit |bei )?/i, "").replace(/[?!.]+$/, "");
      return basis + " " + zusatz + "?";
    }
    function ask(q, doc) {
      add("me", q); vor.innerHTML = "";
      if (!doc) { var vb = /^\s*(guten?|hallo|hi|hey|danke|servus)\b/i.test(q) ? q : verbessere(q), q2 = rueckfrage(vb); mitText = q2 === vb ? q : q2; letzte = q2; q = q2; } else mitText = q;
      var ty = add("bot typing", document.createDocumentFragment()); ty.innerHTML = "<i></i><i></i><i></i>"; ty.setAttribute("aria-label", "Antwort wird gesucht …");
      setTimeout(function () {
        ty.remove();
        if (doc) { add("bot", antwort(doc, q)); return; }
        var own = eigene(q);
        if (own) { if (own.mit) own.appendChild(mitKnopf()); add("bot", own); return; }
        /* Kommt ein wichtiges Wort der Frage (z. B. „Hausschuhe“) nirgends auf der Webseite vor, lieber ehrlich absagen als etwas Falsches zeigen */
        var r = rang(q), fremd = stems0(q).filter(istFremd);
        if (fremd.length) r = [];
        /* Die Antwort muss mindestens die Hälfte der wichtigen Wörter der Frage abdecken, sonst passt sie nicht */
        var st0 = stems0(q).filter(function (w) { return w.length >= 4; });
        if (st0.length >= 2) r = r.filter(function (x) { var tx = x.f.nt + " " + x.f.nx; return st0.filter(function (w) { var wk = [w]; SYN.forEach(function (g) { if (g.some(function (s) { return w.indexOf(s) === 0 || (s.indexOf(w) === 0 && w.length >= 5 && s.length - w.length <= 2); })) wk = wk.concat(g); }); return wk.some(function (s) { return trifft(s, tx) > 0; }); }).length >= st0.length / 2; });
        if (r.length) { add("bot", antwort(r[0].f, q, r.slice(1, 3).filter(function (x) { return x.v >= r[0].v * .5; }))); return; }
        var frag = document.createDocumentFragment();
        frag.appendChild(document.createTextNode("Dazu habe ich auf unserer Webseite leider nichts gefunden. Rufen Sie uns gern an: "));
        frag.appendChild(link("0931 2789892 0", "tel:+4993127898920"));
        frag.appendChild(document.createTextNode(". Oder Sie schicken uns Ihre Frage – sie steht dann schon im Formular:"));
        frag.appendChild(mitKnopf());
        add("bot", frag);
      }, reduced ? 0 : 450);
    }
    /* Vorschläge schon beim Tippen */
    var vor = el("div", "", { class: "ask-vor", "aria-live": "polite" }); $(".ask-form", box).before(vor);
    var vt = null;
    inp.addEventListener("input", function () {
      clearTimeout(vt);
      vt = setTimeout(function () {
        vor.innerHTML = ""; var v = inp.value.trim(); if (v.length < 3) return;
        rang(v).slice(0, 3).forEach(function (x) { var b = el("button", titel(x.f), { type: "button" }); b.addEventListener("click", function () { inp.value = ""; ask(b.textContent, x.f); }); vor.appendChild(b); });
      }, 180);
    });
    $$(".sugg button", box).forEach(function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });
    $(".ask-form", box).addEventListener("submit", function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.value = ""; ask(q); });
  })();

  /* Jahreszeiten-Teilchen im Auftakt: entfernt (Design-Review 20.11.2026) */

  /* Nach-oben-Knopf: halbdurchsichtig, solange er über Text liegt (Design-Review 20.11.2026) */
  (function () {
    var b = $(".to-top"); if (!b || !document.elementsFromPoint) return;
    var q = false;
    function pruefe() {
      q = false; if (!b.classList.contains("show")) { b.classList.remove("ueber"); return; }
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, drauf = false;
      document.elementsFromPoint(x, y).some(function (el) {
        if (el === b || b.contains(el)) return false;
        if (/^(P|LI|H[1-6]|A|SPAN|B|STRONG|SMALL|TD|DT|DD|LABEL|BUTTON|FIGCAPTION)$/.test(el.tagName) && el.textContent.trim()) { drauf = true; return true; }
        return /^(SECTION|MAIN|BODY|HTML|FOOTER)$/.test(el.tagName);
      });
      b.classList.toggle("ueber", drauf);
    }
    addEventListener("scroll", function () { if (!q) { q = true; requestAnimationFrame(pruefe); } }, { passive: true });
  })();

  /* Tagesablauf zeichnet sich beim Scrollen: entfernt (Unterseiten-Prüfung 20.11.2026) – die Linie steht fest */

  /* ---------- Gleitender Fokus-Rahmen für die Tastatur ---------- */
  (function () {
    if (!CSS.supports || !CSS.supports("selector(:focus-visible)")) return;
    var ring = document.createElement("div"), cur = null; ring.className = "focus-ring"; ring.setAttribute("aria-hidden", "true"); document.body.appendChild(ring);
    function place(jump) {
      if (!cur) return; var r = cur.getBoundingClientRect(), cs = getComputedStyle(cur), rad = parseFloat(cs.borderTopLeftRadius) || 8;
      ring.classList.toggle("jump", !!jump);
      ring.style.translate = (r.left - 5) + "px " + (r.top - 5) + "px"; ring.style.width = (r.width + 10) + "px"; ring.style.height = (r.height + 10) + "px";
      ring.style.borderRadius = Math.min(rad + 5, (r.height + 10) / 2) + "px";
    }
    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (!el.matches(":focus-visible") || el.matches("input, textarea, select, [tabindex='-1']") || el.closest("dialog, .lightbox, .story-view") || el === document.body) { off(); return; }
      var first = !ring.classList.contains("on"); cur = el.closest(".faq-search, .dial-field, .ask-form, .search-head") || el; place(first || reduced); ring.classList.add("on"); root.classList.add("fring");
    });
    function off() { cur = null; ring.classList.remove("on"); root.classList.remove("fring"); }
    document.addEventListener("focusout", function (e) { if (!e.relatedTarget) off(); });
    document.addEventListener("pointerdown", off, true);
    addEventListener("scroll", function () { if (cur) place(true); }, { passive: true });
    addEventListener("resize", function () { if (cur) place(true); });
  })();

  /* ---------- Wimpel-Ladeanzeige bei langsamem Seitenwechsel ---------- */
  (function () {
    var l = document.createElement("div"); l.className = "nav-loader"; l.setAttribute("role", "status"); l.setAttribute("aria-label", "Seite wird geladen …");
    for (var li = 0; li < 5; li++) { var sp = document.createElement("span"); sp.style.setProperty("--i", li); l.appendChild(sp); }
    document.body.appendChild(l);
  })();

  /* Fotos mit Tiefe beim Scrollen: entfernt (Runde 4, 18.11.2026) – Fotos stehen ruhig */

  /* ---------- Als App auf den Startbildschirm ---------- */
  (function () {
    var deferred = null, links = $$(".js-app"); if (!links.length) return;
    addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) { links.forEach(function (l) { l.closest("li").hidden = true; }); return; }
    var dlg = null;
    function open() {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c.outcome === "accepted") toast("Als App gespeichert"); deferred = null; }); return; }
      var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (!dlg) {
        dlg = document.createElement("dialog"); dlg.className = "app-dialog"; dlg.setAttribute("aria-labelledby", "app-t");
        dlg.innerHTML = '<div><h2 id="app-t"><img src="img/apple-touch-icon.png" alt="" width="48" height="48">Als App aufs Handy</h2><p>Mit einem Symbol auf dem Startbildschirm sind Termine, Krankmelden und Kontakt nur einen Tipp entfernt.</p><ol class="app-steps"></ol><div class="btn-row"><button class="btn btn-primary" type="button" value="ok">Verstanden</button></div></div>';
        document.body.appendChild(dlg);
        $("button", dlg).addEventListener("click", function () { dlg.close(); });
        dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      }
      $(".app-steps", dlg).innerHTML = ios
        ? "<li>Unten in Safari auf das Teilen-Symbol tippen.</li><li>„Zum Home-Bildschirm“ wählen.</li><li>„Hinzufügen“ antippen – fertig.</li>"
        : "<li>Im Browser das Menü (⋮) öffnen.</li><li>„App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.</li><li>Bestätigen – fertig.</li>";
      dlg.showModal();
    }
    links.forEach(function (l) { l.addEventListener("click", open); });
  })();


  /* ---------- Mitlaufende Abschnittstitel in langen Abschnitten ---------- */
  (function () {
    var made = [];
    $$("main .section").forEach(function (sec) {
      var h = $(".section-head h2", sec), box = $(".container", sec);
      if (!h || !box || sec.offsetHeight < innerHeight * 1.6) return;
      var st = document.createElement("div"); st.className = "sticky-title"; st.setAttribute("aria-hidden", "true");
      var sp = document.createElement("span"); sp.textContent = h.textContent.replace(/\s+/g, " ").trim(); st.appendChild(sp);
      box.insertBefore(st, box.firstChild); st._h = h; made.push(st);
    });
    if (!made.length) return;
    var sub = $(".subnav"), hdr = $(".site-header");
    function top() {
      var hidden = hdr && hdr.classList.contains("hide"), t;
      var sn = $$(".subnav").filter(function (n) { return n.getClientRects().length; })[0];
      if (sn) t = (parseFloat(getComputedStyle(sn).top) || 0) + sn.offsetHeight + 6; else t = hidden ? 8 : (hdr ? hdr.offsetHeight + 6 : 8);
      made.forEach(function (st) {
        st.style.setProperty("--st-top", Math.max(8, Math.round(t)) + "px");
        /* sichtbar, sobald die eigentliche Überschrift oben verschwunden ist */
        st.classList.toggle("on", st._h.getBoundingClientRect().bottom < t);
      });
    }
    var tick = false;
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; top(); }); } }, { passive: true });
    addEventListener("resize", top); document.addEventListener("kopfwechsel", top); top();
  })();

  /* =====================================================================
     Ideenkatalog 3 – Nachtrag 76–88
     ===================================================================== */

  /* ---------- Ferienplan mit Ampel ---------- */
  $$("table.plan tbody tr[data-von]").forEach(function (tr) {
    var von = tr.getAttribute("data-von"), bis = tr.getAttribute("data-bis"), th = $("th", tr), tag = null;
    if (bis < heute) tr.classList.add("past");
    else if (von <= heute) { tr.classList.add("now"); tag = "jetzt geschlossen"; }
    else if (!$("tr.next", tr.parentNode)) {
      tr.classList.add("next");
      var n = Math.round((Date.UTC(+von.slice(0, 4), +von.slice(5, 7) - 1, +von.slice(8, 10)) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5);
      tag = n === 1 ? "morgen" : "in " + n + " Tagen";
    }
    if (tag) { var s = document.createElement("span"); s.className = "amp-tag"; s.textContent = tag; th.appendChild(s); }
  });


  /* ---------- Route mit der eigenen Karten-App ---------- */
  /* Karte: drei fertige Bilder (weiter weg, normal, näher); + und − wechseln, nichts lädt von fremden Seiten */
  $$(".karte").forEach(function (k) {
    var bilder = $$("img[data-zoom]", k), plus = $(".karte-plus", k), minus = $(".karte-minus", k), z = 17;
    if (bilder.length < 3 || !plus || !minus) return;
    var setz = function (n) {
      z = n; k.setAttribute("data-z", n);
      bilder.forEach(function (b) { b.hidden = +b.getAttribute("data-zoom") !== n; });
      plus.disabled = n >= 18; minus.disabled = n <= 16;
    };
    var vor = function () { bilder.forEach(function (b) { b.loading = "eager"; }); };
    k.addEventListener("pointerenter", vor, { once: true });
    k.addEventListener("focusin", vor, { once: true });
    plus.addEventListener("click", function () { if (z < 18) setz(z + 1); });
    minus.addEventListener("click", function () { if (z > 16) setz(z - 1); });
    setz(17);
  });
  $$(".js-route").forEach(function (a) {
    var apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
    var t = $(":scope > span", a);
    if (apple) a.href = "https://maps.apple.com/?daddr=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg";
    if (t) t.textContent = apple ? fuT(t, "route_apple", "Route mit Apple Karten") : fuT(t, "route_google", "Route mit Google Maps");
  });

  /* ---------- Ferienplan als Jahresposter drucken ---------- */
  /* ---------- Schnelle Wiederbesuche ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* ohne geht es auch */ }); });
  }

  /* ==========================================================
     Abstimmung 15.11.: Design-Kniffe, Ideen 91–109, Übergänge
     ========================================================== */
  var finePtr = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function seen(els, fn, margin) {
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { o.unobserve(e.target); fn(e.target); } }); }, { rootMargin: margin || "0px 0px -12% 0px" });
    els.forEach(function (el) { o.observe(el); });
  }

  /* Seitenwechsel G + E: alles tritt leicht zurück, die neue Seite kommt leicht nach vorn.
     Wer auf der Startseite eine Bereichskarte antippt, sieht ihr Foto zum großen Titelbild wachsen. */
  (function () {
    var KARTE = { "kinderkrippe.html": "bild-krippe", "kindergarten.html": "bild-kiga", "kinderhort.html": "bild-hort" };
    function ziel(u) { var m = /([^\/]*\.html)(?:[?#].*)?$/.exec(new URL(u, location.href).pathname); return m ? m[1] : "index.html"; }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a.lp-karte-link[href]"); if (!a) return;
      var n = KARTE[ziel(a.href)], im = $(".lp-bf img", a);
      try { sessionStorage.setItem("vt-karte", n || ""); } catch (x) {}
      if (n && im) im.style.viewTransitionName = n;
    });
    addEventListener("pageshow", function () { $$(".lp-karte-link .lp-bf img").forEach(function (im) { im.style.viewTransitionName = ""; }); });
    addEventListener("pagereveal", function (e) {
      var n = ""; try { n = sessionStorage.getItem("vt-karte") || ""; sessionStorage.removeItem("vt-karte"); } catch (x) {}
      if (!e.viewTransition || !n || KARTE[ziel(location.href)] !== n) return;
      var h = $(".page-hero-card > img"); if (!h) return;
      h.style.viewTransitionName = n;
      var weg = function () { h.style.viewTransitionName = ""; }; e.viewTransition.finished.then(weg, weg);
    });
  })();

  /* Kniff 6 – weiche Kanten an Wischreihen */
  (function () {
    var els = $$(".subnav ul, .tour-track, .table-wrap, .gal-chips");
    function upd(el) {
      var max = el.scrollWidth - el.clientWidth;
      if (max < 2) { el.classList.remove("edge-mask"); return; }
      el.classList.add("edge-mask");
      el.style.setProperty("--ml", el.scrollLeft > 2 ? "16px" : "0px");
      el.style.setProperty("--mr", el.scrollLeft < max - 2 ? "16px" : "0px");
    }
    els.forEach(function (el) { el.addEventListener("scroll", function () { upd(el); }, { passive: true }); upd(el); });
    addEventListener("resize", function () { els.forEach(upd); });
    addEventListener("load", function () { els.forEach(upd); });
  })();

  /* Kniff 7 + Übergang 32 – Symbole tauschen weich, Häkchen zeichnet sich */
  function checkSvg(size) { return svg('<path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/>', size).replace("<svg ", '<svg class="swap-in draw-check" '); }
  $$(".event .save").forEach(function (b) {
    b.addEventListener("click", function () { setTimeout(function () { var s = $(".b svg", b); if (s && b.classList.contains("on")) { s.outerHTML = checkSvg(16); } }, 0); });
  });
  $$(".event .share").forEach(function (b) {
    var ok = document.createElement("span"); ok.innerHTML = checkSvg(20).replace('class="swap-in draw-check"', 'class="ic-ok swap-in draw-check"'); b.appendChild(ok.firstChild);
    new MutationObserver(function () { var s = $(".ic-ok", b); if (b.classList.contains("done") && s) { var n = s.cloneNode(true); s.replaceWith(n); } }).observe(b, { attributes: true, attributeFilter: ["class"] });
  });
  $$('a[download], .js-saved-ics').forEach(function (a) {
    a.addEventListener("click", function () { setTimeout(function () { if (!a.classList.contains("got")) return; var s = $("svg", a); if (s) s.outerHTML = checkSvg(20); }, 0); });
  });
  if (toggle) toggle.addEventListener("click", function () { toggle.classList.add("swapping"); setTimeout(function () { toggle.classList.remove("swapping"); }, 200); });

  /* Idee 91 – Fragen nach Themen filtern */
  (function () {
    var faq = $(".faq"), input = faq && $("#faq-suche", faq); if (!input) return;
    var T = [["Essen", /verpflegung|brotzeit|essen|mittag|trink/], ["Zeiten & Ferien", /ferien|abhol|schließtag|geöffnet|uhr/], ["Eingewöhnung", /eingewöhn|sauber|windel|schlaf|kirche/], ["Alltag", /hausaufgab|konzept|gruppen|krank/]];
    var items = $$("details", faq), on = null;
    T = T.filter(function (t) { return items.filter(function (d) { return t[1].test(d.textContent.toLowerCase()); }).length >= 1; });
    if (T.length < 2) return;
    var box = document.createElement("div"); box.className = "faq-topics reveal visible"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Fragen nach Thema");
    box.innerHTML = '<button type="button" aria-pressed="true">Alle</button>' + T.map(function (t, i) { return '<button type="button" aria-pressed="false" data-t="' + i + '">' + t[0] + "</button>"; }).join("");
    $(".faq-search", faq).after(box);
    function apply() {
      var before = new Map(); items.forEach(function (d) { if (!d.hidden) before.set(d, d.getBoundingClientRect()); });
      input.dispatchEvent(new Event("input"));
      var n = 0;
      items.forEach(function (d) { if (on && !on[1].test(d.textContent.toLowerCase())) d.hidden = true; if (!d.hidden) n++; });
      $(".faq-empty", faq).hidden = n > 0;
      $(".faq-count", faq).textContent = on || input.value.trim() ? n + (n === 1 ? " Frage" : " Fragen") : "";
      if (reduced) return;
      items.forEach(function (d) {
        if (d.hidden) return; var a = before.get(d), b = d.getBoundingClientRect();
        if (!a) d.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 250, easing: EASE_OUT });
        else if (Math.abs(a.top - b.top) > 1) d.animate([{ transform: "translateY(" + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 300, easing: EASE_OUT });
      });
    }
    $$("button", box).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        on = b.dataset.t ? T[+b.dataset.t] : null; apply(); setParam("thema", on ? on[0].toLowerCase().split(" ")[0] : null);
      });
    });
    var wantT = getParam("thema");
    if (wantT) $$("button", box).forEach(function (b) { if (b.dataset.t && T[+b.dataset.t][0].toLowerCase().indexOf(wantT) === 0) b.click(); });
    input.addEventListener("input", function (e) { if (e.isTrusted && on) setTimeout(function () { items.forEach(function (d) { if (!on[1].test(d.textContent.toLowerCase())) d.hidden = true; }); }, 0); });
  })();

  /* Bereichskarten neigen sich sanft zur Maus (höchstens 2,5°), ein weicher Lichtschein folgt – Wunsch 12.12.2026.
     Nur mit Maus, nicht bei „Bewegung reduzieren“ oder Ruhig-Schalter. */
  (function () {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var MAX = 2.5, ZURUECK = "transform .5s cubic-bezier(.23, 1, .32, 1)", MIT = "transform .12s linear";
    $$(".lp-karte-link").forEach(function (k) {
      var l = document.createElement("span"); l.className = "lp-licht"; l.setAttribute("aria-hidden", "true"); k.appendChild(l);
      var basis = null, t = null;
      function ruhig() { return reduced || root.classList.contains("calm"); }
      k.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse" || ruhig()) return;
        if (basis === null) basis = getComputedStyle(k).transition;
        clearTimeout(t);
        var r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        k.style.transition = MIT + ", " + basis;
        k.style.transform = "perspective(900px) rotateX(" + (-y * MAX * 2).toFixed(2) + "deg) rotateY(" + (x * MAX * 2).toFixed(2) + "deg)";
        k.style.setProperty("--lx", ((x + .5) * 100).toFixed(1) + "%"); k.style.setProperty("--ly", ((y + .5) * 100).toFixed(1) + "%");
        k.classList.add("leuchtet");
      });
      k.addEventListener("pointerleave", function () {
        if (basis === null) return;
        k.classList.toggle("leuchtet", false); k.style.transition = ZURUECK + ", " + basis; k.style.transform = "";
        clearTimeout(t); t = setTimeout(function () { k.style.transition = ""; }, 520);
      });
    });
  })();

  /* Idee 97 – Hinweis ohne Internet */
  (function () {
    var n = document.createElement("div"); n.className = "offline-note"; n.setAttribute("role", "status"); n.innerHTML = "<i></i><span></span>"; document.body.appendChild(n);
    var t = null;
    function show(txt, back) { clearTimeout(t); $("span", n).textContent = txt; n.classList.toggle("back", !!back); n.classList.add("show"); if (back) t = setTimeout(function () { n.classList.remove("show"); }, 2500); }
    addEventListener("offline", function () { show("Kein Internet – Sie sehen die zuletzt gespeicherte Fassung."); });
    addEventListener("online", function () { show("Wieder verbunden", true); });
    if (navigator.onLine === false) show("Kein Internet – Sie sehen die zuletzt gespeicherte Fassung.");
  })();

  /* „Auch bei uns im Haus“: Altersaufkleber ploppen einmal beim Erscheinen */
  if (!reduced && !root.classList.contains("calm")) seen($$(".auch-karten"), function (k) { k.classList.add("k-pop"); });

  /* „Das zeichnet uns aus“: weitere Punkte auf Wunsch */
  $$(".fx-more").forEach(function (b) {
    var g = b.previousElementSibling; b.hidden = false;
    b.addEventListener("click", function () { g.classList.add("all"); b.remove(); var f = $(".fx", g); if (f) f.setAttribute("tabindex", "-1"), f.focus({ preventScroll: true }); });
  });

  /* Idee 107 – Schwung unter der Unterschrift */
  seen($$(".sig-swash"), function (el) { el.classList.add("go"); });

  /* Idee 109 – im Bereichsmenü blättern die Fotos */
  (function () {
    if (reduced) return;
    var t = null, cur = null;
    function stop() { clearInterval(t); t = null; if (cur) $$(".mv-x", cur).forEach(function (x) { x.classList.remove("on"); }); cur = null; }
    function start(fig) {
      if (cur === fig) return; stop(); cur = fig;
      var xs = $$(".mv-x", fig), i = -1; if (!xs.length) return;
      t = setInterval(function () { xs.forEach(function (x) { x.classList.remove("on"); }); i = (i + 1) % (xs.length + 1); if (i < xs.length) xs[i].classList.add("on"); }, 1800);
    }
    $$(".mega-col").forEach(function (col) {
      var k = (/c-(\w+)/.exec(col.className) || [])[1]; if (!k) return;
      col.addEventListener("mouseenter", function () { var f = $(".mega-visual .v-" + k); if (f) start(f); });
    });
    $$(".mega").forEach(function (m) { m.addEventListener("mouseleave", stop); });
  })();

  /* Übergang 16 – Inhalt gleitet in die Richtung des Reiters */
  (function () {
    $$(".abo-tabs").forEach(function (tl) {
      var tabs = $$('[role="tab"]', tl), last = null;
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { slideTo(i); });
        t.addEventListener("keydown", function () { setTimeout(function () { slideTo(tabs.indexOf($('[aria-selected="true"]', tl))); }, 0); });
      });
      function slideTo(i) {
        if (last === null) last = tabs.indexOf($('[aria-selected="true"]', tl));
        if (i === last || reduced) { last = i; return; }
        var p = document.getElementById(tabs[i].getAttribute("aria-controls"));
        p.classList.remove("slide-from-r", "slide-from-l"); void p.offsetWidth; p.classList.add(i > last ? "slide-from-r" : "slide-from-l"); last = i;
      }
    });
    var vs = $(".view-switch");
    if (vs) $$("button", vs).forEach(function (b, i) {
      b.addEventListener("click", function () {
        if (reduced) return;
        setTimeout(function () { var hs = vs.closest("section") || document, p = i === 0 ? $(".event-list", hs) : $(".month-cal", hs); if (!p || p.hidden) return; p.classList.remove("slide-from-r", "slide-from-l"); void p.offsetWidth; p.classList.add(i ? "slide-from-r" : "slide-from-l"); }, 0);
      });
    });
  })();

  /* Übergang 17 – Fenster wächst aus dem Knopf */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".js-app"); if (!b) return;
    setTimeout(function () { var d = $(".app-dialog"); if (!d) return; var r = b.getBoundingClientRect(), q = d.getBoundingClientRect(); d.style.setProperty("--from", Math.round(r.left + r.width / 2 - q.left) + "px " + Math.round(r.top + r.height / 2 - q.top) + "px"); }, 0);
  }, true);

  /* Übergang 19 – Bereichskopf: Bilder wechseln mit langsamer Kamerafahrt */
  (function () {
    var card = $(".page-hero:not(.simple) .page-hero-card"), main = card && $(":scope > img", card);
    var pics = $$("#rundgang .tour-item img").slice(0, 4);
    if (!main || pics.length < 2 || reduced) return;
    var layers = pics.map(function (p) { var im = document.createElement("img"); im.className = "kb"; im.alt = ""; im.setAttribute("aria-hidden", "true"); im.decoding = "async"; im.dataset.src = p.currentSrc || p.src; im.dataset.srcset = p.getAttribute("srcset") || ""; im.sizes = "100vw"; main.after(im); return im; });
    var i = -1, t = null;
    main.classList.add("cam");
    function next() {
      var nx = (i + 1) % layers.length, im = layers[nx];
      if (!im.src) { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; }
      function go() { layers.forEach(function (l) { l.classList.remove("on"); }); void im.offsetWidth; im.classList.add("on"); i = nx; }
      if (im.complete && im.naturalWidth) go(); else im.addEventListener("load", go, { once: true });
    }
    var paused = false, pb = document.createElement("button");
    pb.type = "button"; pb.className = "kb-pause"; pb.setAttribute("aria-pressed", "false"); pb.setAttribute("aria-label", "Bildwechsel anhalten");
    pb.innerHTML = '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.6A1 1 0 0 0 8 5.5z"/></svg>';
    card.appendChild(pb);
    pb.addEventListener("click", function () { paused = !paused; pb.setAttribute("aria-pressed", paused); pb.setAttribute("aria-label", paused ? "Bildwechsel fortsetzen" : "Bildwechsel anhalten"); card.classList.toggle("kb-off", paused); run(!paused); });
    function run(on) { clearInterval(t); t = on && !paused ? setInterval(next, 6500) : null; }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { run(es[0].isIntersecting && !document.hidden); }).observe(card);
    document.addEventListener("visibilitychange", function () { run(!document.hidden && card.getBoundingClientRect().bottom > 0); });
  })();

  /* Übergang 25 – kurze Texte steigen Zeile für Zeile auf */
  (function () {
    var ps = $$(".section-head > p"); if (!ps.length || reduced) return;
    seen(ps, function (p) {
      var html = p.innerHTML, words = p.textContent.trim().split(/\s+/);
      if (p.children.length) return;
      p.innerHTML = words.map(function (w) { return "<span class=\"w\">" + w.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</span>"; }).join(" ");
      var lines = [], top = null;
      $$(".w", p).forEach(function (s) { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
      p.innerHTML = lines.map(function (l) { return '<span class="ln"><span>' + l.join(" ").replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</span></span>"; }).join("");
      $$(".ln > span", p).forEach(function (sp, n) { sp.style.setProperty("--n", n); });
      setTimeout(function () { p.innerHTML = html; }, 600 + lines.length * 60);
    }, "0px 0px -10% 0px");
  })();

  /* Übergang 35 – Strich wandert im Menü mit */
  (function () {
    var ul = $(".main-nav > ul"), hi = $(".header-inner"); if (!ul || !hi || !finePtr) return;
    var line = document.createElement("span"); line.className = "nav-line"; line.setAttribute("aria-hidden", "true"); hi.appendChild(line);
    function to(el) {
      if (!el || innerWidth <= 1180) { line.style.opacity = 0; return; }
      var r = el.getBoundingClientRect(), u = hi.getBoundingClientRect(), pad = 16;
      line.style.top = (r.bottom - u.top - 6) + "px"; line.style.bottom = "auto";
      line.style.scale = (r.width - pad * 2) + " 1"; line.style.translate = (r.left - u.left + pad) + "px 0"; line.style.opacity = 1;
    }
    $$(":scope > li > a:not(.nav-cta), :scope > li > .drop-toggle", ul).forEach(function (a) { a.addEventListener("mouseenter", function () { to(a); }); });
    ul.addEventListener("mouseleave", function () { line.style.opacity = 0; });
  })();

  /* Kopfleiste schaltet einmal sanft um, sobald man ein Stück gescrollt hat (kein stufenloses Mitlaufen) */
  (function () {
    if (!header) return; var raf = 0, fest = null;
    function upd() { raf = 0; var f = scrollY > 24; if (f === fest) return; fest = f; header.style.setProperty("--hp", f ? "1" : "0"); }
    addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  })();

  /* Fehlerseite: „Meinten Sie …?“ – vertippte Adresse (z. B. /kontackt) mit unseren Seiten und Kurzadressen vergleichen */
  (function () {
    var card = $(".e404-card"), row = card && $(".btn-row", card); if (!row) return;
    var teile = location.pathname.toLowerCase().split("/").filter(Boolean);
    var w = normDe(decodeURIComponent(teile.pop() || "").replace(/\.(html?|php)$/, "")).replace(/ /g, "");
    if (!w || w === "404") return;
    var ZIELE = [
      ["kontakt", "Kontakt", "kontakt.html"], ["krank", "Kind krankmelden", "kontakt.html#krank"], ["krankmelden", "Kind krankmelden", "kontakt.html#krank"],
      ["krankmeldung", "Kind krankmelden", "kontakt.html#krank"], ["platz", "Platz anfragen", "kontakt.html#platz"], ["anmeldung", "Platz anfragen", "kontakt.html#platz"],
      ["kinderkrippe", "Kinderkrippe", "kinderkrippe.html"], ["krippe", "Kinderkrippe", "kinderkrippe.html"],
      ["kindergarten", "Kindergarten", "kindergarten.html"], ["kiga", "Kindergarten", "kindergarten.html"],
      ["kinderhort", "Kinderhort", "kinderhort.html"], ["hort", "Kinderhort", "kinderhort.html"],
      ["aktuelles", "Aktuelles", "aktuelles.html"], ["termine", "Termine", "aktuelles.html#termine"],
      ["ferien", "Ferienplan", "aktuelles.html#ferienplan"], ["ferienplan", "Ferienplan", "aktuelles.html#ferienplan"], ["schliesstage", "Ferienplan", "aktuelles.html#ferienplan"],
      ["speiseplan", "Speiseplan", "aktuelles.html#speiseplan"], ["essen", "Speiseplan", "aktuelles.html#speiseplan"],
      ["downloads", "Downloads", "downloads.html"], ["formulare", "Downloads", "downloads.html"],
      ["neubeiuns", "Neu bei uns", "neu-bei-uns.html"], ["leichtesprache", "Leichte Sprache", "leichte-sprache.html"], ["sprachen", "Sprachen", "sprachen.html"],
      ["impressum", "Impressum", "impressum.html"], ["datenschutz", "Datenschutz", "datenschutz.html"], ["startseite", "Startseite", "index.html"],
      ["jobs", "Arbeiten bei uns", "kontakt.html#arbeiten"], ["arbeiten", "Arbeiten bei uns", "kontakt.html#arbeiten"], ["stellen", "Arbeiten bei uns", "kontakt.html#arbeiten"], ["bewerbung", "Arbeiten bei uns", "kontakt.html#arbeiten"], ["karriere", "Arbeiten bei uns", "kontakt.html#arbeiten"], ["briefe", "Elternbriefe", "aktuelles.html#elternbrief"], ["elternbrief", "Elternbriefe", "aktuelles.html#elternbrief"], ["elternbriefe", "Elternbriefe", "aktuelles.html#elternbrief"]
    ];
    var treffer = null;
    [function (k) { return w === k; }, function (k) { return nah(w, k); }, function (k) { return k.length >= 4 && w.indexOf(k) === 0; }].some(function (f) {
      ZIELE.some(function (z) { if (f(z[0])) { treffer = z; return true; } return false; }); return !!treffer;
    });
    if (!treffer) return;
    var p = document.createElement("p"); p.className = "e404-meinten";
    p.innerHTML = 'Meinten Sie: <a class="btn btn-primary" href="' + treffer[2] + '">' + escH(treffer[1]) + "</a>";
    row.parentNode.insertBefore(p, row);
  })();

  /* Fehlerseite: heruntergefallenen Wimpel antippen, dann hängt er wieder (ohne Bewegung) */
  (function () {
    var g = $(".e404-wimpel"), l = document.getElementById("e404-luecke"); if (!g || !l) return;
    g.addEventListener("click", function () {
      /* ohne Bewegung: der Wimpel hängt einfach wieder an seinem Platz */
      g.hidden = true; l.classList.remove("fehlt");
    });
  })();

  /* Übergang 51 – Linie zeichnet sich unter Abschnittsköpfen */
  seen($$(".section-head"), function (el) { el.classList.add("drawn"); });

  /* Übergang 52 – Fotos des Rundgangs erscheinen als Welle */
  (function () {
    var tr = $$(".tour-track"); if (reduced) return;
    tr.forEach(function (t) { t.classList.add("wave-wait"); $$(".tour-item", t).forEach(function (it, i) { it.style.setProperty("--w", Math.min(i, 6)); }); });
    seen(tr, function (t) { t.classList.add("wave-go"); requestAnimationFrame(function () { t.classList.remove("wave-wait"); }); setTimeout(function () { t.classList.remove("wave-go"); }, 1200); }, "0px 0px -15% 0px");
  })();

  /* Übergang 53 – Seitentitel erscheint klein in der Leiste.
     Immer den Titel der gerade sichtbaren Seite nehmen (die Vorschau hat alle Seiten in einer Datei). */
  (function () {
    var brand = $(".brand"); if (!brand || !header) return;
    var t = document.createElement("span"); t.className = "b-page"; t.setAttribute("aria-hidden", "true"); brand.appendChild(t);
    var raf = 0;
    function upd() {
      raf = 0;
      var h = $$(".page-hero h1").filter(function (x) { return x.offsetParent !== null; })[0];
      var on = false;
      if (h) { var r = h.getBoundingClientRect(); on = r.height > 0 && r.bottom < 80; if (on && t.textContent !== h.textContent.trim()) t.textContent = h.textContent.trim(); }
      header.classList.toggle("show-page", on);
    }
    function later() { if (!raf) raf = requestAnimationFrame(upd); }
    addEventListener("scroll", later, { passive: true });
    addEventListener("hashchange", function () { header.classList.remove("show-page"); setTimeout(upd, 50); });
    addEventListener("resize", later);
    upd();
  })();

  /* Übergang 58 – Platzhalter atmen, wenn ein Bild länger als 1 s braucht */
  (function () {
    if (reduced) return;
    seen($$("img[loading=lazy]"), function (im) {
      if (im.complete && im.naturalWidth) return;
      var t = setTimeout(function () { if (!im.complete) im.classList.add("wait"); }, 1000);
      im.addEventListener("load", function () { clearTimeout(t); if (im.classList.contains("wait")) { im.classList.remove("wait"); im.classList.add("arrived"); } }, { once: true });
    }, "0px");
  })();

  /* ==========================================================
     Ideenkatalog 4 – Ja-Ideen (16.11.)
     ========================================================== */

  /* 3 Kurzbefehl „Kind krankmelden“: Abschnitt öffnen und zeigen */
  (function () { var k = $("#krankmelden");
    /* alte Links „…#krankmelden“ (Startseite, App-Verknüpfung) führen jetzt zur Kontaktseite */
    if (!k) { if (location.hash === "#krankmelden") location.replace("kontakt.html#krank"); return; }
    function go() { if (location.hash === "#krankmelden") { k.open = true; k.scrollIntoView({ block: "center" }); $("summary", k).focus({ preventScroll: true }); } }
    go(); addEventListener("hashchange", go);
    /* Link „Kind krankmelden“ im Startbereich: auch beim zweiten Klick (Sprungmarke schon gesetzt) aufklappen */
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest(".hero-krank"); if (a) k.open = true; }); })();

  /* 4 Neu seit Ihrem letzten Besuch (nur im eigenen Browser) */
  (function () {
    var ref = null; try { ref = sessionStorage.getItem("besuch-ref"); } catch (e) {}
    if (ref === null) { ref = store("besuch") || ""; try { sessionStorage.setItem("besuch-ref", ref); } catch (e) {} }
    store("besuch", heute);
    if (!ref) return;   /* erster Besuch: nichts ist „neu“ */
    $$("[data-neu]").forEach(function (el) {
      if (el.getAttribute("data-neu") <= ref) return;
      el.classList.add("is-new");
      var t = el.matches(".event") ? $("strong", el) : $(".brief-t", el);
      if (t && !$(".new-tag", t)) { var s = document.createElement("span"); s.className = "new-tag"; s.textContent = "neu"; t.appendChild(s); }
    });
  })();

  /* 5 Hinweise verschwinden am Tag danach */
  $$(".hint[data-tag]").forEach(function (h) { if (h.getAttribute("data-tag") < heute) h.hidden = true; });

  /* 9 Ruhige Ansicht: Bewegung aus (gemerkt im eigenen Browser) */
  (function () {
    var calm = store("ruhig") === "1";
    if (calm) reduced = true;
    $$(".js-calm").forEach(function (b) {
      b.setAttribute("aria-checked", calm);
      var bt = $(".fs-t", b) || b; bt.textContent = calm && !$(".schalter", b) ? fuT(bt, "bew_an", "Bewegung an") : fuT(bt, "bew_aus", "Bewegung aus");
      b.addEventListener("click", function () {
        calm = !calm; store("ruhig", calm ? "1" : null); root.classList.toggle("calm", calm); reduced = calm || matchMedia("(prefers-reduced-motion: reduce)").matches;
        $$(".js-calm").forEach(function (x) { x.setAttribute("aria-checked", calm); var xt = $(".fs-t", x) || x; xt.textContent = calm && !$(".schalter", x) ? fuT(xt, "bew_an", "Bewegung an") : fuT(xt, "bew_aus", "Bewegung aus"); });
        toast(calm ? "Bewegung ausgeschaltet" : "Bewegung eingeschaltet", 0, 0, "ruhig");
      });
    });
    /* Milchglas der Kopfleiste: außerhalb des Seitenwechsels ohne Übergangsnamen, sonst zeichnet der Browser nichts weich */
    var glas = function () { setTimeout(function () { root.classList.add("glas-da"); }, 1000); };
    if (document.prerendering) document.addEventListener("prerenderingchange", glas, { once: true }); else glas();
    addEventListener("pageswap", function () { root.classList.remove("glas-da"); });
    addEventListener("pageshow", function (e) { if (e.persisted) glas(); });
    addEventListener("pageswap", function (e) { var v = e.viewTransition; if (!v) return; [v.ready, v.finished, v.updateCallbackDone].forEach(function (pr) { if (pr) pr.catch(function () {}); }); });
    addEventListener("pagereveal", function (e) { var v = e.viewTransition; if (!v) return; var leer = function () {}; [v.ready, v.finished, v.updateCallbackDone].forEach(function (pr) { if (pr) pr.catch(leer); }); if (root.classList.contains("calm")) v.skipTransition(); });
  })();

  /* 9b Dunkelmodus: per Knopf, gemerkt im eigenen Browser */
  (function () {
    var meta = $('meta[name="theme-color"]'), hell = meta && meta.getAttribute("content");
    var zeig = function (an) {
      if (meta) meta.setAttribute("content", an ? "#3E5156" : hell);
      $$(".js-dunkel").forEach(function (x) {
        x.setAttribute("aria-pressed", an);
        var t = $(".fs-t", x); if (t) t.textContent = an && !$(".schalter", x) ? fuT(t, "hell", "Hellmodus") : fuT(t, "dunkel", "Dunkelmodus");
        if (!t) x.setAttribute("aria-label", an ? "Hellmodus" : "Dunkelmodus");
      });
    };
    zeig(root.classList.contains("dunkel"));
    /* dunkel.css ist anfangs nur für dunkle Handy-Einstellung eingeschaltet (schnellerer Aufbau); beim Umschalten voll einschalten */
    function dunkelCss(an) { var l = document.getElementById("dunkel-css"); if (an && l) l.media = "all"; }
    /* Ohne eigene Wahl folgt die Seite der Handy-Einstellung, auch wenn diese sich abends umstellt */
    try {
      var sys = matchMedia("(prefers-color-scheme: dark)");
      var folge = function () { if (store("dunkel") === null) { dunkelCss(sys.matches); root.classList.toggle("dunkel", sys.matches); zeig(sys.matches); } };
      if (sys.addEventListener) sys.addEventListener("change", folge);
    } catch (e) { /* alter Browser */ }
    $$(".js-dunkel").forEach(function (b) {
      b.addEventListener("click", function () {
        var an = !root.classList.contains("dunkel");
        var wechsel = function () {
          dunkelCss(an); root.classList.toggle("dunkel", an); store("dunkel", an ? "1" : "0"); zeig(an);
          /* Mond bzw. Sonne dreht sich beim Erscheinen kurz ein */
          if (!reduced) $$(".js-dunkel").forEach(function (x) { x.classList.remove("dreht"); void x.offsetWidth; x.classList.add("dreht"); setTimeout(function () { x.classList.remove("dreht"); }, 400); });
        };
        /* Weiches Überblenden der ganzen Seite (selten und gewollt); bei „Bewegung aus“ sofort */
        if (!reduced && document.startViewTransition) {
          /* Läuft der Wechsel noch, wird er beendet und sofort umgeschaltet */
          if (root._thema) { root._thema.skipTransition(); wechsel(); }
          else {
            /* Das neue Bild breitet sich als Kreis vom angetippten Knopf aus */
            var q = b.getBoundingClientRect(), kx = q.left + q.width / 2, ky = q.top + q.height / 2;
            root.style.setProperty("--kreis-x", kx + "px"); root.style.setProperty("--kreis-y", ky + "px");
            root.style.setProperty("--kreis-r", Math.ceil(Math.hypot(Math.max(kx, innerWidth - kx), Math.max(ky, innerHeight - ky))) + "px");
            root.classList.add("thema-wechsel", "thema-kreis");
            var vt = root._thema = document.startViewTransition(wechsel), leer = function () {};
            var weg = function () { root._thema = null; root.classList.remove("thema-wechsel", "thema-kreis"); };
            vt.ready.catch(leer); vt.finished.then(weg, weg);
          }
        } else wechsel();
        toast(an ? "Dunkelmodus eingeschaltet" : "Hellmodus eingeschaltet", 0, 0, "dunkel");
      });
    });
  })();

  /* 6 Termin zur Seite wischen = merken (nur Touch) */
  (function () {
    if (!matchMedia("(pointer: coarse)").matches) return;
    $$(".event-list").forEach(function (ul) {
      var under = document.createElement("span"); under.className = "swipe-under"; under.setAttribute("aria-hidden", "true"); ul.appendChild(under);
      $$(".event", ul).forEach(function (li) {
        var x0 = null, y0 = null, dx = 0, lock = null;
        li.addEventListener("pointerdown", function (e) { if (e.pointerType !== "touch" || e.target.closest("button, a")) return; x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; });
        li.addEventListener("pointermove", function (e) {
          if (x0 === null) return; var mx = e.clientX - x0, my = e.clientY - y0;
          if (lock === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) lock = Math.abs(mx) > Math.abs(my) && mx > 0 ? "x" : "y";
          if (lock !== "x") return;
          if (!li.classList.contains("swiping")) { li.classList.add("swiping"); try { li.setPointerCapture(e.pointerId); } catch (x) {}
            var on = $(".save", li).classList.contains("on"); under.textContent = on ? "Nicht mehr merken" : "Merken";
            under.style.top = li.offsetTop + "px"; under.style.height = li.offsetHeight + "px"; under.classList.add("show"); }
          dx = Math.max(0, mx); var w = li.offsetWidth, x = dx > w * .6 ? w * .6 + rubber(dx - w * .6, 40) : dx;
          li.style.translate = x + "px 0"; under.classList.toggle("ready", dx > w * .4);
        });
        function end() {
          if (x0 === null) return; x0 = null;
          if (li.classList.contains("swiping")) {
            li.classList.remove("swiping"); li.style.transition = "translate .3s " + EASE_OUT; li.style.translate = "0 0";
            setTimeout(function () { li.style.transition = ""; under.classList.remove("show", "ready"); }, 300);
            if (dx > li.offsetWidth * .4) $(".save", li).click();
          }
        }
        li.addEventListener("pointerup", end); li.addEventListener("pointercancel", end);
      });
    });
  })();

  /* 37 Spürbares Merken: kurzes Vibrieren beim Merken (Android) */
  $$(".event .save").forEach(function (b) { b.addEventListener("click", function () { if (b.classList.contains("on") && navigator.vibrate && !reduced) { try { navigator.vibrate(10); } catch (e) {} } }); });

  /* 22 Merkliste als Blatt von unten */
  (function () {
    var btns = $$(".js-saved-sheet"); if (!btns.length) return;
    var dlg = document.createElement("dialog"); dlg.className = "saved-sheet"; dlg.setAttribute("aria-labelledby", "ss-t");
    dlg.innerHTML = '<div class="ss-grip" aria-hidden="true"></div><h2 id="ss-t" tabindex="-1" autofocus>Gemerkte Termine</h2><ul class="ss-list"></ul><p class="ss-empty" hidden>Noch nichts gemerkt.</p><div class="btn-row"><button class="btn btn-primary ss-ics" type="button">' + svg(ICON.calendar, 20) + ' Alle in den Kalender</button><button class="btn btn-ghost ss-close" type="button">Schließen</button></div>';
    document.body.appendChild(dlg);
    var src = null;
    function fill() {
      var list = savedList(), ul = $(".ss-list", dlg), seen = {}; ul.innerHTML = "";
      $$(".event[data-von]", src).forEach(function (li) {
        var k = $(".save", li).getAttribute("data-key"); if (list.indexOf(k) < 0 || seen[k]) return; seen[k] = 1;
        var row = document.createElement("li"), t = document.createElement("span"), d = document.createElement("small"), x = document.createElement("button");
        t.textContent = li.getAttribute("data-titel");
        var von = li.getAttribute("data-von"), bis = li.getAttribute("data-ende") || von;
        d.textContent = fmtLong(parse(von)) + (bis !== von ? " bis " + fmtLong(parse(bis)) : "");
        x.type = "button"; x.className = "ss-del"; x.setAttribute("aria-label", li.getAttribute("data-titel") + " nicht mehr merken"); x.innerHTML = svg(ICON.x, 18);
        x.addEventListener("click", function () {
          $(".save", li).click();
          var fertig = function () { row.remove(); if (!$("li", ul)) $(".ss-empty", dlg).hidden = false; };
          if (reduced) { fertig(); return; }
          row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
          row.animate([{ paddingTop: getComputedStyle(row).paddingTop, paddingBottom: getComputedStyle(row).paddingBottom }, { paddingTop: "0px", paddingBottom: "0px" }], { duration: 200, easing: EASE_OUT, fill: "forwards" });
          hoehe(row, row.offsetHeight, 0, 200, EASE_OUT, fertig);
        });
        var tx = document.createElement("div"); tx.append(t, d); row.append(tx, x); ul.appendChild(row);
      });
      $(".ss-empty", dlg).hidden = !!$("li", ul);
    }
    function close() { dlg.classList.add("closing"); setTimeout(function () { dlg.classList.remove("closing"); dlg.close(); }, reduced ? 0 : 200); }
    btns.forEach(function (b) { b.addEventListener("click", function () { src = b.closest("section") || document; fill(); dlg.showModal(); }); });
    $(".ss-close", dlg).addEventListener("click", close);
    $(".ss-ics", dlg).addEventListener("click", function () { var s = $(".js-saved-ics", src); if (s) s.click(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    /* nach unten ziehen schließt */
    var y0 = null;
    dlg.addEventListener("pointerdown", function (e) { if (!e.target.closest(".ss-grip, h2")) return; y0 = e.clientY; dlg.style.transition = "none"; dlg.setPointerCapture(e.pointerId); });
    dlg.addEventListener("pointermove", function (e) { if (y0 === null) return; var dy = e.clientY - y0; dlg.style.translate = "0 " + (dy > 0 ? dy : -rubber(-dy, 20)) + "px"; });
    function up(e) { if (y0 === null) return; var dy = e.clientY - y0; y0 = null; dlg.style.transition = ""; dlg.style.translate = ""; if (dy > 80) close(); }
    dlg.addEventListener("pointerup", up); dlg.addEventListener("pointercancel", up);
  })();

  /* 23 „Was passiert jetzt?“ nach Platz anfragen / Kennenlernen */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (!a) return;
    var h = decodeURIComponent(a.getAttribute("href")); if (!/Platzanfrage|Kennenlernen/.test(h)) return;
    var box = a.parentNode.querySelector(".next-steps"); if (box) return;
    box = document.createElement("div"); box.className = "next-steps"; box.setAttribute("role", "status");
    box.innerHTML = "<b>So geht es weiter</b><ol><li>Ihr E-Mail-Programm öffnet die vorbereitete Nachricht.</li><li>Sie ergänzen die Angaben und senden sie ab.</li><li>Wir melden uns bei Ihnen.</li></ol>";
    a.after(box);
  });

  /* 24 Kurz gefragt: morgen, nächste Woche, nächste Ferien */
  $$(".status-ask").forEach(function (box) {
    var out = $(".status-a", box);
    function day(d) { return TAGE[d.getDay()]; }
    $$("button", box).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var now = new Date(), q = b.dataset.q, t;
        if (q === "morgen") { var m = new Date(now); m.setDate(m.getDate() + 1); var r = closedReason(m); t = r ? "Nein, morgen (" + day(m) + ") ist geschlossen – " + r + "." : "Ja, morgen (" + day(m) + ") haben wir ganz normal geöffnet."; }
        else if (q === "woche") {
          var mo = new Date(now); mo.setDate(mo.getDate() + ((8 - mo.getDay()) % 7 || 7)); var zu = [];
          for (var i = 0; i < 5; i++) { var x = new Date(mo); x.setDate(mo.getDate() + i); var rr = closedReason(x); if (rr) zu.push(day(x) + " (" + rr + ")"); }
          t = zu.length ? "Nächste Woche geschlossen: " + zu.join(", ") + "." : "Ja, die ganze nächste Woche (ab " + fmt(mo) + ") ist offen.";
        } else {
          var nx = (K && K.schliesszeiten || []).filter(function (z) { return z.bis >= heute; })[0];
          t = nx ? (nx.von <= heute ? "Gerade ist Schließzeit (" + nx.name + ") bis " + fmt(parse(nx.bis)) + "." : nx.name + ": geschlossen " + (nx.von === nx.bis ? "am " + fmt(parse(nx.von)) : "vom " + fmt(parse(nx.von)) + " bis " + fmt(parse(nx.bis))) + ".") : "Der nächste Ferienplan folgt in Kürze.";
        }
        var von = out.offsetHeight; out.textContent = t;
        if (!reduced && out.animate) {
          hoehe(out, von, out.offsetHeight, 220, EASE_OUT);
          out.animate([{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }], { duration: 200, easing: EASE_OUT });
        }
      });
    });
  });




  /* ---------- Weiches Auf- und Zuklappen (Krankmelden, Formular-Lotse, Elternbriefe, Fragen) ----------
     Läuft per Skript, damit es auch in Safari geht. Ohne Skript oder mit „Bewegung reduzieren“ klappen die Kästen wie gewohnt sofort. */
  function sanft(d, o) {
    var s = $("summary", d); if (!s || d.dataset.sanft) return; d.dataset.sanft = "1";
    var inner = Array.prototype.filter.call(d.children, function (c) { return c.tagName !== "SUMMARY"; }), lauf = null, zu = false;
    var g = d.getAttribute("name"); if (g) { d.removeAttribute("name"); d.dataset.gruppe = g; }
    function fade(keys, opt) { inner.forEach(function (c) { c.getAnimations().forEach(function (a) { a.cancel(); }); c.animate(keys, opt); }); }
    function fahre(bis, fertig) {
      var von = d.getBoundingClientRect().height;
      if (lauf) { lauf.onfinish = null; lauf.cancel(); }
      d.style.overflow = "hidden";
      lauf = d.animate([{ height: von + "px" }, { height: bis + "px" }], { duration: o.zu || o.ms, easing: o.ease });
      lauf.onfinish = function () { lauf = null; d.style.overflow = ""; if (fertig) fertig(); };
    }
    d.sanftAuf = function () {
      var von = d.getBoundingClientRect().height; zu = false; d.classList.remove("schliesst");
      if (lauf) { lauf.onfinish = null; lauf.cancel(); }
      d.open = true; var bis = d.getBoundingClientRect().height;
      d.style.height = von + "px"; void d.offsetHeight; d.style.height = "";
      fade([{ opacity: 0 }, { opacity: 1 }], { duration: o.ms * .75, delay: o.ms * (o.spaet || .15), easing: EASE_OUT, fill: "backwards" });
      d.style.overflow = "hidden";
      lauf = d.animate([{ height: von + "px" }, { height: bis + "px" }], { duration: o.ms, easing: o.ease });
      lauf.onfinish = function () { lauf = null; d.style.overflow = ""; };
    };
    d.sanftZu = function () {
      zu = true; d.classList.add("schliesst");
      fade([{ opacity: 1 }, { opacity: 0 }], { duration: (o.zu || o.ms) * (o.ausblenden || .5), easing: EASE_OUT, fill: "forwards" });
      fahre(s.getBoundingClientRect().height + (d.offsetHeight - d.clientHeight), function () {
        zu = false; d.open = false; d.classList.remove("schliesst"); inner.forEach(function (c) { c.getAnimations().forEach(function (a) { a.cancel(); }); });
      });
    };
    s.addEventListener("click", function (e) {
      if (reduced) return;
      e.preventDefault();
      if (d.open && !zu) { d.sanftZu(); return; }
      if (d.dataset.gruppe) $$('details[data-gruppe="' + d.dataset.gruppe + '"]').forEach(function (x) { if (x !== d && x.open && x.sanftZu) x.sanftZu(); });
      d.sanftAuf();
    });
  }
  var EIO = EIO_;
  $$(".krank").forEach(function (d) { sanft(d, { ms: 250, ease: EIO }); });
  /* Lotse: ruhiger – etwas länger, weichere Kurve, Inhalt geht zuerst und kommt zuletzt */
  $$(".lotse-item").forEach(function (d) { sanft(d, { ms: 250, zu: 200, ease: EIO, spaet: .3, ausblenden: .4 }); });
  $$(".brief").forEach(function (d) { sanft(d, { ms: 250, zu: 200, ease: EIO }); });
  $$(".faq details").forEach(function (d) { sanft(d, { ms: 250, zu: 200, ease: EIO }); });
  $$(".dg-gruppe").forEach(function (d) { sanft(d, { ms: 250, zu: 200, ease: EIO }); });

  /* ---------- Termine nach Bereich: Termine fürs ganze Haus bleiben immer sichtbar ---------- */
  var BEREICH = "alle";
  (function () {
    var box = $(".ev-filter"); if (!box) return;
    var list = $("#termine .event-list"), leer = $("#termine .ev-filter-empty");
    var busy = false;
    $$("button", box).forEach(function (b) { b.addEventListener("click", function () {
      if (busy || b.getAttribute("aria-pressed") === "true") return;
      BEREICH = b.getAttribute("data-b");
      $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      var evs = $$(".event", list), n = 0;
      function raus(ev) { var bs = (ev.getAttribute("data-bereich") || "").split(" ").filter(Boolean); return BEREICH !== "alle" && bs.length && bs.indexOf(BEREICH) < 0; }
      function sichtbar(ev) { return !ev.hidden && !ev.classList.contains("bf-out") && ev.getClientRects().length; }
      function anwenden() {
        evs.forEach(function (ev) { var aus = raus(ev); ev.classList.toggle("bf-out", !!aus); if (!aus && !ev.hidden && (ev.getAttribute("data-bereich") || "")) n++; });
        if (leer) leer.hidden = BEREICH === "alle" || n > 0;
        document.dispatchEvent(new CustomEvent("bereich"));
      }
      if (reduced || !list.animate || list.hidden) { anwenden(); return; }
      /* gehende blenden aus, übrige gleiten an ihren neuen Platz, kommende blenden ein */
      busy = true;
      var vorher = new Map(); evs.forEach(function (ev) { if (sichtbar(ev)) vorher.set(ev, ev.getBoundingClientRect()); });
      var gehen = evs.filter(function (ev) { return sichtbar(ev) && raus(ev); });
      gehen.forEach(function (ev) { ev.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .97 }], { duration: 150, easing: "ease-out", fill: "forwards" }); });
      setTimeout(function () {
        gehen.forEach(function (ev) { ev.getAnimations().forEach(function (a) { a.cancel(); }); });
        anwenden();
        evs.forEach(function (ev) {
          if (!sichtbar(ev)) return; var a = vorher.get(ev), r = ev.getBoundingClientRect();
          if (a) { if (Math.abs(a.top - r.top) > 1) ev.animate([{ translate: "0 " + (a.top - r.top) + "px" }, { translate: "0 0" }], { duration: 300, easing: EASE_OUT }); }
          else ev.animate([{ opacity: 0, scale: .97 }, { opacity: 1, scale: 1 }], { duration: 220, delay: 80, easing: EASE_OUT, fill: "backwards" });
        });
        busy = false;
      }, gehen.length ? 150 : 0);
    }); });
  })();

  /* ---------- Krankmelden mit einem Tipp: zuletzt angerufene Gruppe steht oben ---------- */
  (function () {
    var bloecke = $$(".krank"); if (!bloecke.length) return;
    function zeige() {
      var g = null; try { g = JSON.parse(store("krank-gruppe") || "null"); } catch (e) {}
      if (!g || typeof g.name !== "string" || !/^tel:\+?\d{6,16}$/.test(g.href || "")) g = null;
      bloecke.forEach(function (k) {
        var alt = $(".krank-last", k); if (alt) alt.parentNode.removeChild(alt);
        if (!g || !$('.krank-area a[href="' + g.href + '"]', k)) return;
        var a = document.createElement("a"); a.className = "btn btn-primary krank-last"; a.href = g.href;
        a.innerHTML = svg(ICON.phone, 20) + "<span></span>"; $("span", a).textContent = g.name + " anrufen";
        var body = $(".krank-body", k); body.insertBefore(a, $(".krank-groups", k));
        var sm = $("summary small", k); if (sm) { sm.dataset.orig = sm.dataset.orig || sm.textContent; sm.textContent = "Zuletzt: " + g.name; }
      });
    }
    bloecke.forEach(function (k) { $$('.krank-area a[href^="tel:"]', k).forEach(function (a) { a.addEventListener("click", function () {
      var name = a.textContent.replace(/….*$/, "").trim(); store("krank-gruppe", JSON.stringify({ name: name, href: a.getAttribute("href") })); setTimeout(zeige, 400);
    }); }); });
    zeige();
  })();

  /* ---------- Wimpelkette im Jahreslauf: leise Farben je Jahreszeit (nur Farbtöne) ---------- */
  (function () {
    var flags = $$(".bunting .flag"); if (!flags.length) return;
    var mo = new Date().getMonth(), P = mo >= 2 && mo <= 4 ? ["#A8C5C0", "#F1E5E3", "#D4B5B0", "#F3F8F7"]
      : mo >= 5 && mo <= 7 ? ["#D4B5B0", "#F3F8F7", "#A8C5C0", "#C9A49E"]
      : mo >= 8 && mo <= 10 ? ["#D4B5B0", "#C9A49E", "#A8C5C0", "#E2EDEB"]
      : ["#F3F8F7", "#A8C5C0", "#D4B5B0", "#E2EDEB"];
    document.documentElement.dataset.jahreszeit = ["winter", "winter", "fruehling", "fruehling", "fruehling", "sommer", "sommer", "sommer", "herbst", "herbst", "herbst", "winter"][mo];
    flags.forEach(function (f, i) { f.setAttribute("fill", P[i % P.length]); });
  })();

  /* ---------- Fehlt ein Foto, bleibt es ruhig: Muster in Salbei mit dem Namen ---------- */
  (function () {
    function fail(img) {
      if (img.dataset.fehlt) return; img.dataset.fehlt = "1";
      var box = img.parentNode && img.parentNode.tagName === "PICTURE" ? img.parentNode.parentNode : img.parentNode; if (!box) return;
      var name = img.getAttribute("alt") || (box.querySelector("figcaption") ? "" : "Foto folgt");
      img.classList.add("img-fehlt"); box.classList.add("img-ersatz");
      if (name) box.setAttribute("data-ersatz", name);
    }
    $$("img").forEach(function (img) {
      if (img.closest(".brand, .toast") || img.getAttribute("aria-hidden") === "true") return;
      if (img.complete && img.getAttribute("src") && img.naturalWidth === 0) fail(img);
      img.addEventListener("error", function () { fail(img); });
    });
  })();

  /* ---------- Am Computer: Telefonnummer kopieren statt wählen ---------- */
  (function () {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    function nummer(a) { var t = a.textContent.replace(/\s+/g, " ").trim(); return /\d{4}/.test(t) && /^[\d\s+/()-]+$/.test(t) ? t : a.getAttribute("href").replace(/^tel:/, "").replace(/^\+49/, "0"); }
    $$('a[href^="tel:"]').forEach(function (a) { a.classList.add("tel-copy"); if (!a.title) a.title = "Klicken zum Kopieren: " + nummer(a); });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var n = nummer(a), ok = function () { toast("Nummer kopiert: " + n); }, no = function () { toast("Nummer: " + n); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(n.replace(/\s/g, " ")).then(ok, no); else no();
    });
  })();

  /* ---------- Elternbrief teilen und drucken ---------- */
  $$(".js-brief-share").forEach(function (b) {
    b.addEventListener("click", function () {
      var br = b.closest(".brief"), t = $(".brief-t", br).textContent, url = location.href.split("#")[0] + "#" + br.id;
      if (navigator.share) { navigator.share({ title: t, text: "Elternbrief: " + t, url: url }).catch(function () {}); return; }
      var ok = function () { toast("Link zum Elternbrief kopiert"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { toast(url); }); else toast(url);
    });
  });
  $$(".js-brief-print").forEach(function (b) {
    b.addEventListener("click", function () {
      var br = b.closest(".brief"), box = document.createElement("div");
      box.className = "brief-print";
      box.innerHTML = '<p class="bp-org">Kath. Kinder- und Jugendhort Grombühl · Lindleinstraße 20 · 97080 Würzburg</p><h1></h1><p class="bp-stand"></p>' + $("div", br).innerHTML;
      $("h1", box).textContent = $(".brief-t", br).textContent; $(".bp-stand", box).textContent = $("summary small", br) ? $("summary small", br).textContent : "";
      $$(".brief-acts, mark", box).forEach(function (x) { if (x.tagName === "MARK") x.outerHTML = x.innerHTML; else x.parentNode.removeChild(x); });
      document.body.appendChild(box); document.body.classList.add("print-brief");
      var done = function () { document.body.classList.remove("print-brief"); if (box.parentNode) box.parentNode.removeChild(box); removeEventListener("afterprint", done); };
      addEventListener("afterprint", done);
      window.print();
    });
  });
  /* Link auf einen Brief öffnet ihn */
  (function () { var h = location.hash.slice(1); if (!/^brief-/.test(h)) return; var br = document.getElementById(h); if (br && br.tagName === "DETAILS") br.open = true; })();

  /* ---------- Tag der offenen Tür / Info-Abend: Band auf der Startseite, sechs Wochen vorher ---------- */
  (function () {
    var hero = $(".hero") || $(".lp-hero"); if (!hero || !K || !K.termine) return;
    var heuteD = new Date(), bis = new Date(heuteD.getFullYear(), heuteD.getMonth(), heuteD.getDate() + 42), h = iso(heuteD), b = iso(bis);
    var t = K.termine.filter(function (x) { return /offene[nrs]?\s+t(ü|ue)r|info(rmations)?[\s-]?abend|schnupper|kennenlern/i.test(x.titel) && x.bis >= h && x.von <= b; })[0];
    if (!t) return;
    var a = parse(t.von), z = parse(t.bis), datum = t.von === t.bis ? fmtLong(a) : fmt(a) + " – " + fmt(z);
    var sec = document.createElement("section"); sec.className = "open-day"; sec.setAttribute("aria-label", t.titel);
    sec.innerHTML = '<div class="container open-day-inner"><div><span class="eyebrow"></span><h2></h2><p class="od-text"></p></div><div class="btn-row"><button class="btn btn-primary od-ics" type="button">' + svg(ICON.calendar, 20) + ' Im Kalender speichern</button><a class="btn btn-ghost" href="aktuelles.html#termine">Alle Termine</a></div></div>';
    $(".eyebrow", sec).textContent = t.titel; $("h2", sec).textContent = datum; $(".od-text", sec).textContent = (t.text || "").replace(/\*\*/g, "");
    hero.parentNode.insertBefore(sec, hero.nextSibling);
    $(".od-ics", sec).addEventListener("click", function () {
      var d1 = t.von.replace(/-/g, ""), e2 = parse(t.bis); e2.setDate(e2.getDate() + 1);
      var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
      var txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kinderhort Grombuehl//DE", "BEGIN:VEVENT", "UID:offene-tuer-" + d1 + "@kinderhort-grombuehl.de", "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + d1, "DTEND;VALUE=DATE:" + iso(e2).replace(/-/g, ""), "SUMMARY:" + icsEsc(t.titel), "DESCRIPTION:" + icsEsc((t.text || "").replace(/\*\*/g, "")),
        "LOCATION:" + icsEsc("Lindleinstraße 20, 97080 Würzburg"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var url = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })), l = document.createElement("a");
      l.href = url; l.download = "tag-der-offenen-tuer.ics"; document.body.appendChild(l); l.click(); l.parentNode.removeChild(l);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000); toast("Kalenderdatei erstellt");
    });
  })();


  /* ---------- Diese Woche auf einen Blick (Startseite): Termine, Schließtage, Feiertage Mo–Fr ---------- */
  (function () {
    var box = $("[data-woche]"); if (!box || !K) return;
    var KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], MON = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
    var versatz = 0, MAX = 30;
    function fe(s) { for (var i = 0; i < K.feiertage.length; i++) if (K.feiertage[i].datum === s) return K.feiertage[i].name; return null; }
    function zu(s) { for (var i = 0; i < K.schliesszeiten.length; i++) { var z = K.schliesszeiten[i]; if (s >= z.von && s <= z.bis) return z; } return null; }
    function kurz(d) { return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "."; }
    function zeige(richtung) {
      var jetzt = new Date(), m = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
      /* am Wochenende zeigt „Diese Woche“ schon die kommende Woche */
      if (m.getDay() === 6) m.setDate(m.getDate() + 2); else if (m.getDay() === 0) m.setDate(m.getDate() + 1);
      m.setDate(m.getDate() - ((m.getDay() + 6) % 7) + versatz * 7);
      var fr = new Date(m); fr.setDate(m.getDate() + 4);
      var titel = versatz === 0 ? (jetzt.getDay() === 0 || jetzt.getDay() === 6 ? "Kommende Woche" : "Diese Woche") : versatz === 1 ? "Nächste Woche" : "Woche ab " + kurz(m);
      var tage = "";
      for (var i = 0; i < 5; i++) {
        var d = new Date(m); d.setDate(m.getDate() + i); var s = iso(d), e = "", f = fe(s), z = zu(s);
        if (f) e += '<span class="wo-e fe"><small>Feiertag</small>' + escH(f) + "</span>";
        else if (z) e += '<span class="wo-e zu"><small>geschlossen</small>' + escH(z.name) + "</span>";
        K.termine.forEach(function (t) { if (s >= t.von && s <= t.bis) e += '<span class="wo-e wo-t">' + escH(t.titel) + "</span>"; });
        tage += '<li class="wo-tag' + (s === heute ? " heute" : "") + '"' + (s === heute ? ' aria-current="date"' : "") + '><span class="wo-d">' + KURZ[d.getDay()] + " " + d.getDate() + ".<small>" + MON[d.getMonth()] + "</small></span><span class=\"wo-ein\">" + (e || '<span class="wo-frei">geöffnet</span>') + "</span></li>";
      }
      box.innerHTML = '<div class="wo-kopf"><button class="wo-pfeil" type="button" aria-label="Vorige Woche"' + (versatz <= 0 ? " disabled" : "") + ">" + svg(ICON.left, 20) + '</button><h3 aria-live="polite">' + titel + ' <span>' + kurz(m) + " – " + kurz(fr) + '</span></h3><button class="wo-pfeil" type="button" aria-label="Nächste Woche"' + (versatz >= MAX ? " disabled" : "") + ">" + svg(ICON.right, 20) + '</button></div><ul class="wo-tage">' + tage + "</ul>";
      var p = $$(".wo-pfeil", box);
      p[0].addEventListener("click", function () { if (versatz > 0) { versatz--; zeige(-1); $$(".wo-pfeil", box)[versatz > 0 ? 0 : 1].focus(); } });
      p[1].addEventListener("click", function () { if (versatz < MAX) { versatz++; zeige(1); $$(".wo-pfeil", box)[1].focus(); } });
      if (richtung && !reduced) $(".wo-tage", box).animate([{ opacity: 0, translate: (richtung * 16) + "px 0" }, { opacity: 1, translate: "0 0" }], { duration: 240, easing: EASE_OUT });
    }
    zeige(0);
  })();

  /* Leiste „Auf dieser Seite“: beim Scrollen da, kurz nach dem Anhalten ausgeblendet (nur wenn sie oben klebt) */
  $$(".subnav").forEach(function (nav) {
    var t = 0, PAUSE = 1400;
    function klebt() { var r = nav.getBoundingClientRect(); return r.height > 0 && r.top <= parseFloat(getComputedStyle(nav).top) + 1; }
    function ruhe() { if (klebt() && !nav.matches(":hover, :focus-within")) nav.classList.add("ruht"); }
    function spaeter() { clearTimeout(t); t = setTimeout(ruhe, PAUSE); }
    function wach(e) { if (e && e.target && e.target.nodeType === 1 && nav.contains(e.target)) return; nav.classList.remove("ruht"); spaeter(); }
    document.addEventListener("scroll", wach, { passive: true, capture: true });
    nav.addEventListener("mouseleave", spaeter);
    nav.addEventListener("focusin", function () { nav.classList.remove("ruht"); });
    nav.addEventListener("focusout", spaeter);
  });

  /* Symbol-Knöpfe ohne sichtbaren Text: Beschriftung auch als Hinweis beim Darüberfahren */
  $$("button[aria-label], a[aria-label]").forEach(function (el) { if (!el.title && !el.textContent.trim()) el.title = el.getAttribute("aria-label"); });

  /* ---------- Schreiben Sie uns: Anliegen-Kacheln (B), Krankmeldung in 3 Schritten (C), Frage (A) ----------
     Bis der Hoster feststeht, öffnet „Absenden“ das E-Mail-Programm mit der fertigen Nachricht. */
  (function () {
    var sf = $(".sf"); if (!sf) return;
    var MAIL = sf.getAttribute("data-mail"), GR = JSON.parse(sf.getAttribute("data-gruppen") || "[]");
    /* Im Formular heißt der Hort einfach „Hort“ (die Zentrale ist nur beim Anrufen wichtig) */
    GR.forEach(function (b) { b[1].forEach(function (g) { if (g[0] === "Hort über die Zentrale") g[0] = "Hort"; }); });
    var buehne = $(".sf-buehne", sf), startHTML = buehne.innerHTML;
    var E = "cubic-bezier(.23, 1, .32, 1)";
    function ruhig() { return reduced || root.classList.contains("calm"); }
    function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function datum(d) { return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + d.getFullYear(); }
    function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return d; }
    function ausIso(v) { var p = v.split("-"); return p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : v; }
    var IC = {
      ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', minus: '<path d="M5 12h14"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'
    };
    function ic(n, g) { return '<svg width="' + (g || 20) + '" height="' + (g || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + "</svg>"; }
    var BER = '<option value="">Bitte wählen</option><option>Kinderkrippe</option><option>Kindergarten</option><option>Kinderhort</option>';
    function gruppenOpt() { return '<option value="">Bitte wählen</option>' + GR.map(function (b) { return '<optgroup label="' + esc(b[0]) + '">' + b[1].map(function (g) { return "<option>" + esc(g[0]) + "</option>"; }).join("") + "</optgroup>"; }).join(""); }
    /* Felder wie in den E-Mail-Vorlagen der Webseite: [Beschriftung, Typ, Pflicht] */
    var F = {
      frage: { t: "Frage stellen", betreff: "Frage", felder: [["Ihr Name", "text", 1, "name"], ["Telefon", "tel", 0, "tel"], ["Ihre Nachricht", "area", 1], ["E-Mail", "email", 0, "email", "name@beispiel.de"], ["Thema", "auswahl", 0, "", "", "", ["Platz und Anmeldung", "Essen", "Termine und Schließtage", "Sonstiges"]]] },
      urlaub: { t: "Abwesenheit melden", betreff: "Abwesenheit / Urlaub", satz: "unser Kind ist in folgendem Zeitraum nicht in der Einrichtung.", satz2: "unsere Kinder sind in folgendem Zeitraum nicht in der Einrichtung.", felder: [["Name des Kindes", "text", 1], ["Gruppe / Bereich", "gruppe", 1], ["Abwesend von", "date", 1, "", "", "ab"], ["Abwesend bis", "date", 1, "", "", "ab"], ["Grund", "wahl", 0, "", "Kurz beschreiben …", "", ["Urlaub", "Arzttermin", "Familienfeier", "Anderer Grund"]], ["Ihr Name", "text", 1, "name"], ["Name des 2. Kindes", "text", 1, "", "", "", "", "k2"], ["Gruppe / Bereich (2. Kind)", "gruppe", 1, "", "", "", "", "k2"]] },
      abhol: { t: "Abholung ankündigen", betreff: "Abholung durch eine andere Person", satz: "unser Kind wird an folgendem Tag von einer anderen Person abgeholt.", satz2: "unsere Kinder werden an folgendem Tag von einer anderen Person abgeholt.", nach: "Die Person bringt einen Ausweis mit.", felder: [["Name des Kindes", "text", 1], ["Gruppe / Bereich", "gruppe", 1], ["Abholung am", "date", 1, "", "", "ab"], ["Abholende Person (Name)", "text", 1], ["Beziehung zum Kind", "wahl", 1, "", "z. B. Patentante", "", ["Oma", "Opa", "Tante / Onkel", "Bekannte", "Andere Person"]], ["Ihr Name", "text", 1, "name"], ["Uhrzeit", "text", 0, "", "z. B. gegen 15 Uhr"], ["Name des 2. Kindes", "text", 1, "", "", "", "", "k2"], ["Gruppe / Bereich (2. Kind)", "gruppe", 1, "", "", "", "", "k2"]] },
      platz: { t: "Platz anfragen", betreff: "Platzanfrage", satz: "wir interessieren uns für einen Platz in Ihrer Einrichtung.", satz2: "wir interessieren uns für Plätze für unsere Kinder in Ihrer Einrichtung.", felder: [["Name des Kindes", "text", 1], ["Geburtsdatum", "date", 1, "", "", "geb"], ["Gewünschter Bereich", "bereich", 1], ["Gewünschter Beginn", "beginn", 1, "", "", "ab", ["So bald wie möglich", "Zum neuen Kita-Jahr im September", "Bestimmtes Datum"]], ["Gewünschte Betreuungszeiten", "text", 0], ["Name der Eltern", "text", 1, "name"], ["Telefon", "tel", 1, "tel"], ["E-Mail", "email", 0, "email", "name@beispiel.de"], ["Name des 2. Kindes", "text", 1, "", "", "", "", "k2"], ["Geburtsdatum (2. Kind)", "date", 1, "", "", "geb", "", "k2"], ["Gewünschter Bereich (2. Kind)", "bereich", 1, "", "", "", "", "k2"], ["Rückmeldung am liebsten per", "auswahl", 0, "", "", "", ["Anruf", "E-Mail", "Egal"]], ["Gut erreichbar", "tage", 0, "", "", "", ["Vormittags", "Nachmittags", "Abends"]]] },
      kennen: { t: "Kennenlernen", betreff: "Kennenlernen", satz: "wir würden gern Ihre Einrichtung kennenlernen.", felder: [["Bereich", "bereich", 1], ["Passende Tage", "tage", 1, "", "", "", ["Mo", "Di", "Mi", "Do", "Fr"]], ["Name", "text", 1, "name"], ["Telefon", "tel", 1, "tel"], ["E-Mail", "email", 0, "email", "name@beispiel.de"], ["Tageszeit", "auswahl", 0, "", "", "", ["Vormittags", "Nachmittags", "Egal"]], ["Rückmeldung am liebsten per", "auswahl", 0, "", "", "", ["Anruf", "E-Mail", "Egal"]], ["Gut erreichbar", "tage", 0, "", "", "", ["Vormittags", "Nachmittags", "Abends"]]] }
    };
    var n = 0;
    /* Beispiel-Texte in leeren Feldern */
    var PH = { "Ihr Name": "Vor- und Nachname", "Name": "Vor- und Nachname", "Name des Kindes": "Vor- und Nachname", "Abholende Person (Name)": "Vor- und Nachname", "Name der Eltern": "Vor- und Nachname",
      "Telefon": "z. B. 0171 1234567", "Ihre Nachricht": "Schreiben Sie hier Ihre Frage oder Nachricht …",
      "Gewünschte Betreuungszeiten": "z. B. 7:30 bis 14:00 Uhr …", "Passende Tage / Uhrzeiten": "z. B. Dienstag oder Donnerstag vormittags …" };
    function hinweis(f) { return f[1] === "date" ? "TT.MM.JJJJ" : (f[4] || PH[f[0]] || ""); }
    /* Datumsfelder zeigen leer „TT.MM.JJJJ“ (auch auf dem iPhone, das dort sonst nichts anzeigt) */
    function nameVon(t) { return t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function isoD(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    function tageWeg(n) { var d = new Date(); d.setDate(d.getDate() + n); return isoD(d); }
    /* Datumsgrenzen: „ab“ = ab heute, höchstens 3 Jahre voraus; „geb“ = Geburtstag, höchstens 18 Jahre zurück */
    function grenzen(art) { return art === "geb" ? ' data-min="' + tageWeg(-18 * 366) + '" data-max="' + tageWeg(0) + '" data-geb' : ' data-min="' + tageWeg(0) + '" data-max="' + tageWeg(3 * 366) + '"'; }
    /* Datum ohne Kalender: Zahlentastatur, Punkte kommen von selbst */
    function datumEingabe(id, name, extra) { return '<span class="sf-datfeld"><input id="' + id + '" name="' + name + '" type="text" class="sf-dat" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="TT.MM.JJJJ" aria-describedby="' + id + '-f ' + id + '-w"' + extra + '><span class="sf-dhaken" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></span><span class="sf-wt" id="' + id + '-w"></span>'; }
    function isoAus(v) { var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v); if (!m) return ""; var d = new Date(+m[3], +m[2] - 1, +m[1]); if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) return "x"; return m[3] + "-" + m[2] + "-" + m[1]; }
    function datumMeldung(el) {
      var v = el.value.trim(), i = isoAus(v), geb = el.hasAttribute("data-geb");
      if (!i) return "Bitte so eingeben: TT.MM.JJJJ, z. B. " + (geb ? "14.03.2022" : "01.09.2027") + ".";
      if (i === "x") return "Dieses Datum gibt es nicht. Bitte prüfen.";
      if (el.dataset.min && i < el.dataset.min) return geb ? "Ihr Kind wäre damit älter als 18 Jahre. Bitte das Geburtsdatum prüfen." : "Bitte ein Datum ab heute eingeben.";
      if (el.dataset.max && i > el.dataset.max) return geb ? "Das Geburtsdatum kann nicht in der Zukunft liegen." : "Dieses Datum liegt zu weit in der Zukunft.";
      return "";
    }
    function datumMaske(roh, loeschen) {
      var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(roh.trim()); if (iso) return iso[3] + "." + iso[2] + "." + iso[1];
      var t = [], cur = "", i, ch;
      for (i = 0; i < roh.length; i++) {
        ch = roh.charAt(i);
        if (/\d/.test(ch)) { if (t.length === 2 && cur.length === 4) break; cur += ch; if (t.length < 2 && cur.length === 2) { t.push(cur); cur = ""; } }
        else if (/[.,\/ -]/.test(ch) && t.length < 2 && cur.length === 1) { t.push("0" + cur); cur = ""; }
      }
      var aus = t.join(".") + (t.length ? "." : "") + cur;
      return loeschen ? aus.replace(/\.$/, "") : aus;
    }
    function feld(f) {
      var k2 = f[7] === "k2", id = "sf-f" + (++n), lab = '<label for="' + id + '">' + esc(f[0]) + (f[2] ? "" : " <small>(optional)</small>") + "</label>", el;
      if (f[1] === "area") el = '<textarea id="' + id + '" rows="5"></textarea>';
      else if (f[1] === "gruppe") el = '<select id="' + id + '">' + gruppenOpt() + "</select>";
      else if (f[1] === "bereich") el = '<select id="' + id + '">' + BER + "</select>";
      else if (f[1] === "tage") { el = '<input class="sf-mehr" id="' + id + '" name="' + nameVon(f[0]) + '" type="text" hidden><div class="sf-chips sf-mw" role="group" aria-labelledby="' + id + '-l">' + f[6].map(function (o) { return '<button class="sf-chip" type="button" aria-pressed="false">' + ic("ok", 16) + esc(o) + "</button>"; }).join("") + "</div>"; lab = lab.replace('<label for="' + id + '">', '<label id="' + id + '-l">'); }
      else if (f[1] === "auswahl") el = '<select id="' + id + '"><option value="">Bitte wählen</option>' + f[6].map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select>";
      else if (f[1] === "beginn") el = '<select id="' + id + '"><option value="">Bitte wählen</option>' + f[6].map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + '</select><span class="sf-anders sf-anders-dat" data-wenn="' + esc(f[6][f[6].length - 1]) + '" hidden>' + datumEingabe(id + "-a", nameVon(f[0]) + "-datum", grenzen(f[5])).replace('<input ', '<input aria-label="Datum für den Beginn" ') + "</span>";
      else if (f[1] === "wahl") el = '<select id="' + id + '"><option value="">Bitte wählen</option>' + f[6].map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + '</select><input class="sf-anders" id="' + id + '-a" type="text" maxlength="120" data-wenn="' + esc(f[6][f[6].length - 1]) + '" placeholder="' + esc(f[4] || "") + '" aria-label="' + esc(f[6][f[6].length - 1]) + ': bitte kurz beschreiben" hidden>';
      else if (f[1] === "date") el = datumEingabe(id, nameVon(f[0]), grenzen(f[5]));
      else el = '<input id="' + id + '" name="' + nameVon(f[0]) + '" type="' + f[1] + '" autocomplete="' + (f[3] || "off") + '"' + (f[1] === "tel" ? ' inputmode="tel" maxlength="20"' : f[1] === "email" ? ' inputmode="email" autocapitalize="off" spellcheck="false" maxlength="120"' : "") + (hinweis(f) ? ' placeholder="' + esc(hinweis(f)) + '"' : "") + ' aria-describedby="' + id + '-f">';
      if (f[1] === "tel") el = '<span class="sf-telfeld">' + el + '<span class="sf-nurz" aria-hidden="true">Nur Ziffern</span></span>';
      if (f[1] === "area") el = el.replace("<textarea ", '<textarea name="' + nameVon(f[0]) + '" aria-describedby="' + id + '-f" ');
      if (/^<select /.test(el)) el = el.replace("<select ", '<select name="' + nameVon(f[0]) + '" aria-describedby="' + id + '-f" ');
      if (f[1] === "wahl") f = f.slice(0, 4);
      if (f[1] === "area" && hinweis(f)) el = el.replace("<textarea ", '<textarea placeholder="' + esc(hinweis(f)) + '" ');
      return '<div class="sf-feld sf-st' + (k2 ? ' sf-k2" hidden' : '"') + (f[2] ? " data-pflicht" : "") + ' data-l="' + esc(f[0]) + '">' + lab + el + '<span class="sf-fehl" id="' + id + '-f">Bitte ausfüllen.</span></div>';
    }
    function zurueck(txt) { return '<button class="sf-zurueck sf-st" type="button">' + ic("left", 18) + esc(txt) + "</button>"; }
    /* Entwurf 2: rosé Kopf mit Punktmuster, Logo, Titel und Fortschritt */
    var MARKE = '<svg class="sf-marke" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="23" fill="#1E3B44"/><path d="M6 17 Q24 25 42 17" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M9 18.3 L15 21 L11.2 29Z" fill="#D4B5B0"/><path d="M16.5 21.6 L22.5 23 L19 31.5Z" fill="#A8C5C0"/><path d="M24.5 23 L30.5 21.8 L28.6 31.4Z" fill="#D4B5B0"/><path d="M32 21.3 L38.5 18.4 L37.6 28.3Z" fill="#A8C5C0"/></svg>';
    /* In Worten unter dem Balken: wie weit man ist */
    function standText(i, n) { return i === n - 1 ? "Letzter Schritt" : "Schritt " + (i + 1) + " von " + n; }
    function kopf(zur, titel, namen, i) {
      var n = namen.length;
      return '<div class="sf-rkopf sf-st"><div class="sf-rk-zeile">' + zurueck(zur).replace(" sf-st", "") + MARKE + '</div><h3>' + esc(titel) + '</h3>' +
        (n > 1 ? '<div class="sf-segs" role="group" aria-label="Schritte">' + namen.map(function (nm, k) {
          return '<button type="button" class="sf-seg' + (k < i ? " fertig" : k === i ? " jetzt" + (i ? " neu" : "") : "") + '" data-s="' + k + '"' + (k > i ? ' aria-disabled="true"' : "") + (k === i ? ' aria-current="step"' : "") + ' aria-label="Schritt ' + (k + 1) + " von " + n + ": " + esc(nm) + '"></button>';
        }).join("") + '</div><p class="sf-stand">' + standText(i, n) + "</p>" : "") + "</div>";
    }
    /* Teile des Balkens: geschafft / jetzt / noch nicht; antippbar bis zum weitesten erreichten Schritt */
    function segsSetzen(s, i, weit) {
      var st = $(".sf-stand", s); if (st) st.textContent = standText(i, $$(".sf-seg", s).length);
      $$(".sf-seg", s).forEach(function (b, k) {
        b.classList.toggle("fertig", k < i); b.classList.toggle("jetzt", k === i); b.classList.remove("neu");
        gesperrt(b, k > weit); if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    }
    function gesperrt(b, an) { if (an) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled"); }
    /* Grauer Schritt angetippt: kurz sagen, warum es nicht weitergeht */
    function warumGrau(b) {
      var segs = b.closest(".sf-segs"); if (!segs) return;
      var h = segs.nextElementSibling;
      if (!h || !h.classList.contains("sf-grau")) { h = document.createElement("p"); h.className = "sf-grau"; h.setAttribute("role", "status"); segs.parentNode.insertBefore(h, segs.nextSibling); }
      h.textContent = "Bitte erst diesen Schritt ausfüllen.";
      h.classList.remove("zeigen"); void h.offsetWidth; h.classList.add("zeigen");
      clearTimeout(h._t); h._t = setTimeout(function () { h.classList.remove("zeigen"); }, 2600);
    }
    function segsBinden(s, wohin) { $$(".sf-seg", s).forEach(function (b) { b.onclick = function () { if (b.getAttribute("aria-disabled") === "true") { warumGrau(b); return; } if (!b.classList.contains("jetzt")) wohin(+b.getAttribute("data-s")); }; }); }

    /* Wechsel mit gleitender Höhe: Altes blendet kurz aus, Neues kommt gestaffelt (r: 1 vor, -1 zurück, 0 senkrecht) */
    var lauf = null;
    var sofort = false;
    function wechsle(html, r, fertig, fokus) {
      var alt = buehne.firstElementChild, h0 = buehne.offsetHeight, still = ruhig() || sofort; sofort = false;
      /* „Schreiben Sie uns / Tippen Sie an …“ nur bei der Auswahl zeigen, im Formular selbst ausblenden */
      sf.classList.toggle("sf-drin", html.indexOf('class="sf-k ') === -1);
      function rein() {
        var neu = document.createElement("div"); neu.className = "sf-seite"; neu.innerHTML = html;
        buehne.innerHTML = ""; buehne.appendChild(neu);
        if (fertig) fertig(neu);
        /* Antipp-Felder (Entwurf 4): kurze Antworten als Leiste, längere als Kacheln; lange Wörter auf dem Handy untereinander */
        $$(".sf-chips", neu).forEach(function (c) {
          var t = $$(".sf-chip", c).map(function (b) { return b.textContent.length; });
          if (t.length >= 3 && t.every(function (n) { return n <= 6; })) c.classList.add("sf-kurz");
          else if (t.some(function (n) { return n > 10; })) c.classList.add("sf-lang");
        });
        var ziel = $("h3", neu) || neu.querySelector("input, select, textarea, button");
        if (ziel && fokus !== false) { if (ziel.tagName === "H3") ziel.setAttribute("tabindex", "-1"); ziel.focus({ preventScroll: true }); }
        var top = sf.getBoundingClientRect().top; /* Am Handy rückt das gewählte Anliegen nach oben, statt unter der alten Überschrift zu stehen */
        if (!still && (top < 70 || (top > 110 && innerWidth < 760 && sf.classList.contains("sf-drin")))) window.scrollBy({ top: top - 90, behavior: ruhig() ? "auto" : "smooth" });
        if (still) return;
        var h1 = buehne.offsetHeight;
        if (lauf) lauf.cancel();
        lauf = buehne.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 340, easing: E });
        buehne.classList.add("sf-laeuft"); lauf.onfinish = lauf.oncancel = function () { buehne.classList.remove("sf-laeuft"); lauf = null; };
        $$(".sf-st", neu).forEach(function (t, i) {
          t.animate([{ opacity: 0, transform: r ? "translateX(" + (r * 28) + "px)" : "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 40 + Math.min(i, 8) * 35, easing: E, fill: "backwards" });
        });
      }
      if (!alt || still) { rein(); return; }
      buehne.style.height = h0 + "px";
      var a = alt.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: r ? "translateX(" + (-r * 20) + "px)" : "translateY(-6px)" }], { duration: 150, easing: E, fill: "forwards" });
      a.onfinish = function () { buehne.style.height = ""; rein(); };
    }
    function wackel() { /* Wackeln beim Fehler bewusst aus: der Hinweis unter dem Feld reicht */ }
    function andersFeld(an) { return an && (an.tagName === "INPUT" ? an : $("input", an)); }
    function fehlerVon(f, box) {
      var el = $("input, select, textarea", f), v = el.value.trim();
      if (!v && el.type === "email" && box) { var rw = $$(".sf-feld", box).filter(function (x) { return x.getAttribute("data-l") === "Rückmeldung am liebsten per" && !x.hidden; })[0]; if (rw && $("select", rw).value === "E-Mail") return "Bitte eine E-Mail-Adresse angeben, damit wir Ihnen antworten können."; }
      if (!v) return f.hasAttribute("data-pflicht") ? "Bitte ausfüllen." : "";
      var an = $(".sf-anders", f), ai = andersFeld(an);
      if (an && !an.hidden) {
        if (!ai.value.trim()) { if (f.hasAttribute("data-pflicht")) return ai.classList.contains("sf-dat") ? "Bitte ein Datum eingeben." : "Bitte kurz beschreiben."; }
        else if (ai.classList.contains("sf-dat")) { var am = datumMeldung(ai); if (am) return am; }
      }
      if (el.classList.contains("sf-dat")) {
        var dm = datumMeldung(el); if (dm) return dm;
        if (/bis$/.test(f.getAttribute("data-l"))) { var von = $$(".sf-feld", box).filter(function (x) { return / von$/.test(x.getAttribute("data-l")); })[0], vi = von && isoAus($("input", von).value.trim()); if (vi && vi !== "x" && isoAus(v) < vi) return "„bis“ darf nicht vor „von“ liegen."; }
      }
      if (el.type === "tel") { var z = v.replace(/\D/g, "").length; if (z < 6 || z > 15) return "Bitte eine vollständige Telefonnummer eingeben, z. B. 0171 1234567."; }
      if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Bitte eine vollständige E-Mail-Adresse eingeben, z. B. name@beispiel.de.";
      return "";
    }
    function pruefe(box) {
      var erst = null;
      $$(".sf-feld", box).forEach(function (f) {
        if (f.hidden || !$("input, select, textarea", f)) return;
        var m = fehlerVon(f, box), el = $("input, select, textarea", f), t = $(".sf-fehl", f);
        f.classList.toggle("fehlt", !!m); if (t && m) t.textContent = m;
        if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
        if (m && !erst) erst = f;
      });
      if (erst) { $("input, select, textarea", erst).focus(); wackel(erst); return false; }
      return true;
    }
    function nimmFehlerWeg(box) { box.addEventListener("input", function (e) { var f = e.target.closest(".sf-feld"); if (f) { f.classList.remove("fehlt"); e.target.removeAttribute("aria-invalid"); } }); box.addEventListener("change", function (e) { var f = e.target.closest(".sf-feld"); if (f) f.classList.remove("fehlt"); }); }

    /* Wimpelkette zum Abschluss: weht kurz auf und blendet dann aus */
    /* „Weiteres Kind“: ein Symbol, dessen senkrechter Strich sich hinlegt (Plus → Minus); Text blendet weich – Übergang 5, 12.12.2026 */
    function plusText(btn, an) {
      var t = an ? "2. Kind wieder entfernen" : "Weiteres Kind hinzufügen", sp = $(".sf-plus-t", btn);
      if (!sp) { btn.innerHTML = '<svg class="sf-pm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/><path class="v" d="M12 5v14"/></svg><span class="sf-plus-t"></span>'; sp = $(".sf-plus-t", btn); sp.textContent = t; return; }
      if (sp.textContent === t) return;
      sp.textContent = t;
      if (!ruhig() && sp.animate) sp.animate([{ opacity: 0, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 200, easing: E });
    }
    function wimpel(box) {
      var W = box.clientWidth, n = W < 420 ? 11 : 15, FB = ["#D4B5B0", "#A8C5C0", "#1E3B44", "#F1E5E3", "#2D6A6A"], ns = "http://www.w3.org/2000/svg";
      var s = document.createElementNS(ns, "svg"); s.setAttribute("class", "sf-wimpel"); s.setAttribute("viewBox", "0 0 " + W + " 70"); s.setAttribute("aria-hidden", "true");
      var y = function (x) { return 10 + 68 * (x / W) * (1 - x / W); };
      var leine = document.createElementNS(ns, "path"); leine.setAttribute("d", "M0 10 Q " + (W / 2) + " " + (y(W / 2) * 2 - 10) + " " + W + " 10"); leine.setAttribute("stroke", "#1E3B44"); leine.setAttribute("stroke-width", "1.5"); leine.setAttribute("fill", "none"); leine.setAttribute("pathLength", "1"); leine.style.strokeDasharray = "1"; s.appendChild(leine);
      leine.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 450, easing: E, fill: "both" });
      for (var i = 0; i < n; i++) {
        var x = (i + .5) * W / n, yy = y(x), w = Math.min(W / n * .7, 26), p = document.createElementNS(ns, "path");
        p.setAttribute("d", "M" + (x - w / 2) + " " + yy + " L" + (x + w / 2) + " " + yy + " L" + x + " " + (yy + w * 1.1) + " Z"); p.setAttribute("fill", FB[i % FB.length]);
        p.style.transformOrigin = x + "px " + yy + "px"; p.style.transformBox = "view-box"; s.appendChild(p);
        p.animate([{ transform: "rotate(-80deg) scale(.3)", opacity: 0 }, { transform: "rotate(12deg) scale(1.05)", opacity: 1, offset: .6 }, { transform: "rotate(-5deg)", offset: .8 }, { transform: "none", opacity: 1 }], { duration: 700, delay: 250 + i * 45, easing: "ease-out", fill: "both" });
      }
      box.insertBefore(s, box.firstChild);
      setTimeout(function () { if (!s.isConnected) return; s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: E, fill: "forwards" }).onfinish = function () { s.remove(); }; }, 2600);
    }

    /* Fertig-Seite: die wichtigsten Angaben noch einmal auf einen Blick */
    /* Zusammengehöriges in je einem Kasten: Kind, Anliegen, Kontakt */
    var FREI = "";   /* frei geschriebene Nachricht, steht als ganzer Text in der Übersicht */
    function kaesten(z) {
      var hat = function (re) { return z.some(function (m) { return re.test(m[1]); }); };
      var K = [[hat(/2\. Kind/) ? "Ihre Kinder" : "Ihr Kind", []], [hat(/^Abwesend/) ? "Zeitraum" : hat(/^Abhol/) ? "Abholung" : hat(/^Gewünsch|^Passende|^Bereich/) ? "Ihr Wunsch" : "Ihre Frage", []], ["Ihre Kontaktdaten", []]];
      z.forEach(function (m) { K[/^(Name des|Gruppe|Geburtsdatum)/.test(m[1]) ? 0 : /^(Name|Telefon|E-Mail|Rückmeldung|Gut erreichbar)/.test(m[1]) ? 2 : 1][1].push(m); });
      return K.filter(function (k, i) { return k[1].length || (i === 1 && FREI); }).map(function (k) {
        return '<div class="sf-kasten"><p>' + k[0] + "</p>" + (FREI && k === K[1] ? '<p class="sf-frei">' + esc(FREI) + "</p>" : "") + '<dl class="sf-zus">' + k[1].map(function (m) { return "<div><dt>" + esc(m[1]) + "</dt><dd>" + esc(m[2]) + "</dd></div>"; }).join("") + "</dl></div>";
      }).join("");
    }
    function zusammen(text) {
      var bekannt = ["Abwesend von – bis"]; Object.keys(F).forEach(function (k) { F[k].felder.forEach(function (f) { bekannt.push(f[0]); }); });
      var z = text.split("\n").map(function (l) { return /^([^:]{2,40}): (.+)$/.exec(l); }).filter(function (m) { return m && bekannt.indexOf(m[1]) > -1 && !(FREI && FREI.split("\n").indexOf(m[0]) > -1); });
      if (!z.length && !FREI) return "";
      return '<div class="sf-zbox sf-st"><p class="sf-ztitel">' + ic("ok", 16) + "Das steht in Ihrer E-Mail</p>" + kaesten(z) + "</div>";
    }
    /* Fertig: E-Mail-Programm öffnen, Text zum Kopieren anbieten */
    /* „In meinen Kalender“: ganztägiger Eintrag als Kalenderdatei (Abwesenheit, Abholung) */
    function kalDatei(kal) {
      var e = function (t) { return String(t).replace(/\r\n?/g, "\n").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); };
      var bis = new Date(kal.bis + "T12:00:00"); bis.setDate(bis.getDate() + 1);
      var b = bis.getFullYear() + ("0" + (bis.getMonth() + 1)).slice(-2) + ("0" + bis.getDate()).slice(-2);
      var stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
      var z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kinderhort Grombuehl//Webseite//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
        "UID:" + stamp + "-" + Math.random().toString(36).slice(2, 8) + "@kinderhort-grombuehl.de", "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + kal.von.replace(/-/g, ""), "DTEND;VALUE=DATE:" + b, "SUMMARY:" + e(kal.titel), "DESCRIPTION:" + e(kal.text), "END:VEVENT", "END:VCALENDAR"];
      var url = URL.createObjectURL(new Blob([z.join("\r\n") + "\r\n"], { type: "text/calendar" }));
      var a = document.createElement("a"); a.href = url; a.download = kal.datei + ".ics"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    var gesendet = 0;
    function senden(betreff, text, titel, gruss, kal) {
      /* Doppelt getippt? Innerhalb von 2 s nicht noch einmal öffnen */
      if (Date.now() - gesendet < 2000) return; gesendet = Date.now();
      getippt = false;
      var link = "mailto:" + MAIL + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
      wechsle('<div class="sf-fertig' + (ruhig() ? "" : " sf-mitw") + '"><div class="sf-haken sf-st"><svg class="sf-ring" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle pathLength="1" cx="42" cy="42" r="39" transform="rotate(-90 42 42)"/></svg><svg class="sf-hk" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
        '<h3 class="sf-st">' + esc(titel) + '</h3><p class="sf-st">Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht. Bitte dort noch auf <b>Senden</b> tippen.</p>' +
        (gruss ? '<p class="sf-gruss sf-st">' + esc(gruss) + "</p>" : "") +
        zusammen(text) +
        '<div class="sf-knoepfe sf-st"><a class="sf-btn" href="' + esc(link) + '">' + ic("mail") + 'E-Mail noch einmal öffnen</a><button class="sf-btn sf-hell sf-kopie" type="button"><span class="sf-ics">' + ic("copy").replace("<svg ", '<svg class="sf-i1" ') + ic("ok").replace("<svg ", '<svg class="sf-i2" ') + '</span><span class="sf-wo"><span class="sf-w1">Text kopieren</span><span class="sf-w2" aria-hidden="true">Kopiert</span></span></button></div>' +
        (kal ? '<button class="sf-btn sf-hell sf-kal sf-st" type="button">' + ic("calendar") + "In meinen Kalender</button>" : "") +
        '<p class="sf-klein sf-st">Kein E-Mail-Programm? Text kopieren und an <b>' + esc(MAIL) + "</b> schicken.</p>" +
        '<button class="sf-zurueck sf-neu sf-st" type="button">' + ic("left", 18) + "Neues Anliegen</button></div>", 0, function (s) {
        $(".sf-neu", s).onclick = start;
        if (kal) $(".sf-kal", s).onclick = function () { kalDatei(kal); };
        if (!ruhig()) wimpel($(".sf-fertig", s));
        var k = $(".sf-kopie", s);
        k.onclick = function () {
          var w1 = $(".sf-w1", k), w2 = $(".sf-w2", k);
          var ok = function () { k.classList.add("sf-ja"); w1.setAttribute("aria-hidden", "true"); w2.removeAttribute("aria-hidden"); clearTimeout(k.t); k.t = setTimeout(function () { k.classList.remove("sf-ja"); w2.setAttribute("aria-hidden", "true"); w1.removeAttribute("aria-hidden"); }, 2200); };
          if (navigator.clipboard) navigator.clipboard.writeText("An: " + MAIL + "\nBetreff: " + betreff + "\n\n" + text).then(ok, function () {});
        };
      });
      setTimeout(function () { location.href = link; }, ruhig() ? 50 : 650);
    }

    /* Formular (A bzw. B) */
    /* Formulare in kleinen Schritten: Zusammengehöriges auf einer Seite, „Weiter“, am Ende „E-Mail vorbereiten“ */
    var GRUPPEN = {
      platz: [["Ihr Kind", [0, 1, 8, 9]], ["Ihr Wunsch", [2, 10, 3, 4]], ["Ihre Kontaktdaten", [5, 6, 7, 11, 12]]],
      kennen: [["Ihr Wunsch", [0, 1, 5]], ["Ihre Kontaktdaten", [2, 3, 4, 6, 7]]],
      urlaub: [["Ihr Kind", [0, 1, 6, 7]], ["Zeitraum", [2, 3, 4]], ["Ihr Name", [5]]],
      abhol: [["Ihr Kind", [0, 1, 7, 8]], ["Abholung", [2, 6, 3, 4]], ["Ihr Name", [5]]],
      frage: [["Ihre Nachricht", [4, 2]], ["Ihre Kontaktdaten", [0, 1, 3]]]
    };
    function schrittweise(s, f, G) {
      var fe = $$(".sf-feld", f), N = G.length, i = 0;
      var zur = $(".sf-zurueck", s), senden = $(".sf-senden", f), nach = $(".sf-hinweis", f);
      f.classList.add("sf-sw-an");
      var gr = G.map(function (g) {
        var fs = document.createElement("fieldset"); fs.className = "sf-gruppe";
        fs.innerHTML = '<legend class="sf-g-titel">' + esc(g[0]) + "</legend>";
        g[1].forEach(function (k) { fs.appendChild(fe[k]); });
        f.insertBefore(fs, nach || senden); return fs;
      });
      senden.insertAdjacentHTML("beforebegin", '<button class="sf-btn sf-sw-weiter sf-st" type="button">Weiter' + ic("right", 18) + '</button>');
      var weiter = $(".sf-sw-weiter", f);
      fe.forEach(function (x) {
        var sel = $("select", x); if (!sel || $("optgroup", sel)) return;
        var lab = $("label", x); lab.id = sel.id + "-l"; lab.removeAttribute("for"); sel.hidden = true; sel.tabIndex = -1;
        x.insertBefore(document.createRange().createContextualFragment('<div class="sf-chips" role="group" aria-labelledby="' + lab.id + '">' + $$("option", sel).filter(function (o) { return o.value; }).map(function (o) { return '<button class="sf-chip" type="button" aria-pressed="' + (sel.value === o.value) + '">' + ic("ok", 16) + esc(o.value) + "</button>"; }).join("") + "</div>"), $(".sf-anders", x) || $(".sf-fehl", x));
        var anders = $(".sf-anders", x);
        if (anders) anders.hidden = sel.value !== anders.getAttribute("data-wenn");
        $$(".sf-chip", x).forEach(function (b) { b.onclick = function () {
          if (!x.hasAttribute("data-pflicht") && b.getAttribute("aria-pressed") === "true") { b.setAttribute("aria-pressed", "false"); sel.value = ""; if (anders) anders.hidden = true; sel.dispatchEvent(new Event("change", { bubbles: true })); leer(); return; }
          $$(".sf-chip", x).forEach(function (y) { y.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); sel.value = b.textContent;
          if (anders) { anders.hidden = sel.value !== anders.getAttribute("data-wenn"); if (!anders.hidden) andersFeld(anders).focus(); } sel.dispatchEvent(new Event("change", { bubbles: true })); x.classList.remove("fehlt"); sel.removeAttribute("aria-invalid"); leer(); }; });
      });
      function el(x) { return $("input:not([hidden]), textarea", x) || $('.sf-chip[aria-pressed="true"]', x) || $(".sf-chip", x) || $("select", x); }
      function felder(k) { return $$(".sf-feld", gr[k]).filter(function (x) { return !x.hidden; }); }
      /* „Weiter“ wird farbig, sobald alles Nötige da ist; der Pfeil stupst dann einmal kurz nach vorn */
      function leer() {
        var war = weiter.classList.contains("sf-leer");
        weiter.classList.toggle("sf-leer", i < N - 1 && felder(i).some(function (x) { return x.hasAttribute("data-pflicht") && !$("input, select, textarea", x).value.trim(); }));
        if (war && !weiter.classList.contains("sf-leer") && !weiter.hidden && !ruhig()) { var pf = $("svg", weiter); if (pf) pf.animate([{ transform: "none" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 420, easing: E }); }
      }
      function fehler(x) {
        var m = fehlerVon(x, f), e2 = $("input, select, textarea", x), t = $(".sf-fehl", x);
        if (m === "Bitte ausfüllen." && e2.hidden) m = e2.classList.contains("sf-mehr") ? "Bitte mindestens eine Möglichkeit antippen." : /Bereich/.test(x.getAttribute("data-l")) ? "Bitte einen Bereich antippen." : "Bitte eine Antwort antippen.";
        x.classList.toggle("fehlt", !!m); if (m) { t.textContent = m; e2.setAttribute("aria-invalid", "true"); } else e2.removeAttribute("aria-invalid");
        return m;
      }
      function pruefeSchritt(k) { var erst = null; felder(k).forEach(function (x) { if (fehler(x) && !erst) erst = x; }); return erst; }
      var weit = 0;
      function geh(n, r, fokus) {
        var b = buehne, h0 = b.offsetHeight;
        i = n; weit = Math.max(weit, i);
        segsSetzen(s, i, weit);
        zur.lastChild.textContent = i ? "Zurück" : "Anderes Anliegen";
        gr.forEach(function (g, k) { g.hidden = k !== i; });
        weiter.hidden = i === N - 1; senden.hidden = i < N - 1; if (nach) nach.hidden = i < N - 1;
        leer();
        if (fokus) { var fl = felder(i), ft = fl.filter(function (x) { return !$("input, select, textarea", x).value.trim(); })[0] || fl[0], z = el(ft); if (z) z.focus({ preventScroll: true }); }
        if (ruhig() || r === 0) return;
        var h1 = b.offsetHeight; b.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 300, easing: E });
        gr[i].animate([{ opacity: 0, transform: "translateX(" + (r * 28) + "px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: E });
      }
      function vor() { var x = pruefeSchritt(i); if (x) { var z = el(x); if (z) z.focus(); return; } geh(i + 1, 1, true); }
      weiter.onclick = vor;
      f.addEventListener("input", leer); f.addEventListener("change", leer);
      f.addEventListener("keydown", function (e) { if (e.key === "Enter" && i < N - 1 && e.target.tagName === "INPUT") { e.preventDefault(); vor(); } });
      f.addEventListener("submit", function (e) {
        if (i < N - 1) { e.preventDefault(); e.stopImmediatePropagation(); vor(); return; }
        for (var k = 0; k < N; k++) { var x = pruefeSchritt(k); if (x) { e.preventDefault(); e.stopImmediatePropagation(); if (k !== i) geh(k, -1, false); var z = el(x); if (z) z.focus(); return; } }
      });
      zur.onclick = function () { if (i > 0) geh(i - 1, -1, true); else start(-1); };
      /* Balken antippen: zurück geht immer, nach vorn nur, wenn die Schritte dazwischen stimmen */
      segsBinden(s, function (k) {
        if (k < i) { geh(k, -1, true); return; }
        for (var j = i; j < k; j++) { var x = pruefeSchritt(j); if (x) { if (j !== i) geh(j, 1, false); var z = el(x); if (z) z.focus(); return; } }
        geh(k, 1, true);
      });
      geh(0, 0, false);
    }
    var MERK = {};
    function formular(k) {
      var d = F[k];
      wechsle(kopf("Anderes Anliegen", d.t, (GRUPPEN[k] || [[d.t]]).map(function (g) { return g[0]; }), 0) + '<form class="sf-form" novalidate>' + d.felder.map(feld).join("") +
        (d.nach ? '<p class="sf-hinweis sf-st">' + esc(d.nach) + "</p>" : "") +
        '<button class="sf-btn sf-senden sf-st" type="submit">' + ic("mail") + "E-Mail vorbereiten</button></form>", 0, function (s) {
        $(".sf-zurueck", s).onclick = function () { start(-1); };
        var f = $("form", s); nimmFehlerWeg(f);
        /* Eingaben bleiben erhalten, wenn man kurz zur Auswahl zurückgeht (nur solange die Seite offen ist) */
        var feldEls = $$("input, select, textarea", f);
        if (MERK[k]) feldEls.forEach(function (x, j) { if (MERK[k][j]) { x.value = MERK[k][j]; if (x.tagName !== "SELECT") x.dispatchEvent(new Event("input", { bubbles: true })); } });
        if (VORFRAGE && k === "frage") { var ta = $("textarea", f); if (ta && !ta.value.trim()) { ta.value = VORFRAGE; ta.dispatchEvent(new Event("input", { bubbles: true })); } VORFRAGE = ""; }
        f.addEventListener("input", function () { MERK[k] = feldEls.map(function (x) { return x.value; }); });
        f.addEventListener("change", function () { MERK[k] = feldEls.map(function (x) { return x.value; }); });
        if (vorBer) { $$(".sf-feld:not(.sf-k2) select", f).forEach(function (x) { if (x.innerHTML.indexOf("<option>" + vorBer + "</option>") > -1) x.value = vorBer; }); vorBer = ""; MERK[k] = feldEls.map(function (x) { return x.value; }); }
        if (GRUPPEN[k]) schrittweise(s, f, GRUPPEN[k]);
        /* Mehrere Tage antippen */
        $$(".sf-mw", f).forEach(function (c) {
          var inp = $(".sf-mehr", c.parentNode), bs = $$(".sf-chip", c);
          var an = function () { var w = inp.value.split(", "); bs.forEach(function (b) { b.setAttribute("aria-pressed", w.indexOf(b.textContent) > -1 ? "true" : "false"); }); };
          an();
          bs.forEach(function (b) { b.onclick = function () {
            b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
            inp.value = bs.filter(function (x) { return x.getAttribute("aria-pressed") === "true"; }).map(function (x) { return x.textContent; }).join(", ");
            inp.removeAttribute("aria-invalid"); inp.dispatchEvent(new Event("input", { bubbles: true }));
          }; });
        });
        /* Geschwisterkinder: „Weiteres Kind hinzufügen“ zeigt die Felder fürs 2. Kind */
        var k2 = $$(".sf-k2", f), plus = null;
        if (k2.length) {
          k2.filter(function (x) { return x.parentNode === k2[0].parentNode; }).pop().insertAdjacentHTML("afterend", '<button class="sf-plus" type="button" aria-expanded="false"></button>');
          plus = $(".sf-plus", f);
          var setK2 = function (an, fokus) {
            k2.forEach(function (x) { x.hidden = !an; });
            plus.setAttribute("aria-expanded", an ? "true" : "false"); plus.classList.toggle("sf-plus-weg", an);
            plusText(plus, an);
            MERK[k + "-k2"] = an; f.dispatchEvent(new Event("input"));
            if (an && fokus) { var z = $("input", k2[0]); if (z) z.focus(); }
          };
          plus.onclick = function () { setK2(plus.getAttribute("aria-expanded") !== "true", true); };
          setK2(!!MERK[k + "-k2"], false);
        }
        f.addEventListener("submit", function (e) {
          e.preventDefault(); if (!pruefe(f)) return;
          var zeilen = [], name = "", nachricht = "";
          $$(".sf-feld", f).forEach(function (x) {
            if (x.hidden) return;
            var el = $("input, select, textarea", x), v = el.value.trim(), l = x.getAttribute("data-l"), an = $(".sf-anders", x);
            if (an && !an.hidden && andersFeld(an).value.trim()) v = andersFeld(an).value.trim();
            if (el.tagName === "TEXTAREA") { nachricht = v; return; }
            if (/^(Ihr Name|Name der Eltern|Name)$/.test(l)) name = v;
            if (v || x.hasAttribute("data-pflicht")) zeilen.push(l + ": " + v);
          });
          zeilen = zeilen.filter(function (z) { return !/^Ihr Name/.test(z); });
          if (d.nach) zeilen.push(d.nach);
          var mehr = k2.length && !k2[0].hidden;
          var text = ["Liebes Team,", (mehr && d.satz2) || d.satz || nachricht, zeilen.join("\n"), "Viele Grüße\n" + name].filter(function (t) { return t.trim(); }).join("\n\n");
          delete MERK[k]; delete MERK[k + "-k2"];
          var wert = function (l) { var x = $$(".sf-feld", f).filter(function (y) { return y.getAttribute("data-l") === l && !y.hidden; })[0]; return x ? $("input, select, textarea", x).value.trim() : ""; };
          var kinder = [wert("Name des Kindes"), wert("Name des 2. Kindes")].filter(Boolean).join(" und "), kal = null;
          if (k === "urlaub") kal = { titel: kinder + " nicht in der Kita", von: isoAus(wert("Abwesend von")), bis: isoAus(wert("Abwesend bis")), text: "Abwesenheit gemeldet beim Kinderhort Grombühl.", datei: "abwesenheit" };
          if (k === "abhol") kal = { titel: wert("Abholende Person (Name)") + " holt " + kinder + " ab" + (wert("Uhrzeit") ? " (" + wert("Uhrzeit") + ")" : ""), von: isoAus(wert("Abholung am")), text: "Abholung angekündigt beim Kinderhort Grombühl. Die Person bringt einen Ausweis mit.", datei: "abholung" };
          if (kal) { kal.bis = kal.bis || kal.von; if (!/^\d{4}-\d{2}-\d{2}$/.test(kal.von) || !/^\d{4}-\d{2}-\d{2}$/.test(kal.bis)) kal = null; }
          var th = $$(".sf-feld", f).filter(function (x) { return x.getAttribute("data-l") === "Thema"; })[0], thv = th ? $("select", th).value : "";
          FREI = nachricht; senden(d.betreff + (thv ? " – " + thv : ""), text, "Fast geschafft", "", kal);
        });
      });
    }

    /* Krankmeldung in drei Schritten (C) */
    var c = {};
    /* Krankmeldung: Balken antippen – zurück immer, nach vorn, wenn Gruppe bzw. Zeitraum schon gewählt sind */
    function kSegs(s, i) {
      var weit = c.von && c.bis ? 2 : c.gruppe ? 1 : 0;
      $$(".sf-seg", s).forEach(function (b, k) { gesperrt(b, k > Math.max(i, weit)); });
      segsBinden(s, function (k) { var r = k < i ? -1 : 1; if (k === 0) k1(r); else if (k === 1) k2(r); else k3(r); });
    }
    function k1(r) {
      wechsle(kopf("Anderes Anliegen", "In welche Gruppe geht Ihr Kind?", ["Gruppe", "Zeitraum", "Name und Absenden"], 0) +
        GR.map(function (b) { return '<p class="sf-bereich sf-st">' + esc(b[0]) + '</p><div class="sf-chips sf-st">' + b[1].map(function (g) { return '<button class="sf-chip" type="button" data-n="' + esc(g[1]) + '" aria-pressed="' + (c.gruppe === g[0]) + '">' + ic("ok", 16) + esc(g[0]) + "</button>"; }).join("") + "</div>"; }).join(""), r, function (s) {
        $(".sf-zurueck", s).onclick = function () { start(-1); }; kSegs(s, 0);
        $$(".sf-chip", s).forEach(function (b) { b.onclick = function () { $$(".sf-chip", s).forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); c.gruppe = b.textContent; c.nr = b.getAttribute("data-n"); setTimeout(function () { k2(1); }, ruhig() ? 0 : 220); }; });
      });
    }
    function k2(r) {
      var heute = new Date(), tag = heute.getDay(), fr = tag >= 1 && tag <= 5 ? 5 - tag : 0;
      var W = [["Nur heute", datum(heute), datum(heute)], ["Heute und morgen", datum(heute), datum(plus(1))], ["Bis Ende der Woche", datum(heute), datum(plus(fr))]];
      wechsle(kopf("Zurück", "Wie lange fehlt Ihr Kind?", ["Gruppe", "Zeitraum", "Name und Absenden"], 1) + '<p class="sf-was sf-st">' + esc(c.gruppe) + "</p>" +
        '<div class="sf-chips sf-st">' + W.map(function (w, i) { return '<button class="sf-chip" type="button" data-i="' + i + '" aria-pressed="' + (c.wahl === w[0]) + '">' + ic("ok", 16) + esc(w[0]) + "</button>"; }).join("") + "</div>" +
        '<div class="sf-feld sf-st sf-bis"><label for="sf-bis">Oder bis einschließlich:</label><div class="sf-reihe">' + datumEingabe("sf-bis", "bis", ' data-min="' + tageWeg(0) + '" data-max="' + tageWeg(366) + '"') + '<button class="sf-btn sf-hell" type="button">Weiter</button></div><span class="sf-fehl" id="sf-bis-f">Bitte ein Datum eingeben.</span></div>', r, function (s) {
        $(".sf-zurueck", s).onclick = function () { k1(-1); }; kSegs(s, 1);
        $$(".sf-chip", s).forEach(function (b) { b.onclick = function () { var w = W[+b.getAttribute("data-i")]; $$(".sf-chip", s).forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); c.wahl = w[0]; c.von = w[1]; c.bis = w[2]; setTimeout(function () { k3(1); }, ruhig() ? 0 : 220); }; });
        var bis = $("#sf-bis", s);
        bis.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $(".sf-reihe .sf-btn", s).click(); } });
        $(".sf-reihe .sf-btn", s).onclick = function () { var bf = bis.closest(".sf-feld"); var bm = datumMeldung(bis); if (bm) { $(".sf-fehl", bf).textContent = bm === "Dieses Datum liegt zu weit in der Zukunft." ? "Bitte ein Datum innerhalb eines Jahres eingeben." : bm; bf.classList.add("fehlt"); bis.setAttribute("aria-invalid", "true"); bis.focus(); wackel(bis.parentNode); return; } bf.classList.remove("fehlt"); bis.removeAttribute("aria-invalid"); c.wahl = ""; c.von = datum(heute); c.bis = bis.value.trim(); k3(1); };
      });
    }
    function k3(r) {
      var zeit = c.von === c.bis ? c.von : c.von + " – " + c.bis;
      wechsle(kopf("Zurück", "Fast fertig", ["Gruppe", "Zeitraum", "Name und Absenden"], 2) + '<form class="sf-form" novalidate>' + feld(["Name des Kindes", "text", 1]) +
        feld(["Name des 2. Kindes", "text", 1, "", "", "", "", "k2"]) + feld(["Gruppe / Bereich (2. Kind)", "gruppe", 1, "", "", "", "", "k2"]) +
        '<button class="sf-plus sf-st" type="button" aria-expanded="false"></button>' + feld(["Grund", "text", 0, "", "z. B. Fieber …"]) +
        '<dl class="sf-zus sf-st"><div><dt>Gruppe</dt><dd>' + esc(c.gruppe) + "</dd></div><div><dt>Zeitraum</dt><dd>" + esc(zeit) + "</dd></div></dl>" +
        '<button class="sf-btn sf-senden sf-st" type="submit">' + ic("mail") + "Krankmeldung vorbereiten</button>" +
        '<p class="sf-klein sf-st">Lieber anrufen? ' + esc(c.gruppe) + ': <a href="tel:+499312789892' + esc(c.nr) + '">' + ic("phone", 15) + "0931&nbsp;2789892&nbsp;" + esc(c.nr) + "</a></p></form>", r, function (s) {
        $(".sf-zurueck", s).onclick = function () { k2(-1); }; kSegs(s, 2);
        var f = $("form", s); nimmFehlerWeg(f);
        /* Geschwisterkind: wie bei den anderen Formularen ein- und ausklappen */
        var k2 = $$(".sf-k2", f), plus = $(".sf-plus", f);
        var setK2 = function (an, fokus) {
          k2.forEach(function (x) { x.hidden = !an; });
          plus.setAttribute("aria-expanded", an ? "true" : "false"); plus.classList.toggle("sf-plus-weg", an);
          plusText(plus, an);
          c.k2 = an; if (an && fokus) $("input", k2[0]).focus();
        };
        plus.onclick = function () { setK2(plus.getAttribute("aria-expanded") !== "true", true); };
        setK2(!!c.k2, false);
        f.addEventListener("submit", function (e) {
          e.preventDefault(); if (!pruefe(f)) return;
          var wert = function (l) { var x = $$(".sf-feld", f).filter(function (y) { return y.getAttribute("data-l") === l && !y.hidden; })[0]; return x ? $("input, select", x).value.trim() : ""; };
          var grund = wert("Grund"), zwei = wert("Name des 2. Kindes");
          var text = "Liebes Team,\n\n" + (zwei ? "unsere Kinder können" : "unser Kind kann") + " leider nicht in die Einrichtung kommen.\n\nName des Kindes: " + wert("Name des Kindes") + "\nGruppe / Bereich: " + c.gruppe +
            (zwei ? "\nName des 2. Kindes: " + zwei + "\nGruppe / Bereich (2. Kind): " + wert("Gruppe / Bereich (2. Kind)") : "") +
            "\nAbwesend von – bis: " + c.von + " – " + c.bis + (grund ? "\nGrund: " + grund : "") + "\n\nViele Grüße\n";
          FREI = ""; senden("Krankmeldung / Abwesenheit", text, "Fast geschafft", "Gute Besserung!");
        });
      });
    }

    function zeige(k, r) { if (k === "krank") { c = {}; k1(r || 0); } else if (F[k]) formular(k); }
    function binde(s) { $$(".sf-k", s).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); a.classList.add("sf-gedrueckt"); setTimeout(function () { zeige(a.getAttribute("data-k"), 0); }, ruhig() ? 0 : 120); }); }); }
    function start(r) { wechsle(startHTML.replace(/^<div class="sf-seite sf-kacheln">|<\/div>$/g, ""), r || 0, function (s) { s.classList.add("sf-kacheln"); binde(s); }); }
    function telefonSauber(e) {
      var t = e.target; if (t.type !== "tel") return;
      var alt = t.value, pos = t.selectionStart || alt.length, vor = alt.slice(0, pos);
      var sauber = function (x, anfang) { x = x.replace(/[^\d+ \/-]/g, ""); x = x.replace(/^ +/, ""); return (anfang && x.charAt(0) === "+" ? "+" : "") + x.replace(/\+/g, "").replace(/ {2,}/g, " "); };
      var neu = sauber(alt, true); if (neu === alt) return;
      var neuPos = sauber(vor, true).length; t.value = neu.slice(0, 20); try { t.setSelectionRange(neuPos, neuPos); } catch (x) {}
      var nz = t.parentNode.querySelector(".sf-nurz"); if (nz && /[^\d+ \/-]/.test(alt.replace(/^\s+/, "")) && !ruhig()) { nz.classList.add("da"); clearTimeout(nz.t); nz.t = setTimeout(function () { nz.classList.remove("da"); }, 1100); }
    }
    buehne.addEventListener("input", telefonSauber);
    buehne.addEventListener("input", function (e) {
      var t = e.target; if (!t.classList || !t.classList.contains("sf-dat")) return;
      var alt = t.value, pos = t.selectionStart == null ? alt.length : t.selectionStart, amEnde = pos >= alt.length;
      var neu = datumMaske(alt, /^delete/.test(e.inputType || "")); if (neu === alt) return;
      var ziffern = alt.slice(0, pos).replace(/\D/g, "").length, np = neu.length;
      if (!amEnde) { np = 0; for (var z = 0; np < neu.length && z < ziffern; np++) if (/\d/.test(neu.charAt(np))) z++; }
      t.value = neu; try { t.setSelectionRange(np, np); } catch (x) {}
    });
    /* Kurz getipptes Datum selbst ergänzen: 20.3.27 oder 200327 wird 20.03.2027; ohne Jahr der nächste solche Tag (nicht beim Geburtsdatum) */
    function jahrDazu(t) {
      var m = /^(\d{1,2})\.(\d{1,2})\.?(\d{2})?$/.exec(t.value.trim()); if (!m) return;
      var geb = t.hasAttribute("data-geb"), heute = tageWeg(0), tm = ("0" + m[1]).slice(-2) + "." + ("0" + m[2]).slice(-2) + ".", j;
      if (m[3]) { j = 2000 + +m[3]; if (geb && isoAus(tm + j) > heute) return; }
      else { if (geb) return; j = new Date().getFullYear(); if (isoAus(tm + j) < heute) j++; }
      t.value = tm + j; t.dispatchEvent(new Event("input", { bubbles: true }));
    }
    function istDat(t) { return t && t.classList && t.classList.contains("sf-dat"); }
    /* kurz warten: sonst rutscht „Weiter“ durch den neuen Wochentag unter dem Finger weg */
    buehne.addEventListener("focusout", function (e) { var t = e.target; if (istDat(t)) setTimeout(function () { if (t.isConnected && document.activeElement !== t) jahrDazu(t); }, 250); });
    buehne.addEventListener("keydown", function (e) { if (e.key === "Enter" && istDat(e.target)) jahrDazu(e.target); }, true);
    buehne.addEventListener("click", function (e) { if (e.target.closest("button")) $$(".sf-dat", buehne).forEach(jahrDazu); }, true);
    /* Langer Text: Nachrichtenfeld wächst mit (ohne Verzögerung), ab ca. 18 Zeilen Scrollbalken */
    buehne.addEventListener("input", function (e) {
      var t = e.target; if (t.tagName !== "TEXTAREA") return;
      if (!t.h0) t.h0 = t.offsetHeight; var max = Math.max(t.h0, Math.round(innerHeight * .6));
      t.style.height = "auto"; var z = t.scrollHeight + 3; t.style.height = Math.min(Math.max(z, t.h0), max) + "px"; t.style.overflowY = z > max ? "auto" : "hidden";
    });
    /* Datum vollständig und gültig: Haken + Wochentag */
    buehne.addEventListener("input", function (e) {
      var t = e.target; if (!t.classList || !t.classList.contains("sf-dat")) return;
      var i = isoAus(t.value.trim()), ok = i && i !== "x" && !datumMeldung(t), w = document.getElementById(t.id + "-w");
      t.parentNode.classList.toggle("ok", !!ok);
      if (w) { w.textContent = ok ? new Date(+i.slice(0, 4), +i.slice(5, 7) - 1, +i.slice(8, 10)).toLocaleDateString("de-DE", { weekday: "long" }) : ""; w.classList.toggle("da", !!ok); }
    });
    /* Ungesendete Eingaben nicht aus Versehen verlieren */
    var getippt = false;
    buehne.addEventListener("input", function (e) { if (e.target.matches("input:not([type=date]), textarea") && e.target.value.trim()) getippt = true; });
    addEventListener("beforeunload", function (e) { if (getippt) { e.preventDefault(); e.returnValue = ""; } });
    function datumVoll(e) { var t = e.target; if (t.type === "date" && t.parentNode.classList.contains("sf-datum")) t.parentNode.classList.toggle("voll", !!t.value); }
    buehne.addEventListener("input", datumVoll); buehne.addEventListener("change", datumVoll);
    binde(buehne);
    /* alte Sprungziele (#krank, #platz …) öffnen direkt das passende Formular */
    var vorBer = "", SPRUNG = {}; $$(".sf-k", buehne).forEach(function (x) { SPRUNG[x.id] = x.getAttribute("data-k"); });
    function ausAdresse() { var h = hashText().replace(/^kontakt[:-]/, ""), m = /^([a-z]+)-(kinderkrippe|kindergarten|kinderhort)$/.exec(h), k; if (m) { h = m[1]; vorBer = m[2].charAt(0).toUpperCase() + m[2].slice(1); } k = h && SPRUNG[h]; if (k) { sofort = true; var strich = !ruhig(); if (!sf.classList.contains("visible")) { sf.style.transition = "none"; sf.classList.add("visible"); requestAnimationFrame(function () { requestAnimationFrame(function () { sf.style.transition = ""; }); }); } zeige(k, 0);
        var uh = $(".sf-seite h3", buehne); if (strich && uh) { var st = document.createElement("span"); st.className = "sf-strich"; st.setAttribute("aria-hidden", "true"); uh.appendChild(st); setTimeout(function () { st.remove(); }, 2200); } var hin = function () { sf.scrollIntoView({ block: "start" }); }; setTimeout(hin, 60); if (document.readyState !== "complete") addEventListener("load", function () { setTimeout(hin, 30); }); } }
    ausAdresse(); addEventListener("hashchange", ausAdresse);
  })();

  /* ---------- Am Handy kürzer: Wochentage umschalten, lange Texte zum Aufklappen ---------- */
  (function () {
    var mq = matchMedia("(max-width: 760px)");
    function still() { return reduced || root.classList.contains("calm"); }
    /* von der alten auf die neue Höhe aufgehen statt springen */
    function gleite(el, von) {
      if (still() || !el.animate) return; var bis = el.offsetHeight; if (bis <= von) return;
      el.animate([{ height: von + "px", overflow: "hidden" }, { height: bis + "px", overflow: "hidden" }], { duration: 280, easing: "cubic-bezier(.23, 1, .32, 1)" });
    }
    /* neu messen, sobald ein Bereich sichtbar wird oder seine Breite wechselt (z. B. zuerst verborgene Seiten) */
    function beobachte(el, fn) {
      addEventListener("resize", fn); fn(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn);
      if (!("ResizeObserver" in window)) return; var b = el.clientWidth;
      new ResizeObserver(function () { if (el.clientWidth !== b) { b = el.clientWidth; if (b) requestAnimationFrame(fn); } }).observe(el);
    }
    /* Wischkarten: lange Texte kurz halten, damit alle Karten etwa gleich hoch sind und keine leer wirkt */
    $$(".rooms.wisch .txt p, .info-grid.wisch .info-card > p:last-child").forEach(function (p, n) {
      if (!p.id) p.id = "wk-" + n;
      var karte = p.closest(".room, .info-card"), b = document.createElement("button"); b.type = "button"; b.className = "kl-knopf wk-knopf";
      b.setAttribute("aria-controls", p.id); b.setAttribute("aria-expanded", "false"); b.innerHTML = "<span>Weiterlesen</span>";
      p.classList.add("wk-text"); p.after(b);
      b.addEventListener("click", function () {
        var vorher = p.offsetHeight, auf = karte.classList.toggle("wk-auf");
        b.setAttribute("aria-expanded", auf ? "true" : "false"); b.firstChild.textContent = auf ? "Weniger anzeigen" : "Weiterlesen";
        if (auf) gleite(p, vorher);
      });
      /* fehlen höchstens zwei Zeilen, steht der Text gleich ganz da */
      function pruefen() {
        if (karte.classList.contains("wk-auf") || !karte.clientWidth) return;
        p.classList.toggle("wk-ganz", false);
        var knapp = p.scrollHeight - p.clientHeight <= parseFloat(getComputedStyle(p).lineHeight) * 2 + 4;
        p.classList.toggle("wk-ganz", knapp); b.classList.toggle("kl-unnoetig", knapp);
      }
      beobachte(karte, pruefen);
    });
    /* „Was uns besonders macht“: ist in einer Karte noch Platz, zeigt sie gleich einen Punkt mehr */
    $$(".feature-groups.wisch").forEach(function (g) {
      function fuelle() {
        $$(".fx-da", g).forEach(function (x) { x.classList.toggle("fx-da", false); });
        if (!mq.matches || !g.clientWidth || g.classList.contains("all")) return; var h = g.clientHeight;
        $$(".fx", g).forEach(function (x) { x.classList.add("fx-da"); if (g.clientHeight > h + 1) x.classList.toggle("fx-da", false); });
      }
      beobachte(g, fuelle);
    });
    /* Tagesablauf: „Montag bis Donnerstag“ und „Freitags“ als Umschalter statt untereinander */
    $$("#tagesablauf").forEach(function (sec) {
      var subs = $$(".timeline-sub", sec).filter(function (h) { return /^(Montag bis Donnerstag|Freitags)$/.test(h.textContent.trim()); });
      if (subs.length !== 2) return;
      var listen = subs.map(function (h) { h.classList.add("tl-wahl-sub"); return h.nextElementSibling; });
      var wahl = document.createElement("div"); wahl.className = "tl-wahl"; wahl.setAttribute("role", "group"); wahl.setAttribute("aria-label", "Tagesablauf für");
      var knoepfe = ["Montag bis Donnerstag", "Freitag"].map(function (t, i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = t;
        b.addEventListener("click", function () { zeige(i); });
        wahl.appendChild(b); return b;
      });
      subs[0].before(wahl);
      function zeige(i) {
        knoepfe.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
        subs.forEach(function (h, k) { h.classList.toggle("tl-aus", k !== i); listen[k].classList.toggle("tl-aus", k !== i); });
        if (bereit && !still() && listen[i].animate) listen[i].animate([{ opacity: 0, translate: (i ? 10 : -10) + "px 0" }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: "cubic-bezier(.23, 1, .32, 1)" });
      }
      var bereit = false; setTimeout(function () { bereit = true; }, 0);
      zeige(new Date().getDay() === 5 ? 1 : 0);
      gleitKnopf(wahl);
    });
    /* Lange Texte: am Handy erst ein Stück, „Weiterlesen“ klappt den Rest auf */
    $$(".kurz-lesen").forEach(function (box, n) {
      if (!box.id) box.id = "kl-" + n;
      var b = document.createElement("button"); b.type = "button"; b.className = "kl-knopf";
      b.setAttribute("aria-controls", box.id); b.setAttribute("aria-expanded", "false");
      var mehr = box.dataset.kl || "Weiterlesen";
      b.innerHTML = "<span></span>"; b.firstChild.textContent = mehr;
      box.after(b);
      b.addEventListener("click", function () {
        var vorher = box.offsetHeight, auf = box.classList.toggle("kl-auf");
        if (auf) gleite(box, vorher);
        b.setAttribute("aria-expanded", auf ? "true" : "false");
        b.firstChild.textContent = auf ? "Weniger anzeigen" : mehr;
        if (!auf && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start" });
      });
      /* kurze Texte brauchen den Knopf nicht */
      function pruefen() { b.classList.toggle("kl-unnoetig", mq.matches && !box.classList.contains("kl-auf") && box.scrollHeight <= box.clientHeight + 4); }
      if (mq.addEventListener) mq.addEventListener("change", pruefen); else mq.addListener(pruefen);
      beobachte(box, pruefen);
    });
  })();

  /* ---------- Advent: Schneeflocken oben, Tannen am Fuß (1.12. bis 6.1., danach von selbst aus) ---------- */
  (function () {
    var d = new Date(), m = d.getMonth(), t = d.getDate();
    var an = (m === 11) || (m === 0 && t <= 6);
    if (/[?&]advent=1/.test(location.search)) an = true;
    if (/[?&]advent=0/.test(location.search)) an = false;
    if (!an) return;
    root.classList.add("advent");
    var NS = "http://www.w3.org/2000/svg";
    function svg(vb, inner) { var e = document.createElementNS(NS, "svg"); e.setAttribute("viewBox", vb); e.setAttribute("aria-hidden", "true"); e.setAttribute("focusable", "false"); e.innerHTML = inner; return e; }
    var FLOCKE = '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2 2.2M12 2l2 2.2M12 22l-2-2.2M12 22l2-2.2M3.3 7l2.9.6M3.3 7l.9 2.9M20.7 17l-2.9-.6M20.7 17l-.9-2.9M3.3 17l.9-2.9M3.3 17l2.9-.6M20.7 7l-.9 2.9M20.7 7l-2.9.6"/>';
    var held = $(".lp-hero, .page-hero");
    if (held) {
      var box = document.createElement("div"); box.className = "schnee"; box.setAttribute("aria-hidden", "true");
      var n = innerWidth < 700 ? 10 : 16;
      for (var i = 0; i < n; i++) {
        var f = document.createElement("i"), g = i / n;
        f.style.setProperty("--x", (4 + ((i * 37) % 92)) + "%");
        f.style.setProperty("--y", (8 + ((i * 53) % 80)) + "%");
        f.style.setProperty("--s", (13 + ((i * 7) % 11)) + "px");
        f.style.setProperty("--d", (11 + ((i * 5) % 8)) + "s");
        f.style.setProperty("--v", (-g * 16).toFixed(1) + "s");
        f.className = i % 3 === 0 ? "fl-r" : "";
        f.appendChild(svg("0 0 24 24", FLOCKE));
        box.appendChild(f);
      }
      /* Flocken in dieselbe Ebene wie Schrift und Foto: hinter der Schrift, über dem Foto */
      var txt = $(".lp-hero-txt, .page-hero-content", held), ziel = txt ? txt.parentElement : held;
      ziel.classList.add("mit-schnee");
      ziel.insertBefore(box, ziel.firstChild);
      var hoehe = function () { box.style.setProperty("--fall", (box.offsetHeight + 40) + "px"); };
      hoehe(); addEventListener("resize", hoehe, { passive: true });
    }
    var fuss = $(".site-footer");
    if (fuss) {
      var TANNE = '<path class="tb" d="M20 1 31 17h-5l9 13h-6l10 16H1l10-16H5l9-13H9z"/><rect class="ts" x="17" y="46" width="6" height="9" rx="1"/>';
      var STERN = '<path class="st" d="M20 -7l2 4.3 4.6.6-3.4 3.2.9 4.6L20 3.4 15.9 5.7l.9-4.6-3.4-3.2 4.6-.6z"/>';
      var reihe = document.createElement("div"); reihe.className = "tannen"; reihe.setAttribute("aria-hidden", "true");
      [[6, 46, 0], [10, 34, 1], [18, 40, 3], [27, 58, 0], [31, 38, 1], [44, 36, 4], [48, 50, 3], [58, 42, 1], [66, 34, 4], [74, 64, 2], [79, 40, 0], [87, 36, 3], [94, 50, 1]].forEach(function (b) {
        var e = svg("0 -8 40 64", TANNE + (b[2] === 2 ? STERN : ""));
        e.setAttribute("class", "tanne" + (b[2] === 1 || b[2] === 4 ? " hell" : "") + (b[2] >= 3 ? " nur-gross" : ""));
        e.style.setProperty("--x", b[0] + "%"); e.style.setProperty("--h", b[1] + "px");
        reihe.appendChild(e);
      });
      var welle = $(".foot-wave .w1", fuss);
      fuss.insertBefore(reihe, welle ? welle.ownerSVGElement.nextSibling : fuss.firstChild);
      /* Jede Tanne steht genau auf der Hügelkante */
      var stelle = function () {
        if (!welle || !welle.getTotalLength) return;
        var bx = welle.ownerSVGElement.getBoundingClientRect(), L = welle.getTotalLength();
        if (!bx.width) return;
        reihe.querySelectorAll(".tanne").forEach(function (e) {
          var ziel = parseFloat(e.style.getPropertyValue("--x")) / 100 * 1440, lo = 0, hi = L * 0.6;
          for (var k = 0; k < 24; k++) { var mid = (lo + hi) / 2; if (welle.getPointAtLength(mid).x < ziel) lo = mid; else hi = mid; }
          var py = welle.getPointAtLength(lo).y;
          e.style.setProperty("--b", Math.round(bx.height - py / 60 * bx.height - 4) + "px");
        });
      };
      stelle(); addEventListener("resize", stelle, { passive: true });
    }
  })();

  /* Leichte Sprache vorlesen: nur mit Stimmen, die auf dem Gerät liegen. So geht kein Text an fremde Dienste. */
  (function () {
    var knopf = $(".js-vorlesen"), sp = window.speechSynthesis;
    if (!knopf || !sp || !window.SpeechSynthesisUtterance) return;
    var wort = $(".vl-text", knopf), seite = knopf.closest(".lsp"), stimme = null, teile = [], nr = 0, lauf = 0, an = false, folgen = true, uhr, satz, block;
    var unten = document.createElement("button");
    unten.type = "button"; unten.className = "btn btn-primary vl-unten"; unten.hidden = true;
    unten.innerHTML = $(".vl-aus", knopf).innerHTML + "<span>Stopp</span>";
    document.body.appendChild(unten);

    function suche() {
      var d = sp.getVoices().filter(function (v) { return /^de\b|^de[-_]/i.test(v.lang) && v.localService; });
      stimme = d.filter(function (v) { return /^de[-_]DE/i.test(v.lang); })[0] || d[0] || null;
      if (stimme) knopf.hidden = false;
    }
    suche(); if (sp.addEventListener) sp.addEventListener("voiceschanged", suche);

    /* Sichtbare Zeilen der Reihe nach. Die Trennpunkte der Leichten Sprache werden nicht mitgelesen. */
    function sammle() {
      return $$(".lsp-kopf h1, .lsp-kopf > p:not(.lsp-marke), .lsp-block h2, .lsp-block p, .lsp-block li, .lsp-knoepfe .btn", seite).filter(function (e) {
        return e.getClientRects().length && !$("p, li", e) && text(e);
      });
    }
    function text(e) { return (e.innerText || "").replace(/[\u00b7\u00ad\u2060]/g, "").replace(/\s*\n\s*/g, ", ").replace(/([:.!?]),/g, "$1")
        .replace(/,? ?\(öffnet neuen Tab\)/, "").replace(/, \(/g, " (").replace(/ – /g, " bis ")
        .replace(/\b(Mo|Di|Mi|Do|Fr|Sa|So)(?= \d)/g, function (k) { return { Mo: "Montag", Di: "Dienstag", Mi: "Mittwoch", Do: "Donnerstag", Fr: "Freitag", Sa: "Samstag", So: "Sonntag" }[k]; })
        .replace(/0931[\d\s]+/, function (z) { return z.replace(/\s/g, "").split("").join(" "); }).trim(); }

    function marke(e) {
      if (satz) satz.classList.remove("vl-satz");
      var b = e && e.closest(".lsp-block");
      if (block && block !== b) block.classList.remove("vl-block");
      satz = e; block = b;
      if (e) e.classList.add("vl-satz"); if (b) b.classList.add("vl-block");
    }
    function zeige() {
      root.classList.toggle("vl-laeuft", an);
      wort.textContent = an ? "Stopp" : nr ? "Weiter vorlesen" : "Seite vorlesen";
      var q = knopf.getBoundingClientRect(); unten.hidden = !an || (q.bottom > 80 && q.top < innerHeight);
    }
    function halt(fertig) {
      lauf++; an = false; clearTimeout(uhr); sp.cancel(); if (fertig) nr = 0; marke(null); zeige();
    }
    function lies() {
      var e = teile[nr], l = lauf;
      if (!e) { halt(true); return; }
      marke(e);
      var q = e.getBoundingClientRect();
      if (folgen && (q.top < 100 || q.bottom > innerHeight - 110)) e.scrollIntoView({ block: "center", behavior: reduced || root.classList.contains("calm") ? "instant" : "smooth" });
      var u = lies.u = new SpeechSynthesisUtterance(text(e));   /* festhalten, sonst vergisst Safari das Ende */
      u.voice = stimme; u.lang = stimme.lang; u.rate = .9;
      u.onstart = function () { clearTimeout(uhr); };
      u.onend = function () { if (l !== lauf) return; nr++; lies(); };
      u.onerror = function () { if (l === lauf) halt(); };
      clearTimeout(uhr); uhr = setTimeout(function () { if (l === lauf) halt(); }, 8000);
      sp.speak(u);
    }
    function start() { sp.cancel(); lauf++; an = true; folgen = true; teile = sammle(); if (nr >= teile.length) nr = 0; lies(); zeige(); }

    knopf.addEventListener("click", function () { if (an) halt(); else start(); });
    unten.addEventListener("click", function () { halt(); knopf.focus({ preventScroll: true }); });
    /* Wer selbst scrollt, wird nicht zurückgeholt */
    ["wheel", "touchmove"].forEach(function (n) { addEventListener(n, function () { folgen = false; }, { passive: true }); });
    addEventListener("scroll", function () { if (an) zeige(); }, { passive: true });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && an) halt(); });
    addEventListener("pagehide", function () { if (an) halt(); });
  })();

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
