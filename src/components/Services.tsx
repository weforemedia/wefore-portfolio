import { useEffect, useRef, useState, type ReactNode } from "react";
import Clip from "./Clip";
import Say from "./Say";

export type Pick = { needs: string[]; toggle: (n: string) => void };

const feed = ["reels/ewwpMy_vgHQ", "cards/poster-2", "reels/E2x9nOA9aJ8", "cards/poster-8", "reels/hPR9dWNg5fY", "cards/poster-6", "reels/k8oQpPCAg0o", "reels/K3pbWMIJ6kI", "cards/poster-3", "reels/AUUN9XBbomY", "reels/qix6kDJsHYM", "reels/RRo91F2oL8k"];
const pic = (src: string, w = 400, h = 711) => <img key={src} src={`/images/${src}.webp`} alt="" loading="lazy" width={w} height={h} />;

const services = [
  { name: "Social media management", tags: "Planning, making, posting", text: "You open the shutter, we open the app. Your posts get planned, made and put up while you run the counter." },
  { name: "Reels and video editing", tags: "Shooting, editing, on-screen text", text: "Nobody watches a reel to be polite. So the good bit comes first, and the rest has to earn its place." },
  { name: "Graphic design", tags: "Posters, menus, offers, festivals", text: "Posters made to be read from across the road. Menus made to be read while hungry." },
  { name: "Content writing", tags: "Captions, scripts, hooks", text: "Words people would actually say out loud. No “Dear valued customer”." },
  { name: "Website design", tags: "One page, your work, WhatsApp", text: "One page that shows your work and gets people to message you. You are on one right now." },
  { name: "Bring customers back", tags: "For cafes: table QR and WhatsApp", text: "Guests scan a QR at the table for an offer. Later, a WhatsApp message invites them back for the next one." },
];
export const needNames = services.map((s) => s.name);

// One scene for each service, built from our own work.
const scene = (i: number, paused: boolean): ReactNode => [
  <div className="feed-wall"><div>{[...feed, ...feed].map((f, k) => <span key={k}>{pic(f)}</span>)}</div></div>,
  <div className="cutting"><Clip src="/story/pizza.mp4" poster="/story/pizza.webp" paused={paused} /><div className="film"><i /><i /></div></div>,
  <div className="wall">{pic("work/poster-8-480", 480, 600)}{pic("work/poster-2-480", 480, 600)}{pic("work/poster-3-480", 480, 679)}</div>,
  <div className="lines">{pic("cards/line-2", 360, 198)}{pic("cards/line-1", 360, 256)}{pic("cards/line-3", 360, 218)}</div>,
  <div className="browser"><p><i /><i /><i /></p><div>{pic("cards/site-long", 720, 3100)}</div></div>,
  <div className="table">{pic("reels/K3pbWMIJ6kI")}<div><img src="/images/qr-whatsapp.svg" alt="" loading="lazy" width={200} height={200} /></div></div>,
][i];

export default function Services({ needs, toggle, paused }: Pick & { paused: boolean }) {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  // The row in the middle of the screen decides which scene shows.
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(+(e.target as HTMLElement).dataset.i!); }), { rootMargin: "-48% 0px -48% 0px" });
    list.current!.querySelectorAll("li").forEach((l) => io.observe(l));
    // Moving scenes rest while they are off the screen
    const rest = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("away", !e.isIntersecting)), { rootMargin: "80px" });
    list.current!.parentElement!.querySelectorAll(".scene").forEach((l) => rest.observe(l));
    return () => { io.disconnect(); rest.disconnect(); };
  }, []);

  return (
    <section className="services wrap" id="services" aria-labelledby="services-title">
      <h2 id="services-title" className="words" data-stick=""><Say a="Good work deserves good footage." b="And posters. And a decent caption." /></h2>
      <div className="show">
        <div className="set" aria-hidden="true">
          {services.map((s, i) => <div key={s.name} className={`scene look${i}`} data-on={i === at || undefined}>{scene(i, paused || i !== at)}</div>)}
        </div>
        <ul className="cards" ref={list}>
          {services.map((s, i) => (
            <li key={s.name} data-i={i} className={i === at ? "on" : ""}>
              <div className={`scene inline look${i}`} aria-hidden="true">{scene(i, paused)}</div>
              <label className="card">
                <b className="card-name">{s.name}</b>
                <span className="tags">{s.tags}</span>
                <span className="card-about">{s.text}</span>
                <input type="checkbox" checked={needs.includes(s.name)} onChange={() => toggle(s.name)} />
                <span className="tick" aria-hidden="true">{needs.includes(s.name) ? "Picked" : "Pick this"}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className="block-foot">
        <a className={`btn ink`} href="#contact">
          {needs.length ? `Add your name to the ${needs.length} you picked` : "Not sure? Just ask us"}
        </a>
      </div>
    </section>
  );
}
