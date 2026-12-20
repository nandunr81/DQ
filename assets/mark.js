// About hero: a frosted-glass logomark floating over the drifting brand gradient.
// The gradient is drawn in the scene, so the glass genuinely blurs and bends it. The mark turns slowly
// towards the pointer and floats very gently. Pauses off screen; holds still for reduced motion.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MARK = "M212.72,173l1.06-.16-50.22-16.77.3-.39a81.08,81.08,0,0,0,4.64-7c.16-.28.33-.54.49-.82.3-.52.59-1,.88-1.58l.26-.46a87.66,87.66,0,0,0,6.81-16.4c.26-.84.5-1.69.73-2.55a105,105,0,0,0,3.42-31.81c-.07-1.55-.16-3.11-.28-4.69q-.33-4.15-.95-8.4c-.13-.84-.26-1.68-.4-2.51-.41-2.49-.9-5-1.45-7.35-.37-1.61-.77-3.2-1.2-4.76s-.89-3.11-1.37-4.63a102.21,102.21,0,0,0-11.76-25c-.82-1.24-1.66-2.46-2.52-3.64s-1.76-2.36-2.67-3.49a84.36,84.36,0,0,0-12.14-12.27c-1.1-.9-2.23-1.78-3.38-2.62-.58-.42-1.16-.84-1.74-1.24-17-11.79-38.58-17-63.19-13.39l-1.71.27v0L57.86,4.1,52,5,30.63,8.11,26,8.79A30.38,30.38,0,0,0,.33,43.27L1,47.94,19.3,172.24a29.16,29.16,0,0,0,33.09,24.61L75,193.52l8.63-1.27,130.28-19.16ZM98.53,148.13l-36.8,5.41L49,66.79A22.17,22.17,0,0,1,67.68,41.62l15.88-2.34c31.27-4.6,49.92,19.15,54.5,50.28S129.8,143.53,98.53,148.13Z";   // logomark outline from the logo SVG (viewBox 0 0 213.93 197.16)
const panel = document.querySelector('.ahero-panel'), cv = document.getElementById('markfx');
if (panel && cv) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 4000);
  cam.position.set(0, 0, 1000);
  const pm = new THREE.PMREMGenerator(ren);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

  // --- the gradient, as a plane behind the glass (same image and orientation as the panel's CSS background)
  const tex = new THREE.TextureLoader().load(new URL('../img/silk-gradient.jpg', import.meta.url).href, () => { cv.classList.add('ready'); });
  tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  bg.position.z = -300; scene.add(bg);

  // --- the mark: extruded from the logo outline, centred, with soft bevelled edges
  const shapes = SVGLoader.createShapes(new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${MARK}"/></svg>`).paths[0]);
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 26, bevelEnabled: true, bevelThickness: 7, bevelSize: 5, bevelSegments: 8, curveSegments: 40 });
  geo.scale(1, -1, 1); geo.computeBoundingBox(); geo.center(); geo.computeVertexNormals();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .42, transmission: .93, thickness: 70, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: .18, specularIntensity: 1, envMapIntensity: 1.35, attenuationColor: new THREE.Color(0xfff4f2), attenuationDistance: 900
  });
  // a soft key light from the upper left catches the bevels
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-400, 500, 700); scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, .35));
  const mark = new THREE.Mesh(geo, glass);
  const holder = new THREE.Group(); holder.add(mark); scene.add(holder);
  const markW = geo.boundingBox.max.x - geo.boundingBox.min.x;

  const size = () => {
    const w = panel.clientWidth, h = panel.clientHeight;
    ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    // the plane fills the view at its depth (a little oversized for the drift)
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (cam.position.z - bg.position.z);
    bg.scale.set(vh * cam.aspect * 1.12, vh * 1.12, 1);
    // the mark: about 42% of the panel's shorter side
    const vhm = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    const px = Math.min(w, h) * .42, s = (px / h) * vhm / markW;
    mark.scale.setScalar(s);
  };
  size(); new ResizeObserver(size).observe(panel);

  // pointer, eased: the mark turns towards it
  const aim = new THREE.Vector2(), cur = new THREE.Vector2();
  panel.addEventListener('pointermove', e => { const r = panel.getBoundingClientRect(); aim.set((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  panel.addEventListener('pointerleave', () => aim.set(0, 0));

  let on = true, last = performance.now(); const t0 = last;
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on) { last = performance.now(); requestAnimationFrame(loop); } }).observe(panel);
  const ease = t => 1 - Math.pow(1 - t, 3);
  function loop(now) {
    if (!on) return;
    const dt = Math.min((now - last) / 1000, .05), t = (now - t0) / 1000; last = now;
    if (!reduce) {
      cur.lerp(aim, 1 - Math.pow(.04, dt));
      const intro = ease(Math.min(t / 2.2, 1));
      holder.rotation.y = cur.x * .42 + (1 - intro) * -.9 + Math.sin(t * .35) * .06;
      holder.rotation.x = cur.y * .3 + (1 - intro) * .35 + Math.cos(t * .3) * .04;
      holder.rotation.z = Math.sin(t * .22) * .025;
      holder.position.y = Math.sin(t * .6) * 6 + (1 - intro) * -40;
      // the gradient drifts slowly behind
      tex.offset.set(Math.sin(t * .05) * .04, Math.cos(t * .04) * .05);
    }
    ren.render(scene, cam);
    if (!reduce) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
