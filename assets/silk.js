// The hero silk, shared by the inner pages (About, Services). Same scene as the home page hero.
import * as THREE from 'three';

const hero = document.getElementById('hero');
const canvas = document.getElementById('orb');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }); }
catch (e) { window.dispatchEvent(new Event('dq:bg')); throw e; }   // no WebGL: the page still opens straight away
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setClearColor(0x0B0B0B, 1);   // the site black, #0B0B0B, behind the silk (the dark top band shows this)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 2.2, 6.5);
camera.lookAt(0, .12, 0);

const tex = new THREE.TextureLoader().load(new URL('../img/silk-gradient.jpg', import.meta.url).href, () => { renderer.compile(scene, camera); render(); window.dispatchEvent(new Event('dq:bg')); });
tex.colorSpace = THREE.SRGBColorSpace;
tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;

const uniforms = {
  uTime: { value: 0 }, uTex: { value: tex },
  uMouse: { value: new THREE.Vector2(0, 0) }, uPush: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uOff: { value: 0 }
};
// where the silk fades out: an organic island, softly broken at its border
const EDGE = `
  float silkMask(vec2 uv, float t){
    vec2 c = (uv - vec2(.56, .5)) * vec2(1.9, 2.25);
    float e = length(c) + snoise(vec3(uv * 3.2, t * .06)) * .16;
    return smoothstep(.98, .62, e);
  }`;
function silkMaterial(seed, dim, fadeNear, fadeFar){
 return new THREE.ShaderMaterial({
  uniforms: { ...uniforms, uSeed: { value: seed }, uDim: { value: dim }, uFade: { value: new THREE.Vector2(fadeNear, fadeFar) } },
  side: THREE.DoubleSide, transparent: true, depthWrite: false,
  vertexShader: NOISE + `
    uniform float uTime; uniform vec2 uMouse; uniform float uSeed; uniform float uPush;
    varying vec3 vWorld; varying vec2 vUv; varying float vH; varying vec3 vN;
    float H(vec2 q){
      float t = uTime * .1;
      float h = snoise(vec3(q.x * .2 + uSeed, q.y * .32, t)) * .75
              + snoise(vec3(q.x * .45 + t, q.y * .55 + uSeed, t * 1.3)) * .18;
      float d = distance(q, uMouse);
      return h + exp(-d * d * (.3 - uPush * .14)) * (.4 + uPush * 1.1);
    }
    void main(){
      vec3 p = position;
      float h = H(p.xy);
      float e = .06;
      vec3 tx = vec3(e, 0., H(p.xy + vec2(e, 0.)) - h);
      vec3 ty = vec3(0., e, H(p.xy + vec2(0., e)) - h);
      vN = normalize(mat3(modelMatrix) * normalize(cross(tx, ty)));
      p.z += h;
      vH = h; vUv = uv;
      vec4 w = modelMatrix * vec4(p, 1.);
      vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: NOISE + EDGE + `
    uniform sampler2D uTex; uniform float uTime; uniform vec2 uRes; uniform float uOff; uniform float uDim; uniform vec2 uFade;
    varying vec3 vWorld; varying vec2 vUv; varying float vH; varying vec3 vN;
    void main(){
      vec3 n = normalize(vN);
      vec3 v = normalize(cameraPosition - vWorld);
      vec2 uv = vUv * vec2(1.4, 1.) + vec2(vH * .2 + uTime * .01, vH * .14);
      vec3 col = texture2D(uTex, uv).rgb;
      vec3 l = normalize(vec3(-.4, .9, .5));
      float diff = max(dot(n, l), 0.);
      float spec = pow(max(dot(reflect(-l, n), v), 0.), 30.);
      float fres = pow(1. - max(dot(n, v), 0.), 3.);
      col = col * (.12 + .62 * diff) + spec * .12 + col * fres * .25;
      float dist = length(cameraPosition - vWorld);
      col *= smoothstep(uFade.y, uFade.x, dist) * uDim;
      vec2 s = (gl_FragCoord.xy - vec2(0., uOff)) / uRes;  // measured from the first screen, not the fade band
      // keep the headline area (bottom-left) and the top band dark
      float keep = smoothstep(.2, 1.05, s.x * .9 + s.y * .4);
      col *= mix(.06, 1., keep * keep);
      col *= smoothstep(.75, .6, s.y);
      col = col * .8 + .00335;   // the darkest parts of the silk settle on #0B0B0B, not pure black
      float a = smoothstep(0., .08, vUv.x) * smoothstep(1., .92, vUv.x) * smoothstep(1., .9, vUv.y);
      gl_FragColor = vec4(col, a);
      #include <colorspace_fragment>
    }`
 });
}
// far layer: wider, further back, dimmer, its own waves — sits behind and above the main sheet
const far = new THREE.Mesh(new THREE.PlaneGeometry(30, 12, 300, 120), silkMaterial(17.3, .55, 6., 22.));
far.rotation.x = -Math.PI / 2.2;
far.position.set(0, -.55, -7);
scene.add(far);
// main layer
const surface = new THREE.Mesh(new THREE.PlaneGeometry(18, 9, 320, 180), silkMaterial(0., 1., 4.5, 13.));
surface.rotation.x = -Math.PI / 2.35;
surface.position.y = -1.25;
scene.add(surface);



scene.fog = null;

function layout(){
  // the canvas covers the hero plus the fade band below it; the camera is framed for the first screen only
  // and setViewOffset simply extends that same view downward, so the hero looks exactly as before
  const w = hero.clientWidth, h = hero.clientHeight, pr = renderer.getPixelRatio();
  const band = parseFloat(getComputedStyle(hero).paddingBottom) || 0, hv = Math.max(1, h - band);
  renderer.setSize(w, h, false);
  uniforms.uRes.value.set(w * pr, hv * pr);
  uniforms.uOff.value = band * pr;
  camera.aspect = w / hv;
  camera.fov = w < 768 ? 58 : 40;
  camera.setViewOffset(w, hv, 0, 0, w, h);
  render();
}
const target = new THREE.Vector2(), mouse = new THREE.Vector2(), rayAt = new THREE.Vector2();
addEventListener('pointermove', e => {
  target.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
  const r = canvas.getBoundingClientRect();   // the swell follows the cursor on the taller canvas
  rayAt.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
});
function render(){ renderer.render(scene, camera); }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();
let running = true, onScreen = true;
const resume = () => { const go = onScreen && !document.hidden; if (go && !running && !reduce) { running = true; tick(); } else running = go; };
document.addEventListener('visibilitychange', resume);
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; resume(); }).observe(hero);
const ray = new THREE.Raycaster(), proxy = new THREE.Mesh(new THREE.PlaneGeometry(40, 40));
proxy.rotation.copy(surface.rotation); proxy.position.copy(surface.position); proxy.updateMatrixWorld();
const aim = new THREE.Vector2(0, 0), pos = new THREE.Vector2(0, 0);
const fine = matchMedia('(pointer: fine)').matches;
let press = 0, yaw = 0, pitch = 0;
const prev = new THREE.Vector2();
function tick(){
  if (!running) return;
  uniforms.uTime.value = clock.getElapsedTime();
  ray.setFromCamera(rayAt, camera);
  const hit = ray.intersectObject(proxy)[0];
  if (hit) { const l = proxy.worldToLocal(hit.point.clone()); aim.set(l.x, l.y); }
  // the swell follows the cursor smoothly, without overshoot
  pos.lerp(aim, .04);
  uniforms.uMouse.value.copy(pos);
  mouse.lerp(target, .035);
  // cursor movement alone steers the view and lifts the silk; moving faster lifts it more
  const speed = fine ? Math.min(target.distanceTo(prev) * 22, 1) : 0; prev.copy(target);
  press += (Math.max(speed, fine ? .35 : 0) - press) * .05;
  uniforms.uPush.value = press;
  yaw += ((fine ? -target.x * .55 : 0) - yaw) * .04;
  pitch += ((fine ? target.y * .35 : 0) - pitch) * .04;
  const r = 6.5, bx = mouse.x * 1.1;
  camera.position.set(bx * Math.cos(yaw) + r * Math.sin(yaw), 2.2 + mouse.y * .35 + pitch * 1.6, r * Math.cos(yaw) - bx * Math.sin(yaw));
  camera.lookAt(0, .12, 0);
  render();
  requestAnimationFrame(tick);
}
addEventListener('resize', layout);
layout();
if (!reduce) tick(); else { uniforms.uTime.value = 12; render(); }
