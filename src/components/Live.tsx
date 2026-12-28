import { useEffect, useRef, useState } from "react";
import { whenCalm } from "../lib/calm";
import YouTube from "./YouTube";

// A picture that becomes the full reel (from YouTube) while it is the thing on screen. Only then does the player exist.
export default function Live({ id, still, alt, title, paused }: { id: string; still: string; alt: string; title: string; paused: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [here, setHere] = useState(false), [covered, setCovered] = useState(false), [on, setOn] = useState(false), [turn, setTurn] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const el = box.current!; let stop = () => {};
    const io = new IntersectionObserver(([e]) => { stop(); if (e.isIntersecting) stop = whenCalm(() => setHere(true)); else { setHere(false); setOn(false); } }, { threshold: 0.55 });
    io.observe(el);
    const next = matchMedia("(min-width:861px) and (min-height:680px)").matches ? el.closest(".story")?.nextElementSibling : null;
    const cover = new IntersectionObserver(([e]) => { setCovered(e.intersectionRatio > 0.5); if (e.intersectionRatio > 0.5) setOn(false); }, { threshold: [0, 0.51] });
    if (next) cover.observe(next);
    return () => { stop(); io.disconnect(); cover.disconnect(); };
  }, []);
  return (
    <span className={`clip live-reel ${on ? "on" : ""}`} ref={box}>
      <img src={still} alt={alt} loading="lazy" decoding="async" width={400} height={711} />
      {here && !covered && <YouTube key={turn} id={id} title={title} play={!paused} onPlaying={setOn} onEnd={() => setTurn(turn + 1)} />}
    </span>
  );
}
