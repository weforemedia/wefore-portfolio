import { useEffect, useRef, useState } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

// A silent clip that loads and plays only while it is on screen. Before that, and with reduced motion, it is a picture.
export default function Clip({ src, poster, alt = "", w = 480, h = 853, paused = false, hover = false, extra = false }: { src: string; poster: string; alt?: string; w?: number; h?: number; paused?: boolean; hover?: boolean; extra?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    if (still() || (extra && matchMedia("(hover: none)").matches)) return; // on a phone only the main clip of a scene plays
    const el = box.current!;
    // In the work list a mouse starts the clip; on a touch screen the tiles in the middle of the screen play.
    if (hover && matchMedia("(hover: hover)").matches) {
      const b = el.closest("button")!;
      const on = () => setNear(true), off = () => setNear(false);
      b.addEventListener("pointerenter", on); b.addEventListener("pointerleave", off);
      b.addEventListener("focus", on); b.addEventListener("blur", off);
      return () => { b.removeEventListener("pointerenter", on); b.removeEventListener("pointerleave", off); b.removeEventListener("focus", on); b.removeEventListener("blur", off); };
    }
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), hover ? { rootMargin: "-30% 0px -30% 0px", threshold: 0.4 } : { threshold: 0.2 });
    io.observe(el);
    // Client panels slide over each other: stop the clips of a panel once the next one covers it.
    const next = matchMedia("(min-width:861px) and (min-height:680px)").matches ? el.closest(".story")?.nextElementSibling : null;
    const cover = new IntersectionObserver(([e]) => setCovered(e.intersectionRatio > 0.9), { threshold: [0, 0.91] });
    if (next) cover.observe(next);
    return () => { io.disconnect(); cover.disconnect(); };
  }, [hover, extra]);

  return (
    <span className="clip" ref={box}>
      <img src={poster} alt={alt} loading="lazy" decoding="async" width={w} height={h} />
      {near && !covered && !paused && <video src={src} muted loop playsInline autoPlay aria-hidden="true" ref={(v) => { if (v) v.muted = true; }} />}
    </span>
  );
}
