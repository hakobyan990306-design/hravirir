/* «Ժանյակ» — բացումը՝ scene.js (WebGL). էջը՝ պատռված եզրերով թղթեր բորդո ֆոնի վրա, տառ առ տառ հայտնվող գրեր, վերջում ոսկե ծաղկեպսակ։
   Մինչև 3D-ի բեռնվելը, ?preview-ում և առանց WebGL-ի երևում է poster.webp-ը։ */
(function () {
  "use strict";
  var K = window.K, C = K.C, esc = K.esc, t = K.t, u = K.u, P = window.P;
  P.texts({
    hy: { hint: "Սեղմեք կնիքին", i1: "ՍԻՐՈՎ", i2: "ՀՐԱՎԻՐՈՒՄ ԵՆՔ", i3: "ՁԵԶ", we: "ՄԵՆՔ ԱՄՈՒՍՆԱՆՈՒՄ ԵՆՔ", scroll: "ԹԵՐԹԵՔ ՆԵՐՔԵՎ", at: "ժամը", prog: "Օրվա ծրագիր", det: "Մանրամասներ", map: "Բացել քարտեզը", kind: "Սպասում ենք", ans: "ՊԱՏԱՍԽԱՆԻՆ", until: "Մինչև" },
    ru: { hint: "Нажмите на печать", i1: "С ЛЮБОВЬЮ", i2: "ПРИГЛАШАЕМ", i3: "ВАС", we: "МЫ ЖЕНИМСЯ", scroll: "ЛИСТАЙТЕ ВНИЗ", at: "в", prog: "Программа дня", det: "Детали", map: "Открыть карту", kind: "Ждём", ans: "ВАШ ОТВЕТ", until: "До" },
    en: { hint: "Tap the seal", i1: "YOU ARE", i2: "CORDIALLY", i3: "INVITED", we: "WE ARE GETTING MARRIED", scroll: "SCROLL DOWN", at: "at", prog: "Timeline", det: "The details", map: "Open map", kind: "Kindly", ans: "RSVP", until: "By" }
  });
  var scene = null, state = "load", wait = false, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function gl() { try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
  // տառ առ տառ
  function lt(s, tag, cls) {
    s = String(s || ""); var n = 0;
    return "<" + tag + ' class="lt rv ' + (cls || "") + '" aria-label="' + esc(s) + '">' + s.split(" ").map(function (w) {
      return '<span class="w" aria-hidden="true">' + Array.from(w).map(function (c) { n++; return '<span style="--d:' + ((n * 7919 % 13) / 13 * .9 + n * .012).toFixed(2) + 's">' + esc(c) + "</span>"; }).join("") + "</span>";
    }).join(" ") + "</" + tag + ">";
  }

  /* ---- ծաղիկներ (SVG) ---- */
  function petal(r, w) { return "M0 0C" + -w * 1.2 + " " + -r * .3 + " " + -w + " " + -r + " " + -w * .15 + " " + -r * .95 + "Q0 " + -r * .86 + " " + w * .15 + " " + -r * .95 + "C" + w + " " + -r + " " + w * 1.2 + " " + -r * .3 + " 0 0Z"; }
  function bl(x, y, r, rot, a, b, core, n) {
    var h = '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')">', i; n = n || 5;
    for (i = 0; i < n; i++) h += '<path d="' + petal(r, r * .58) + '" transform="rotate(' + i * 360 / n + ')" fill="url(#' + a + ')"/>';
    if (b) for (i = 0; i < n; i++) h += '<path d="' + petal(r * .66, r * .4) + '" transform="rotate(' + (i * 360 / n + 180 / n) + ')" fill="url(#' + b + ')"/>';
    h += '<circle r="' + r * .17 + '" fill="' + core[0] + '"/>'; for (i = 0; i < 9; i++) h += '<circle cx="' + (Math.cos(i * .698) * r * .25).toFixed(1) + '" cy="' + (Math.sin(i * .698) * r * .25).toFixed(1) + '" r="' + r * .045 + '" fill="' + core[1] + '"/>';
    return h + "</g>";
  }
  function lf(x, y, l, rot, f, v) { return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')"><path d="M0 0C' + -l * .34 + " " + -l * .3 + " " + -l * .22 + " " + -l * .76 + " 0 " + -l + "C" + l * .22 + " " + -l * .76 + " " + l * .34 + " " + -l * .3 + ' 0 0Z" fill="' + f + '"/><path d="M0 0Q' + l * .04 + " " + -l * .5 + " 0 " + -l * .92 + '" fill="none" stroke="' + v + '" stroke-width=".7"/></g>'; }
  function gr(id, a, b, c) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="' + c + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>'; }
  function branch(cls) {
    var h = '<svg class="br ' + cls + '" viewBox="0 0 120 200" aria-hidden="true"><path d="M60 198C66 140 40 90 62 12" fill="none" stroke="#7b3a46" stroke-width="1.6"/>', c = ["#6b1a2b", "#9a5561", "#b98289", "#7d2a3a"];
    for (var i = 0; i < 9; i++) { var k = i / 9, x = 61 - Math.sin(k * 3.1) * 9, y = 176 - k * 156, s = 44 - k * 18; h += lf(x, y, s, -52 + k * 14, c[i % 4], "#e6cfca") + lf(x, y - 7, s, 50 - k * 14, c[(i + 2) % 4], "#e6cfca"); }
    return h + lf(62, 16, 26, 2, c[0], "#e6cfca") + "</svg>";
  }
  function posy() {
    var c = ["#6b1a2b", "#8f4350", "#a86a72", "#54121f"], h = '<svg class="posy rv" viewBox="0 0 320 130" aria-hidden="true"><defs>' + gr("pA", "#3e0914", "#8d2438", 34) + gr("pB", "#54121f", "#a83a4e", 24) + gr("pC", "#efe0d2", "#fffaf2", 34) + gr("pD", "#e3cdbd", "#fffdf8", 24) + "</defs>";
    [-1, 1].forEach(function (s) {
      h += '<path d="M160 72C' + (160 + s * 60) + " 92 " + (160 + s * 100) + " 40 " + (160 + s * 150) + ' 62" fill="none" stroke="#7b3a46" stroke-width="1.4"/>';
      for (var i = 0; i < 8; i++) { var k = i / 8, x = 160 + s * (54 + k * 94), y = 76 - Math.sin(k * 3) * 14 - k * 6; h += lf(x, y, 32 - k * 12, s * (32 + k * 36), c[i % 4], "#dcbfbd") + lf(x, y, 30 - k * 12, s * (138 - k * 36), c[(i + 1) % 4], "#dcbfbd"); }
      [[104, 34], [128, 82], [146, 44]].forEach(function (b, i) { h += '<path d="M' + (160 + s * (b[0] - 22)) + " 68L" + (160 + s * b[0]) + " " + b[1] + '" stroke="#7b3a46" stroke-width="1"/><circle cx="' + (160 + s * b[0]) + '" cy="' + b[1] + '" r="' + (4.6 - i * .6) + '" fill="' + c[i] + '"/>'; });
      h += lf(160 + s * 26, 50, 40, s * 26, c[0], "#dcbfbd") + lf(160 + s * 24, 88, 38, s * 150, c[1], "#dcbfbd") + bl(160 + s * 82, 66, 19, s * 20, "pB", "", ["#2c060d", "#e2b9a0"], 5) + bl(160 + s * 48, 70, 29, s * 14, "pA", "pB", ["#2c060d", "#d9a457"], 6);
    });
    return h + bl(160, 66, 34, 8, "pC", "pD", ["#4a1019", "#6b1a2b"], 6) + "</svg>";
  }
  function wreath() {
    var h = "", W = 320, H = 470, a = 128, b = 196, i, N = 44;
    function it(k, s) { var d = Math.abs(((k * 360 + 180) % 360) - 180) / 180; return '<g class="wi" style="--d:' + (d * 1.7).toFixed(2) + 's">' + s + "</g>"; }
    // k = 0 ներքևից, շարժվում է երկու կողմով վեր
    for (i = 0; i < N; i++) {
      var k = i / N, q = k * Math.PI * 2, x = W / 2 + Math.sin(q) * a, y = H / 2 + Math.cos(q) * b, up = k < .5 ? 1 : -1, ta = Math.atan2(-Math.sin(q) * b, Math.cos(q) * a) * 180 / Math.PI + 90, s = "";
      if (up < 0) ta += 180; var big = i % 11 === 3 || i % 11 === 8, mid = i % 11 === 5, ox = Math.sin(q), oy = Math.cos(q);
      s += lf(x.toFixed(1), y.toFixed(1), 25, (ta - 38).toFixed(0), "url(#wL)", "#8a5c22") + lf(x.toFixed(1), y.toFixed(1), 22, (ta + 40).toFixed(0), "url(#wL)", "#8a5c22");
      if (i % 3 === 1) { var o = i % 2 ? 21 : -19, bx = x + ox * o, by = y + oy * o; s += '<path d="M' + x.toFixed(1) + " " + y.toFixed(1) + "Q" + (x + ox * o * .4 + up * 5).toFixed(1) + " " + (y + oy * o * .7).toFixed(1) + " " + bx.toFixed(1) + " " + by.toFixed(1) + '" fill="none" stroke="#c08a3e" stroke-width="1.1"/><circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="4.2" fill="url(#wB)"/>'; }
      if (big) s += bl((x + ox * 3).toFixed(1), (y + oy * 3).toFixed(1), 19, i * 31, "wF", "", ["#a86f28", "#e9bd72"], 5); if (mid) s += bl((x - ox * 9).toFixed(1), (y - oy * 9).toFixed(1), 12, i * 17, "wF", "", ["#a86f28", "#e9bd72"], 5);
      h += it(k, s);
    }
    return '<svg class="wr" viewBox="-6 -4 332 478" aria-hidden="true"><defs><linearGradient id="wL" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8f5f22"/><stop offset=".55" stop-color="#d9a457"/><stop offset="1" stop-color="#f3d59a"/></linearGradient><radialGradient id="wB" cx=".35" cy=".3"><stop offset="0" stop-color="#fff1d2"/><stop offset="1" stop-color="#d19a4c"/></radialGradient>' + gr("wF", "#e3b97a", "#fff6e6", 17) +
      '</defs><ellipse class="ws" cx="160" cy="235" rx="128" ry="196" fill="none" stroke="#c08a3e" stroke-width="1.5"/>' + h + "</svg>";
  }
  var ORN = '<svg class="orn" viewBox="0 0 120 8" aria-hidden="true"><path d="M0 4H50M70 4H120" stroke="currentColor" stroke-width=".7"/><path d="M60 .6L64 4L60 7.4L56 4Z" fill="currentColor"/></svg>';
  var STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0C10.8 7 13 9.200 20 10C13 10.800 10.800 13 10 20C9.200 13 7 10.800 0 10C7 9.200 9.200 7 10 0Z" fill="currentColor"/></svg>';
  function sheet(cls, h) { return h ? '<section class="sh ' + cls + '"><div class="pp"><i class="e1"></i><i class="e2"></i></div><div class="bx">' + h + "</div></section>" : ""; }
  // պատռված եզր՝ clip-path, ամեն թերթի իր չափով
  function tear() {
    document.querySelectorAll(".pp i").forEach(function (el, n) {
      var w = el.offsetWidth, h = el.offsetHeight, s = 91 + n * 37, p = [], st = 7, i; if (!w) return;
      function j() { s = (s * 16807) % 2147483647; return s / 2147483647; } var dr = 0; function off() { dr = dr * .72 + (j() - .5) * 2.6; return Math.max(0, 2.6 + dr + (j() > .93 ? 1.8 : 0)); }
      for (i = 0; i < w; i += st) p.push(i + "px " + off().toFixed(1) + "px"); for (i = 0; i < h; i += st) p.push("calc(100% - " + off().toFixed(1) + "px) " + i + "px");
      for (i = w; i > 0; i -= st) p.push(i + "px calc(100% - " + off().toFixed(1) + "px)"); for (i = h; i > 0; i -= st) p.push(off().toFixed(1) + "px " + i + "px");
      el.style.clipPath = "polygon(" + p.join(",") + ")";
    });
  }

  function env() { return '<div class="env lc" id="env" role="button" tabindex="0" aria-label="' + esc(P.x("hint")) + '"><img class="lc-p" src="poster.webp" alt=""><div class="lc-h" id="lch"></div>' + (K.PREVIEW ? "" : '<div class="hint">' + esc(P.x("hint")) + "</div>") + "</div>"; }
  function main() {
    var n = K.names(), d = K.date, tm = P.d2(d.getHours()) + ":" + P.d2(d.getMinutes()), dc = C.dresscode;
    var prog = (C.events || []).map(function (e) { return ORN + lt(e.time, "div", "tm") + lt(t(e.title), "div", "tt") + '<div class="pl rv">' + (e.place ? esc(t(e.place)) + "<br>" : "") + "<small>" + esc(t(e.address)) + "</small>" + (e.map ? '<br><a href="' + esc(e.map) + '" target="_blank" rel="noopener">' + esc(P.x("map")) + "</a>" : "") + "</div>"; }).join("");
    return sheet("hero", '<div class="hi" aria-hidden="true">' + lt(P.x("i1"), "span", "s") + lt(P.x("i2"), "b") + lt(P.x("i3"), "span", "s") + '</div><div class="hn"><div class="kick">' + lt(P.x("we"), "span") + '</div><h1 class="nm">' + lt(n[0], "span", "n1") + '<i class="rv">&amp;</i>' + lt(n[1], "span", "n2") + '</h1></div><div class="scrl"><span>' + esc(P.x("scroll")) + "</span><i></i></div>") +
      sheet("ph", '<div class="arch rv">' + STAR + '<div><img src="' + esc(C.photo) + '" alt=""></div>' + STAR + '</div><p class="txt rv">' + P.text() + '</p><div class="date rv"><span>' + esc(P.x("wdl")[d.getDay()]) + '</span><div><em>' + esc(u("months")[d.getMonth()]) + "</em><b>" + d.getDate() + "</b><em>" + d.getFullYear() + "</em></div><span>" + esc(P.x("at")) + " " + tm + "</span></div>") +
      sheet("pr", posy() + lt(P.x("prog"), "h2", "sc") + prog) +
      sheet("dt", lt(P.x("det"), "h2", "sc") + '<div class="cap rv">' + esc(P.x("left")) + "</div>" + ORN + P.cd("") + (dc ? '<div class="cap rv">' + esc(P.x("dress")) + "</div>" + ORN + '<div class="hs rv">' + (dc.colors || []).map(function (c) { return '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C4 14.500 1 11 1 6.800C1 3.500 3.500 1 6.600 1C9 1 11 2.300 12 4.300C13 2.300 15 1 17.400 1C20.500 1 23 3.500 23 6.800C23 11 20 14.500 12 21Z" fill="' + esc(c) + '" stroke="rgba(80,20,34,.3)" stroke-width=".5"/></svg>'; }).join("") + '</div><p class="txt rv">' + esc(t(dc.text)) + "</p>" : "")) +
      ((C.gallery || []).length ? '<div class="gal">' + K.gallery("sc", "") + "</div>" : "") +
      sheet("rsvp", C.rsvp ? branch("b1") + branch("b2") + '<div class="sc2 rv">' + esc(P.x("kind")) + "</div>" + lt(P.x("ans"), "h2", "big") + P.rsvp("hide") : "") +
      '<section class="end">' + wreath() + '<div class="en">' + lt(n[0], "span") + '<i class="rv">&amp;</i>' + lt(n[1], "span") + "</div></section>" + P.made();
  }

  var o = {
    env: env, main: main, steps: [[0, "s1"], [450, "s4"]], done: 800,
    ready: function (e) {
      if (K.PREVIEW || !gl()) { state = "flat"; return; }
      e.onkeydown = function (k) { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); e.click(); } };
      function go() { if (wait) e.click(); }
      import("./scene.js?v=1").then(function (m) { return m.start({ host: document.getElementById("lch") }); }).then(function (s) {
        scene = s; state = "3d"; if (K.Q.has("t3d")) window.__e3 = s; if (!calm) { o.steps = [[0, "s1"], [1950, "s4"]]; o.done = 2250; }
        e.classList.add("on"); setTimeout(function () { var p = e.querySelector(".lc-p"); if (p) p.remove(); }, 500); go();
      }).catch(function (x) { console.warn("3D:", x && x.message); state = "flat"; go(); });
      setTimeout(function () { if (state === "load") { state = "flat"; go(); } }, 9000);
    },
    guard: function () {
      if (state === "load") { wait = true; return false; } if (state === "3d" && scene && !calm) scene.open();
      document.body.classList.add("intro"); setTimeout(function () { document.body.classList.remove("intro"); }, (o.done || 0) + (calm ? 0 : 3000)); return true;
    },
    post: function () {
      tear(); var tm; if (window.__tear) removeEventListener("resize", window.__tear); window.__tear = function () { clearTimeout(tm); tm = setTimeout(tear, 150); }; addEventListener("resize", window.__tear);
      if (window.ResizeObserver) { var ro = new ResizeObserver(window.__tear); document.querySelectorAll(".pp").forEach(function (x) { ro.observe(x); }); }
      var en = document.querySelector(".end"); if (en && window.IntersectionObserver && !K.PREVIEW) new IntersectionObserver(function (s, me) { if (s[0].isIntersecting) { en.classList.add("go"); me.disconnect(); } }, { threshold: .3 }).observe(en); else if (en) en.classList.add("go");
    }
  };
  P.run(o);
})();
