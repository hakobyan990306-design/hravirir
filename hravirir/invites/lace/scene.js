/* «Ժանյակ» — ամբողջ էկրանով բորդո ծրար, դաջված ժանյակով, ոսկե կնիքով (three.js / WebGL)
   Ժանյակը նկարվում է կոդով (բարձրության քարտեզ → normal map), նկար չի բեռնվում */
import * as T from "../../assets/vendor/three-160.module.min.js";

var HH = 10, BASE = [104, 27, 42];
var clamp = function (v) { return Math.min(1, Math.max(0, v)); }, seg = function (t, a, b) { return clamp((t - a) / (b - a)); };
var io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, mix = function (a, b, k) { return a + (b - a) * k; };
function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function cnv(w, h) { var c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext("2d", { willReadFrequently: true })]; }
function g(v) { return "rgb(" + v + "," + v + "," + v + ")"; }

/* ---- դաջվածքի տարրեր (մոխրագույն = բարձրություն) ---- */
function bloom(x, cx, cy, r, rot, n) {
  x.save(); x.translate(cx, cy); x.rotate(rot);
  [[1, n, 0], [.62, n, Math.PI / n]].forEach(function (L) {
    for (var i = 0; i < L[1]; i++) {
      x.save(); x.rotate(L[2] + i * Math.PI * 2 / L[1]); var R = r * L[0], w = R * .56, gr = x.createLinearGradient(0, 0, 0, -R); gr.addColorStop(0, g(96)); gr.addColorStop(.55, g(188)); gr.addColorStop(.9, g(232)); gr.addColorStop(1, g(176));
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w * 1.25, -R * .35, -w, -R * 1.02, -w * .18, -R * .94); x.quadraticCurveTo(0, -R * .84, w * .18, -R * .94); x.bezierCurveTo(w, -R * 1.02, w * 1.25, -R * .35, 0, 0);
      x.fillStyle = gr; x.fill(); x.strokeStyle = g(74); x.lineWidth = r * .045; x.stroke();
      x.strokeStyle = g(120); x.lineWidth = r * .03; [-.18, 0, .18].forEach(function (q) { x.beginPath(); x.moveTo(0, -R * .22); x.quadraticCurveTo(q * R * .6, -R * .45, q * R * 1.1, -R * .68); x.stroke(); }); x.restore();
    }
  });
  x.fillStyle = g(90); x.beginPath(); x.arc(0, 0, r * .2, 0, 7); x.fill(); x.fillStyle = g(245); for (var i = 0; i < 7; i++) { x.beginPath(); x.arc(i ? Math.cos(i * 1.047) * r * .13 : 0, i ? Math.sin(i * 1.047) * r * .13 : 0, r * .055, 0, 7); x.fill(); } x.restore();
}
function leaf(x, px, py, l, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); var gr = x.createLinearGradient(-l * .24, 0, l * .24, 0); gr.addColorStop(0, g(150)); gr.addColorStop(.48, g(222)); gr.addColorStop(.52, g(120)); gr.addColorStop(1, g(205));
  x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-l * .36, -l * .3, -l * .22, -l * .78, 0, -l); x.bezierCurveTo(l * .22, -l * .78, l * .36, -l * .3, 0, 0); x.fillStyle = gr; x.fill(); x.strokeStyle = g(78); x.lineWidth = l * .04; x.stroke(); x.restore();
}
function sprig(x, px, py, l, rot, n) {
  x.save(); x.translate(px, py); x.rotate(rot); x.strokeStyle = g(200); x.lineWidth = l * .035; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .16, -l * .5, 0, -l); x.stroke();
  for (var i = 1; i <= n; i++) { var k = i / (n + .6), bx = l * .32 * k * (1 - k), s = l * .3 * (1.1 - k * .5); leaf(x, bx, -l * k * .92, s, -.95); leaf(x, bx, -l * k * .92, s, .95); }
  leaf(x, 0, -l * .96, l * .27, 0); x.restore();
}
// kind՝ "side" (ատամնավոր, ժանյակով) կամ "plain"
function relief(kind, bw, bh, seed) {
  var S = Math.min(1400 / bh, 1500 / bw), W = Math.round(bw * S), H = Math.round(bh * S), a = cnv(W, H), x = a[1], m = cnv(W, H), q = m[1], r = rng(seed), side = kind === "side";
  x.fillStyle = g(118); x.fillRect(0, 0, W, H); q.fillStyle = "#fff";
  // ներսի հեռավորությունը եզրից
  function room(px, py) { return side ? (H / 2 * (1 - px / W) - Math.abs(py - H / 2)) * (W / Math.hypot(W, H / 2)) : (W / 2 * (1 - py / H) - Math.abs(px - W / 2)) * (H / Math.hypot(H, W / 2)); }
  if (side) {
    var L = Math.hypot(W, H / 2), n = Math.max(9, Math.round(L / (S * .47))), st = L / n, rad = st * .6;
    q.beginPath(); q.moveTo(-5, 0); q.lineTo(W - rad * 1.5, H / 2); q.lineTo(-5, H); q.fill();
    [0, 1].forEach(function (b) { for (var i = 0; i <= n; i++) { var k = Math.min(i / n, 1 - rad * 1.35 / W), cx = W * k, cy = b ? H - H / 2 * k : H / 2 * k; q.beginPath(); q.arc(cx, cy, rad, 0, 7); q.fill();
      x.strokeStyle = g(205); x.lineWidth = rad * .15; x.beginPath(); x.arc(cx, cy, rad * .84, 0, 7); x.stroke(); } });
    // ատամների ներսը հարթեցնում ենք, հետո՝ ծակոտիներ և եզրագիծ
    x.fillStyle = g(118); x.beginPath(); x.moveTo(-5, 0); x.lineTo(W - rad * 1.1, H / 2); x.lineTo(-5, H); x.fill();
    x.beginPath(); x.arc(W - rad * 1.02, H / 2, rad * .98, 0, 7); x.fillStyle = g(118); x.fill(); x.strokeStyle = g(205); x.lineWidth = rad * .15; x.beginPath(); x.arc(W - rad * 1.02, H / 2, rad * .84, -1.5, 1.5); x.stroke(); q.beginPath(); q.arc(W - rad * 1.02, H / 2, rad, 0, 7); q.fill();
    [0, 1].forEach(function (b) { var ang = Math.atan2(H / 2, W); for (var i = 0; i <= n; i++) { var k = Math.min(i / n, 1 - rad * 1.35 / W), cx = W * k, cy = b ? H - H / 2 * k : H / 2 * k, o = (b ? 1 : -1) * Math.PI / 2 + (b ? -ang : ang);
      for (var d = -2; d <= 2; d++) { x.fillStyle = g(40); x.beginPath(); x.arc(cx + Math.cos(o + d * .5) * rad * .52, cy + Math.sin(o + d * .5) * rad * .52, rad * .085, 0, 7); x.fill(); } } });
    x.strokeStyle = g(196); x.lineWidth = rad * .1; [.3, .62].forEach(function (z) { x.beginPath(); x.moveTo(-5, rad * z); x.lineTo(W - rad * (z * 1.4 + 1.1), H / 2); x.lineTo(-5, H - rad * z); x.stroke(); });
  } else { q.beginPath(); q.moveTo(0, -4); q.lineTo(W, -4); q.lineTo(W * .53, H * .975); q.quadraticCurveTo(W / 2, H, W * .47, H * .975); q.fill(); }
  // ծաղիկներ՝ առանց իրար վրա ընկնելու
  var done = [], area = bw * bh / 2, want = Math.round(area * (side ? .95 : .42)), pad = S * (side ? .42 : .3);
  function free(px, py, rr) { return px > -rr * .3 && room(px, py) > rr + pad && done.every(function (d) { return Math.hypot(d[0] - px, d[1] - py) > d[2] + rr; }); }
  for (var t = 0, c = 0; t < 900 && c < want; t++) { var rr = S * (.34 + r() * .24), px = r() * W, py = r() * H; if (!side && py < H * .1) continue; if (!free(px, py, rr * 1.12)) continue; done.push([px, py, rr * 1.12]); c++; var b0 = r() * 6.28; for (var i = 0; i < 3; i++) { var an = b0 + i * 2.09; if (free(px + Math.sin(an) * rr * 2.05, py - Math.cos(an) * rr * 2.05, rr * .42)) { sprig(x, px + Math.sin(an) * rr * .85, py - Math.cos(an) * rr * .85, rr * 1.55, an, 3); done.push([px + Math.sin(an) * rr * 1.75, py - Math.cos(an) * rr * 1.75, rr * .52]); } } bloom(x, px, py, rr, r() * 6.28, r() > .4 ? 5 : 6); }
  for (t = 0; t < 700 * Math.max(1, area / 13); t++) { rr = S * .17; px = r() * W; py = r() * H; if (free(px, py, rr)) { done.push([px, py, rr]); if (r() > .45) sprig(x, px, py + rr * .8, rr * 1.9, r() * 1.2 - .6, 2); else bloom(x, px, py, rr * .72, r() * 6, 5); } }

  // բարձրություն → գույն + normal
  var d = x.getImageData(0, 0, W, H).data, al = q.getImageData(0, 0, W, H).data, N = W * H, h = new Float32Array(N), h2 = new Float32Array(N), i, y, X;
  for (i = 0; i < N; i++) h[i] = al[i * 4 + 3] > 127 ? d[i * 4] : 60;
  for (y = 1; y < H - 1; y++) for (X = 1; X < W - 1; X++) { i = y * W + X; h2[i] = (h[i] * 2 + h[i - 1] + h[i + 1] + h[i - W] + h[i + W]) / 6; }
  for (y = 1; y < H - 1; y++) for (X = 1; X < W - 1; X++) { i = y * W + X; h[i] = (h2[i] * 2 + h2[i - 1] + h2[i + 1] + h2[i - W] + h2[i + W]) / 6; }
  var co = cnv(W, H), no = cnv(W, H), cd = co[1].createImageData(W, H), nd = no[1].createImageData(W, H), C = cd.data, M = nd.data;
  for (y = 0; y < H; y++) for (X = 0; X < W; X++) {
    i = y * W + X; var e = X > 1 && y > 1 && X < W - 2 && y < H - 2, nx = e ? (h[i - 1] - h[i + 1]) * .034 : 0, ny = e ? (h[i + W] - h[i - W]) * .034 : 0, z = r() - .5; nx += z * .1; ny += (r() - .5) * .1;
    var l = Math.sqrt(nx * nx + ny * ny + 1), f = .8 + (h[i] - 118) / 255 * .75 + z * .05, k4 = i * 4;
    C[k4] = BASE[0] * f; C[k4 + 1] = BASE[1] * f; C[k4 + 2] = BASE[2] * f; C[k4 + 3] = al[k4 + 3]; if (!al[k4 + 3]) { C[k4] = BASE[0] * .7; C[k4 + 1] = BASE[1] * .7; C[k4 + 2] = BASE[2] * .7; C[k4 + 3] = 1; }
    M[k4] = (nx / l * .5 + .5) * 255; M[k4 + 1] = (ny / l * .5 + .5) * 255; M[k4 + 2] = (1 / l * .5 + .5) * 255; M[k4 + 3] = 255;
  }
  co[1].putImageData(cd, 0, 0); no[1].putImageData(nd, 0, 0);
  var tc = new T.CanvasTexture(co[0]), tn = new T.CanvasTexture(no[0]); tc.colorSpace = T.SRGBColorSpace; tc.anisotropy = tn.anisotropy = 8; return [tc, tn];
}
// կնիքի ծաղիկը
function sealMap() {
  var a = cnv(512, 512), x = a[1]; x.fillStyle = g(110); x.fillRect(0, 0, 512, 512);
  for (var i = 0; i < 5; i++) sprig(x, 256 + Math.sin(i * 1.257 + .63) * 70, 256 - Math.cos(i * 1.257 + .63) * 70, 135, i * 1.257 + .63, 2);
  for (i = 0; i < 5; i++) bloom(x, 256 + Math.sin(i * 1.257) * 150, 256 - Math.cos(i * 1.257) * 150, 42, i, 5); bloom(x, 256, 256, 104, .3, 5);
  var d = x.getImageData(0, 0, 512, 512).data, n = cnv(512, 512), o = n[1].createImageData(512, 512), M = o.data;
  function at(X, Y) { X = Math.min(511, Math.max(0, X)); Y = Math.min(511, Math.max(0, Y)); return d[(Y * 512 + X) * 4]; }
  function sm(X, Y) { return (at(X, Y) * 2 + at(X - 2, Y) + at(X + 2, Y) + at(X, Y - 2) + at(X, Y + 2)) / 6; }
  for (var y = 0; y < 512; y++) for (var X = 0; X < 512; X++) { var nx = (sm(X - 2, y) - sm(X + 2, y)) * .016, ny = (sm(X, y + 2) - sm(X, y - 2)) * .016, l = Math.sqrt(nx * nx + ny * ny + 1), k = (y * 512 + X) * 4; M[k] = (nx / l * .5 + .5) * 255; M[k + 1] = (ny / l * .5 + .5) * 255; M[k + 2] = (1 / l * .5 + .5) * 255; M[k + 3] = 255; }
  n[1].putImageData(o, 0, 0); return new T.CanvasTexture(n[0]);
}
function studio(r) {
  var s = new T.Scene(); s.background = new T.Color("#5b4334");
  function add(c, i, w, h, x, y, z) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  add("#fff1d6", 7, 4, 2.4, -3, 4, 4); add("#ffd9a0", 3, 2, 6, 6, 0, 3); add("#ffffff", 3, 2, 2, 1, 2, 7); add("#40201a", 1, 8, 3, 0, -6, 3);
  var p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

export async function start(o) {
  var cv = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.LinearToneMapping;
  var host = o.host, w0 = host.clientWidth || 375, h0 = host.clientHeight || 812, asp = w0 / h0, VW = HH * asp * 1.03, VH = HH * 1.03;
  var sc = new T.Scene(); sc.environment = studio(r); var cam = new T.PerspectiveCamera(28, asp, .1, 60), CZ = HH / 2 / Math.tan(14 * Math.PI / 180); cam.position.z = CZ;
  var key = new T.DirectionalLight("#fff5ea", 2.8), kx = -Math.min(VW, 5) * .55 - 2; key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  var R = Math.max(VW, VH) * .75; key.shadow.normalBias = 0; if (R > 9) { key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0013; } Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .5, far: 40 }); sc.add(key);

  // թուղթ
  var pc = cnv(512, 512), px = pc[1], pd = px.createImageData(512, 512), rr = rng(11), row = 0; for (var i = 0; i < 512 * 512; i++) { if (i % 512 === 0) row = (rr() - .5) * 9; var v = (rr() - .5) * 9 + row; pd.data[i * 4] = 240 + v; pd.data[i * 4 + 1] = 232 + v; pd.data[i * 4 + 2] = 219 + v; pd.data[i * 4 + 3] = 255; } px.putImageData(pd, 0, 0);
  var pt = new T.CanvasTexture(pc[0]); pt.colorSpace = T.SRGBColorSpace; pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(VW / 3, VH / 3);
  var paper = new T.Mesh(new T.PlaneGeometry(VW * 1.05, VH * 1.05), new T.MeshStandardMaterial({ map: pt, color: new T.Color(.98, 1.02, 1.1), roughness: .95, envMapIntensity: .3 })); paper.position.z = -.05; paper.receiveShadow = true; sc.add(paper);

  // չորս կափարիչ. d՝ ծխնուց հեռավորություն, c՝ լայնքով
  var over = .42, sb = VW / 2 + over, tb = VH / 2 + .1, sideTex = relief("side", sb, VH, 77), topTex = relief("plain", VW, tb, 31);
  function mat(t) { return new T.MeshStandardMaterial({ map: t[0], normalMap: t[1], normalScale: new T.Vector2(1.15, 1.15), roughness: .66, alphaTest: .45, side: T.DoubleSide, envMapIntensity: .5, shadowSide: T.DoubleSide }); }
  var A = 26, B = 14;
  function flap(kind, len, wid, tex, place) {
    var ge = new T.BufferGeometry(), pos = new Float32Array((A + 1) * (B + 1) * 3), uv = new Float32Array((A + 1) * (B + 1) * 2), ix = [], a, b;
    for (a = 0; a <= A; a++) for (b = 0; b <= B; b++) { var q = a * (B + 1) + b; if (kind === "side") { uv[q * 2] = a / A; uv[q * 2 + 1] = 1 - b / B; } else { uv[q * 2] = b / B; uv[q * 2 + 1] = 1 - a / A; } if (a < A && b < B) ix.push(q, q + B + 1, q + 1, q + 1, q + B + 1, q + B + 2); }
    ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("uv", new T.BufferAttribute(uv, 2)); ge.setIndex(ix);
    var m = new T.Mesh(ge, mat(tex)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; sc.add(m); var end = {};
    m.pose = function (ang, bend, z0) {
      var s = 0, z = z0, st = len / A;
      for (var a = 0; a <= A; a++) { var th = ang + bend * a / A; if (a) { s += Math.cos(th) * st; z += Math.sin(th) * st; } if (a === Math.round(A * (len - over) / len)) { end.s = s; end.z = z; end.a = th; } for (var b = 0; b <= B; b++) place(pos, (a * (B + 1) + b) * 3, s, (b / B - .5) * wid, z); }
      ge.attributes.position.needsUpdate = true; ge.computeVertexNormals(); return end;
    }; return m;
  }
  var top = flap("plain", tb, VW, topTex, function (p, i, s, c, z) { p[i] = c; p[i + 1] = VH / 2 - s; p[i + 2] = z; }), bot = flap("plain", tb, VW, topTex, function (p, i, s, c, z) { p[i] = -c; p[i + 1] = -VH / 2 + s; p[i + 2] = z; });
  var rt = flap("side", sb, VH, sideTex, function (p, i, s, c, z) { p[i] = VW / 2 - s; p[i + 1] = -c; p[i + 2] = z; }), lf = flap("side", sb, VH, sideTex, function (p, i, s, c, z) { p[i] = -VW / 2 + s; p[i + 1] = -c; p[i + 2] = z; });

  // ոսկե կնիք
  var gold = new T.MeshPhysicalMaterial({ color: "#d9a457", metalness: .82, roughness: .3, clearcoat: .3, envMapIntensity: 1.1 }), gf = gold.clone(); gf.normalMap = sealMap(); gf.normalScale.set(1.2, 1.2);
  var seal = new T.Group(), SR = .8, pts = []; for (i = 0; i < 100; i++) { var an = i / 100 * Math.PI * 2, k = 1 + .045 * Math.sin(an * 3 + 1.2) + .03 * Math.sin(an * 5 + .4) + .012 * Math.sin(an * 12); pts.push(new T.Vector2(Math.cos(an) * (SR - .09) * k, Math.sin(an) * (SR - .09) * k)); }
  var bd = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pts), { depth: .05, bevelEnabled: true, bevelSize: .09, bevelThickness: .08, bevelSegments: 8, curveSegments: 1 }), gold); bd.position.z = .06; seal.add(bd);
  var fc = new T.Mesh(new T.CircleGeometry(SR * .68, 64), gf); fc.position.z = .195; seal.add(fc); var rg = new T.Mesh(new T.TorusGeometry(SR * .69, .042, 14, 90), gold); rg.position.z = .195; seal.add(rg);
  seal.children.forEach(function (m) { m.castShadow = true; m.receiveShadow = true; }); sc.add(seal);

  var hold = 0, ptr = { x: 0, y: 0 }, lk = { x: 0, y: 0 }, t0 = performance.now(), op = -1, raf = 0, dead = false;
  function pose(tm, t) {
    lk.x += (ptr.x - lk.x) * .06; lk.y += (ptr.y - lk.y) * .06;
    key.position.set(kx + lk.x * 5 + Math.sin(tm * .5) * 1.6, 6.5 - lk.y * 4 + Math.cos(tm * .4), 9);          // լույսը շարժվում է, ժանյակը փայլում
    cam.position.x = lk.x * .22; cam.position.y = -lk.y * .22; cam.lookAt(lk.x * .1, -lk.y * .1, 0);
    var a = io(seg(t, .32, 1.55)), b = io(seg(t, .5, 1.75)), c = io(seg(t, 1.05, 2.15)), d = io(seg(t, 1.15, 2.25)), pr = Math.sin(seg(t, 0, .3) * Math.PI);
    top.pose(.003 + c * 1.95, Math.sin(c * Math.PI) * .7, .0); bot.pose(.003 + d * 1.95, Math.sin(d * Math.PI) * .7, .012); rt.pose(.006 + b * 2.05, Math.sin(b * Math.PI) * .8, .06);
    var e = lf.pose(.008 + a * 2.05, Math.sin(a * Math.PI) * .8, .12); seal.position.set(-VW / 2 + e.s, 0, e.z); seal.rotation.y = -e.a; seal.scale.setScalar(1 - pr * .06);
    lf.visible = seal.visible = a < .97; rt.visible = b < .97;
  }
  function size() { var w = host.clientWidth || w0, h = host.clientHeight || h0; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 28; cam.zoom = Math.max(1, w / h / asp); cam.updateProjectionMatrix(); }
  function frame(now) { raf = 0; if (dead) return; if (!cv.isConnected) return dispose(); if (!hold) { pose((now - t0) / 1000, op < 0 ? -1 : (now - op) / 1000); r.render(sc, cam); } raf = requestAnimationFrame(frame); }
  function mv(e) { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }
  function dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener("pointermove", mv); removeEventListener("resize", size); r.dispose(); r.forceContextLoss(); }
  addEventListener("pointermove", mv, { passive: true }); addEventListener("resize", size);
  host.appendChild(cv); size(); pose(0, -1); r.render(sc, cam); raf = requestAnimationFrame(frame);
  return { open: function () { op = performance.now(); }, dispose: dispose, at: function (t) { hold = 1; size(); pose(0, t); r.render(sc, cam); return cv; } };
}
