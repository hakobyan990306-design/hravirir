/* «Վարագույր» — բացման էկրան.
   1) էկրանը ծածկված է կարմիր փայլերով. սեղմելիս փայլերը քամու պես թռչում են ձախից աջ (տիրոջ ընտրությամբ՝ առանց մատով մաքրելու),
   2) տակից երևում է թավշյա վարագույրը, որը դանդաղ բացվում է,
   3) բեմի լույսի տակ՝ զույգը, անունները «գրվում» են.
   հիմնական էջը՝ «Նուար»-ի (bw-script) app.js-ով, գույները՝ style.css-ում */
(function () {
  "use strict";
  var K = window.K, C = K.C, esc = K.esc, pad = K.pad;
  var TXT = {
    hy: { hide: "Հրավերը թաքնված է վարագույրի հետևում", rub: "Սեղմեք վարագույրին", rub2: "և այն կբացվի", inv: "Սիրով հրավիրում ենք Ձեզ", go: "ԹԵՐԹԵՔ ՆԵՐՔԵՎ", and: "և" },
    ru: { hide: "Приглашение спрятано за занавесом", rub: "Нажмите на занавес", rub2: "и он откроется", inv: "С любовью приглашаем вас", go: "ЛИСТАЙТЕ ВНИЗ", and: "и" },
    en: { hide: "An invitation is hiding behind the curtain", rub: "Tap the curtain", rub2: "and it will open", inv: "Together with their families", go: "SCROLL DOWN", and: "&" }
  };
  function x(k) { return (TXT[K.lang] || TXT.hy)[k]; }
  var n = K.names(), d = K.date;
  var date = pad(d.getDate()) + " · " + pad(d.getMonth() + 1) + " · " + d.getFullYear();
  var base = (document.querySelector('script[src*="curtain.js"]') || {}).src || "";
  var velvet = C.curtain || new URL("velvet.jpg", base || location.href).href;

  var el = document.createElement("div");
  el.className = "cur"; el.setAttribute("aria-label", x("rub"));
  el.innerHTML =
    '<div class="stage"><div class="spot"></div>' +
      // բեմի ֆոնում՝ վիդեո (C.coverVideo), եթե կա, հակառակ դեպքում՝ նկար
      (C.coverVideo ? '<video class="cpl cplv" src="' + esc(C.coverVideo) + '"' + (C.coverPoster ? ' poster="' + esc(C.coverPoster) + '"' : "") + ' muted playsinline loop preload="auto"></video>'
        : '<div class="cpl" style="background-image:url(\'' + esc(C.cover || C.photo) + '\')"></div>') + '<div class="floor"></div>' +
      '<div class="st-tx"><div class="st-k">' + esc(x("inv")) + '</div><div class="st-n"><span>' + esc(n[0] || "") + '</span><span class="amp">' + esc(x("and")) + "</span><span>" + esc(n[1] || "") + "</span></div>" +
      '<div class="st-d">' + date + "</div></div>" +
      '<button class="st-go" type="button">' + esc(x("go")) + "<i></i></button></div>" +
    '<div class="drape l" style="background-image:url(\'' + esc(velvet) + '\')"></div><div class="drape r" style="background-image:url(\'' + esc(velvet) + '\')"></div><div class="beam"></div>' +
    '<canvas class="glit"></canvas><canvas class="gl"></canvas>' +
    '<div class="g-tx"><div class="g-top">' + esc(x("hide")) + '</div><div class="g-bot"><b>' + esc(x("rub")) + "</b><span>" + esc(x("rub2")) + "</span></div></div>";
  document.body.appendChild(el);
  document.documentElement.classList.add("cur-lock");

  var dpr = Math.min(window.devicePixelRatio || 1, 2), W, H;
  var gc = el.querySelector(".glit"), gx = gc.getContext("2d");   // փայլերի շերտը (մաքրվում է)
  var sc = el.querySelector(".gl"), sx = sc.getContext("2d");     // շողեր և թռչող փայլեր
  var REDS = ["#5e0610", "#7a0a14", "#9b0f1c", "#b81524", "#d42234", "#e8414d", "#f2626b", "#ff8f94"];

  function paintGlitter() {
    gc.width = W * dpr; gc.height = H * dpr; gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gx.globalCompositeOperation = "source-over";
    // հարթ մուգ կարմիր ֆոն + նոսր փայլեր (տիրոջ խնդրանքով՝ 85%-ով քիչ, 28.11)
    // ֆոնը թափանցիկ է, որ փայլերի տակից վարագույրը երևա (տիրոջ խնդրանքով, 28.11)
    gx.clearRect(0, 0, W, H);
    gx.fillStyle = "rgba(30,0,4,.18)"; gx.fillRect(0, 0, W, H);
    var cnt = 0;   // մանր փայլերը՝ հանված, մնում են միայն աստղանման շողերը (տիրոջ խնդրանքով, 28.11)
    for (var i = 0; i < cnt; i++) {
      var r = Math.random(), s = Math.random() * 1.8 + .8;
      gx.fillStyle = r > .985 ? "#fff3ea" : r > .95 ? "#ffc2c2" : REDS[(Math.random() * REDS.length) | 0];
      gx.fillRect(Math.random() * W, Math.random() * H, s, s);
    }
    // թեթև լույս-ստվեր, որ ծավալ ունենա
    var lg = gx.createRadialGradient(W * .5, H * .35, 10, W * .5, H * .45, Math.max(W, H) * .8);
    lg.addColorStop(0, "rgba(255,120,120,.06)"); lg.addColorStop(1, "rgba(0,0,0,.25)");
    gx.fillStyle = lg; gx.fillRect(0, 0, W, H);
  }
  var P = [], F = [];   // P՝ շողացող կետեր, F՝ թռչող փայլեր
  var SP = ["255,236,220", "255,255,255", "255,170,170", "255,205,150"];
  function size() {
    W = el.clientWidth; H = el.clientHeight;
    sc.width = W * dpr; sc.height = H * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!cleared) paintGlitter();
    // աստղերի պես տեղ-տեղ շողացող կետեր
    var want = Math.round(W * H / 2600);
    while (P.length < want) P.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .7, ph: Math.random() * 6.3, sp: Math.random() * 2.4 + .8,
      vy: Math.random() * .3 + .08, c: SP[(Math.random() * SP.length) | 0] });
    P.length = want;
  }
  var cleared = false, stage = 0;   // 0՝ փայլեր, 1՝ վարագույր/բեմ
  size(); window.addEventListener("resize", size);

  var still = K.PREVIEW || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var alive = true;
  function frame(ts) {
    if (!alive) return;
    var s = ts / 1000; sx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i], a = Math.pow((Math.sin(s * p.sp + p.ph) + 1) / 2, 4);
      if (stage) { p.y += p.vy; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } }
      if (a < .05) continue;
      sx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")";
      sx.beginPath(); sx.arc(p.x, p.y, p.r * (.5 + a * .8), 0, 6.283); sx.fill();
      if (a > .55 && p.r > 1.2) {   // աստղի խաչաձև շող
        sx.fillStyle = "rgba(" + p.c + "," + ((a - .55) * 2).toFixed(3) + ")";
        sx.fillRect(p.x - p.r * 6, p.y - .4, p.r * 12, .8); sx.fillRect(p.x - .4, p.y - p.r * 6, .8, p.r * 12);
      }
    }
    for (var j = F.length - 1; j >= 0; j--) {
      var f = F[j]; f.x += f.vx; f.y += f.vy; f.vy += .12; f.vx *= .985; f.life -= .016;
      if (f.life <= 0 || f.y > H + 10) { F.splice(j, 1); continue; }
      sx.globalAlpha = Math.min(1, f.life * 1.6); sx.fillStyle = f.c; sx.fillRect(f.x, f.y, f.s, f.s); sx.globalAlpha = 1;
    }
    if (!still || F.length) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (K.PREVIEW) return;

  // ---------- փայլերի մաքրում ----------
  function burst(px, py, k, power) {
    for (var i = 0; i < k; i++) {
      var ang = Math.random() * 6.283, v = Math.random() * power + .5;
      F.push({ x: px + (Math.random() - .5) * 30, y: py + (Math.random() - .5) * 30, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - power * .6,
        s: Math.random() * 2 + 1, life: Math.random() * .8 + .5, c: REDS[3 + ((Math.random() * 5) | 0)] });
    }
    if (F.length > 2500) F.splice(0, F.length - 2500);
  }
  function erase(px, py, rad) {
    gx.globalCompositeOperation = "destination-out";
    var g = gx.createRadialGradient(px, py, 0, px, py, rad);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(.6, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)");
    gx.fillStyle = g; gx.beginPath(); gx.arc(px, py, rad, 0, 6.283); gx.fill();
  }
  // քամի. ձախ-ներքևից աջ-վերև շարժվող ճակատ, որը քշում է փայլերը
  var blowing = false;
  function blow() {
    if (blowing) return; blowing = true; el.classList.add("blow"); reveal();
    var t0 = performance.now(), DUR = 1700, diag = W + H * .6;
    (function step(ts) {
      var k = Math.min(1, (ts - t0) / DUR), e = k * k * (3 - 2 * k);
      var front = -120 + e * (diag + 240);   // x + y*0.6 = front գիծը
      for (var i = 0; i < 34; i++) {
        var py = Math.random() * H, px = front - py * .6 + (Math.random() - .5) * 70;
        erase(px, py, 46 + Math.random() * 30);
        if (i % 2 === 0 && px > -20 && px < W + 20) wind(px, py, 4);
      }
      gx.globalCompositeOperation = "destination-out";   // ճակատից ձախ ամեն ինչ մաքուր
      gx.fillStyle = "#000"; gx.beginPath(); gx.moveTo(-10, -10); gx.lineTo(front - 90, -10); gx.lineTo(front - 90 - H * .6, H + 10); gx.lineTo(-10, H + 10); gx.closePath(); gx.fill();
      if (k < 1) requestAnimationFrame(step); else { cleared = true; gc.style.display = "none"; }
    })(t0);
  }
  function wind(px, py, k) {   // փայլերը թռչում են աջ ու վերև, պտտվելով
    for (var i = 0; i < k; i++) F.push({ x: px + (Math.random() - .5) * 24, y: py + (Math.random() - .5) * 24,
      vx: Math.random() * 7 + 4, vy: -(Math.random() * 4 + 1.5), s: Math.random() * 1.8 + .8, life: Math.random() * .9 + .6, c: ["#fff3e6", "#ffd9a8", "#ffc2c2"][(Math.random() * 3) | 0] });
    if (F.length > 3000) F.splice(0, F.length - 3000);
  }
  el.addEventListener("pointerdown", function () {
    if (stage || blowing) return;
    try { if (C.music) K.music.play(); } catch (err) {}
    blow();
  });
  el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stage ? bye() : blow(); } });
  el.tabIndex = 0;

  // ---------- վարագույրի բացում և բեմ ----------
  function reveal() {
    stage = 1; el.classList.add("curt");
    var vid = el.querySelector(".cplv"); if (vid) { try { vid.muted = true; var pp = vid.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (e) {} }
    // վարագույրը բացվում է փայլերի թռչելու հետ միաժամանակ (տիրոջ խնդրանքով, 28.11)
    setTimeout(function () { el.classList.add("open"); }, 60);
    setTimeout(function () { el.classList.add("lit"); }, 1500);
  }
  function bye() {
    if (!el.classList.contains("lit") || el.classList.contains("bye")) return;
    el.classList.add("bye");
    document.documentElement.classList.remove("cur-lock"); window.scrollTo(0, 0);
    setTimeout(function () { alive = false; el.remove(); }, 1000);
  }
  el.querySelector(".st-go").addEventListener("click", bye);
  var y0 = null;
  el.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener("touchmove", function (e) { if (stage && y0 !== null && y0 - e.touches[0].clientY > 40) { y0 = null; bye(); } }, { passive: true });
  el.addEventListener("wheel", function (e) { if (stage && e.deltaY > 20) bye(); }, { passive: true });
})();
