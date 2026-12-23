/* Digi Quarters · rising particles behind a black section (About). Same look as the home page's Work section:
   fine dust, a little soft bokeh and a few wide red glows in the brand reds. Here the field rises, bottom to top, as you scroll;
   near particles move faster than far ones. Add <div class="particles" aria-hidden="true"></div> as the first child of a section.
   Phones have a plain black background, as on the home page. */
const host = document.querySelector('.particles');
if (host && innerWidth >= 768 && 'WebGLRenderingContext' in window) {
  const start = async () => {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) { return; }
    host.append(canvas);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0x0B0B0B, 1);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0B0B0B, 0.018);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);

    // same density as Work, in a taller box. The field wraps: what leaves at the top comes back at the bottom, off screen
    const TALL = 110, N = 2200;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N), size = new Float32Array(N);
    const palette = ['#FC3224', '#DF111D', '#A7112A', '#FFBD89', '#F4F5F3'].map(c => new THREE.Color(c));
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - .5) * 180; pos[i * 3 + 1] = Math.random() * TALL; pos[i * 3 + 2] = -Math.random() * 70 + 12;
      const r = Math.random(), r2 = Math.random();
      let c = palette[r < .34 ? 0 : r < .58 ? 1 : r < .74 ? 2 : r < .9 ? 3 : 4];
      if (r2 < .012) c = palette[Math.random() < .6 ? 1 : 2];
      col.set([c.r, c.g, c.b], i * 3);
      seed[i] = Math.random() * 100;
      size[i] = r2 < .012 ? 70 + Math.random() * 90 : r2 < .08 ? 8 + Math.random() * 14 : 1.2 + Math.random() * 2.6;
    }
    const geo = new THREE.BufferGeometry();
    for (const [name, data, n] of [['position', pos, 3], ['color', col, 3], ['seed', seed, 1], ['size', size, 1]]) geo.setAttribute(name, new THREE.BufferAttribute(data, n));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
      uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uReveal: { value: 0 }, uRise: { value: 0 },
                  fogColor: { value: scene.fog.color }, fogDensity: { value: scene.fog.density } },
      vertexShader: `
        attribute float seed; attribute float size; attribute vec3 color;
        uniform float uTime; uniform float uPx; uniform float uRise;
        varying vec3 vCol; varying float vA; varying float vBig;
        #include <fog_pars_vertex>
        void main(){
          vec3 p = position;
          p.y = mod(p.y + uRise, ${TALL}.0) - ${TALL / 2}.0;
          p.x += sin(uTime * .05 + seed) * 1.6;
          p.y += sin(uTime * .07 + seed * 1.7) * 1.2 + cos(uTime * .03 + seed) * .8;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = size * uPx * (60.0 / -mvPosition.z);
          vCol = color; vBig = step(5.0, size) + step(60.0, size);
          vA = .6 + .4 * sin(uTime * (.6 + fract(seed) * .9) + seed * 6.0);
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform float uReveal;
        varying vec3 vCol; varying float vA; varying float vBig;
        #include <fog_pars_fragment>
        void main(){
          float d = length(gl_PointCoord - .5);
          float a = vBig > 1.5 ? pow(smoothstep(.5, .0, d), 2.0) * .1 : vBig > .5 ? smoothstep(.5, .0, d) * .22 : smoothstep(.5, .1, d) * .6;
          gl_FragColor = vec4(vCol, a * vA * uReveal);
          #include <fog_fragment>
        }`
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);
    const mouse = { x: 0, y: 0 };
    addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });

    let on = false, last = 0, t = 0, rise = 0, first = true;
    const frame = now => {
      if (!on) return;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (!reduce) t += dt;
      const to = reduce ? 0 : -host.getBoundingClientRect().top * .028;   // scrolling down lifts the field; scrolling back lowers it
      rise = first ? to : rise + (to - rise) * (1 - Math.pow(.92, dt * 60)); first = false;
      camera.position.set(mouse.x * 2.2, -mouse.y * 1.4, 24); camera.lookAt(0, 0, -20);
      mat.uniforms.uTime.value = t;
      mat.uniforms.uRise.value = rise;
      mat.uniforms.uReveal.value = Math.min(1, mat.uniforms.uReveal.value + dt / 1.8);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    };
    // draws only while the section is on screen
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(host);
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
}
