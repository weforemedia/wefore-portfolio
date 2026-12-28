import { useEffect, useRef, useState } from "react";
import { builtInWork, channels, ribbonOrder, type WorkItem } from "../data/work";
import type { HeroApi } from "../three/hero";
import { WaButton } from "./Sections";
import type { Show } from "./Viewer";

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
  const root = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [turned, setTurned] = useState(false); // the phone shows its back
  const c = channels[n];
  const reel = (i: number) => { const x = channels[i]; onShow({ title: x.title, client: x.client, ytId: x.id }); };
  const open = useRef(reel); open.current = reel;
  const show = useRef(onShow); show.current = onShow;

  useEffect(() => {
    const save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false, t = 0;
    const start = () => {
      t = window.setTimeout(() => {
        import("../three/hero").then(async ({ mount }) => {
          if (gone || !canvas.current) return;
          api.current = await mount(canvas.current, line, { reel: setN, open: (x) => (typeof x === "number" ? open.current(x) : show.current(x)), ready: () => setLive(true),
            hover: (what, x, y) => { const e = tip.current; if (!e) return; e.className = `tip ${what ?? ""}`; if (what) { e.textContent = what === "play" ? "Play" : "Drag"; e.style.translate = `${x}px ${y}px`; } } });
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
    let raf = 0;
    const read = () => {
      raf = 0;
      const e = root.current!, r = e.getBoundingClientRect(), pin = e.firstElementChild as HTMLElement;
      const p = Math.min(Math.max((66 - r.top) / Math.max(r.height - pin.offsetHeight, 1), 0), 1);
      e.style.setProperty("--p", p.toFixed(4)); setTurned(p > 0.3); if (p > 0.08 && tip.current) tip.current.className = "tip"; api.current?.scroll(p);
    };
    update.current = read; read();
    const on = () => { raf ||= requestAnimationFrame(read); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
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
        </div>
        <div className="hero-say">
          <p>WeFore makes reels, posts, design and websites for local businesses in Pune.</p>
          <div className="act"><WaButton>Start on WhatsApp</WaButton><a className="line-link" href="#work">See our work</a></div>
        </div>
        <div className="hero-now">
          <p role="status"><b>{c.client}</b> <span>{c.title}</span></p>
          <p className="hero-btns">
            {live && <button className="nx" onClick={() => api.current?.go(1)}>Next reel</button>}
            <button onClick={() => reel(n)}>Watch with sound</button>
            {live && <button onClick={() => setStop(!stop)}>{stop ? "Play" : "Pause"}</button>}
          </p>
        </div>
        <div className="pitch">
          <p className="big">{pitch.map(([w, soft], i) => <span key={i} className={soft ? "soft" : ""} style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</p>
        </div>
      </div>
      <div className="tip" ref={tip} aria-hidden="true" />
    </section>
  );
}
