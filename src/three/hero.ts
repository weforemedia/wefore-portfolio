import * as T from "three";
import type { WorkItem } from "../data/work";
import { makePhone } from "./phone";
import { makeRibbon } from "./ribbon";

const FOV = 30;

// Soft studio lights, only ever seen as reflections in the metal and the glass.
function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene(); s.background = new T.Color(0xa9a7a1);
  const light = (x: number, y: number, z: number, w: number, h: number, v: number) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 0.98), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  light(-7, 2, 3, 2.2, 9, 9); light(7, 1, 2, 1.4, 9, 7); light(0, 8, 1, 9, 3, 6); light(-3, 3, 8, 1.1, 6, 2.6); light(0, -7, 2, 8, 2, 1.2); light(4, 0, -7, 3, 8, 3);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.02, 0.1, 100, { size: 128 }).texture; g.dispose(); return t;
}

export interface HeroApi { go(step: number): void; show(clip: string): void; scroll(p: number): void; run(on: boolean): void; dispose(): void; info(): object; part(v: number): void; useClips(): void }

// Lays a flat page element exactly on four points of the picture (a perspective "corner pin").
function pin4(el: HTMLElement, w: number, h: number, q: { x: number; y: number }[]) {
  const [a, b, c, d] = q, sx = a.x - b.x + c.x - d.x, sy = a.y - b.y + c.y - d.y, x1 = b.x - c.x, x2 = d.x - c.x, y1 = b.y - c.y, y2 = d.y - c.y, k = x1 * y2 - x2 * y1 || 1;
  const g = (sx * y2 - x2 * sy) / k, i = (x1 * sy - sx * y1) / k, n = (v: number) => +v.toFixed(7);
  el.style.transform = `matrix3d(${[(b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w, (d.x - a.x + i * d.x) / h, (d.y - a.y + i * d.y) / h, 0, i / h, 0, 0, 1, 0, a.x, a.y, 0, 1].map(n)})`;
}

// Give the page a moment between the heavy steps, so scrolling and taps never wait for the 3D scene.
const rest = () => new Promise<void>((r) => setTimeout(r, 0));

export async function mount(canvas: HTMLCanvasElement, glass: HTMLElement, items: WorkItem[], on: { reel(n: number): void; move(): void; open(w: WorkItem | number): void; hover(what: "play" | "drag" | "sound" | null, x: number, y: number): void; ready(): void }): Promise<HeroApi> {
  const box = canvas.parentElement!;
  const touch = matchMedia("(hover: none)").matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  await rest();
  const scene = new T.Scene(); scene.environment = studio(renderer);
  await rest();
  const cam = new T.PerspectiveCamera(FOV, 1, 0.1, 60);
  const key = new T.DirectionalLight(0xffffff, 0.8); key.position.set(-3, 5, 6); scene.add(key);
  const phone = await makePhone(rest); phone.light(scene.environment); scene.add(phone.group);
  await rest();
  const ribbon = makeRibbon(items, touch ? 2 : 5); scene.add(ribbon.group);
  await rest();

  // Soft shadow behind the phone
  // Worked out point by point: Safari on iPhone cannot blur a drawing.
  const sc = document.createElement("canvas"); sc.width = 128; sc.height = 192; const sx = sc.getContext("2d")!, im = sx.createImageData(128, 192);
  for (let y = 0; y < 192; y++) for (let x = 0; x < 128; x++) {
    const dx = Math.max(Math.abs(x - 63.5) - 13, 0), dy = Math.max(Math.abs(y - 95.500) - 44, 0), q = Math.max(1 - Math.hypot(dx, dy) / 43, 0), i = (y * 128 + x) * 4;
    im.data[i] = 26; im.data[i + 1] = 23; im.data[i + 2] = 18; im.data[i + 3] = 255 * q * q * (3 - 2 * q);
  }
  sx.putImageData(im, 0, 0);
  const shadow = new T.Mesh(new T.PlaneGeometry(3.5, 4.75), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false })); shadow.renderOrder = -1; scene.add(shadow);

  let w = 1, h = 1, wide = true, z = -7, vw = 1, vh = 1, drop = 0, endY = 0, endS = 0.88, p = 0, was = 0;
  function size() {
    w = box.clientWidth; h = box.clientHeight; wide = w > 860;
    renderer.setPixelRatio(touch ? Math.min(devicePixelRatio, 2.25) : T.MathUtils.clamp(devicePixelRatio, 1.5, 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    // On narrow screens the phone fits exactly between the words above it and the buttons below it
    const pin = box.parentElement!, head = pin.querySelector<HTMLElement>(".head")!, foot = pin.querySelector<HTMLElement>(".hero-now")!;
    const top = head.offsetTop + head.offsetHeight + 20, gap = Math.max(foot.offsetTop - 14 - top, 200);
    const tan = Math.tan((FOV * Math.PI) / 360), share = wide ? 0.8 : gap / h; // how much of the height the phone takes
    z = -Math.max(3 / share / (2 * tan), 1.44 / (wide ? 0.4 : 0.62) / (2 * tan * cam.aspect));
    vw = 2 * tan * cam.aspect * -z; vh = 2 * tan * -z; drop = wide ? 0 : ((h / 2 - (top + gap / 2)) / h) * vh;
    // Where the turned phone rests on narrow screens: clear of the words under it
    const words = pin.querySelector<HTMLElement>(".pitch .big")!, room = h - 34 - words.offsetHeight - 34 - 16;
    endS = Math.min(0.92, (room / h) * vh / 3.3); endY = ((h / 2 - (16 + room / 2)) / h) * vh;
    ribbon.layout(tan * cam.aspect, wide);
  }
  size();
  await renderer.compileAsync(scene, cam);
  await rest();
  const ro = new ResizeObserver(size); ro.observe(box);

  // Pointer: the phone turns to face it, wherever it is on the page
  let px = 0, py = 0, rx = 0, ry = 0, last = -1e9;
  const look = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = box.getBoundingClientRect(); px = T.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1); py = T.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1); last = performance.now();
  };
  addEventListener("pointermove", look, { passive: true });

  // Drag spins the line; a click opens what is under it
  let shift = 0, vel = 0.34, drag: null | { x: number; y: number; t: number; moved: number } = null, running = true, seen = true, raf = 0, prev = 0;
  const ray = new T.Raycaster(), at = new T.Vector2();
  const hit = (e: PointerEvent) => {
    if (p > 0.25) return null;
    const r = canvas.getBoundingClientRect(); at.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(at, cam);
    if (ray.intersectObject(phone.frame).length) return "phone" as const;
    return ribbon.under(at.x, at.y, cam, 10 / r.width); // a tap between two narrow cards counts for the one next to it
  };
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; };
  const move = (e: PointerEvent) => {
    if (drag) { const d = e.clientX - drag.x; drag.moved += Math.abs(d) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; shift += d * 0.011; vel = d * 0.55; if (e.pointerType === "touch") { px = T.MathUtils.clamp(px + d * 0.006, -1, 1); last = performance.now(); } }
    else if (e.pointerType !== "touch" && e.target === canvas) { const x = hit(e); ribbon.hot = x && x !== "phone" ? x : null; canvas.style.cursor = p > 0.25 ? "" : "none"; on.hover(p > 0.25 ? null : x === "phone" ? "sound" : x ? "play" : "drag", e.clientX, e.clientY); return; }
    if (drag) on.hover("drag", e.clientX, e.clientY); else { ribbon.hot = null; on.hover(null, 0, 0); }
  };
  const up = (e: PointerEvent) => {
    const d = drag; drag = null; if (!d || e.type !== "pointerup" || d.moved > 8) return;
    const x = hit(e); if (x === "phone") on.open(phone.current()); else if (x) on.open(x);
  };
  canvas.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", up);

  let backed = false;
  const back = () => { if (backed) return; backed = true; phone.makeBack(scene.environment!, (g) => renderer.compileAsync(g, cam, scene)); };
  let later = 0;
  // Only the lettering is swapped: moving the player itself would make YouTube load again
  const dress = () => { glass.querySelectorAll("canvas").forEach((x) => x.remove()); glass.append(...phone.sheets()); };
  dress();
  phone.onChange = (n) => { dress(); on.reel(n); }; phone.onMove = on.move;
  const spots = phone.corners.map(() => new T.Vector3()); let shut = true;
  let first = true, born = 0, slow = 16, eased = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    if (!drag) { vel += (0.34 - vel) * Math.min(dt * 1.6, 1); shift += vel * dt; }
    const idle = now - last > 4000 ? 1 : 0, t = now / 1000;
    const tx = idle ? Math.sin(t * 0.7) * 0.42 : px, ty = idle ? Math.sin(t * 0.5) * 0.18 : py, k = 1 - Math.exp(-dt * 6);
    // Scrolling turns the phone round to its cameras, while the line of work flies past the viewer
    const ease = (a: number, b: number) => { const q = T.MathUtils.clamp((p - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    const e = ease(0.04, 0.62), out = ease(0.02, 0.42), hand = 1 - e * 0.62, m = wide ? e : ease(0.02, 0.4), size = 1 + m * (wide ? 0.3 : endS - 1);
    ry += (tx * 0.62 * hand - ry) * k; rx += (ty * 0.36 * hand - rx) * k;
    const g = phone.group;
    g.rotation.set(rx + e * (wide ? 0.1 : 0.06), ry + e * (Math.PI + (wide ? 0.44 : 0.36)), -ry * 0.05 + e * (wide ? 0.13 : 0.1));
    g.position.set(m * (wide ? vw * 0.235 : vw * 0.05), drop * (wide ? 1 : 1 - m) + Math.sin(t * 0.9) * 0.018 + m * (wide ? -vh * 0.13 : endY), z); g.scale.setScalar(size);
    shadow.position.set(g.position.x + 0.1 - ry * 0.35, g.position.y - 0.16, z - 0.5); shadow.scale.set(size * (1 - 0.35 * Math.sin(e * Math.PI)), size, 1);
    shift += (p - was) * 9; was = p;
    key.position.set(px * 7 - 1, 4 - py * 5, 6); key.intensity = 0.8 + e * 0.5;
    ribbon.fade = 1 - out; ribbon.group.position.set(0, drop, out * 5);
    if (e < 0.6) phone.draw(now);
    ribbon.update(shift, Math.max(Math.abs(vel) - 0.5, 0) + out * 3, now, out < 0.8);
    // A slow device gets a slightly softer picture instead of a stutter
    if (!first && seen) { slow += (dt * 1000 - slow) * 0.05; if (slow > 21 && now - eased > 1200 && renderer.getPixelRatio() > 1) { eased = now; slow = 16; renderer.setPixelRatio(Math.max(renderer.getPixelRatio() * 0.8, 1)); renderer.setSize(w, h, false); } }
    born ||= now;
    if (first && !ribbon.full() && now - born < 6000) return; // nothing is drawn until every card has its picture
    renderer.render(scene, cam);
    // Keep the YouTube player on the glass; hide it once the phone has turned too far to watch
    const away = e > 0.4;
    if (!away) { spots.forEach((v, i) => { v.copy(phone.corners[i]).applyMatrix4(phone.group.matrixWorld).project(cam); v.x = ((v.x + 1) / 2) * w; v.y = ((1 - v.y) / 2) * h; }); pin4(glass, glass.offsetWidth, glass.offsetHeight, spots); }
    if (away !== shut) { shut = away; glass.classList.toggle("shut", away); }
    if (first) { first = false; vel = 6; on.ready(); later = window.setTimeout(back, 700); }
  }
  const sync = () => { cancelAnimationFrame(raf); raf = 0; const go = running && seen && !document.hidden; phone.run(go); if (go) { prev = performance.now(); raf = requestAnimationFrame(frame); } else ribbon.update(shift, 0, performance.now() + 1000, false); };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting !== seen) { seen = e.isIntersecting; sync(); } }, { threshold: 0.02 }); io.observe(box);
  document.addEventListener("visibilitychange", sync);
  (document.fonts?.ready ?? Promise.resolve()).then(sync);

  return {
    go: (s) => phone.go(s), show: (c) => phone.show(c), part(v) { phone.part = v; }, useClips: () => phone.useClips(), scroll(v) { p = v; if (v > 0) back(); }, run(v) { if (v !== running) { running = v; sync(); } },
    info: () => ({ reel: phone.current(), ry: +ry.toFixed(3), rx: +rx.toFixed(3), shift: +shift.toFixed(2), playing: ribbon.playing(), calls: renderer.info.render.calls }),
    dispose() { clearTimeout(later); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", sync); removeEventListener("pointermove", look); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); phone.dispose(); ribbon.dispose(); renderer.dispose(); },
  };
}
