/**
 * Camera-aperture intro.
 * Full version: a Three.js fragment shader draws nine iris blades that twist open.
 * Lightweight alternative (no WebGL / lite mode / slow connection): a CSS mask iris.
 */
import gsap from 'gsap';
import { startMusic, shutter } from './audio';

const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uOpen; uniform float uTime;
const float N = 9.0; const float TAU = 6.2831853;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float m = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / m;
  float maxR = 0.5 * length(uRes) / m + 0.06;
  float breathe = 0.004 * sin(uTime * 1.6);
  float r = mix(0.007 + breathe * 0.5, maxR * 1.1, uOpen);
  float lit = 0.22 + 0.78 * smoothstep(0.0, 0.03, uOpen);
  float twist = 0.35 + uOpen * 1.25 + uTime * 0.02;
  float maxd = -10.0, dSel = 0.0, dNext = -1.0, blade = 0.0;
  for (float i = 0.0; i < N; i++) {
    float a = twist + i * TAU / N, a2 = a + TAU / N;
    float d = dot(p, vec2(cos(a), sin(a))) - r;
    float d2 = dot(p, vec2(cos(a2), sin(a2))) - r;
    maxd = max(maxd, d);
    if (d > 0.0 && d2 <= 0.0) { dSel = d; dNext = d2; blade = i; }
  }
  float aa = 1.5 / m;
  float alpha = smoothstep(-aa, aa, maxd);
  float streak = hash(vec2(floor(dSel * 520.0), blade)) * 0.035;
  float tone = 0.055 + 0.02 * sin(blade * 2.3 + 1.0) + streak;
  vec3 col = vec3(tone) * vec3(1.0, 0.95, 0.88);
  col += vec3(0.07, 0.05, 0.03) * exp(dNext * 5.0);                 // soft sheen towards the leading edge
  col *= 1.0 - 0.75 * smoothstep(-0.02, 0.0, dNext);               // shadow where the next blade overlaps
  vec3 gold = vec3(0.95, 0.80, 0.48);
  col += gold * 0.55 * smoothstep(-0.0035, 0.0, dNext);            // gilded blade edge
  col += gold * lit * (0.9 * exp(-maxd * 90.0) + 0.16 * exp(-maxd * 9.0)); // light spilling through the opening
  col *= 1.0 - 0.55 * smoothstep(0.35, 1.1, length(p));
  gl_FragColor = vec4(col * alpha, alpha);
}`;

function done(root: HTMLElement) {
  (window as any).__jprIntroDone = true;
  try { sessionStorage.setItem('jpr-intro', '1'); } catch {}
  document.documentElement.classList.remove('intro');
  root.remove();
  document.dispatchEvent(new CustomEvent('jpr:intro-done'));
}

export async function initIntro() {
  const root = document.getElementById('intro');
  if (!root) return;
  if (!document.documentElement.classList.contains('intro')) { root.remove(); return; }
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const bg = root.querySelector<HTMLElement>('.intro-bg')!;
  const ui = root.querySelector<HTMLElement>('.intro-ui')!;
  const lite = document.documentElement.classList.contains('lite');
  const state = { open: 0 };
  let render: (() => void) | null = null;
  let dispose = () => {};
  let raf = 0;

  gsap.from(ui.children, { opacity: 0, y: 24, duration: 1.2, stagger: 0.12, ease: 'expo.out', delay: 0.15 });

  if (!lite) {
    try {
      // If Three.js has not arrived within 2.5 s (slow network) we simply keep the CSS iris.
      const THREE = await Promise.race([
        import('./three'),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('slow')), 2500)),
      ]);
      if (!root.isConnected) return;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
      const uniforms = { uRes: { value: new THREE.Vector2() }, uOpen: { value: 0 }, uTime: { value: 0 } };
      const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const mat = new THREE.ShaderMaterial({ uniforms, fragmentShader: FRAG, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', transparent: true, blending: THREE.NoBlending, depthTest: false });
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
      const size = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        renderer.setPixelRatio(dpr);
        renderer.setSize(root.clientWidth, root.clientHeight, false);
        uniforms.uRes.value.set(root.clientWidth * dpr, root.clientHeight * dpr);
      };
      size();
      window.addEventListener('resize', size);
      const t0 = performance.now();
      render = () => {
        uniforms.uOpen.value = state.open;
        uniforms.uTime.value = (performance.now() - t0) / 1000;
        renderer.render(scene, cam);
      };
      const loop = () => { render!(); raf = requestAnimationFrame(loop); };
      loop();
      canvas.classList.add('is-ready');
      setTimeout(() => { if (render) bg.style.opacity = '0'; }, 500);
      dispose = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); mat.dispose(); renderer.dispose(); };
    } catch { render = null; }
  }

  let opened = false;
  const open = (withSound: boolean) => {
    if (opened) return;
    opened = true;
    if (withSound) { startMusic(); shutter(true); }
    gsap.to(ui, { opacity: 0, scale: 1.08, duration: 0.5, ease: 'power2.in' });
    document.documentElement.classList.add('intro-opening');
    const tl = gsap.timeline({ onComplete: () => { dispose(); done(root); document.documentElement.classList.remove('intro-opening'); } });
    if (render) {
      tl.to(state, { open: 0.035, duration: 0.25, ease: 'power2.out' }, 0.1)   // the blades "click"
        .to(state, { open: 1, duration: 1.7, ease: 'expo.inOut' }, 0.4);
    } else {
      // CSS alternative: a circular iris cut out of the backdrop
      const s = { r: 0 };
      const max = Math.hypot(innerWidth, innerHeight) / 2 + 40;
      tl.to(s, {
        r: max, duration: lite ? 0.9 : 1.4, ease: 'expo.inOut', delay: 0.35,
        onUpdate: () => {
          const m = `radial-gradient(circle at 50% 50%, transparent ${s.r}px, #000 ${s.r + 2}px)`;
          bg.style.maskImage = m; (bg.style as any).webkitMaskImage = m;
          bg.style.boxShadow = 'none';
        },
      });
    }
  };

  root.querySelector('[data-intro="sound"]')?.addEventListener('click', () => open(true));
  root.querySelector('[data-intro="silent"]')?.addEventListener('click', () => open(false));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); }, { once: true });
  // Never hold anyone hostage: open by itself after a few seconds.
  setTimeout(() => open(false), 7000);
}
