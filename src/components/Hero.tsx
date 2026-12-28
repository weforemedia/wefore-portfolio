import { useEffect, useRef, useState } from "react";
import { builtInWork, channels, ribbonOrder, type WorkItem } from "../data/work";
import type { HeroApi } from "../three/hero";
import { WaButton } from "./Sections";
import type { Show } from "./Viewer";
import YouTube from "./YouTube";
import { useSound } from "../hooks/useSound";
import { whenCalm } from "../lib/calm";
import { sound } from "../lib/sound";

// The line behind the phone: reels, motion posters and posters, mixed so neighbours differ.
const line = ribbonOrder.map((k) => builtInWork.find((w) => w.key === k)).filter((w): w is WorkItem => !!w);

const pitch: [string, boolean][] = [
  ...("You run the shop. We run the show.".split(" ").map((w) => [w, false]) as [string, boolean][]),
  ...("We plan it, shoot it, cut it and post it, while you look after the counter.".split(" ").map((w) => [w, true]) as [string, boolean][]),
];

export default function Hero({ onShow, paused }: { onShow: (s: Show) => void; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<HeroApi | null>(null);
  const [live, setLive] = useState(false); // the 3D scene is running; until then a picture of it is shown
  const [stop, setStop] = useState(false);
  const [n, setN] = useState(0);
  const glass = useRef<HTMLDivElement>(null);
  const [tube, setTube] = useState(false); // YouTube's player is on the page
  const [showing, setShowing] = useState(false); // and the reel is really running
  const [blocked, setBlocked] = useState(false); // this phone refuses sound from a page: offer the big viewer
  const [seen, setSeen] = useState(true);
  const loud = useSound();
  const root = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [turned, setTurned] = useState(false); // the phone shows its back
  const c = channels[n];
  const reel = (i: number) => { const x = channels[i]; onShow({ title: x.title, client: x.client, ytId: x.id }); };
  // A tap on the phone turns the sound on or off. The very first tap on the page does that by itself.
  const open = useRef(reel); open.current = (i) => { if (blocked) reel(i); else if (sound.touched()) sound.set(!sound.on()); };
  const show = useRef(onShow); show.current = onShow;

  useEffect(() => {
    const save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false, t = 0;
    const start = () => {
      t = window.setTimeout(() => {
        import("../three/hero").then(async ({ mount }) => {
          if (gone || !canvas.current) return;
          api.current = await mount(canvas.current, glass.current!, line, { reel: setN, move: () => setShowing(false), open: (x) => (typeof x === "number" ? open.current(x) : show.current(x)), ready: () => setLive(true),
            hover: (what, x, y) => { const e = tip.current; if (!e) return; e.className = `tip ${what ?? ""}`; if (what) { e.textContent = what === "play" ? "Play" : what === "drag" ? "Drag" : sound.on() ? "Sound off" : "Sound on"; e.style.translate = `${x}px ${y}px`; } } });
          update.current();
          if (gone) { api.current.dispose(); return; }
          (canvas.current as unknown as { api: HeroApi }).api = api.current;
        }).catch(() => { /* no WebGL: the picture stays */ });
      }, 250);
    };
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => { gone = true; clearTimeout(t); removeEventListener("load", start); api.current?.dispose(); };
  }, []);
  // How far the visitor has scrolled through the opening: 0 at the top, 1 when the next part arrives.
  const update = useRef(() => {});
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only the few things that move are touched, each by itself: this runs on every frame of the scroll.
    const e = root.current!, pin = e.firstElementChild as HTMLElement, q = (c: string) => pin.querySelector<HTMLElement>(c)!;
    const head = q(".head"), [left, right] = head.querySelectorAll<HTMLElement>("h1 span"), low = [q(".hero-say"), q(".hero-now")], words = [...pin.querySelectorAll<HTMLElement>(".pitch span")];
    const narrow = matchMedia("(max-width: 860px)");
    let raf = 0, was = -1, lit = 0;
    const read = () => {
      raf = 0;
      const p = Math.min(Math.max((66 - e.getBoundingClientRect().top) / Math.max(e.offsetHeight - pin.offsetHeight, 1), 0), 1);
      if (p === was) return;
      was = p; api.current?.scroll(p); setTurned(p > 0.3);
      if (p > 0.08 && tip.current) tip.current.className = "tip";
      if (p <= 0.32) {
        head.style.opacity = `${Math.max(1 - p * (narrow.matches ? 7 : 3.6), 0)}`;
        left.style.transform = `translate3d(${-p * 70}vw,0,0)`; right.style.transform = `translate3d(${p * 70}vw,0,0)`;
        for (const l of low) { l.style.opacity = `${Math.max(1 - p * 7, 0)}`; l.style.transform = `translate3d(0,${p * 120}px,0)`; }
      }
      const from = narrow.matches ? 0.44 : 0.54, n = Math.min(Math.max(Math.ceil((p - from) / 0.0165), 0), words.length);
      while (lit < n) words[lit++].classList.add("in");
      while (lit > n) words[--lit].classList.remove("in");
    };
    update.current = read; read();
    const on = () => { raf ||= requestAnimationFrame(read); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  // YouTube arrives a moment after the 3D scene, so the two never load at the same time
  useEffect(() => {
    if (!live) return;
    let stop = () => {}; const t = window.setTimeout(() => { stop = whenCalm(() => setTube(true)); }, 300);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 }); io.observe(root.current!);
    return () => { clearTimeout(t); stop(); io.disconnect(); };
  }, [live]);
  const ever = useRef(false); ever.current ||= showing;
  useEffect(() => {
    if (!tube) return;
    const t = window.setTimeout(() => { if (!ever.current) { api.current?.useClips(); setTube(false); } }, 9000);
    return () => clearTimeout(t);
  }, [tube]);
  useEffect(() => { api.current?.run(!paused && !stop); }, [paused, stop, live]);

  return (
    <section className={`hero ${live ? "live" : ""} ${turned ? "turned" : ""}`} ref={root}>
      <div className="pin">
        <div className="head">
          <h1><span>Small business,</span> <span>big screen.</span></h1>
          <p>WeFore makes reels, posts, design and websites for local businesses in Pune.</p>
        </div>
        <div className="stage">
          <picture>
            <source media="(min-width: 601px) and (max-width: 860px)" srcSet="/art/hero-tablet.webp" width={1000} height={1248} />
            <source media="(max-width: 860px)" srcSet="/art/hero-phone.webp" width={750} height={1492} />
            <img className="stand-in" src="/art/hero-wide.webp" alt="A phone playing WeFore reels, with a curved line of our reels and posters behind it" width={1440} height={794} {...{ fetchpriority: "high" }} />
          </picture>
          <canvas ref={canvas} aria-hidden="true" />
          <div className={`glass-live ${showing ? "on" : ""}`} ref={glass} aria-hidden="true">
            {tube && <YouTube id={c.id} title={`${c.title}, ${c.client}`} play={seen && !turned && !paused && !stop} onPlaying={setShowing} onEnd={() => api.current?.go(1)} onTime={(v) => api.current?.part(v)} onBlocked={() => { setBlocked(true); sound.set(false); }} />}
          </div>
        </div>
        <div className="hero-say">
          <p>WeFore makes reels, posts, design and websites for local businesses in Pune.</p>
          <div className="act"><WaButton>Start on WhatsApp</WaButton><a className="line-link" href="#work">See our work</a></div>
        </div>
        <div className="hero-now">
          <p role="status"><b>{c.client}</b> <span>{c.title}</span></p>
          <p className="hero-btns">
            {live && <button className="nx" onClick={() => api.current?.go(1)}>Next reel</button>}
            {live && !blocked ? <button className="mute" aria-pressed={loud} onClick={() => sound.set(!loud)}>{loud ? "Sound off" : "Sound on"}</button> : <button onClick={() => reel(n)}>Watch with sound</button>}
            {live && <button onClick={() => setStop(!stop)}>{stop ? "Play" : "Pause"}</button>}
          </p>
        </div>
        <div className="pitch">
          <p className="big">{pitch.map(([w, soft], i) => <span key={i} className={soft ? "soft" : ""}>{w} </span>)}</p>
        </div>
      </div>
      <div className="tip" ref={tip} aria-hidden="true" />
    </section>
  );
}
