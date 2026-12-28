import * as T from "three";
import { channels } from "../data/work";

// A phone built from its real parts: titanium frame, side buttons, antenna lines, glass, screen.
// Sizes are in the phone's own proportions (71.5 x 149.6 x 8.3 mm), scaled so the height is 3.
const K = 3 / 149.6, W = 71.5 * K, H = 3, D = 8.3 * K, R = 11.6 * K;
const CW = 520, CH = Math.round((CW * (149.6 - 4.4)) / (71.5 - 4.4)); // the screen drawing

function round(w: number, h: number, r: number) {
  const s = new T.Shape(), x = w / 2, y = h / 2, k = r * 0.42; // slightly squarer than a circle, like the real corners
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.bezierCurveTo(x - k, -y, x, -y + k, x, -y + r);
  s.lineTo(x, y - r); s.bezierCurveTo(x, y - k, x - k, y, x - r, y);
  s.lineTo(-x + r, y); s.bezierCurveTo(-x + k, y, -x, y - k, -x, y - r);
  s.lineTo(-x, -y + r); s.bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y);
  return s;
}

// Fine brushed lines for the metal.
function brushed() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const x = c.getContext("2d")!; x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) { const v = (90 + Math.random() * 90) | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(Math.random() * 256, Math.random() * 256, 20 + Math.random() * 120, 1); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); return t;
}

const VH = (CW * 16) / 9, Q = 1.5; // a reel fills the top of the screen; Q: extra sharpness for the lettering

// The screen. The videos go straight to the graphics card, frame by frame as they are decoded;
// the lettering is drawn once per reel and only laid on top. All colours here are plain screen colours.
const screenMaterial = () => new T.ShaderMaterial({
  uniforms: { va: { value: null }, vb: { value: null }, ta: { value: null }, tb: { value: null }, top: { value: null }, move: { value: 0 }, dir: { value: 1 }, bar: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `
    uniform sampler2D va, vb, ta, tb, top; uniform float move, dir, bar; varying vec2 vUv;
    const float VH = ${(VH / CH).toFixed(5)};
    vec4 over(vec4 t, vec3 c){ return vec4(t.rgb + c * (1. - t.a), 1.); }
    void main(){
      vec3 c = vec3(.047); float y = (1. - vUv.y) / VH; // 0 at the top of the reel, 1 at its foot
      if (y < 1.) {
        float q = y + dir * move; bool next = q >= 1. || q < 0.; q = fract(q); vec2 p = vec2(vUv.x, 1. - q);
        c = next ? over(texture2D(tb, p), texture2D(vb, p).rgb).rgb : over(texture2D(ta, p), texture2D(va, p).rgb).rgb;
      }
      float b = (1. - vUv.y) * ${CH.toFixed(1)} - ${(VH + 16).toFixed(1)}, x = (vUv.x * ${CW.toFixed(1)} - 26.) / ${(CW - 52).toFixed(1)};
      if (b > 0. && b < 3. && x > 0. && x < 1.) c = mix(c, vec3(1.), x < bar ? 1. : .22);
      c = over(texture2D(top, vUv), c).rgb;
      gl_FragColor = vec4(c, 1.);
    }`,
});
function sheet(h: number) {
  const c = document.createElement("canvas"); c.width = CW * Q; c.height = Math.round(h * Q);
  const x = c.getContext("2d")!; x.scale(Q, Q);
  const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; t.anisotropy = 8; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
  return { x, t };
}

// What you see deep inside a camera lens: dark rings and a little coloured coating.
function lensPicture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  x.fillStyle = "#060607"; x.fillRect(0, 0, 256, 256);
  const ring = (r: number, w: number, col: string) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); };
  ring(120, 7, "#26262a"); ring(109, 1.5, "#6c6c74"); ring(97, 12, "#141418"); ring(86, 2, "#55555f"); ring(72, 10, "#1a1a20"); ring(60, 2, "#6a6a78");
  x.save(); x.fillStyle = "#77777f"; x.font = "600 9px sans-serif"; x.textAlign = "center"; for (let i = 0; i < 26; i++) { x.save(); x.translate(128, 128); x.rotate((i / 26) * 6.283); x.fillRect(-0.6, -103, 1.2, 5); x.restore(); } x.restore();
  let g = x.createRadialGradient(116, 118, 4, 128, 128, 54); g.addColorStop(0, "#8d9bff"); g.addColorStop(0.35, "#4147b4"); g.addColorStop(0.7, "#1d1e58"); g.addColorStop(1, "#08080c"); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 54, 0, 7); x.fill();
  g = x.createRadialGradient(150, 152, 1, 150, 152, 30); g.addColorStop(0, "rgba(120,240,200,.9)"); g.addColorStop(1, "rgba(94,214,178,0)"); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 54, 0, 7); x.fill();
  x.fillStyle = "#020203"; x.beginPath(); x.arc(128, 128, 21, 0, 7); x.fill();
  x.fillStyle = "rgba(255,255,255,.75)"; x.beginPath(); x.ellipse(107, 104, 9, 5, -0.8, 0, 7); x.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

const icon = {
  heart: new Path2D("M12 20.500S3 15.300 3 9.200A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 2.200c0 6.100-9 11.300-9 11.300z"),
  talk: new Path2D("M20.500 12a8.500 8.500 0 1 0-3.300 6.700l3.300.8-.9-3.100a8.400 8.400 0 0 0 .9-4.400z"),
  nav: ["M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z", "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.300 15.300 20.500 20.500", "M12 5v14M5 12h14", "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20c1-3.500 4-5 7.500-5s6.500 1.500 7.500 5"].map((d) => new Path2D(d)),
  play: new Path2D("M10 8.500v7l6-3.500z"),
  send: new Path2D("M21 3.500 2.800 9.300l7.700 3.900L21 3.500zM21 3.500l-6 17.300-4.500-7.600"),
};

export async function makePhone(rest: () => Promise<void>) {
  const group = new T.Group();
  const metalMap = brushed();
  const metal = new T.MeshPhysicalMaterial({ color: 0xc9c2b7, metalness: 1, roughness: 0.3, roughnessMap: metalMap, bumpMap: metalMap, bumpScale: 0.35, clearcoat: 0.15, clearcoatRoughness: 0.4 });
  const dark = new T.MeshStandardMaterial({ color: 0x8d877d, metalness: 0.7, roughness: 0.5 });

  const bevel = 2.3 * K;
  const frame = new T.Mesh(new T.ExtrudeGeometry(round(W - bevel * 2, H - bevel * 2, R - bevel), { depth: D - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 12 }), metal);
  frame.position.z = -D / 2 + bevel;
  group.add(frame);

  await rest();

  // Side buttons and antenna lines
  const btn = (x: number, y: number, len: number) => {
    const m = new T.Mesh(new T.CapsuleGeometry(1.35 * K, (len - 2.7) * K, 6, 14), metal);
    m.scale.set(0.62, 1, 1); m.position.set(x, y * K, 0); group.add(m);
  };
  const side = W / 2 + 0.1 * K;
  btn(-side, 40, 7); btn(-side, 25, 11.5); btn(-side, 10.5, 11.5); btn(side, 20, 18);
  for (const y of [57, -57]) for (const s of [-1, 1]) {
    const m = new T.Mesh(new T.BoxGeometry(0.3 * K, 0.95 * K, D * 0.74), dark); m.position.set(s * (W / 2 - 0.13 * K), y * K, 0); group.add(m);
  }

  await rest();

  // Black glass, with the screen just above it
  const zf = D / 2 + 0.002;
  const glass = new T.Mesh(new T.ShapeGeometry(round(W - 2.4 * K, H - 2.4 * K, R - 1.2 * K), 20), new T.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.12, metalness: 0, envMapIntensity: 0.25 }));
  glass.position.z = zf; group.add(glass);

  const ear = new T.Mesh(new T.PlaneGeometry(9 * K, 0.42 * K), new T.MeshBasicMaterial({ color: 0x1d1c1a })); ear.position.set(0, H / 2 - 1.55 * K, zf + 0.004); group.add(ear);

  const sw = W - 4.4 * K, sh = H - 4.4 * K;
  const sg = new T.ShapeGeometry(round(sw, sh, R - 2.2 * K), 20), pos = sg.attributes.position, uv = sg.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5);
  const screenMat = screenMaterial();
  const screen = new T.Mesh(sg, screenMat); screen.position.z = zf + 0.003; group.add(screen);
  // Only the reflections of the cover glass, added on top of the picture
  const shine = new T.Mesh(glass.geometry, new T.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.03, metalness: 0, ior: 1.5, envMapIntensity: 0.16, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  shine.position.z = zf + 0.006; group.add(shine);

  /* ---------- the back: matt glass, three cameras, our name. Built later, before it is first seen ---------- */
  async function makeBack(env: T.Texture, ready: (g: T.Group) => Promise<unknown>) {
    const back = new T.Group(); back.rotation.y = Math.PI; back.position.z = -D / 2 - 0.002; 
    const matt = new T.MeshPhysicalMaterial({ color: 0x9d958a, metalness: 0.3, roughness: 0.55, bumpMap: metalMap, bumpScale: 0.12, clearcoat: 0.25, clearcoatRoughness: 0.45 });
    back.add(new T.Mesh(new T.ShapeGeometry(round(W - 2 * K, H - 2 * K, R - 1 * K), 16), matt));
    const plate = new T.Mesh(new T.ExtrudeGeometry(round(34.5 * K, 34.500 * K, 8.5 * K), { depth: 0.9 * K, bevelEnabled: true, bevelThickness: 0.7 * K, bevelSize: 0.7 * K, bevelSegments: 5, curveSegments: 14 }), new T.MeshPhysicalMaterial({ color: 0x938c81, metalness: 0.4, roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.12 }));
    const cam = new T.Group(); cam.position.set(-W / 2 + 21.6 * K, H / 2 - 21.6 * K, 0); cam.add(plate); back.add(cam);
    await rest();
    const lensMap = lensPicture();
    const ringG = new T.LatheGeometry([[6.1, 0], [6.1, 2.2], [6.5, 2.7], [7.4, 2.7], [7.8, 2.300], [7.8, 0]].map(([a, b]) => new T.Vector2(a * K, b * K)), 48);
    const polish = new T.MeshPhysicalMaterial({ color: 0xe6dfd3, metalness: 1, roughness: 0.14 });
    const eyeM = new T.MeshPhysicalMaterial({ map: lensMap, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02 });
    const eyeG = new T.CircleGeometry(6.15 * K, 48);
    for (const [x, y, turn] of [[-8.6, 8.6, 0], [-8.6, -8.6, 1.9], [8.6, 0, 4]]) {
      const ring = new T.Mesh(ringG, polish); ring.rotation.x = Math.PI / 2; ring.position.set(x * K, y * K, 1.6 * K); cam.add(ring);
      const eye = new T.Mesh(eyeG, eyeM); eye.position.set(x * K, y * K, 1.6 * K + 1.7 * K); eye.rotation.z = turn; cam.add(eye);
    }
    await rest();
    const dot = (x: number, y: number, rad: number, col: number, glow: number) => { const m = new T.Mesh(new T.CircleGeometry(rad * K, 28), new T.MeshPhysicalMaterial({ color: col, roughness: 0.2, clearcoat: 1, emissive: col, emissiveIntensity: glow })); m.position.set(x * K, y * K, 1.66 * K); cam.add(m); };
    dot(9.4, 12.2, 3, 0xf4e6c0, 0.25); dot(9.4, -12.2, 2.7, 0x0b0b0c, 0); dot(1.2, 13.600, 0.6, 0x111111, 0);
    const logo = new T.Mesh(new T.PlaneGeometry(40 * K, 13.95 * K), new T.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 0.35, metalness: 0.1 })); logo.position.set(0, -8 * K, 0.004); back.add(logo);
    new T.TextureLoader().load("/art/logo-back.webp", (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = logo.material as T.MeshStandardMaterial; m.map = t; m.opacity = 1; m.needsUpdate = true; });
    eyeM.envMap = env; eyeM.envMapIntensity = 1.1;
    await ready(back);
    group.add(back);
  }

  /* ---------- the feed on the screen ---------- */
  const N = channels.length, MOVE = 640;
  const slot = () => {
    const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
    const film = new T.VideoTexture(v); film.generateMipmaps = false; film.minFilter = T.LinearFilter;
    const still = new T.Texture(new Image()); still.generateMipmaps = false; still.minFilter = T.LinearFilter;
    (still.image as HTMLImageElement).onload = () => { still.needsUpdate = true; };
    return { v, film, still, text: sheet(VH), n: -1 };
  };
  type Slot = ReturnType<typeof slot>;
  let a = slot(), b = slot(), at = 0, t0 = 0, moving = false, auto = true, onChange: (n: number) => void = () => {}, onMove = () => {}, clips = false, hold = true, part = 0;
  const u = screenMat.uniforms;
  function words(s: Slot) {
    const { x: ctx, t } = s.text, c = channels[s.n]; ctx.clearRect(0, 0, CW, VH);
    let g = ctx.createLinearGradient(0, VH - 260, 0, VH); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.72)"); ctx.fillStyle = g; ctx.fillRect(0, VH - 260, CW, 260);
    g = ctx.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, 130);
    ctx.fillStyle = "#fff"; ctx.font = "600 25px 'Inter Tight',sans-serif"; ctx.fillText(c.client, 26, VH - 62); ctx.font = "400 22px 'Inter Tight',sans-serif"; ctx.fillText(c.title, 26, VH - 30);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.7; ctx.lineJoin = "round";
    [icon.heart, icon.talk, icon.send].forEach((p, i) => { ctx.save(); ctx.translate(CW - 66, VH - 262 + i * 72); ctx.scale(1.7, 1.7); ctx.stroke(p); ctx.restore(); });
    t.needsUpdate = true;
  }
  // Everything that stays still while the reels move: clock, battery, camera hole, the row of icons
  const top = sheet(CH); u.top.value = top.t; let clock = "";
  function chrome() {
    const ctx = top.x; ctx.clearRect(0, 0, CW, CH); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.7; ctx.lineJoin = ctx.lineCap = "round";
    icon.nav.forEach((p, i) => { ctx.save(); ctx.translate(50 + i * 96, VH + 46); ctx.scale(1.55, 1.55); ctx.stroke(p); if (i === 3) ctx.fill(icon.play); ctx.restore(); });
    ctx.beginPath(); ctx.roundRect(CW / 2 - 88, CH - 20, 176, 7, 4); ctx.fill();
    ctx.textAlign = "center"; ctx.font = "600 23px 'Inter Tight',sans-serif"; ctx.fillText(clock, 88, 50);
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(CW - 104, 33, 37, 18, 6); ctx.stroke(); ctx.beginPath(); ctx.roundRect(CW - 101, 36, 27, 12, 3); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.roundRect(CW / 2 - 76, 22, 152, 44, 22); ctx.fill();
    const l = ctx.createRadialGradient(CW / 2 + 52, 42, 1, CW / 2 + 54, 44, 11); l.addColorStop(0, "#3b4a7a"); l.addColorStop(0.5, "#121829"); l.addColorStop(1, "#000"); ctx.fillStyle = l; ctx.beginPath(); ctx.arc(CW / 2 + 54, 44, 11, 0, 7); ctx.fill();
    top.t.needsUpdate = true;
  }
  const load = (s: Slot, n: number) => { if (s.n === n) return; s.n = n; (s.still.image as HTMLImageElement).src = channels[n].still; if (clips) { s.v.src = channels[n].src; s.v.load(); } words(s); };
  const picture = (s: Slot) => (clips && s.v.readyState >= 2 && s.v.videoWidth ? s.film : s.still);
  // A reel stays until just before its clip would start again
  const stay = () => (a.v.duration > 0 ? Math.min(Math.max(a.v.duration * 1000 - 120, 3000), 7000) : 5000);
  load(a, 0); load(b, 1 % N);
  document.fonts?.ready.then(() => { words(a); words(b); chrome(); });

  function go(step: number, to?: number) {
    if (moving) return;
    const n = to ?? (at + step + N) % N;
    if (n === at) return;
    onMove(); load(b, n); if (clips && b.v.currentTime > 0.05) b.v.currentTime = 0; if (clips) b.v.play().catch(() => {});
    u.dir.value = step; moving = true; t0 = performance.now();
  }
  addEventListener("pointerdown", () => { if (auto && clips && a.v.paused) a.v.play().catch(() => {}); }, { passive: true });
  function draw(now: number) {
    if (!t0) t0 = now;
    const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?[ap]m/i, "");
    if (time !== clock) { clock = time; chrome(); }
    let e = 0;
    if (moving) {
      const p = Math.min((now - t0) / MOVE, 1); e = 1 - Math.pow(1 - p, 4);
      if (p === 1) { a.v.pause(); [a, b] = [b, a]; at = a.n; moving = false; e = 0; t0 = now; part = 0; onChange(at); window.setTimeout(() => { if (!moving) load(b, (at + 1) % N); }, 350); }
    } else if (auto && !hold && now - t0 > stay()) go(1);
    u.move.value = e; u.bar.value = moving ? 1 : hold ? part : Math.min((now - t0) / stay(), 1);
    u.va.value = picture(a); u.vb.value = picture(b); u.ta.value = a.text.t; u.tb.value = b.text.t;
  }
  return {
    group, frame, draw, go, screen, makeBack,
    // The glass gets its own, much weaker, reflections: a hint of the room, never a white screen
    light(env: T.Texture) { for (const m of [glass.material, shine.material]) { m.envMap = env; m.needsUpdate = true; } },
    show(clip: string) { const n = channels.findIndex((c) => c.clip === clip); if (n >= 0 && n !== at) go(1, n); },
    current: () => at,
    // The full reel comes from YouTube and lies over the screen. If it cannot be reached, our own short clips take over.
    useClips() { if (clips) return; clips = true; hold = false; t0 = performance.now(); for (const x of [a, b]) { const n = x.n; x.n = -1; load(x, n); } if (auto) a.v.play().catch(() => {}); },
    set part(v: number) { part = v; },
    set onMove(f: () => void) { onMove = f; },
    sheets: () => [a.text.x.canvas, top.x.canvas] as const,
    // The four corners of the reel on the screen, clockwise from top left
    corners: [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => new T.Vector3((x * sw) / 2, sh / 2 - y * sh * (VH / CH), zf + 0.004)),
    set onChange(f: (n: number) => void) { onChange = f; },
    run(on: boolean) { auto = on; t0 = performance.now(); if (on && clips) a.v.play().catch(() => {}); else { a.v.pause(); b.v.pause(); } },
    dispose() { for (const s of [a, b]) { s.v.pause(); s.v.removeAttribute("src"); s.v.load(); s.film.dispose(); s.still.dispose(); s.text.t.dispose(); } },
  };
}
