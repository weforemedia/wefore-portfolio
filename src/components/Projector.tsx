import { useEffect, useRef, useState } from "react";
import { channels } from "../data/work";
import type { Show } from "./Viewer";

// A real Super 8 projector (photo) throws our reels, in their own 9:16 shape, on a white curtain.
// The clips are silent. The full reel, with sound, opens in the big viewer.
export default function Projector({ onShow, paused, tune }: { onShow: (s: Show) => void; paused: boolean; tune?: string }) {
  const [ch, setCh] = useState(0);
  const [cuts, setCuts] = useState(0); // counts reel changes: each one shows the 3-2-1 film leader
  const [playing, setPlaying] = useState(false); // the clip loads only after the page has
  const [seen, setSeen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const downX = useRef<number | null>(null);
  const c = channels[ch];
  const run = seen && !paused;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.1 });
    io.observe(box.current!);
    let t = 0;
    const start = () => { t = window.setTimeout(() => setPlaying(true), 900); };
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (document.readyState === "complete") start();
      else addEventListener("load", start, { once: true });
    }
    return () => { io.disconnect(); clearTimeout(t); removeEventListener("load", start); };
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (run) v.play().catch(() => {});
    else v.pause();
  }, [ch, playing, run]);

  // The visitor picked a kind of business: put that work on.
  useEffect(() => {
    const i = channels.findIndex((x) => x.clip === tune);
    if (i < 0) return;
    setCuts((n) => n + 1);
    setCh(i);
  }, [tune]);

  function go(step: number) {
    setCuts((n) => n + 1);
    setCh((i) => (i + step + channels.length) % channels.length);
  }

  return (
    <div className={`cinema ${playing && run ? "rolling" : ""}`} ref={box} role="group" aria-label="WeFore reels, projected on a curtain">
      <i className="curtain" />
      <i className="beam" />
      <div
        className="frame"
        onPointerDown={(e) => { downX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (downX.current === null) return;
          const d = e.clientX - downX.current;
          downX.current = null;
          go(d > 30 ? -1 : 1);
        }}
      >
        <img loading="lazy" src={c.still} alt={`Still from ${c.title}, our reel for ${c.client}`} width={400} height={711} />
        {playing && <video key={c.clip} ref={video} src={c.src} muted loop playsInline autoPlay aria-hidden="true" />}
        {cuts > 0 && <span key={cuts} className="leader" aria-hidden="true"><b>3</b><b>2</b><b>1</b></span>}
        <i className="folds" />
      </div>
      <button className="machine" aria-label="Next reel" onClick={() => go(1)}>
        <img className="body" loading="lazy" src="/art/projector.webp" alt="" width={773} height={896} />
        <span className="spool s1"><img loading="lazy" src="/art/reel.webp" alt="" width={400} height={400} /></span>
        <span className="spool s2"><img loading="lazy" src="/art/reel.webp" alt="" width={400} height={400} /></span>
      </button>
      <div className="now">
        <p role="status"><b>{c.client}</b> <span>{c.title}</span></p>
        <button className="btn yellow small" onClick={() => go(1)}>Next reel</button>
        <button className="btn white small" onClick={() => onShow({ title: c.title, client: c.client, ytId: c.id })}>Watch with sound</button>
      </div>
    </div>
  );
}
