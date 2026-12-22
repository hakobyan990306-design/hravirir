/* «3D ծրար» — իսկական եռաչափ ծրարի տեսարան (three.js / WebGL)
   start({host, names, letters, kick, date, fonts}) → {open(), closedPose(), dispose()} */
import * as T from "../../assets/vendor/three-160.module.min.js";

var PAPER = "#8aa6bf", LINER = "#64182a", GOLD = "#dcb878", WAX = "#8a1a2c", IVORY = "#fcf8ef";
var W = 3.2, H = 2.2, L = 1.34, CW = 2.92, CH = 1.96, SR = .37;
var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
var seg = function (t, a, b) { return clamp((t - a) / (b - a)); };
var io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
var out = function (x) { return 1 - Math.pow(1 - x, 3); };
var mix = function (a, b, k) { return a + (b - a) * k; };

function cnv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function tex(c, srgb, rx, ry) { var t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; }

// թղթի հատիկ՝ bump
function grain() {
  var a = cnv(512, 512), x = a[1], d = x.createImageData(512, 512), s = 7;
  for (var i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; var v = 118 + (s % 40); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); x.lineWidth = 1;
  for (i = 0; i < 260; i++) { s = (s * 16807) % 2147483647; var px = s % 512; s = (s * 16807) % 2147483647; var py = s % 512, an = (s % 628) / 100; x.strokeStyle = i % 2 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.13)"; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an) * 14, py + Math.sin(an) * 14, px + Math.cos(an + .5) * 30, py + Math.sin(an + .5) * 30); x.stroke(); }
  return tex(a[0], false, .8, .8);
}
// աստառ՝ ոսկե հովհարներ
function liner() {
  var a = cnv(256, 256), x = a[1]; x.fillStyle = LINER; x.fillRect(0, 0, 256, 256); x.lineCap = "round";
  function fan(cx, cy) {
    x.save(); x.beginPath(); x.arc(cx, cy, 64, 0, 7); x.fillStyle = LINER; x.fill(); x.strokeStyle = GOLD;
    [62, 48, 34, 20].forEach(function (r, i) { x.lineWidth = i ? 2 : 3.4; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); });
    x.lineWidth = 1.4; for (var i = 0; i <= 8; i++) { var q = Math.PI + i * Math.PI / 8; x.beginPath(); x.moveTo(cx + Math.cos(q) * 22, cy + Math.sin(q) * 22); x.lineTo(cx + Math.cos(q) * 47, cy + Math.sin(q) * 47); x.stroke(); }
    x.fillStyle = GOLD; x.beginPath(); x.arc(cx, cy - 7, 5, 0, 7); x.fill(); x.restore();
  }
  for (var r = 0; r < 7; r++) for (var c = -1; c < 4; c++) fan(c * 128 + (r % 2 ? 64 : 0), r * 64 - 64 + 64);
  return tex(a[0], true, 1.15, 1.15);
}
function fit(x, s, max, size, font) { do { x.font = font.replace("$", size); size -= 2; } while (x.measureText(s).width > max && size > 20); }
function cardArt(o) {
  var a = cnv(1460, 980), x = a[1]; x.fillStyle = IVORY; x.fillRect(0, 0, 1460, 980);
  x.strokeStyle = "#c39a55"; x.lineWidth = 5; x.strokeRect(46, 46, 1368, 888); x.lineWidth = 2; x.strokeRect(62, 62, 1336, 856);
  [[62, 62], [1398, 62], [62, 918], [1398, 918]].forEach(function (p) { x.fillStyle = IVORY; x.fillRect(p[0] - 20, p[1] - 20, 40, 40); x.save(); x.translate(p[0], p[1]); x.rotate(Math.PI / 4); x.strokeRect(-12, -12, 24, 24); x.restore(); });
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "#7f8b96"; x.letterSpacing = "10px"; fit(x, o.kick, 1150, 38, "400 $px " + o.fonts.thin); x.fillText(o.kick, 735, 190); x.letterSpacing = "8px";
  x.fillStyle = "#33424f"; var n = o.names.map(function (s) { return s.toUpperCase().replace(/ԵՒ/g, "ԵՎ"); }), f = "300 $px " + o.fonts.thin;
  fit(x, n[0].length > (n[1] || "").length ? n[0] : n[1] || n[0], 1120, 132, f); x.fillText(n[0], 734, 350); x.fillText(n[1] || "", 734, 640); x.letterSpacing = "0px";
  x.fillStyle = "#b28a48"; x.font = "400 120px " + o.fonts.script; x.fillText("&", 730, 498);
  x.fillStyle = "#6d7a86"; x.letterSpacing = "14px"; x.font = "400 50px " + o.fonts.thin; x.fillText(o.date, 737, 810);
  return tex(a[0], true);
}
function sealArt(letters, font, bump) {
  var a = cnv(512, 512), x = a[1]; x.fillStyle = bump ? "#808080" : WAX; x.fillRect(0, 0, 512, 512);
  if (!letters) return tex(a[0], !bump);
  var ink = bump ? "#fff" : "#d0596d"; x.fillStyle = x.strokeStyle = ink; if (bump) x.filter = "blur(2px)";
  for (var i = 0; i < 48; i++) { var q = i / 48 * Math.PI * 2; x.beginPath(); x.arc(256 + Math.cos(q) * 226, 256 + Math.sin(q) * 226, 5, 0, 7); x.fill(); }
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 210px " + font;
  var w0 = x.measureText(letters[0]).width, w1 = x.measureText(letters[1] || "").width; x.font = "400 110px " + font; var wa = letters[1] ? x.measureText("&").width : 0, s = Math.min(1, 370 / (w0 + w1 + wa + 24));
  x.translate(256, 262); x.scale(s, s); x.textAlign = "left"; var px = -(w0 + w1 + wa + 24) / 2; x.lineWidth = 5;
  x.font = "400 210px " + font; x.fillText(letters[0], px, 0); x.strokeText(letters[0], px, 0); px += w0 + 12; x.font = "400 110px " + font; if (wa) x.fillText("&", px, 14); px += wa + 12; x.font = "400 210px " + font; x.fillText(letters[1] || "", px, 0); x.strokeText(letters[1] || "", px, 0);
  return tex(a[0], !bump);
}
function rr(w, h, r) { var s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
function uv01(g, w, h) { var p = g.attributes.position, u = g.attributes.uv; for (var i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
function sheet(shape) { return new T.ExtrudeGeometry(shape, { depth: .006, bevelEnabled: true, bevelSize: .005, bevelThickness: .004, bevelSegments: 2, curveSegments: 16 }); }

// մոմե կնիք. part՝ 0 ամբողջ, 1 վերևի կես, -1 ներքևի կես
var JAG = [[.72, .05], [.45, -.07], [.2, .06], [-.05, -.05], [-.3, .08], [-.55, -.04], [-.78, .04]];
function ringPts(r, part, wob) {
  var p = [], n = 90, a0 = part < 0 ? Math.PI : 0, a1 = part ? a0 + Math.PI : Math.PI * 2;
  for (var i = 0; i < n + (part ? 1 : 0); i++) { var q = a0 + (a1 - a0) * i / n, k = wob ? 1 + .035 * Math.sin(q * 3 + .6) + .028 * Math.sin(q * 5 + 2) + .014 * Math.sin(q * 11) : 1; p.push(new T.Vector2(Math.cos(q) * r * k, Math.sin(q) * r * k)); }
  if (part) { var j = JAG.map(function (v) { return new T.Vector2(v[0] * r, v[1] * r); }); if (part > 0) j.reverse(); p = p.concat(j); }
  return p;
}
function seal(part, mWax, mFace) {
  var g = new T.Group(), b = new T.ExtrudeGeometry(new T.Shape(ringPts(SR - .035, part, true)), { depth: .03, bevelEnabled: true, bevelSize: .035, bevelThickness: .026, bevelSegments: 7, curveSegments: 1 });
  g.add(new T.Mesh(b, mWax));
  var R = SR * .72, f = new T.Mesh(uv01(new T.ShapeGeometry(new T.Shape(ringPts(R, part, false))), R * 2, R * 2), mFace); f.position.z = .0575; g.add(f);
  var t = new T.Mesh(new T.TorusGeometry(R + .006, .017, 12, 80, part ? Math.PI : Math.PI * 2), mWax); if (part < 0) t.rotation.z = Math.PI; t.position.z = .058; g.add(t);
  g.children.forEach(function (m) { m.castShadow = true; m.receiveShadow = true; }); return g;
}
function studio(r) {
  var s = new T.Scene(); s.background = new T.Color("#8d8880");
  function add(c, i, w, h, x, y, z) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  add("#fff6e8", 6, 4, 2, -3, 5, 4); add("#ffffff", 3, 1.5, 6, 6, 1, 3); add("#ffe3bd", 2, 5, 1.5, 0, -5, 4);
  var p = new T.PMREMGenerator(r), t = p.fromScene(s, .04).texture; p.dispose(); return t;
}

export async function start(o) {
  await Promise.all([document.fonts.load("300 60px " + o.fonts.thin, o.names.join("")), document.fonts.load("400 60px " + o.fonts.thin, o.kick + o.date), document.fonts.load("400 60px " + o.fonts.script, (o.letters || []).join("") + "&")]).catch(function () {});
  var cv = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.LinearToneMapping;
  var sc = new T.Scene(); sc.environment = studio(r); var cam = new T.PerspectiveCamera(26, 1, .1, 80);
  var key = new T.DirectionalLight("#fff6e8", 2.75); key.position.set(-3.2, 5, 6.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4.5; key.shadow.bias = -.0004; key.shadow.normalBias = .01;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: .5, far: 24 }); sc.add(key);

  var gr = grain(), mP = new T.MeshStandardMaterial({ color: PAPER, roughness: .82, bumpMap: gr, bumpScale: .5, envMapIntensity: .6 }), mP2 = mP.clone(); mP2.color.multiplyScalar(.965);
  var ln = liner(), mL = new T.MeshStandardMaterial({ map: ln, roughness: .5, metalness: .12, envMapIntensity: .5 }), mLb = mL.clone(); mLb.side = T.BackSide;
  var ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: "#4a3a28", opacity: .3 })); ground.position.z = -.35; ground.receiveShadow = true; sc.add(ground);

  var root = new T.Group(), env = new T.Group(); sc.add(root); root.add(env);
  function add(g, m, z) { var x = new T.Mesh(g, m); x.position.z = z; x.castShadow = x.receiveShadow = true; env.add(x); return x; }
  add(sheet(rr(W, H, .05)), mP, -.014); add(new T.ShapeGeometry(rr(W - .06, H - .06, .04)), mL, .003);
  // գրպան՝ երկու կողք + ներքև
  [-1, 1].forEach(function (s) { var k = new T.Shape(), x = s * W / 2; k.moveTo(x, H / 2 - .03); k.lineTo(x, -H / 2 + .03); k.lineTo(-s * .12, -.16); k.quadraticCurveTo(-s * .2, -.08, -s * .12, 0); k.closePath(); add(sheet(k), mP2, .046); });
  var b = new T.Shape(); b.moveTo(-W / 2, -H / 2 + .035); b.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + .04, -H / 2); b.lineTo(W / 2 - .04, -H / 2); b.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + .035); b.lineTo(.16, .0); b.quadraticCurveTo(0, .13, -.16, .0); b.closePath(); add(sheet(b), mP, .062);

  // կափարիչ՝ ճկվող մակերես
  var R = 30, C = 18, fg = new T.BufferGeometry(), pos = new Float32Array((R + 1) * (C + 1) * 3), uv = new Float32Array((R + 1) * (C + 1) * 2), idx = [], vs = [];
  for (var i = 0; i <= R; i++) { var v = Math.pow(i / R, .75), hw = W / 2 * (1 - v * .9) * (v > .9 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - .9) / .1, 2))) : 1); vs.push([v, hw]); for (var j = 0; j <= C; j++) { var q = (i * (C + 1) + j) * 2; uv[q] = (j / C * 2 - 1) * hw; uv[q + 1] = H / 2 + v * L; if (i < R && j < C) { var n = i * (C + 1) + j; idx.push(n, n + C + 1, n + 1, n + 1, n + C + 1, n + C + 2); } } }
  fg.setAttribute("position", new T.BufferAttribute(pos, 3)); fg.setAttribute("uv", new T.BufferAttribute(uv, 2)); fg.setIndex(idx);
  add(fg, mP, 0).frustumCulled = false; add(fg, mLb, 0).frustumCulled = false;
  var tip = { y: 0, z: 0, a: 0 };
  function flap(A, bend, hz) {
    var y = H / 2, z = hz, pv = 0;
    for (var i = 0; i <= R; i++) {
      var v = vs[i][0], th = A + bend * v, d = (v - pv) * L; pv = v; y -= Math.cos(th) * d; z += Math.sin(th) * d;
      if (v <= .9) { tip.y = y; tip.z = z; tip.a = th; }
      for (var j = 0; j <= C; j++) { var q = (i * (C + 1) + j) * 3; pos[q] = (j / C * 2 - 1) * vs[i][1]; pos[q + 1] = y; pos[q + 2] = z; }
    }
    fg.attributes.position.needsUpdate = true; fg.computeVertexNormals();
  }

  // կնիք
  var mW = new T.MeshPhysicalMaterial({ color: WAX, roughness: .36, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .75 }), mF = mW.clone(); mF.color.set("#fff");
  function face(l) { mF.map = sealArt(l, o.fonts.script, false); mF.bumpMap = sealArt(l, o.fonts.script, true); mF.bumpScale = 5; mF.needsUpdate = true; } face(o.letters);
  var sl = new T.Group(), whole = seal(0, mW, mF), up = seal(1, mW, mF), low = seal(-1, mW, mF); sl.add(whole, up); env.add(sl, low);
  var bits = []; for (i = 0; i < 16; i++) { var m = new T.Mesh(new T.TetrahedronGeometry(.012 + (i * 7 % 5) * .006), mW); m.castShadow = true; m.userData = { x: ((i * 37 % 17) / 17 - .5) * .6, vx: ((i * 53 % 19) / 19 - .5) * 2.2, vy: (i * 29 % 13) / 13 * 1.6, vz: .8 + (i * 11 % 7) / 7 * 1.6 }; env.add(m); bits.push(m); }

  // բացիկ
  var card = new T.Group(); root.add(card);
  var cb = new T.Mesh(sheet(rr(CW, CH, .03)), new T.MeshStandardMaterial({ color: "#d9b878", roughness: .4, metalness: .5 })); cb.position.z = -.012; cb.castShadow = true; card.add(cb);
  var cf = new T.Mesh(uv01(new T.ShapeGeometry(rr(CW, CH, .03)), CW, CH), new T.MeshStandardMaterial({ map: cardArt(o), roughness: .7, bumpMap: gr, bumpScale: .2, envMapIntensity: .75 })); cf.position.z = .001; cf.receiveShadow = true; card.add(cf);

  var hold = 0, ptr = { x: 0, y: 0 }, lk = { x: 0, y: 0 }, t0 = performance.now(), op = -1, raf = 0, camZ = 10, dead = false;
  function pose(tm, t) {        // tm՝ ընդհանուր ժամանակ, t՝ բացումից հետո (վրկ) կամ -1
    var sway = 1 - seg(t, 0, .8) * .75; lk.x += (ptr.x - lk.x) * .07; lk.y += (ptr.y - lk.y) * .07;
    root.rotation.set((-.13 + Math.sin(tm * .9) * .035 + lk.y * .16) * sway, (Math.sin(tm * .7) * .1 + lk.x * .26) * sway, -.045 * sway); root.position.y = Math.sin(tm * 1.1) * .035 * sway;
    var pr = Math.sin(seg(t, 0, .22) * Math.PI), f = io(seg(t, .5, 1.55)); flap(mix(.008, Math.PI + .07, f), Math.sin(f * Math.PI) * .75 - Math.sin(seg(t, 1.5, 2) * Math.PI) * .05, mix(.074, .006, seg(f, .55, 1)));
    var c = t >= .2; whole.visible = !c; up.visible = low.visible = c; sl.position.set(0, tip.y + Math.sin(tip.a) * .03, tip.z + Math.cos(tip.a) * .03); sl.rotation.x = -tip.a; sl.translateZ(-pr * .012); sl.scale.setScalar(1 - pr * .05);
    var k = Math.max(0, t - .22); low.position.set(k * .12, H / 2 - L * .9 - k * k * 4.2 - k * .1, .09 + Math.min(k * 1.1, .8)); low.rotation.set(k * 2.4, k * .5, -k * 1.1); if (k > 1.6) low.visible = false;
    bits.forEach(function (m) { var u = m.userData; m.visible = c && k < 1.5; m.position.set(u.x + u.vx * k, H / 2 - L * .9 + u.vy * k - 4.6 * k * k, .13 + u.vz * k); m.rotation.set(k * 9 * u.vx, k * 7, 0); });
    var up1 = io(seg(t, 1.35, 2.35)), fw = io(seg(t, 2.25, 3.15)), zm = Math.pow(seg(t, 3.85, 4.75), 2.2);
    env.position.y = -.95 * up1 - 1.9 * fw; env.position.z = -.25 * fw; env.rotation.x = -.12 * fw;
    card.position.set(0, mix(mix(-.05, 2.16, up1) - .95 * up1, .12, fw), mix(mix(.03, 1.25, fw) + Math.sin(fw * Math.PI) * .7, camZ - 1.6, zm)); card.rotation.set(-Math.sin(fw * Math.PI) * .3, Math.sin(fw * Math.PI) * .28, 0);
  }
  function size() { var w = o.host.clientWidth || 375, h = o.host.clientHeight || 812; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; var hh = Math.max(6.4, 3.55 / cam.aspect); camZ = hh / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0, camZ); cam.updateProjectionMatrix(); }
  function frame(now) { raf = 0; if (dead) return; if (!cv.isConnected) return dispose(); if (!hold) { pose((now - t0) / 1000, op < 0 ? -1 : (now - op) / 1000); r.render(sc, cam); } raf = requestAnimationFrame(frame); }
  function mv(e) { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }
  function dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener("pointermove", mv); removeEventListener("resize", size); r.dispose(); r.forceContextLoss(); }
  addEventListener("pointermove", mv, { passive: true }); addEventListener("resize", size);
  o.host.appendChild(cv); size(); pose(0, -1); r.render(sc, cam); raf = requestAnimationFrame(frame);
  return {
    open: function () { op = performance.now(); }, dispose: dispose, canvas: cv,
    at: function (t, l) { hold = 1; if (l !== undefined) face(l); size(); pose(0, t); r.render(sc, cam); return cv; }   // փորձարկման/պաստառի համար
  };
}
