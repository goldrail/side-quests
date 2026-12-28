// The 3D island. createIsland(canvas, onTap) returns the controls the app uses, or null without WebGL.
export function createIsland(canvas, onTap) {
  if (!window.THREE) return null;
  const T3 = THREE, mq = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return mq.matches || document.documentElement.dataset.motion === 'less'; } };
  let ren;
  try { ren = new T3.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  ren.outputEncoding = T3.sRGBEncoding;
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFSoftShadowMap;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, .1, 200);
  const hemi = new T3.HemisphereLight(0xffffff, 0xb9c4bd, .74), sun = new T3.DirectionalLight(0xfff6e0, .72);
  sun.position.set(-7, 12, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 40 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
  scene.add(hemi, sun, sun.target);

  const PLASTER = new T3.Color('#fbf8f0').convertSRGBToLinear(), col = c => new T3.Color(c).convertSRGBToLinear();
  const mat = c => { const m = new T3.MeshLambertMaterial({ color: col(c) }); m.userData.c = m.color.clone(); return m; };
  const add = (g, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T3.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d) => new T3.BoxGeometry(w, h, d), ball = (r, a = 24) => new T3.SphereGeometry(r, a, 18), cyl = (a, b, h, s = 28) => new T3.CylinderGeometry(a, b, h, s), cone = (r, h, s = 24) => new T3.ConeGeometry(r, h, s);
  const squash = (m, x, y, z) => (m.scale.set(x, y, z), m);
  const extr = (pts, depth) => { const s = new T3.Shape(); pts(s); return new T3.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -depth / 2); };

  const build = [
    g => { // dog with a job
      squash(add(g, ball(.5), '#c98a4b', 0, .52, -.12), .85, 1.05, .95); add(g, ball(.42), '#c98a4b', 0, 1.22, .12);
      squash(add(g, ball(.2), '#fff', 0, 1.12, .48), 1.1, .8, .8); add(g, ball(.075), '#16181d', 0, 1.2, .64);
      for (const s of [-1, 1]) { squash(add(g, ball(.2), '#8a5529', s * .42, 1.2, .05, 0, 0, s * .3), .5, 1.5, .9); add(g, ball(.05), '#16181d', s * .16, 1.33, .49); squash(add(g, ball(.15), '#c98a4b', s * .26, .12, .3), 1, .8, 1.4); }
      add(g, cyl(.33, .36, .1), '#e6392f', 0, .88, .02); add(g, box(.5, .26, .06), '#fff', 0, .6, .4, -.15); add(g, box(.5, .09, .07), '#0d5bd7', 0, .69, .39, -.15);
    },
    g => { // the tower
      let y = 0; const up = (h, f) => { f(y + h / 2); y += h; };
      up(.22, y => add(g, box(1.15, .22, .85), '#1f49c8', 0, y, 0, 0, .2)); up(.2, y => add(g, box(1.05, .2, .8), '#f7c531', .05, y, 0, 0, -.15));
      up(.6, y => add(g, cyl(.36, .27, .6), '#e6392f', 0, y, 0)); up(.62, y => { add(g, cyl(.29, .29, .62), '#2e9e6b', .04, y, 0); add(g, cyl(.3, .3, .06), '#dfe3e6', .04, y + .28, 0); });
      up(.46, y => add(g, ball(.25), '#f78f35', 0, y, 0)); up(.36, y => { squash(add(g, ball(.26), '#ffcf1f', 0, y, 0), 1.25, .75, .9); add(g, ball(.15), '#ffcf1f', .2, y + .24, 0); add(g, cone(.06, .15), '#f47a1f', .38, y + .23, 0, 0, 0, -1.57); });
    },
    g => { // the house that looks back
      add(g, box(1.25, 1, 1), '#f8d25c', 0, .5, 0); add(g, cone(1.12, .75, 4), '#b4442f', 0, 1.37, 0, 0, Math.PI / 4);
      for (const s of [-1, 1]) { add(g, box(.32, .32, .06), '#fff', s * .32, .68, .51); add(g, box(.17, .2, .06), '#16181d', s * .32 + .03, .66, .54); }
      add(g, box(.56, .3, .06), '#7d2f22', 0, .24, .51); add(g, box(.36, .08, .06), '#fff', 0, .35, .54); add(g, box(.2, .5, .2), '#8f3423', .4, 1.55, -.15);
    },
    g => { // cactus in a cowboy hat
      add(g, cyl(.42, .3, .42), '#d8683a', 0, .21, 0); add(g, cyl(.47, .47, .12), '#e87f50', 0, .42, 0);
      add(g, cyl(.24, .24, .95), '#3a9a54', 0, .92, 0); add(g, ball(.24), '#3a9a54', 0, 1.4, 0);
      for (const [s, h] of [[-1, .95], [1, 1.12]]) { add(g, cyl(.1, .1, .3), '#3a9a54', s * .34, h - .12, 0, 0, 0, Math.PI / 2); add(g, cyl(.11, .11, .36), '#3a9a54', s * .46, h + .05, 0); add(g, ball(.11), '#3a9a54', s * .46, h + .23, 0); add(g, ball(.11), '#3a9a54', s * .46, h - .12, 0); }
      squash(add(g, cyl(.56, .56, .06), '#a4693a', 0, 1.56, 0, 0, 0, .1), 1, 1, .72); add(g, cyl(.22, .3, .36), '#a4693a', 0, 1.74, 0, 0, 0, .1); add(g, cyl(.3, .31, .08), '#3b2616', 0, 1.62, 0, 0, 0, .1);
    },
    g => { // noodles, wrong place
      add(g, cyl(.8, .38, .62, 36), '#e6392f', 0, .36, 0); add(g, cyl(.38, .42, .1), '#fff', 0, .05, 0); add(g, cyl(.73, .73, .05, 36), '#f3c46b', 0, .67, 0);
      for (let i = 0; i < 5; i++) add(g, new T3.TorusGeometry(.17 + i * .05, .035, 8, 24), '#fff0c2', Math.cos(i * 1.3) * .27, .71, Math.sin(i * 1.3) * .27, Math.PI / 2);
      squash(add(g, ball(.2), '#fff', .32, .7, .26), 1, .4, 1); squash(add(g, ball(.1), '#ff9d1e', .32, .77, .26), 1, .5, 1);
      for (const x of [-.12, .02]) add(g, cyl(.03, .03, 1.35, 8), '#7b3f1d', -.3 + x, 1.15, -.1, 0, 0, .5);
    },
    g => { // the sky, showing off
      const c = new T3.Group(); c.position.y = 1.55; g.add(c); g.userData.float = c;
      ['#e6392f', '#f78f35', '#ffd23f', '#47a856', '#2f77d0'].forEach((k, i) => add(c, new T3.TorusGeometry(.85 - i * .09, .047, 10, 32, Math.PI), k, 0, 0, 0));
      for (const s of [-1, 1]) for (const [x, y, r] of [[-.2, 0, .21], [.02, .1, .26], [.24, 0, .19]]) add(c, ball(r), '#ffffff', s * .66 + x, y - .04, .02);
      add(g, cyl(.035, .035, 1.35, 8), '#d9d4c4', -.66, .67, 0); add(g, cyl(.035, .035, 1.35, 8), '#d9d4c4', .66, .67, 0);
    },
    g => { // the famous shoe
      add(g, cyl(.85, .95, .3, 36), '#ffffff', 0, .15, 0); add(g, cyl(.8, .8, .04, 36), '#1f49c8', 0, .31, 0);
      const s = new T3.Group(); s.position.set(0, .42, 0); s.scale.setScalar(.92); g.add(s);
      add(s, extr(p => { p.moveTo(-.78, .1); p.lineTo(-.78, .78); p.quadraticCurveTo(-.62, .98, -.44, .82); p.quadraticCurveTo(-.28, .76, -.14, .92); p.quadraticCurveTo(.14, .5, .5, .44); p.quadraticCurveTo(.82, .38, .82, .1); }, .42), '#ff3d2e');
      add(s, extr(p => { p.moveTo(-.84, -.06); p.lineTo(.86, -.06); p.quadraticCurveTo(.92, .1, .82, .12); p.lineTo(-.84, .12); }, .52), '#ffffff');
      for (let i = 0; i < 3; i++) add(s, box(.05, .05, .5), '#ffffff', -.04 + i * .15, .85 - i * .13, 0);
      for (const z of [-.27, .27]) add(s, box(.62, .08, .05), '#ffffff', -.12, .38, z, 0, 0, .42);
    }
  ];
  const SPOTS = [[-1.55, 1.75], [0, -.1], [-2.6, -.35], [1.95, 1.2], [.2, 2.55], [-1.25, -2.15], [1.75, -1.45]];
  const LAND = [['#86b37b', '#efe4c8', '#5f9463'], ['#d99a86', '#f4e6d8', '#bf7565'], ['#83b3bd', '#eeebe0', '#5c93a1'], ['#d3b272', '#f3ead3', '#b28d4a'], ['#a99bc6', '#eeeaf4', '#8475a8']];
  const g = new T3.Group(); scene.add(g);
  const blob = (r, h, k) => { const s = new T3.Shape(), N = 40; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = r * (1 + .05 * Math.sin(a * 3) + .035 * Math.sin(a * 5 + 1)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new T3.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: k, bevelThickness: k, bevelSegments: 4 }).rotateX(-Math.PI / 2); };
  const foam = new T3.Mesh(blob(4.75, .01, .01), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45 })); foam.position.y = -.62; g.add(foam);
  const parts = [[], [], []]; // meshes that take each land color
  parts[1].push(add(g, blob(4.05, .3, .12), LAND[0][1], 0, -.56, 0)); parts[0].push(add(g, blob(3.65, .22, .12), LAND[0][0], 0, -.34, 0));
  for (const [x, z, s] of [[-3.1, 1.15, .8], [3.1, -.1, 1], [-2.75, -1.75, 1.1], [.35, -2.9, .95], [2.75, 2.15, .7], [-.65, 3.2, .65]]) { const t = new T3.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); add(t, cyl(.07, .1, .4, 10), '#8a5a35', 0, .2, 0); parts[2].push(add(t, ball(.34), LAND[0][2], 0, .62, 0)); parts[0].push(add(t, ball(.22), LAND[0][0], .1, .9, .04)); }
  const marks = SPOTS.map((_, q) => {
    const m = new T3.Group(); build[q](m); g.add(m);
    const hit = new T3.Mesh(cyl(.85, .85, 2, 10), new T3.MeshBasicMaterial({ visible: false })); hit.position.y = 1; hit.userData.q = q; m.add(hit);
    Object.assign(m.userData, { hit, paint: 0, goal: 0, show: 0, size: 0, pop: 0 }); return m;
  });
  const pad = new T3.Mesh(new T3.RingGeometry(.62, .84, 40).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: 0xffffff })); pad.visible = false; g.add(pad);
  const paint = (m, t) => m.traverse(o => { if (o.isMesh && o.material.userData.c) o.material.color.copy(PLASTER).lerp(o.material.userData.c, t); });
  const spot = q => SPOTS[(q + (key.seed || 0)) % 7];

  let cost = 8, next = 0, key = {}, spin = -.25, vel = 0, drag = null, enter = 1, on = true, last = 0, dirty = true, w = 0, h = 0;
  const place = () => marks.forEach((m, q) => { const [x, z] = spot(q); m.position.set(x, 0, z); m.rotation.y = Math.atan2(x, z) * .45; });
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.userData.d = Math.max(17.6, 18.8 / Math.min(cam.aspect, 1.3)); cam.updateProjectionMatrix(); dirty = true; next = 0; };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  function frame(now) {
    requestAnimationFrame(frame); if (!on || document.hidden || !w) { last = now; return; }
    if (now < next) return; // a slow device draws less often, so the rest of the app stays quick
    if (last && now > last) cost += (Math.min(400, now - last - Math.max(0, next - last)) - cost) * .2;
    const dt = Math.min(.2, (now - last) / 1000); last = now; const still = calm.matches;
    if (!drag) { if (!still) spin += dt * .13; if (Math.abs(vel) > .001) { spin += vel; vel *= .93; dirty = true; } }
    const ease = still ? 1 : 1 - Math.exp(-dt * 5); let moving = enter < .999; enter += (1 - enter) * ease;
    marks.forEach(m => { const u = m.userData;
      if (u.paint !== u.goal) { u.paint = Math.abs(u.goal - u.paint) < .02 ? u.goal : u.paint + (u.goal - u.paint) * ease; paint(m, u.paint); u.pop = 1; moving = true; }
      u.pop *= 1 - ease; if (Math.abs(u.show - u.size) > .003) { u.size += (u.show - u.size) * ease; moving = true; } else u.size = u.show;
      m.scale.setScalar(Math.max(.001, .95 * u.size * (1 + .22 * Math.sin(u.pop * Math.PI)))); m.visible = u.size > .02;
      if (u.float && !still) u.float.position.y = 1.55 + Math.sin(now / 900) * .06; });
    const s = still ? 1 : 1 + .1 * Math.sin(now / 260); pad.scale.set(s, 1, s);
    if (still && !moving && !dirty && !drag) return; dirty = false;
    g.rotation.y = spin; g.scale.setScalar(.8 + .2 * enter); g.position.y = (1 - enter) * -1.5;
    const d = cam.userData.d; cam.position.set(0, d * .56, d * .83); cam.lookAt(0, .35, 0);
    ren.render(scene, cam);
    next = cost > 40 ? now + Math.min(500, cost * 4) : 0;
  }
  requestAnimationFrame(frame);
  const ray = new T3.Raycaster(), pt = new T3.Vector2();
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, x0: e.clientX, y0: e.clientY }; vel = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; vel = (e.clientX - drag.x) * .008; spin += vel; drag.x = e.clientX; dirty = true; });
  const end = e => { const d = drag; drag = null; if (!d || e.type === 'pointercancel' || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) return; vel = 0;
    const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(marks.filter(m => m.visible).map(m => m.userData.hit).concat(pad.visible ? [pad] : []))[0]; if (hit) onTap(hit.object === pad ? pad.userData.q : hit.object.userData.q); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  return {
    // id: which island this is. sizes: 0 to 1 for each day. color: painted or still white. today: the day to put a ring on
    set({ id, seed = 0, land = 0, sizes, color, today = -1 }) {
      const fresh = id !== key.id; key = { id, seed };
      if (fresh) { place(); const c = LAND[land % LAND.length]; parts.forEach((l, i) => l.forEach(m => m.material.color.copy(col(c[i])))); enter = 0; }
      marks.forEach((m, q) => { const u = m.userData; u.show = sizes[q]; u.goal = color ? 1 : 0; if (fresh) { u.size = u.show; u.paint = u.goal; paint(m, u.paint); } });
      pad.visible = today >= 0 && !sizes[today]; if (pad.visible) { const [x, z] = spot(today); pad.position.set(x, .03, z); pad.userData.q = today; } dirty = true; next = 0;
    },
    paint(q, v) { marks[q].userData.goal = v; dirty = true; },
    white() { marks.forEach(m => { m.userData.goal = m.userData.paint = 0; paint(m, 0); }); dirty = true; },
    run(v) { if (v !== on) { on = v; dirty = true; } }
  };
}
