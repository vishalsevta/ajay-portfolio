/* 3D editor character (adapted from the editsverma portfolio). Uses three.js (MIT). */
(() => {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function makeLoop(update) {
  let raf = 0, running = false, last = 0;
  const frame = ts => { if (!running) return; raf = requestAnimationFrame(frame); const dt = Math.min((ts - last) / 1000, 1 / 20); last = ts; update(dt, ts / 1000); };
  return { start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }, stop() { running = false; cancelAnimationFrame(raf); } };
}
function whenVisible(node, loop) { new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? loop.start() : loop.stop()), {threshold: .05}).observe(node); }
function initHero() {
  const hero = document.querySelector('#hero'), canvas = document.querySelector('#c-hero'), hint = document.querySelector('#hint');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true}); }
  catch (e) { document.documentElement.classList.add('no-gl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .88;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const C = h => new THREE.Color(h).convertSRGBToLinear();

  const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({color: C(color), roughness: .5, metalness: 0, clearcoat: .5, clearcoatRoughness: .3}, o));
  const skin = phys(0xb06a44, {roughness: .55, clearcoat: .35}), skinDk = phys(0x8a4c30, {roughness: .6, clearcoat: .2}), white = phys(0xffffff, {roughness: .25, clearcoat: .8});
  const black = phys(0x0a0a0a, {roughness: .35}), capMat = phys(0x0a6bff, {roughness: .32, clearcoat: 1, clearcoatRoughness: .12, side: THREE.DoubleSide});
  const capDk = phys(0x0546c2, {roughness: .4, clearcoat: .8}), shirt = new THREE.MeshStandardMaterial({color: C(0x1a1a1e), roughness: .85});
  const irisMat = phys(0x2a1a66, {roughness: .2, clearcoat: 1}), lipMat = phys(0x4a1d18, {roughness: .5}), gold = phys(0x35d6ff, {roughness: .25, clearcoat: 1});
  const redGloss = phys(0x0a6bff, {roughness: .25, clearcoat: 1});
  const glass = phys(0x050505, {roughness: .08, clearcoat: 1, clearcoatRoughness: .04});

  const sph = (r, w = 32, h = 20) => new THREE.SphereGeometry(r, w, h);
  const mesh = (geo, mat, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m; };

  const char = new THREE.Group(); scene.add(char); char.position.y = -0.15;
  const head = new THREE.Group(); head.position.y = 0.3; char.add(head);
  head.add(mesh(sph(1, 64, 48), skin, 1.12, 1, 1));

  // ears + sideburns + nose
  [-1, 1].forEach(s => {
    head.add(mesh(sph(.24), skin, .5, 1, .85, s * 1.15, -.02, -.02));
    head.add(mesh(sph(.13, 20, 14), skinDk, .35, 1, .8, s * 1.21, -.02, .02));
    head.add(mesh(sph(.2, 20, 14), black, .42, 1.5, 1.1, s * 1.02, .34, .06));
  });
  head.add(mesh(sph(.2), skin, 1, 1.1, .9, 0, -.1, .95));

  // eyes
  const eyes = [];
  [-1, 1].forEach(s => {
    const g = new THREE.Group(); g.position.set(s * .42, .1, .86);
    g.add(mesh(sph(.28, 32, 24), white, 1, .85, .55));
    const iris = new THREE.Group(); iris.position.z = .09;
    iris.add(mesh(sph(.14, 24, 16), irisMat, 1, 1, .5));
    iris.add(mesh(sph(.07, 16, 12), black, 1, 1, .5, 0, 0, .05));
    iris.add(mesh(sph(.032, 10, 8), white, 1, 1, .5, .05, .05, .075));
    g.add(iris);
    const lid = new THREE.Group(); lid.scale.set(1.02, .95, .62);
    lid.add(new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin));
    const lash = new THREE.Mesh(new THREE.TorusGeometry(.3, .017, 8, 40, Math.PI), black); lash.rotation.x = Math.PI / 2; lid.add(lash);
    lid.position.z = .02; g.add(lid);
    head.add(g); eyes.push({g, iris, lid, s});
  });
  // brows
  const brows = [-1, 1].map(s => {
    const b = mesh(sph(1, 24, 12), black, .3, .075, .13, s * .43, .5, .72); b.rotation.order = 'YXZ'; head.add(b); return {b, s};
  });
  // mouth
  const mouth = new THREE.Group(); mouth.position.set(0, -.5, .83); head.add(mouth);
  const lip = mesh(sph(1, 32, 16), lipMat, .5, .2, .16); mouth.add(lip);
  const teeth = mesh(sph(1, 32, 16), white, .42, .13, .13, 0, 0, .09); mouth.add(teeth);
  // sunglasses
  const shades = new THREE.Group(); shades.position.set(0, .1, 1.0); head.add(shades);
  [-1, 1].forEach(s => {
    shades.add(mesh(sph(1, 32, 20), glass, .38, .27, .1, s * .42, 0, 0));
    const arm = mesh(new THREE.BoxGeometry(.05, .05, .75), black, 1, 1, 1, s * .93, .02, -.28); arm.rotation.y = s * .55; shades.add(arm);
  });
  shades.add(mesh(new THREE.BoxGeometry(.2, .05, .05), black, 1, 1, 1, 0, .06, 0));
  shades.visible = false;

  // cap (worn backwards)
  const cap = new THREE.Group(); cap.rotation.x = -.2; cap.position.y = .03; head.add(cap);
  cap.add(mesh(new THREE.SphereGeometry(1.07, 64, 32, 0, Math.PI * 2, 0, .92), capMat, 1.12, 1, 1.03));
  const band = new THREE.Mesh(new THREE.TorusGeometry(.9, .05, 12, 64), black); band.rotation.x = Math.PI / 2; band.scale.set(1.056, .98, 1); band.position.y = .63; cap.add(band);
  cap.add(mesh(sph(.07, 16, 12), capDk, 1, 1, 1, 0, 1.08, 0));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .07, 48, 1, false, Math.PI / 2, Math.PI), capDk); brim.scale.x = 1.05; brim.position.set(0, .6, -.05); brim.rotation.x = .1; cap.add(brim);

  // body
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, .75, 32), skinDk); neck.position.y = -.62; char.add(neck);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.5, .11, 16, 40), black); collar.rotation.x = Math.PI / 2; collar.position.y = -.98; char.add(collar);
  const torso = mesh(sph(1, 48, 32), shirt, 2.55, 1.75, 1.4, 0, -2.85, -.15); char.add(torso);
  // person's name printed on the shirt (curved to follow the chest)
  const chestCanvas = document.createElement('canvas'); chestCanvas.width = 1024; chestCanvas.height = 512;
  const chestTex = new THREE.CanvasTexture(chestCanvas); chestTex.encoding = THREE.sRGBEncoding; chestTex.anisotropy = 4;
  const paintChest = () => {
    const x = chestCanvas.getContext('2d'); x.clearRect(0, 0, 1024, 512);
    const parts = String(window.PORTFOLIO.name).toUpperCase().split(' ').filter(Boolean);
    const lines = parts.length > 1 ? [parts[0], parts.slice(1).join(' ')] : parts;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = 216; for (; size > 60; size -= 6) { x.font = size + 'px League, Impact, sans-serif'; if (Math.max(...lines.map(l => x.measureText(l).width)) <= 920) break; }
    const y0 = 256 - (lines.length - 1) * size * .5;
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 16;
    lines.forEach((l, i) => { x.fillStyle = i ? '#ffffff' : '#3fc8ff'; x.fillText(l, 512, y0 + i * size); });
    chestTex.needsUpdate = true;
  };
  paintChest();
  { const g = new THREE.PlaneGeometry(2.1, 1.05, 32, 12), pos = g.attributes.position, yc = -1.78;
    for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i) + yc, rel = (py + 2.85) / 1.75; pos.setXYZ(i, px, py, 1.4 * Math.sqrt(Math.max(0, 1 - (px / 2.55) * (px / 2.55) - rel * rel)) - .15 + .03); }
    pos.needsUpdate = true;
    char.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({map: chestTex, transparent: true, depthWrite: false, toneMapped: false}))); }
  if (document.fonts && document.fonts.load) document.fonts.load('200px League').then(paintChest).catch(() => {});

  // floating props
  const props = new THREE.Group(); scene.add(props);
  const play = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .16, 3), gold); m.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(m); w.rotation.z = -Math.PI / 2; play.add(w); }
  const reel = new THREE.Group(); {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .13, 40), redGloss); d.rotation.x = Math.PI / 2; reel.add(d);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const h = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .16, 20), black); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(a) * .27, Math.sin(a) * .27, 0); reel.add(h); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .18, 20), gold); hub.rotation.x = Math.PI / 2; reel.add(hub);
  }
  props.add(play, reel);

  // lights
  scene.add(new THREE.HemisphereLight(0xfff1e8, 0x06122e, .42));
  const key = new THREE.DirectionalLight(0xfff4ea, 1.0); key.position.set(3, 4, 7); scene.add(key);
  const rimR = new THREE.PointLight(0x1e8bff, 2.6, 30); rimR.position.set(-6, 2, -2); scene.add(rimR);
  const fillG = new THREE.PointLight(0x22d3ff, .7, 30); fillG.position.set(6, 1, 4); scene.add(fillG);

  // expressions
  const EXPR = [
    {browY: .5,  browAng: .17,  lid: .05,  mx: 1,    my: 1,   teeth: 1, eye: 1,    wink: 0, shades: 0},
    {browY: .55, browAng: -.1,  lid: -.04, mx: 1.22, my: 1.6, teeth: 1, eye: 1,    wink: 0, shades: 0},
    {browY: .7,  browAng: -.05, lid: .17,  mx: .55,  my: 2.3, teeth: 0, eye: 1.12, wink: 0, shades: 0},
    {browY: .52, browAng: .04,  lid: .04,  mx: 1.15, my: 1.35, teeth: 1, eye: 1,   wink: 1, shades: 0},
    {browY: .5,  browAng: .1,   lid: .05,  mx: 1.1,  my: 1.1, teeth: 1, eye: 1,    wink: 0, shades: 1}
  ];
  let exprI = 0; const cur = Object.assign({}, EXPR[0]);
  let kick = 0, kickV = 0, blinkP = -1, nextBlink = 2.5, introT = reduce ? 1 : -999;
  const ptr = {x: 0, y: 0}, look = {x: 0, y: 0}; let lastInput = -10, halfW = 1.75;

  function setPtr(e) {
    const r = hero.getBoundingClientRect();
    ptr.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ptr.y = clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1, 1);
    lastInput = performance.now() / 1000;
  }
  addEventListener('pointermove', setPtr, {passive: true});
  canvas.addEventListener('pointerdown', setPtr);
  canvas.addEventListener('click', () => { exprI = (exprI + 1) % EXPR.length; kickV = 5; hint.classList.add('gone'); window.SFX && SFX.pop(); });
  if (matchMedia('(pointer:fine)').matches) hint.textContent = 'Click the character';
  window.startCharacter = () => { introT = -0.05; };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    const asp = w / h; camera.aspect = asp;
    const d = Math.max(11.4, 3.5 / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * asp));
    camera.position.set(0, -0.75, d); camera.updateProjectionMatrix();
    halfW = Math.tan(THREE.MathUtils.degToRad(15)) * d * asp;
    const f = clamp(halfW / 1.75, 1, 2.2);
    play.position.set(-1.3 * f, -1.1, .8); reel.position.set(1.3 * f, -1.1, .8); props.scale.setScalar(.85);
  }
  new ResizeObserver(resize).observe(canvas); resize();

  const k = (dt, r) => 1 - Math.exp(-dt * r);
  const loop = makeLoop((dt, t) => {
    introT = Math.min(1, introT + dt / 1.3);
    props.visible = introT > 0.4;
    const s = introT <= 0 ? .001 : (reduce ? 1 : Math.max(.001, easeOutBack(introT)));
    char.scale.setScalar(s);

    let tx, ty;
    if (t - lastInput > 2.6) { tx = Math.sin(t * .55) * .55; ty = Math.sin(t * .8 + 1) * .22; } else { tx = ptr.x; ty = ptr.y; }
    look.x += (tx - look.x) * k(dt, 5); look.y += (ty - look.y) * k(dt, 5);
    head.rotation.set(-look.y * .3, look.x * .55, -look.x * .06);
    char.position.y = -0.15 + (reduce ? 0 : Math.sin(t * 1.4) * .035);
    torso.scale.y = 1.75 + Math.sin(t * 1.4) * .012;

    const E = EXPR[exprI], kk = k(dt, 10);
    for (const key in E) cur[key] += (E[key] - cur[key]) * kk;

    if (blinkP < 0 && t > nextBlink) blinkP = 0;
    let blinkF = 1;
    if (blinkP >= 0) { blinkP += dt / .17; blinkF = 1 - Math.sin(Math.PI * Math.min(blinkP, 1)); if (blinkP >= 1) { blinkP = -1; nextBlink = t + rand(2, 5.5); } }
    eyes.forEach(e => {
      e.iris.position.set(look.x * .085, look.y * .06, .09);
      const closed = e.s === 1 ? cur.wink : 0;
      e.g.scale.set(cur.eye, Math.max(.05, cur.eye * blinkF * (1 - closed * .95)), 1);
      e.lid.position.y = cur.lid;
    });
    brows.forEach(o => { o.b.position.y = cur.browY; o.b.rotation.set(-.35, o.s * .45, -o.s * cur.browAng); });
    lip.scale.set(.5 * cur.mx, .2 * cur.my, .16);
    const tv = clamp(cur.teeth, 0, 1); teeth.visible = tv > .05; teeth.scale.set(.42 * cur.mx, .13 * cur.my * tv, .13);
    shades.visible = cur.shades > .03; shades.scale.setScalar(Math.max(.001, cur.shades));

    kickV += (-kick * 90 - kickV * 9) * dt; kick += kickV * dt;
    head.scale.set(1 + kick * .22, 1 - kick * .32, 1 + kick * .22); head.position.y = .3 - kick * .15;

    const px = look.x * .2, py = look.y * .12;
    play.rotation.set(.2, t * .9, 0); play.position.y = -1.1 + Math.sin(t * 1.2) * .1 + py;
    reel.rotation.set(.35, -.45 + Math.sin(t * .8) * .25, t * .7); reel.position.y = -1.1 + Math.sin(t * 1.1 + 1) * .1 + py;
    props.position.x = -px;
    renderer.render(scene, camera);
  });
  whenVisible(hero, loop);
}


if (window.THREE) initHero();
})();
