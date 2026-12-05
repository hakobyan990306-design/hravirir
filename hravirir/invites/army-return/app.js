/* «Բանակից վերադարձ» — զինվորական նամակ. սեղմելիս կնիք է խփվում «Ծառայությունն ավարտված է», ծրարը բացվում է, նամակը դուրս է գալիս */
(function () {
  "use strict";
  var K = window.K, C = K.C, esc = K.esc, t = K.t, u = K.u, pad = K.pad;
  var X = {
    letter: "Զինվորական նամակ", hint: "Սեղմեք՝ նամակը բացելու համար", stamp1: "Ծառայությունն", stamp2: "ավարտված է",
    welcome: "Բարի վերադարձ", inv: "Սիրով հրավիրում ենք Ձեզ", top: "Բանակից վերադարձ", home: "Տուն է վերադառնում",
    path: "Ծառայության ճանապարհը", call: "Զորակոչ", back: "Զորացրում", days: "օր ծառայություն",
    left: "Տոնին մնացել է", program: "Օրվա ծրագիր", rsvp: "Հարցաթերթիկ", rsvpLead: "Խնդրում ենք պատասխանել մինչև",
    fin: "Բարի վերադարձ, զինվոր", sign: "Սիրով սպասում ենք Ձեզ", service: "Ծառայություն"
  };
  function f(v) { return Math.round(v * 10) / 10; }
  var name = function () { return K.names()[0] || ""; };
  var sur = function () { return t(C.surname) || ""; };
  var sv = C.service || {}, d0 = sv.from ? new Date(sv.from) : null, d1 = sv.to ? new Date(sv.to) : null;
  function ym(d) { return u("months")[d.getMonth()] + " " + d.getFullYear(); }

  /* ---- նախշեր ---- */
  var seed = 11; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  // քողարկման (камуфляж) նախշ՝ անխափան սալիկ, մեղմ գույներով
  function camo(cols) {
    var W = 240, s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + W + '" viewBox="0 0 ' + W + " " + W + '"><rect width="' + W + '" height="' + W + '" fill="' + cols[0] + '"/>';
    for (var c = 1; c < cols.length; c++) for (var b = 0; b < 6; b++) {
      var cx = r() * W, cy = r() * W, R = 18 + r() * 26, n = 7, pts = [];
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, rr = R * (0.55 + r() * 0.7); pts.push([Math.cos(a) * rr * 1.5, Math.sin(a) * rr]); }
      var d = "";
      for (i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (i ? "Q" : "M" + f((pts[n - 1][0] + p[0]) / 2) + " " + f((pts[n - 1][1] + p[1]) / 2) + "Q") + f(p[0]) + " " + f(p[1]) + " " + f(m[0]) + " " + f(m[1]); }
      var rot = f(r() * 180);
      [-W, 0, W].forEach(function (ox) { [-W, 0, W].forEach(function (oy) {
        s += '<path transform="translate(' + f(cx + ox) + " " + f(cy + oy) + ") rotate(" + rot + ')" d="' + d + 'Z" fill="' + cols[c] + '"/>';
      }); });
    }
    return 'url("data:image/svg+xml,' + encodeURIComponent(s + "</svg>") + '")';
  }
  document.documentElement.style.setProperty("--camo", camo(["#3a4226", "#465030", "#2e351d", "#555f3a"]));
  document.documentElement.style.setProperty("--camo-l", camo(["#e9e2cc", "#e1d8bd", "#ece6d3", "#ddd3b6"]));

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z"/></svg>';
  function flag() { return '<div class="flag rv" aria-hidden="true"><i></i><i></i><i></i></div>'; }
  function laurel(cls) {   // դափնեպսակ աստղով
    var leaves = "", R = 40, cx = 60, cy = 54;
    for (var i = 0; i < 8; i++) {   // ձախ ճյուղը ներքևից վեր, աջը՝ հայելային
      var a = 108 + i * 18, rad = a * Math.PI / 180, x = cx + Math.cos(rad) * R, y = cy + Math.sin(rad) * R, rot = a + 90 - 32, s = 1 - i * .05;
      [[x, rot], [120 - x, 180 - rot]].forEach(function (p) {
        leaves += '<ellipse cx="' + f(p[0]) + '" cy="' + f(y) + '" rx="' + f(9 * s) + '" ry="' + f(3.6 * s) + '" transform="rotate(' + f(p[1]) + " " + f(p[0]) + " " + f(y) + ')"/>';
      });
    }
    return '<svg class="laurel ' + (cls || "") + '" viewBox="0 0 120 110" aria-hidden="true"><g fill="currentColor">' + leaves + "</g>" +
      '<path d="M48 92A40 40 0 0 1 32 22M72 92A40 40 0 0 0 88 22" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M60 34l5 11 12 1.3-9 8.2 2.5 11.8L60 60.3l-10.5 6 2.5-11.8-9-8.2 12-1.3z" fill="currentColor"/></svg>';
  }

  /* ---- բացման էկրան՝ զինվորական ծրար ---- */
  function envelope() {
    var dots = "";
    for (var i = 0; i < 26; i++) {
      var cls = ["#c8102e", "#2a4fb0", "#f2a800", "#e9d79a"][i % 4];
      dots += '<i style="left:' + f(10 + r() * 80) + "%;--x:" + f(r() * 240 - 120) + "px;--y:" + f(-120 - r() * 220) + "px;--r:" + f(r() * 540 - 270) + "deg;--dl:" + f(r() * .25) + "s;color:" + cls + '">' + STAR + "</i>";
    }
    return '<div class="env" id="env" role="button" aria-label="' + esc(X.hint) + '"><div class="camo"></div>' +
      '<div class="etop"><div class="caps">' + esc(X.letter) + '</div><div class="eto">' + esc(t(C.family)) + "</div></div>" +
      '<div class="envl" id="envl">' +
        '<div class="letter"><div class="lt-in">' + laurel("lt-l") + '<div class="lt-w">' + esc(X.welcome) + '</div><div class="lt-n">' + esc(name()) + "</div></div></div>" +
        '<div class="pocket"><div class="addr"><span>Ում՝</span> Սիրելի հյուրերին<br><span>Ումից՝</span> ' + esc(name() + " " + sur()) + "</div>" +
          '<div class="post"><div>' + STAR + "<b>ՓՈՍՏ</b></div></div></div>" +
        '<div class="flap"></div><div class="seal">' + STAR + "</div>" +
        '<div class="stamp" aria-hidden="true"><div>' + esc(X.stamp1) + "<br>" + esc(X.stamp2) + "</div><small>" + (d1 ? pad(d1.getDate()) + "." + pad(d1.getMonth() + 1) + "." + d1.getFullYear() : "") + "</small></div>" +
      "</div>" +
      '<div class="burst">' + dots + "</div>" +
      (K.PREVIEW ? "" : '<div class="hint">' + esc(X.hint) + "</div>") + "</div>";
  }

  /* ---- բաժիններ ---- */
  function tag() {
    return '<div class="tagbox rv d1"><svg class="chain" viewBox="0 0 200 90" aria-hidden="true"><path d="M30 2C40 70 80 86 100 86S160 70 170 2" fill="none" stroke="url(#chg)" stroke-width="3.4" stroke-dasharray="1 5.4" stroke-linecap="round"/>' +
      '<defs><linearGradient id="chg" x1="0" x2="1"><stop offset="0" stop-color="#8d8f86"/><stop offset=".5" stop-color="#e9eae3"/><stop offset="1" stop-color="#8d8f86"/></linearGradient></defs></svg>' +
      '<div class="tag"><i class="hole"></i><div class="tg1">' + esc(sur().toUpperCase()) + '</div><div class="tg2">' + esc(name().toUpperCase()) + "</div>" +
      '<div class="tg3">' + esc(X.service.toUpperCase()) + " " + (d0 ? d0.getFullYear() : "") + "–" + (d1 ? d1.getFullYear() : "") + '</div><div class="tg4">ՀԱՅՐԵՆԻՔԻ ԶԻՆՎՈՐ</div></div></div>';
  }
  function hero() {
    var d = K.date;
    return '<section class="hero"><div class="camo"></div><div class="wrap">' +
      '<div class="caps rv">' + esc(X.inv) + '</div><h1 class="ttl rv d1">' + esc(X.top) + "</h1>" + flag() +
      (C.photo ? '<div class="photo rv d2"><img src="' + esc(C.photo) + '" alt=""></div>' : tag()) +
      '<div class="home rv d2">' + esc(X.home) + '</div><div class="nm rv d2">' + esc(name()) + "</div>" +
      '<div class="dt rv d3">' + d.getDate() + " " + esc(u("monthsGen")[d.getMonth()]) + " " + d.getFullYear() + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + "</div>" +
      '<div class="scroll" aria-hidden="true"><i></i></div></div></section>';
  }
  function story() {
    return '<section class="paper"><div class="wrap">' + laurel("rv sm") + '<p class="p rv">' + esc(t(C.text)) + '</p><div class="sig rv">' + esc(t(C.family)) + "</div></div></section>";
  }
  function path() {
    if (!d0 || !d1) return "";
    var days = Math.round((d1 - d0) / 864e5);
    return '<section class="olive"><div class="camo"></div><div class="wrap"><div class="caps rv">' + esc(X.path) + '</div>' +
      '<div class="big rv d1"><b data-to="' + days + '">' + days + "</b><span>" + esc(X.days) + "</span></div>" +
      '<div class="line rv d2"><div class="pt"><i></i><small>' + esc(X.call) + "</small><span>" + esc(ym(d0)) + '</span></div><div class="track"><em>' + STAR + "</em></div>" +
      '<div class="pt"><i class="on"></i><small>' + esc(X.back) + "</small><span>" + esc(ym(d1)) + "</span></div></div></div></section>";
  }
  function countdown() {
    var d = K.date;
    return '<section class="paper"><div class="wrap"><h2 class="h2 rv">' + esc(X.left) + '</h2><div class="cdn rv" data-cd>' + ["days", "hours", "minutes", "seconds"].map(function (k) {
      return '<div><b data-k="' + k + '">00</b><span>' + esc(u(k)) + "</span></div>";
    }).join("") + '</div><div class="cal rv"><div class="cm">' + esc(u("months")[d.getMonth()]) + " " + d.getFullYear() + '</div><div class="cg">' + K.calendarCells(STAR) + "</div></div></div></section>";
  }
  function program() {
    return '<section class="sand"><div class="wrap"><h2 class="h2 rv">' + esc(X.program) + "</h2>" + (C.events || []).map(function (e, i) {
      return '<div class="ev rv"><div class="evn">0' + (i + 1) + '</div><div class="pic ico">' + K.evIcon(e, "stamp-b") + '</div><div class="tm">' + esc(e.time) + '</div><div class="t">' + esc(t(e.title)) +
        '</div><div class="n">' + esc(t(e.place)) + '</div><div class="a">' + esc(t(e.address)) + "</div>" + (e.map ? '<a class="btn" href="' + esc(e.map) + '" target="_blank" rel="noopener">' + esc(u("map")) + "</a>" : "") + "</div>";
    }).join("") + "</div></section>";
  }
  function rsvp() {
    if (!C.rsvp) return "";
    return '<section class="paper"><div class="wrap"><h2 class="h2 rv">' + esc(X.rsvp) + '</h2><p class="lead rv">' + esc(X.rsvpLead) + " " + esc(K.deadline()) + "</p>" +
      '<form class="rs rv" id="rf"><label class="radio"><input type="radio" name="attend" value="yes" checked>' + esc(u("yes")) + "</label>" +
      '<label class="radio"><input type="radio" name="attend" value="no">' + esc(u("no")) + "</label>" +
      '<label class="radio"><input type="radio" name="attend" value="maybe">' + esc(u("maybe")) + "</label>" +
      '<div class="fl"><label for="rn">' + esc(u("name")) + '</label><input id="rn" name="name" required autocomplete="name"></div>' +
      '<div class="fl"><label for="rg">' + esc(u("guests")) + '</label><select id="rg" name="guests">' + [1, 2, 3, 4, 5, 6].map(function (i) { return "<option>" + i + "</option>"; }).join("") + "</select></div>" +
      '<button class="btn fill" type="submit">' + esc(u("send")) + "</button></form></div></section>";
  }
  function fin() {
    return '<section class="fin"><div class="camo"></div><div class="wrap">' + laurel("rv gold") + '<div class="caps rv">' + esc(X.fin) + '</div><div class="nm rv">' + esc(name()) + "</div>" + flag() +
      '<div class="sig rv">' + esc(X.sign) + "</div></div></section>" +
      '<div class="made"><a href="https://hravirir.am" target="_blank" rel="noopener">HRAVIRIR.AM</a></div>';
  }

  var opened = false;
  function render() {
    document.documentElement.lang = K.lang;
    document.title = X.top + " · " + name();
    document.getElementById("app").innerHTML = (opened ? "" : envelope()) + "<main>" + hero() + story() + path() + countdown() + program() + rsvp() + fin() + "</main>" + (opened ? K.chrome() : "");
    document.body.classList.toggle("locked", !opened);
    if (!opened) { var e = document.getElementById("env"); if (e && !K.PREVIEW) e.onclick = open; } else K.reveal();
    K.countdown(true); K.rsvp(document.getElementById("rf")); K.bindChrome(render);
  }
  // կնիք → ծրարը բացվում է → նամակը դուրս է գալիս, աստղեր → էկրանը մարում է
  function open() {
    var env = document.getElementById("env"); if (env.dataset.busy) return; env.dataset.busy = "1";
    K.music.play();
    env.classList.add("s1");
    setTimeout(function () { env.classList.add("s2"); }, 1100);
    setTimeout(function () { env.classList.add("s3"); }, 1900);
    setTimeout(function () { env.classList.add("s4"); }, 3900);
    setTimeout(function () {
      opened = true; document.body.classList.remove("locked");
      document.getElementById("app").insertAdjacentHTML("beforeend", K.chrome()); K.bindChrome(render); K.reveal();
    }, 4300);
    setTimeout(function () { env.remove(); }, 5000);
  }
  render();
})();
