/* «3D ծրար» — բացումը իսկական եռաչափ տեսարան է (scene.js, WebGL). կնիքը կոտրվում է, կափարիչը ճկվելով բացվում, բացիկը դուրս է գալիս և մոտենում։
   Մինչև 3D-ի բեռնվելը (և եթե WebGL չկա, կամ ?preview-ում) երևում է poster.webp-ը, հրավերը բացվում է սովորական անցումով։ */
(function () {
  "use strict";
  var K = window.K, C = K.C, esc = K.esc, t = K.t, P = window.P;
  P.texts({
    hy: { hint: "Սեղմեք կնիքին", kick: "ՀԱՐՍԱՆՅԱՑ ՀՐԱՎԵՐ", scroll: "ԹԵՐԹԵՔ ՆԵՐՔԵՎ", when: "Երբ" },
    ru: { hint: "Нажмите на печать", kick: "СВАДЕБНОЕ ПРИГЛАШЕНИЕ", scroll: "ЛИСТАЙТЕ ВНИЗ", when: "Когда" },
    en: { hint: "Tap the seal", kick: "WEDDING INVITATION", scroll: "SCROLL DOWN", when: "When" }
  });
  var FONTS = { thin: '"Noto Serif Armenian", Georgia, serif', script: '"Coronet", "Marck", cursive' };
  var scene = null, state = "load", wait = false, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function up(s) { return String(s || "").toUpperCase().replace(/ԵՒ/g, "ԵՎ"); }
  function ini() { return K.names().map(function (n) { return n.charAt(0); }); }
  function gl() { try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }

  function env() {
    var n = K.names(), l = ini();
    return '<div class="env e3" id="env" role="button" tabindex="0" aria-label="' + esc(P.x("hint")) + '"><div class="e3-top"><i>' + esc(P.x("kick")) + '</i><b>' + esc(up(n[0])) + ' <em>&amp;</em> ' + esc(up(n[1])) + "</b></div>" +
      '<div class="e3-host" id="e3h"><div class="e3-poster"><img src="poster.webp" alt=""><span>' + esc(l[0] || "") + "<small>&amp;</small>" + esc(l[1] || "") + "</span></div></div>" +
      (K.PREVIEW ? "" : '<div class="hint">' + esc(P.x("hint")) + "</div>") + "</div>";
  }
  var o = {
    env: env, main: main, steps: [[0, "s1"], [500, "s4"]], done: 900,
    ready: function (e) {
      if (K.PREVIEW || !gl()) { state = "flat"; return; }
      e.onkeydown = function (k) { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); e.click(); } };
      var n = K.names();
      import("./scene.js?v=1").then(function (m) {
        return m.start({ host: document.getElementById("e3h"), names: n, letters: ini(), kick: P.x("kick"), date: P.dots(" · "), fonts: FONTS });
      }).then(function (s) {
        scene = s; state = "3d"; if (K.Q.has("t3d")) window.__e3 = s;
        if (!calm) { o.steps = [[0, "s1"], [4250, "s4"]]; o.done = 4650; }
        e.classList.add("on"); setTimeout(function () { var p = e.querySelector(".e3-poster"); if (p) p.remove(); }, 650); if (wait) e.click();
      }).catch(function (x) { console.warn("3D:", x && x.message); state = "flat"; if (wait) e.click(); });
      setTimeout(function () { if (state === "load") { state = "flat"; if (wait) e.click(); } }, 9000);
    },
    // շուտ սեղմեց՝ սպասում ենք, որ 3D-ն բեռնվի, ու ինքն իրեն բացվում է
    guard: function () { if (state === "load") { wait = true; return false; } if (state === "3d" && scene && !calm) scene.open(); return true; }
  };

  function main() {
    var n = K.names(), g = C.gallery || [], d = K.date;
    return '<section class="hero"><div class="pk"><div class="pk-f"></div><div class="pk-ph"><img src="' + esc(C.photo) + '" alt=""></div><div class="pk-s l"></div><div class="pk-s r"></div><div class="pk-b"></div>' +
        '<div class="pk-w">' + esc(ini()[0] || "") + "<small>&amp;</small>" + esc(ini()[1] || "") + "</div></div>" +
        '<div class="kick rv">' + esc(P.x("kick")) + '</div><h1 class="nm rv"><span>' + esc(up(n[0])) + '</span><i>&amp;</i><span>' + esc(up(n[1])) + '</span></h1><div class="dt rv">' + P.dots(" · ") + '</div><div class="scrl"><span>' + esc(P.x("scroll")) + "</span><i></i></div></section>" +
      P.sec("txt fl-d", '<h2 class="h2 rv">' + esc(P.x("dear")) + '</h2><p class="p rv">' + P.text() + "</p>") +
      P.sec("when", '<h2 class="h2 rv">' + esc(P.x("when")) + "</h2>" + P.month("", "") + '<div class="left rv">' + esc(P.x("left")) + "</div>" + P.cd("")) +
      (C.photo2 ? '<section class="wide rv"><img src="' + esc(C.photo2) + '" alt="" loading="lazy"></section>' : "") +
      P.sec("prog", '<h2 class="h2 rv">' + esc(P.x("program")) + "</h2>" + P.program("line")) +
      P.sec("drs fl-d", P.dress("h2")) +
      (g.length ? K.gallery("h2", "") : "") +
      P.sec("rsv", P.rsvp("h2")) +
      P.sec("fin fl-w", '<div class="h2 rv">' + esc(P.x("fin")) + '</div><div class="fnm rv">' + esc(up(n[0])) + " <em>&amp;</em> " + esc(up(n[1])) + "</div>") + P.made();
  }
  P.run(o);
})();
