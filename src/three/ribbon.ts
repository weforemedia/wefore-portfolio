import * as T from "three";
import type { WorkItem } from "../data/work";

// The line of work behind the phone. Cards ride on a curved path: far away in the middle, close at both sides.
const SEG = 14, GAP = 0.055, D0 = 13;

// The graphics chip bends the cards: it looks the path up in a small table. Nothing is worked out per point on the processor.
const N = 512;
const vertex = `
uniform highp sampler2D path; uniform float at, wide, tall, near, end; varying vec2 vUv; varying float vX;
vec3 place(float s){ float q = min(abs(s) / end, .9999) * ${N - 1}.; int i = int(q); vec4 a = texelFetch(path, ivec2(i, 0), 0), b = texelFetch(path, ivec2(i + 1, 0), 0); vec2 p = mix(a.xy, b.xy, fract(q)); return vec3(s < 0. ? -p.x : p.x, 0., -p.y); }
void main(){
  vUv = uv; vec3 p = place(at + uv.x * wide); p.y = (uv.y - .5) * tall;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p * vec3(near, 1., near), 1.); vX = gl_Position.x / gl_Position.w;
  gl_Position.z = gl_Position.w * .99999; // always behind the phone
}`;
const fragment = `
uniform sampler2D map; uniform float ratio, speed, fade; varying vec2 vUv; varying float vX;
void main(){
  // soft sideways blur where the cards rush past at the edges
  float b = smoothstep(.62,1.05,abs(vX))*.11 + speed;
  vec3 c;
  if (b < .004) c = texture2D(map, vUv).rgb;
  else { c = vec3(0.); float w = 0.; for (int i = -4; i <= 4; i++) { float k = 1. - abs(float(i)) / 5.; c += texture2D(map, vec2(clamp(vUv.x + float(i) / 4. * b, .004, .996), vUv.y)).rgb * k; w += k; } c /= w; }
  vec2 p = abs(vUv-.5)*vec2(ratio,1.)-vec2(ratio,1.)*.5+.035; float d = length(max(p,0.))-.035;
  float a = 1.-smoothstep(-fwidth(d),fwidth(d),d);
  if(a<.01) discard;
  gl_FragColor = vec4(c, a*fade);
  #include <colorspace_fragment>
}`;

export function makeRibbon(items: WorkItem[], pool: number) {
  const group = new T.Group();
  const loader = new T.TextureLoader();
  const blank = new T.DataTexture(new Uint8Array([32, 30, 28, 255]), 1, 1); blank.needsUpdate = true;
  let H = 1.2, table: { s: number; x: number; z: number; u: number }[] = [], edge = 1;

  const path = new T.DataTexture(new Float32Array(N * 4), N, 1, T.RGBAFormat, T.FloatType);
  const shape = new T.PlaneGeometry(1, 1, SEG, 1), end = { value: 1 };
  const cards = items.map((item) => {
    const ratio = 1 / (item.ratio ?? 16 / 9);
    const mat = new T.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, depthWrite: false, uniforms: { path: { value: path }, end, at: { value: 0 }, wide: { value: 1 }, tall: { value: 1 }, near: { value: 1 }, map: { value: blank }, ratio: { value: ratio }, speed: { value: 0 }, fade: { value: 1 } }, transparent: true, side: T.DoubleSide });
    const mesh = new T.Mesh(shape, mat); mesh.frustumCulled = false; mesh.renderOrder = -2; mesh.matrixAutoUpdate = false; group.add(mesh);
    const c = { item, ratio, mesh, mat, still: null as T.Texture | null, asked: false, s: 0, at: 0, u: 9, vid: null as null | V, lift: 0, show: 0 };
    return c;
  });
  type Card = (typeof cards)[number];
  interface V { el: HTMLVideoElement; tex: T.VideoTexture; card: Card | null }
  const videos: V[] = Array.from({ length: pool }, () => {
    const el = document.createElement("video"); el.muted = true; el.loop = true; el.playsInline = true; el.preload = "auto";
    const tex = new T.VideoTexture(el); tex.colorSpace = T.SRGBColorSpace; return { el, tex, card: null };
  });

  addEventListener("pointerdown", () => { for (const v of videos) if (v.card && v.el.paused) v.el.play().catch(() => {}); }, { passive: true });
  let total = 0;
  function layout(tan: number, wide: boolean) {
    H = wide ? 1.12 : 1.28;
    const t = Math.max(tan, 0.3); edge = tan / t;
    table = []; let s = 0, px = 0, pz = 0;
    for (let i = 0; i <= 700; i++) {
      const u = (i / 700) * 1.5, h = 1 + 2.75 * Math.pow(u, 2.15), z = D0 / h, x = u * t * z;
      if (i) s += Math.hypot(x - px, z - pz);
      table.push({ s, x, z, u }); px = x; pz = z;
    }
    end.value = table[table.length - 1].s; const d = path.image.data as Float32Array;
    for (let i = 0; i < N; i++) { const p = point((i / (N - 1)) * end.value); d[i * 4] = p.x; d[i * 4 + 1] = p.z; }
    path.needsUpdate = true;
    total = 0; for (const c of cards) { c.s = total; total += c.ratio * H + GAP; }
  }
  // Point on the path at distance s from the middle (the two sides mirror each other)
  function point(s: number) {
    const q = Math.abs(s); let lo = 0, hi = table.length - 1;
    if (q >= table[hi].s) return { x: Math.sign(s) * table[hi].x, z: table[hi].z, u: Math.sign(s) * 2 };
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m].s < q) lo = m; else hi = m; }
    const A = table[lo], B = table[hi], k = (q - A.s) / (B.s - A.s || 1), g = s < 0 ? -1 : 1;
    return { x: g * (A.x + (B.x - A.x) * k), z: A.z + (B.z - A.z) * k, u: g * (A.u + (B.u - A.u) * k) };
  }

  let last = 0;
  let hot: WorkItem | null = null, fade = 1;
  function update(shift: number, speed: number, now: number, play: boolean) {
    group.visible = fade > 0.01;
    const last_ = end.value; let asks = 0;
    for (const c of cards) {
      const w = c.ratio * H; let s = (((c.s + shift) % total) + total) % total; if (s > total / 2) s -= total;
      const mid = point(s + w / 2); c.at = s; c.u = mid.u / edge;
      const seen = Math.abs(s + w / 2) < last_ - w && Math.abs(c.u) < 1.6;
      c.mesh.visible = seen;
      if (!seen) continue;
      if (!c.asked && asks++ < 2) { c.asked = true; loader.load(c.item.image, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; c.still = t; if (!c.vid) c.mat.uniforms.map.value = t; }); }
      c.lift += ((c.item === hot ? 1 : 0) - c.lift) * 0.16;
      const q = c.mat.uniforms; q.at.value = s; q.wide.value = w; q.tall.value = H * (1 + 0.05 * c.lift); q.near.value = 1 - 0.045 * c.lift;
      c.mat.uniforms.speed.value = Math.min(Math.abs(speed) * 0.012, 0.09);
      c.show = c.still ? Math.min(c.show + 0.09, 1) : 0; c.mat.uniforms.fade.value = fade * c.show;
      if (c.vid && c.vid.el.readyState >= 2) c.mat.uniforms.map.value = c.vid.tex;
    }
    if (now - last < 240) return;
    last = now;
    // The biggest cards on screen play; the small far ones are pictures.
    // A clip that has started keeps going until its card leaves, so nothing stops and starts.
    const can = play ? cards.filter((c) => c.mesh.visible && c.item.clip && Math.abs(c.u) < 1.15 && Math.abs(c.u) > 0.3).sort((a, b) => (b.vid ? 9 : 0) + Math.abs(b.u) - (a.vid ? 9 : 0) - Math.abs(a.u)) : [];
    const want = can.slice(0, pool);
    for (const v of videos) if (v.card && !want.includes(v.card)) { v.el.pause(); v.card.mat.uniforms.map.value = v.card.still ?? blank; v.card.vid = null; v.card = null; }
    for (const c of want) if (!c.vid) {
      const v = videos.find((x) => !x.card); if (!v) break;
      v.card = c; c.vid = v; v.el.src = c.item.clip!; v.el.play().catch(() => {});
    }
  }
  // True once every card on screen has its picture
  const full = () => cards.every((c) => !c.mesh.visible || (c.still && c.show > 0.9));
  // Which card is under a point of the screen (x and y from -1 to 1)?
  function under(x: number, y: number, cam: T.PerspectiveCamera, slack: number): WorkItem | null {
    const f = cam.projectionMatrix.elements; let best: WorkItem | null = null, close = 1e9;
    for (const c of cards) {
      if (!c.mesh.visible) continue;
      const w = c.ratio * H, a = point(c.at), b = point(c.at + w), za = a.z - group.position.z, zb = b.z - group.position.z; if (za < 0.2 || zb < 0.2) continue;
      const xa = (f[0] * a.x) / za, xb = (f[0] * b.x) / zb, l = Math.min(xa, xb) - slack, r = Math.max(xa, xb) + slack; if (x < l || x > r) continue;
      const z = za + (zb - za) * T.MathUtils.clamp((x - xa) / (xb - xa || 1), 0, 1), h = (f[5] * H) / 2 / z, m = (f[5] * group.position.y) / z;
      if (Math.abs(y - m) < h && z < close) { close = z; best = c.item; }
    }
    return best;
  }
  return { group, layout, update, cards, full, under, set hot(w: WorkItem | null) { hot = w; }, set fade(v: number) { fade = v; }, playing: () => videos.filter((v) => v.card && !v.el.paused).length, dispose() { for (const v of videos) { v.el.pause(); v.el.removeAttribute("src"); v.el.load(); v.tex.dispose(); } } };
}
