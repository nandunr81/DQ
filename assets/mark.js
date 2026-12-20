// About hero: the logomark drawn in particles over the gradient panel. They gather into the mark on load,
// drift very gently, and part softly around the pointer. Pauses when off screen; still frame for reduced motion.
import * as THREE from 'three';
const MARK = "M212.72,173l1.06-.16-50.22-16.77.3-.39a81.08,81.08,0,0,0,4.64-7c.16-.28.33-.54.49-.82.3-.52.59-1,.88-1.58l.26-.46a87.66,87.66,0,0,0,6.81-16.4c.26-.84.5-1.69.73-2.55a105,105,0,0,0,3.42-31.81c-.07-1.55-.16-3.11-.28-4.69q-.33-4.15-.95-8.4c-.13-.84-.26-1.68-.4-2.51-.41-2.49-.9-5-1.45-7.35-.37-1.61-.77-3.2-1.2-4.76s-.89-3.11-1.37-4.63a102.21,102.21,0,0,0-11.76-25c-.82-1.24-1.66-2.46-2.52-3.64s-1.76-2.36-2.67-3.49a84.36,84.36,0,0,0-12.14-12.27c-1.1-.9-2.23-1.78-3.38-2.62-.58-.42-1.16-.84-1.74-1.24-17-11.79-38.58-17-63.19-13.39l-1.71.27v0L57.86,4.1,52,5,30.63,8.11,26,8.79A30.38,30.38,0,0,0,.33,43.27L1,47.94,19.3,172.24a29.16,29.16,0,0,0,33.09,24.61L75,193.52l8.63-1.27,130.28-19.16ZM98.53,148.13l-36.8,5.41L49,66.79A22.17,22.17,0,0,1,67.68,41.62l15.88-2.34c31.27-4.6,49.92,19.15,54.5,50.28S129.8,143.53,98.53,148.13Z";   // the logomark outline, from the logo SVG (viewBox 0 0 213.93 197.16)
const panel = document.querySelector('.ahero-panel'), cv = document.getElementById('markfx');
if (panel && cv) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 1. sample the mark into points
  const SW = 214, SH = 197, K = 3, off = document.createElement('canvas');
  off.width = SW * K; off.height = SH * K;
  const g = off.getContext('2d'); g.scale(K, K); g.fillStyle = '#fff'; g.fill(new Path2D(MARK));
  const px = g.getImageData(0, 0, off.width, off.height).data, pts = [];
  const step = 5;   // sampling grid in canvas px (smaller = denser)
  for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
    if (px[(y * off.width + x) * 4 + 3] > 128) pts.push((x + (Math.random() - .5) * step) / off.width - .5, -((y + (Math.random() - .5) * step) / off.height - .5) * (SH / SW));
  }
  // centre the sampled shape on its own bounding box
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, span = Math.max(x1 - x0, y1 - y0);
  for (let i = 0; i < pts.length; i += 2) { pts[i] = (pts[i] - cx) / span; pts[i + 1] = (pts[i + 1] - cy) / span; }
  const n = pts.length / 2, base = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    base[i * 3] = pts[i * 2]; base[i * 3 + 1] = pts[i * 2 + 1]; base[i * 3 + 2] = 0;
    seed[i * 4] = Math.random(); seed[i * 4 + 1] = Math.random(); seed[i * 4 + 2] = Math.random() * 6.283; seed[i * 4 + 3] = .55 + Math.random() * .45;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(base, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const U = { uTime: { value: 0 }, uGather: { value: reduce ? 1 : 0 }, uScale: { value: 300 }, uMouse: { value: new THREE.Vector2(-9999, -9999) },
    uPush: { value: 0 }, uDpr: { value: Math.min(devicePixelRatio, 2) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 seed; uniform float uTime, uGather, uScale, uPush, uDpr; uniform vec2 uMouse; varying float vA;
      void main(){
        vec2 p = position.xy * uScale;
        // scattered start → the mark
        vec2 far = (seed.xy - .5) * vec2(uScale * 2.6, uScale * 2.6);
        float t = clamp(uGather * 1.25 - seed.x * .25, 0., 1.); t = t * t * (3. - 2. * t);
        p = mix(far, p, t);
        // a slow breathing drift
        p += vec2(sin(uTime * .6 + seed.z), cos(uTime * .5 + seed.z * 1.3)) * 1.6;
        // part softly around the pointer
        vec2 d = p - uMouse; float r = length(d), R = uScale * .32;
        p += normalize(d + 1e-4) * uPush * pow(max(0., 1. - r / R), 2.) * uScale * .12;
        vA = seed.w * (.35 + .65 * t);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.);
        gl_PointSize = (1.6 + seed.y * 1.4) * uDpr;
      }`,
    fragmentShader: `
      varying float vA;
      void main(){ vec2 c = gl_PointCoord - .5; float a = smoothstep(.5, .2, length(c)) * vA; gl_FragColor = vec4(1., 1., 1., a); }`
  });
  const scene = new THREE.Scene(); scene.add(new THREE.Points(geo, mat));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const ren = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false });
  ren.setPixelRatio(U.uDpr.value);
  const size = () => {
    const w = panel.clientWidth, h = panel.clientHeight;
    ren.setSize(w, h, false);
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
    U.uScale.value = Math.min(w * .42, h * .42);
  };
  size(); new ResizeObserver(size).observe(panel);
  // pointer, eased
  const target = new THREE.Vector2(-9999, -9999); let push = 0, pushT = 0;
  panel.addEventListener('pointermove', e => { const r = panel.getBoundingClientRect(); target.set(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); pushT = 1;
    if (U.uMouse.value.x < -9000) U.uMouse.value.copy(target); });
  panel.addEventListener('pointerleave', () => { pushT = 0; });
  let on = true, last = performance.now(), t0 = last;
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on) { last = performance.now(); requestAnimationFrame(loop); } }).observe(panel);
  function loop(now) {
    if (!on) return;
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!reduce) {
      U.uTime.value += dt;
      U.uGather.value = Math.min(1, (now - t0) / 2600);
      U.uMouse.value.lerp(target, 1 - Math.pow(.001, dt));
      push += (pushT - push) * (1 - Math.pow(.02, dt)); U.uPush.value = push;
    }
    ren.render(scene, cam);
    if (!reduce) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
