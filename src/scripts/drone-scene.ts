/**
 * "From the ground to the sky" — a stylised 3D illustration (Three.js) of a wedding
 * mandapam at night, a kolam, a temple town and the river. The camera lifts off like a drone.
 *
 *  data-drive="scroll"  camera follows scroll progress through the section (home page)
 *  data-drive="auto"    camera drifts by itself (drone page hero)
 *
 * This is an illustration, not footage — it is labelled as such on the page.
 * Lightweight alternative: in lite mode / without WebGL the section shows a static kolam artwork.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isLite, webglOK, clamp, lerp, smooth } from './util';

export default async function init(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const alt = root.querySelector<HTMLElement>('[data-alt]');
  const drive = root.dataset.drive || 'scroll';
  if (!canvas || isLite() || !webglOK()) { root.classList.add('is-static'); return; }

  const THREE = await import('./three');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: window.devicePixelRatio < 2, powerPreference: 'high-performance' });
  const NIGHT = new THREE.Color('#07070c');
  renderer.setClearColor(NIGHT);
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(NIGHT, 0.011); scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 400);

  const GOLD = new THREE.Color('#d9b76e'), WARM = new THREE.Color('#ffc27a'), MAROON = new THREE.Color('#6b1626');
  let seed = 49;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // round glow sprite
  const sc = document.createElement('canvas'); sc.width = sc.height = 64;
  const sg = sc.getContext('2d')!; const grd = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  sg.fillStyle = grd; sg.fillRect(0, 0, 64, 64);
  const sprite = new THREE.CanvasTexture(sc);
  const points = (pos: number[], color: any, size: number, opacity = 1) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color, size, map: sprite, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const p = new THREE.Points(g, m); scene.add(p); return p;
  };

  // lights
  const hemi = new THREE.HemisphereLight(0x8fa0d8, 0x1a0e08, 0.55); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9db4ff, 0.5); moon.position.set(-30, 50, -20); scene.add(moon);
  const glow = new THREE.PointLight(0xffb060, 260, 70, 1.7); glow.position.set(0, 5, 0); scene.add(glow);

  // ground
  const ground = new THREE.Mesh(new THREE.CircleGeometry(260, 48), new THREE.MeshLambertMaterial({ color: 0x14110f }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);

  // paddy fields
  const fieldGeo = new THREE.PlaneGeometry(1, 1);
  const fields = new THREE.InstancedMesh(fieldGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), 70);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, r = 62 + rnd() * 110;
    dummy.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r); dummy.rotation.set(-Math.PI / 2, 0, (rnd() - 0.5) * 0.3);
    dummy.scale.set(10 + rnd() * 16, 8 + rnd() * 14, 1); dummy.updateMatrix(); fields.setMatrixAt(i, dummy.matrix);
    fields.setColorAt(i, col.setHSL(0.28 + rnd() * 0.08, 0.45, 0.07 + rnd() * 0.06));
  }
  scene.add(fields);

  // river (a nod to the Cauvery)
  const rv: number[] = [], ri: number[] = [];
  for (let i = 0; i <= 60; i++) {
    const z = -160 + i * (320 / 60), x = 46 + Math.sin(i * 0.21) * 13 + Math.sin(i * 0.07) * 9, w = 5 + Math.sin(i * 0.3) * 1.2;
    rv.push(x - w, 0.06, z, x + w, 0.06, z);
    if (i < 60) { const k = i * 2; ri.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setIndex(ri);
  scene.add(new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0x1d3350, fog: true })));

  // kolam drawn in light around the mandapam
  const kolam = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 });
  const rose = (a: number, b: number, k: number, ph = 0) => {
    const pts: any[] = [];
    for (let i = 0; i <= 360; i += 1.5) { const t = (i * Math.PI) / 180, r = a + b * Math.cos(k * t + ph); pts.push(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r)); }
    kolam.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  };
  rose(7.2, 0.9, 8); rose(9.6, 1.4, 8, Math.PI); rose(12.4, 1.7, 16); rose(15.4, 1.2, 8); rose(15.4, 1.2, 8, Math.PI); rose(18, 0.5, 32);
  kolam.position.y = 0.08; scene.add(kolam);
  const dots: number[] = [];
  for (let ring = 0; ring < 4; ring++) for (let j = 0; j < 16; j++) { const t = ((j + (ring % 2) * 0.5) / 16) * Math.PI * 2, r = 8.4 + ring * 3.1; dots.push(Math.cos(t) * r, 0.15, Math.sin(t) * r); }
  points(dots, new THREE.Color('#fff1cf'), 0.5, 0.9);

  // mandapam
  const mand = new THREE.Group();
  const lam = (c: any, e: any = 0x000000, ei = 1) => new THREE.MeshLambertMaterial({ color: c, emissive: e, emissiveIntensity: ei });
  const box = (w: number, h: number, d: number, y: number, m: any) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = y; mand.add(b); return b; };
  box(7, 0.5, 7, 0.25, lam(MAROON, 0x2a0810));
  box(6, 0.25, 6, 0.62, lam(0x8a2233, 0x3a0b15));
  const pillarM = lam(GOLD, 0x7a5a20, 0.9);
  [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 4, 10), pillarM); p.position.set(x, 2.75, z); mand.add(p); });
  for (let i = 0; i < 5; i++) box(6.4 - i * 1.15, 0.5, 6.4 - i * 1.15, 5 + i * 0.5, lam(i % 2 ? 0xb8924a : 0x7a1b2b, i % 2 ? 0x5a4218 : 0x2a0810));
  const kalasam = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1, 8), lam(0xf3dfae, 0xd9b76e, 1.2)); kalasam.position.y = 8; mand.add(kalasam);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); flame.position.y = 1.4; mand.add(flame);
  scene.add(mand);

  // festoon lights from the roof to eight poles, an aisle of lamps, and seated guests
  const festoon: number[] = [], aisle: number[] = [];
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2 + Math.PI / 8, px = Math.cos(t) * 13, pz = Math.sin(t) * 13;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 5), lam(0x3a2c18)); pole.position.set(px, 2.2, pz); scene.add(pole);
    for (let s = 0; s <= 22; s++) { const u = s / 22; festoon.push(lerp(Math.cos(t) * 3, px, u), lerp(5.6, 4.4, u) - Math.sin(u * Math.PI) * 1.5, lerp(Math.sin(t) * 3, pz, u)); }
  }
  for (let z = 5; z <= 30; z += 1.6) { aisle.push(-1.6, 0.35, z, 1.6, 0.35, z); }
  const festoonPts = points(festoon, WARM, 0.55);
  points(aisle, new THREE.Color('#ffd08a'), 0.75);
  const guests = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.75, 0.42), new THREE.MeshLambertMaterial({ color: 0xffffff }), 140);
  let gi = 0;
  for (let side = -1; side <= 1; side += 2) for (let rw = 0; rw < 10; rw++) for (let c = 0; c < 7; c++) {
    dummy.position.set(side * (3.4 + c * 0.95), 0.4, 7 + rw * 1.25); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    guests.setMatrixAt(gi, dummy.matrix);
    guests.setColorAt(gi++, col.setHSL([0.0, 0.08, 0.13, 0.95, 0.55, 0.33][Math.floor(rnd() * 6)], 0.55, 0.22 + rnd() * 0.2));
  }
  scene.add(guests);

  // the town: houses with lit windows
  const N = 420;
  const houses = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const windows: number[] = [];
  for (let i = 0; i < N; i++) {
    let x = 0, z = 0;
    do { x = (Math.round((rnd() - 0.5) * 34) * 5.2) + (rnd() - 0.5); z = (Math.round((rnd() - 0.5) * 34) * 5.2) + (rnd() - 0.5); }
    while (Math.hypot(x, z) < 26 || (Math.abs(x) < 4 && z > 0 && z < 40) || Math.abs(x - 46) < 16);
    const w = 2.4 + rnd() * 2, h = 1.6 + rnd() * 3.4, d = 2.4 + rnd() * 2;
    dummy.position.set(x, h / 2, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, d); dummy.updateMatrix(); houses.setMatrixAt(i, dummy.matrix);
    houses.setColorAt(i, col.setHSL(0.07 + rnd() * 0.05, 0.3, 0.11 + rnd() * 0.09));
    if (rnd() > 0.25) windows.push(x + (rnd() - 0.5) * w, h + 0.25, z + (rnd() - 0.5) * d);
    if (rnd() > 0.6) windows.push(x + w / 2 + 0.1, h * 0.55, z);
  }
  scene.add(houses);
  const windowPts = points(windows, new THREE.Color('#ffb868'), 1.5, 0.9);

  // a vimana on the horizon — Thanjavur's signature
  const vim = new THREE.Group();
  for (let i = 0; i < 13; i++) { const s = 11 - i * 0.74; const b = new THREE.Mesh(new THREE.BoxGeometry(s, 1.7, s), lam(0x3a2a1c, 0x1c120a)); b.position.y = 0.85 + i * 1.7; vim.add(b); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8), lam(0x6a5030, 0x3a2a10)); cap.position.y = 23.4; vim.add(cap);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.8, 6), lam(0xf3dfae, 0xd9b76e, 1.4)); spire.position.y = 25.6; vim.add(spire);
  vim.position.set(-34, 0, -58); scene.add(vim);
  const vl = new THREE.PointLight(0xffa850, 500, 60, 1.8); vl.position.set(-34, 3, -46); scene.add(vl);

  // stars
  const stars: number[] = [];
  for (let i = 0; i < 380; i++) { const t = rnd() * Math.PI * 2, p = rnd() * 0.42 * Math.PI, r = 250; stars.push(Math.cos(t) * Math.cos(p) * r, Math.sin(p) * r + 6, Math.sin(t) * Math.cos(p) * r); }
  const starPts = points(stars, new THREE.Color('#cfd8ff'), 2.1, 0.8);
  (starPts.material as any).fog = false;

  // ── camera flight ──
  const target = new THREE.Vector3();
  let progress = drive === 'auto' ? 0.5 : 0, shown = -1;
  const place = (u: number, time: number) => {
    const e = smooth(clamp(u));
    const orbit = drive === 'auto' ? time * 0.05 : -0.25 + e * 1.3;
    const h = drive === 'auto' ? 15 + Math.sin(time * 0.13) * 5 : lerp(1.5, 62, Math.pow(e, 1.5));
    const rad = drive === 'auto' ? 37 + Math.sin(time * 0.09) * 6 : lerp(22, 9, e);
    camera.position.set(Math.sin(orbit) * rad, h, Math.cos(orbit) * rad);
    target.set(0, drive === 'auto' ? 3 : lerp(4.6, 0, e), 0);
    camera.lookAt(target);
    if (drive !== 'auto') { fog.density = lerp(0.011, 0.0045, e); hemi.intensity = lerp(0.55, 1.5, e); }
    if (alt && Math.abs(u - shown) > 0.002) { alt.textContent = String(Math.round(lerp(1, 120, e))).padStart(3, '0'); shown = u; }
  };
  const setSteps = (u: number) => steps.forEach((s) => {
    const [a, b] = (s.dataset.step || '0,1').split(',').map(Number);
    s.classList.toggle('is-on', u >= a && u <= b);
  });

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 68 : 52; camera.updateProjectionMatrix();
  };
  size();
  const ro = new ResizeObserver(size); ro.observe(canvas);

  let visible = false, raf = 0;
  const t0 = performance.now();
  const frame = () => {
    raf = 0;
    if (!visible) return;
    const time = (performance.now() - t0) / 1000;
    place(progress, time);
    (festoonPts.material as any).opacity = 0.8 + Math.sin(time * 3.1) * 0.2;
    (windowPts.material as any).opacity = 0.75 + Math.sin(time * 1.3) * 0.1;
    glow.intensity = 250 + Math.sin(time * 7) * 14 + Math.sin(time * 2.3) * 20;
    kolam.rotation.y = time * 0.02;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '100px' });
  io.observe(root);

  let st: ScrollTrigger | null = null;
  if (drive === 'scroll') {
    st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (self) => { progress = self.progress; setSteps(progress); } });
    setSteps(0);
  }
  root.classList.add('is-live');
  gsap.to(canvas, { opacity: 1, duration: 1.2 });

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); st?.kill();
    scene.traverse((o: any) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x: any) => x?.dispose?.()); });
    sprite.dispose(); renderer.dispose(); renderer.forceContextLoss();
  };
}
