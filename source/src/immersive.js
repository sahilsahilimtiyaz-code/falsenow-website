/* ==========================================================================
   FalseNow — "Observed Moment" WebGL experience
   One lightweight Three.js scene: 4D tesseract projection, metallic seed,
   orbital rings, GPU particles and a custom procedural backdrop shader.
   ========================================================================== */

import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  OrthographicCamera,
  Group,
  Mesh,
  Points,
  LineSegments,
  PlaneGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  LineBasicMaterial,
  IcosahedronGeometry,
  TorusGeometry,
  SphereGeometry,
  PMREMGenerator,
  Color,
  Vector2,
  Vector3,
  AmbientLight,
  DirectionalLight,
  PointLight,
  ACESFilmicToneMapping,
  SRGBColorSpace,
  AdditiveBlending,
  BackSide,
  DynamicDrawUsage
} from 'three';

const CONFIG = {
  fov: 38,
  tesseractEdges: 32,
  desktopParticles: 900,
  liteParticles: 320,
  desktopDpr: 1.6,
  liteDpr: 1.15
};

const state = {
  renderer: null,
  canvas: null,
  scene: null,
  camera: null,
  bgScene: null,
  bgCamera: null,
  bgMat: null,
  particleMat: null,
  tessPointMat: null,
  artifact: null,
  crystal: null,
  crystalWire: null,
  rings: [],
  particles: null,
  lineGeo: null,
  linePos: null,
  pointGeo: null,
  pointPos: null,
  envTex: null,
  running: false,
  raf: 0,
  ready: false,
  lite: false,
  route: 'home',
  time: 0,
  last: 0,
  lastRender: 0,
  frame: 0,
  pointer: new Vector2(),
  pointerTarget: new Vector2(),
  scroll: 0,
  scrollTarget: 0,
  layoutTarget: { x: 2.35, y: 0.6, scale: 0.9, z: 8.5 },
  layoutCurrent: { x: 2.35, y: 0.6, scale: 0.9, z: 8.5 },
  disposables: [],
  bound: false
};

const V4 = [];
for (let i = 0; i < 16; i += 1) {
  V4.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
}
const EDGES = [];
for (let i = 0; i < 16; i += 1) {
  for (let j = i + 1; j < 16; j += 1) {
    const diff = i ^ j;
    if ((diff & (diff - 1)) === 0) EDGES.push([i, j]);
  }
}
const PROJECTED = new Float32Array(16 * 3);

const VERT_BG = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

function bgFragment(lite) {
  return `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uGlow;
uniform float uScroll;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < ${lite ? 2 : 3}; i++) {
    v += a * noise(p);
    p = m * p + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  uv.x *= uRes.x / max(uRes.y, 1.0);
  vec2 p = uv;

  vec3 col = mix(vec3(0.008, 0.013, 0.020), vec3(0.021, 0.030, 0.044), smoothstep(-1.0, 0.9, p.y + p.x * 0.22));

  // Primary ice-blue horizon light
  float glow = exp(-length((p - uGlow) * vec2(0.72, 1.0)) * 1.9);
  col += vec3(0.075, 0.19, 0.34) * glow;

  // Cool silver bounce from lower-left
  float bounce = exp(-length(p - vec2(-0.9, -0.65)) * 1.7);
  col += vec3(0.030, 0.045, 0.065) * bounce;

  // Slow procedural nebula veil
  vec2 q = p * 1.18 + vec2(uTime * 0.010, -uTime * 0.005) + uPointer * 0.055;
  float n1 = fbm(q + fbm(q * 1.55 + 4.2));
  float n2 = fbm(q * 1.45 - vec2(3.1, 1.7));
  float veil = smoothstep(0.38, 0.94, n1 * 0.74 + n2 * 0.34);
  float band = exp(-pow(length((p - uGlow * vec2(0.78, 0.58)) * vec2(0.48, 1.35)), 2.0) * 2.3);
  col += vec3(0.10, 0.21, 0.34) * veil * band * 0.85;
  col += vec3(0.24, 0.38, 0.52) * pow(veil, 3.0) * band * 0.22;

  // Sparse, slow stars
  vec2 sp = p * 38.0 + uPointer * 0.6;
  vec2 cell = floor(sp);
  float star = hash21(cell);
  float twinkle = 0.62 + 0.38 * sin(uTime * (0.5 + star * 1.6) + star * 27.0);
  float starMask = smoothstep(0.988, 1.0, star) * smoothstep(0.34, 0.0, length(fract(sp) - 0.5));
  col += vec3(0.66, 0.82, 1.0) * starMask * twinkle * 0.85;

  // Depth darkening with scroll
  col *= 1.0 - uScroll * 0.16;

  // Vignette
  float vig = smoothstep(1.42, 0.22, length(uv * vec2(0.72, 1.0)));
  col *= mix(0.52, 1.0, vig);

  // Single film-grain pass in the whole experience
  float grain = hash21(gl_FragCoord.xy + uTime * 60.0);
  col += (grain - 0.5) * 0.026;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;
}

const VERT_PARTICLES = `
attribute float aScale;
attribute float aSeed;
uniform float uTime;
uniform float uPixelRatio;
varying float vSeed;
void main() {
  vec3 p = position;
  float t = uTime * 0.06;
  p.x += sin(t + aSeed * 31.0 + position.y * 0.4) * 0.32;
  p.y += cos(t * 0.8 + aSeed * 17.0 + position.x * 0.3) * 0.32;
  p.z += sin(t * 0.6 + aSeed * 11.0) * 0.22;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aScale * uPixelRatio * (24.0 / max(1.0, -mv.z));
  vSeed = aSeed;
}
`;

const FRAG_PARTICLES = `
uniform float uTime;
varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.04, d);
  a *= 0.58 + 0.32 * sin(uTime * 0.75 + vSeed * 42.0);
  vec3 col = mix(vec3(0.52, 0.74, 1.0), vec3(0.9, 0.96, 1.0), vSeed);
  gl_FragColor = vec4(col, a * 0.72);
}
`;

const VERT_TESS_POINT = `
attribute float aSeed;
uniform float uPixelRatio;
uniform float uTime;
varying float vSeed;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float twinkle = 0.72 + 0.28 * sin(uTime * 1.4 + aSeed * 38.0);
  gl_PointSize = (4.2 + aSeed * 4.0) * twinkle * uPixelRatio * (18.0 / max(1.0, -mv.z));
  vSeed = aSeed;
}
`;

const FRAG_TESS_POINT = `
varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float halo = smoothstep(0.5, 0.0, d);
  float core = smoothstep(0.18, 0.0, d);
  vec3 col = mix(vec3(0.52, 0.78, 1.0), vec3(0.93, 0.97, 1.0), vSeed);
  gl_FragColor = vec4(col, halo * 0.42 + core * 0.85);
}
`;

function createEnvironment(renderer) {
  const pmrem = new PMREMGenerator(renderer);
  const envScene = new Scene();
  const tempGeo = [];
  const tempMat = [];

  const domeGeo = new SphereGeometry(30, 16, 8);
  const domeMat = new MeshBasicMaterial({ color: 0x05080d, side: BackSide });
  envScene.add(new Mesh(domeGeo, domeMat));
  tempGeo.push(domeGeo);
  tempMat.push(domeMat);

  const panel = (color, w, h, x, y, z) => {
    const geo = new PlaneGeometry(w, h);
    const mat = new MeshBasicMaterial({ color });
    const mesh = new Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    tempGeo.push(geo);
    tempMat.push(mat);
  };

  panel(0x9ad1ff, 10, 6, 11, 8, -5);
  panel(0xe1edf7, 5, 9, -10, 2, 2);
  panel(0x21476b, 13, 4, 0, 11, 5);
  panel(0x4c8ec7, 7, 4, 4, -7, 4);

  const target = pmrem.fromScene(envScene, 0.04);
  const texture = target.texture;
  tempGeo.forEach((g) => g.dispose());
  tempMat.forEach((m) => m.dispose());
  pmrem.dispose();
  return texture;
}

function createBackground(lite) {
  const geo = new PlaneGeometry(2, 2);
  const mat = new ShaderMaterial({
    vertexShader: VERT_BG,
    fragmentShader: bgFragment(lite),
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uRes: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uGlow: { value: new Vector2(0.65, 0.25) },
      uScroll: { value: 0 }
    }
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { scene, camera, mat, geo };
}

function createTesseract() {
  const edges = EDGES.length;
  const lineGeo = new BufferGeometry();
  const linePos = new Float32BufferAttribute(new Float32Array(edges * 2 * 3), 3);
  linePos.setUsage(DynamicDrawUsage);
  lineGeo.setAttribute('position', linePos);
  const lineMat = new LineBasicMaterial({
    color: 0x9bd3ff,
    transparent: true,
    opacity: 0.6,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const lines = new LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;

  const pointGeo = new BufferGeometry();
  const pointPos = new Float32BufferAttribute(new Float32Array(16 * 3), 3);
  pointPos.setUsage(DynamicDrawUsage);
  const seeds = new Float32Array(16);
  for (let i = 0; i < 16; i += 1) seeds[i] = (i * 0.61803398875) % 1;
  pointGeo.setAttribute('position', pointPos);
  pointGeo.setAttribute('aSeed', new Float32BufferAttribute(seeds, 1));

  const pointMat = new ShaderMaterial({
    vertexShader: VERT_TESS_POINT,
    fragmentShader: FRAG_TESS_POINT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: 1 },
      uTime: { value: 0 }
    }
  });
  const points = new Points(pointGeo, pointMat);
  points.frustumCulled = false;

  return { lines, lineGeo, linePos, points, pointGeo, pointPos, pointMat, seeds };
}

function createParticles(lite) {
  const count = lite ? CONFIG.liteParticles : CONFIG.desktopParticles;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const seeds = new Float32Array(count);
  // Deterministic layout so the scene is testable and stable.
  let seed = 0x2f6e2b1;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const radius = 2.9 + rand() * 6.4;
    const theta = rand() * Math.PI * 2;
    const y = (rand() * 2 - 1) * Math.min(1, 1.6 / Math.sqrt(radius));
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    positions[i * 3] = Math.cos(theta) * ring * radius * 1.12;
    positions[i * 3 + 1] = y * radius * 0.72 + 0.25;
    positions[i * 3 + 2] = Math.sin(theta) * ring * radius * 0.75 - 1.5;
    scales[i] = 0.55 + rand() * 2.25;
    seeds[i] = rand();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new Float32BufferAttribute(scales, 1));
  geo.setAttribute('aSeed', new Float32BufferAttribute(seeds, 1));
  const mat = new ShaderMaterial({
    vertexShader: VERT_PARTICLES,
    fragmentShader: FRAG_PARTICLES,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 }
    }
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  return { points, geo, mat };
}

function computeTesseract(time, scroll) {
  const a = time * 0.22 + scroll * 1.1 + 0.25;
  const b = time * 0.15 + 0.5;
  const c = time * 0.11 + scroll * 0.7;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const cb = Math.cos(b);
  const sb = Math.sin(b);
  const cc = Math.cos(c);
  const sc = Math.sin(c);

  for (let i = 0; i < 16; i += 1) {
    const v = V4[i];
    const x0 = v[0];
    const y0 = v[1];
    const z0 = v[2];
    const w0 = v[3];

    const x1 = x0 * ca - w0 * sa;
    const w1 = x0 * sa + w0 * ca;
    const y1 = y0 * cb - w1 * sb;
    const w2 = y0 * sb + w1 * cb;
    const z1 = z0 * cc - w2 * sc;
    const w3 = z0 * sc + w2 * cc;

    const k = 3.15 / (3.5 - w3 * 0.68);
    PROJECTED[i * 3] = x1 * k * 2.25;
    PROJECTED[i * 3 + 1] = y1 * k * 2.25;
    PROJECTED[i * 3 + 2] = z1 * k * 2.25;
  }
}

function updateTesseractGeometry() {
  const p = state.linePos.array;
  for (let e = 0; e < EDGES.length; e += 1) {
    const a = EDGES[e][0] * 3;
    const b = EDGES[e][1] * 3;
    const o = e * 6;
    p[o] = PROJECTED[a];
    p[o + 1] = PROJECTED[a + 1];
    p[o + 2] = PROJECTED[a + 2];
    p[o + 3] = PROJECTED[b];
    p[o + 4] = PROJECTED[b + 1];
    p[o + 5] = PROJECTED[b + 2];
  }
  state.linePos.needsUpdate = true;
  const q = state.pointPos.array;
  for (let i = 0; i < 48; i += 1) q[i] = PROJECTED[i];
  state.pointPos.needsUpdate = true;
}

function pickLayout(route, width, height) {
  const mobile = width < 760;
  const short = height < 620;
  if (route === 'home') {
    if (mobile) return { x: 0.72, y: 1.55, scale: 0.56, z: 9.0 };
    return { x: 2.42, y: 0.72 + (short ? -0.1 : 0), scale: 0.9, z: 8.5 };
  }
  if (route === 'reader') {
    if (mobile) return { x: 1.2, y: 2.0, scale: 0.48, z: 9.2 };
    return { x: 3.2, y: 2.0, scale: 0.56, z: 9.0 };
  }
  if (route === 'legal') {
    if (mobile) return { x: 1.2, y: 2.1, scale: 0.45, z: 9.3 };
    return { x: 3.3, y: 2.1, scale: 0.52, z: 9.1 };
  }
  if (mobile) return { x: 1.05, y: 1.95, scale: 0.5, z: 9.2 };
  return { x: 3.1, y: 1.95, scale: 0.6, z: 8.9 };
}

function applyLayout(immediate) {
  if (!state.camera) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const next = pickLayout(state.route, width, height);
  state.layoutTarget = next;
  if (immediate) state.layoutCurrent = Object.assign({}, next);

  const mobile = width < 760;
  const glow = mobile ? new Vector2(0.2, 0.42) : new Vector2(0.74, 0.3);
  if (state.bgMat) state.bgMat.uniforms.uGlow.value.copy(glow);

  if (immediate && state.artifact) {
    state.artifact.position.set(next.x, next.y, 0);
    state.artifact.scale.setScalar(next.scale);
    state.camera.position.z = next.z;
  }
}

function resize() {
  if (!state.renderer || !state.camera) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, state.lite ? CONFIG.liteDpr : CONFIG.desktopDpr);
  state.renderer.setPixelRatio(dpr);
  state.renderer.setSize(width, height, false);
  state.camera.aspect = width / Math.max(height, 1);
  state.camera.updateProjectionMatrix();
  if (state.bgMat) state.bgMat.uniforms.uRes.value.set(width, height);
  if (state.particleMat) state.particleMat.uniforms.uPixelRatio.value = dpr;
  if (state.tessPointMat) state.tessPointMat.uniforms.uPixelRatio.value = dpr;
  applyLayout(false);
}

function onPointerMove(e) {
  if (e.pointerType === 'touch') return;
  state.pointerTarget.set(
    Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1)),
    Math.max(-1, Math.min(1, -((e.clientY / window.innerHeight) * 2 - 1)))
  );
}

function onVisibility() {
  if (document.hidden) {
    cancelAnimationFrame(state.raf);
    state.raf = 0;
  } else if (state.running && !state.raf) {
    state.last = performance.now();
    state.raf = requestAnimationFrame(tick);
  }
}

function onContextLost(event) {
  event.preventDefault();
  state.running = false;
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  if (state.canvas) state.canvas.classList.remove('is-ready');
  document.body.classList.add('webgl-lost');
}

function tick(now) {
  if (!state.running) return;
  state.raf = requestAnimationFrame(tick);
  if (document.hidden) return;

  const dt = Math.min(0.05, Math.max(0.001, (now - state.last) / 1000));
  state.last = now;
  if (state.lite && now - state.lastRender < 30) return;
  state.lastRender = now;

  state.time += dt;
  const lerpRate = 1 - Math.exp(-dt * 3.4);
  state.pointer.lerp(state.pointerTarget, lerpRate);
  state.scroll += (state.scrollTarget - state.scroll) * (1 - Math.exp(-dt * 4.2));

  const cur = state.layoutCurrent;
  const tgt = state.layoutTarget;
  cur.x += (tgt.x - cur.x) * lerpRate;
  cur.y += (tgt.y - cur.y) * lerpRate;
  cur.scale += (tgt.scale - cur.scale) * lerpRate;
  cur.z += (tgt.z - cur.z) * lerpRate;

  if (state.camera) {
    state.camera.position.z = cur.z;
    state.camera.position.x = state.pointer.x * 0.38;
    state.camera.position.y = state.pointer.y * 0.22 - state.scroll * 0.12;
    state.camera.lookAt(0, 0, 0);
  }

  if (state.artifact) {
    state.artifact.position.set(cur.x, cur.y, 0);
    state.artifact.scale.setScalar(cur.scale);
    state.artifact.rotation.y = state.time * 0.09 + state.pointer.x * 0.22 + state.scroll * 0.35;
    state.artifact.rotation.x = state.pointer.y * 0.16 + state.scroll * 0.16;
    state.artifact.rotation.z = Math.sin(state.time * 0.08) * 0.05;
  }

  if (state.crystal) {
    state.crystal.rotation.y = state.time * 0.16;
    state.crystal.rotation.x = Math.sin(state.time * 0.12) * 0.18;
  }
  if (state.crystalWire) {
    state.crystalWire.rotation.y = -state.time * 0.1;
    state.crystalWire.rotation.z = state.time * 0.06;
  }
  state.rings.forEach((ring, i) => {
    ring.rotation.z = state.time * (i === 0 ? 0.055 : -0.036) + (i === 0 ? 0.4 : -0.6);
    ring.rotation.y = Math.sin(state.time * 0.08 + i) * 0.18;
  });

  computeTesseract(state.time, state.scroll);
  updateTesseractGeometry();

  if (state.particleMat) state.particleMat.uniforms.uTime.value = state.time;
  if (state.tessPointMat) state.tessPointMat.uniforms.uTime.value = state.time;
  if (state.bgMat) {
    state.bgMat.uniforms.uTime.value = state.time;
    state.bgMat.uniforms.uScroll.value = state.scroll;
    state.bgMat.uniforms.uPointer.value.copy(state.pointer);
  }
  if (state.particles) {
    state.particles.rotation.y = state.time * 0.012 + state.pointer.x * 0.05;
    state.particles.rotation.x = state.pointer.y * 0.04;
  }

  state.renderer.clear();
  state.renderer.render(state.bgScene, state.bgCamera);
  state.renderer.clearDepth();
  state.renderer.render(state.scene, state.camera);

  if (!state.ready) {
    state.ready = true;
    if (state.canvas) state.canvas.classList.add('is-ready');
    document.body.classList.add('webgl-ready');
  }
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

export function isSupported() {
  try {
    const probe = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && probe.getContext('webgl2'));
  } catch (err) {
    return false;
  }
}

export function init(canvas) {
  if (state.renderer || !canvas) return api;
  state.canvas = canvas;
  const lite = window.innerWidth < 760 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  state.lite = !!lite;

  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: !lite,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false
    });
  } catch (err) {
    document.body.classList.add('no-webgl');
    return api;
  }

  state.renderer = renderer;
  renderer.debug.onShaderError = (gl, program, vs, fs) => {
    console.error('[FalseNow WebGL] Shader compile failed:', gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs), gl.getProgramInfoLog(program));
  };
  renderer.setClearColor(0x030507, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.autoClear = false;

  state.scene = new Scene();
  state.camera = new PerspectiveCamera(CONFIG.fov, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 40);

  const bg = createBackground(lite);
  state.bgScene = bg.scene;
  state.bgCamera = bg.camera;
  state.bgMat = bg.mat;
  state.disposables.push(bg.geo, bg.mat);

  state.envTex = createEnvironment(renderer);
  state.scene.environment = state.envTex;
  state.scene.environmentIntensity = 0.95;

  state.scene.add(new AmbientLight(0x9db8d6, 0.38));
  const key = new DirectionalLight(0xdcecff, 2.3);
  key.position.set(-4.5, 5.5, 6);
  state.scene.add(key);
  const ice = new PointLight(0x75b9ff, 48, 24, 2);
  ice.position.set(4.2, 2.4, 3.4);
  state.scene.add(ice);
  const rim = new PointLight(0xbfe0ff, 20, 18, 2);
  rim.position.set(-3.2, -2.6, 2.6);
  state.scene.add(rim);

  const artifact = new Group();
  state.artifact = artifact;

  const crystalGeo = new IcosahedronGeometry(0.72, 2);
  const crystalMat = new MeshPhysicalMaterial({
    color: 0xb9cbd9,
    metalness: 1,
    roughness: 0.16,
    flatShading: true,
    emissive: 0x0d2942,
    emissiveIntensity: 0.6,
    envMapIntensity: 1.35
  });
  const crystal = new Mesh(crystalGeo, crystalMat);
  crystal.scale.setScalar(0.92);
  artifact.add(crystal);
  state.crystal = crystal;
  state.disposables.push(crystalGeo, crystalMat);

  const wireGeo = new IcosahedronGeometry(0.94, 1);
  const wireMat = new MeshBasicMaterial({
    color: 0xbfe3ff,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const crystalWire = new Mesh(wireGeo, wireMat);
  artifact.add(crystalWire);
  state.crystalWire = crystalWire;
  state.disposables.push(wireGeo, wireMat);

  const ringA = new Mesh(
    new TorusGeometry(2.55, 0.007, 5, 150),
    new MeshBasicMaterial({ color: 0x8dc9ff, transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  ringA.rotation.x = 1.08;
  ringA.rotation.y = 0.34;
  artifact.add(ringA);
  const ringB = new Mesh(
    new TorusGeometry(2.95, 0.004, 5, 180),
    new MeshBasicMaterial({ color: 0xcfdfea, transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  ringB.rotation.x = -0.5;
  ringB.rotation.z = 0.6;
  artifact.add(ringB);
  state.rings.push(ringA, ringB);
  state.disposables.push(ringA.geometry, ringA.material, ringB.geometry, ringB.material);

  const tess = createTesseract();
  artifact.add(tess.lines, tess.points);
  state.lineGeo = tess.lineGeo;
  state.linePos = tess.linePos;
  state.pointGeo = tess.pointGeo;
  state.pointPos = tess.pointPos;
  state.tessPointMat = tess.pointMat;
  state.disposables.push(tess.lineGeo, tess.pointGeo, tess.pointMat);

  state.scene.add(artifact);

  const particles = createParticles(lite);
  state.particles = particles.points;
  state.particleMat = particles.mat;
  state.scene.add(particles.points);
  state.disposables.push(particles.geo, particles.mat);

  computeTesseract(0, 0);
  updateTesseractGeometry();
  resize();

  if (!state.bound) {
    state.bound = true;
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('orientationchange', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost, false);
  }

  state.running = true;
  state.last = performance.now();
  state.raf = requestAnimationFrame(tick);
  return api;
}

export function setRoute(route) {
  const key =
    route === 'home'
      ? 'home'
      : route === 'episode'
        ? 'reader'
        : ['about', 'contact', 'privacy', 'terms', 'cookies'].includes(route)
          ? 'legal'
          : 'inner';
  state.route = key;
  applyLayout(false);
}

export function setScroll(progress) {
  state.scrollTarget = Math.max(0, Math.min(1, Number(progress) || 0));
}

export function destroy() {
  state.running = false;
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  if (state.bound) {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    window.removeEventListener('orientationchange', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    if (state.canvas) state.canvas.removeEventListener('webglcontextlost', onContextLost, false);
    state.bound = false;
  }
  if (state.envTex) state.envTex.dispose();
  const mats = new Set();
  const geos = new Set();
  if (state.scene) {
    state.scene.traverse((obj) => {
      if (obj.geometry) geos.add(obj.geometry);
      if (obj.material) {
        (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => mats.add(m));
      }
    });
  }
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  if (state.bgMat) {
    state.bgMat.dispose();
    if (state.bgScene) state.bgScene.traverse((obj) => obj.geometry && obj.geometry.dispose());
  }
  if (state.renderer) state.renderer.dispose();
  state.renderer = null;
  if (state.canvas) state.canvas.classList.remove('is-ready');
}

const api = { init, setRoute, setScroll, destroy, isSupported };
export default api;
