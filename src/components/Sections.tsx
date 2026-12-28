import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { INSTAGRAM_URL, WHATSAPP_NUMBER, YOUTUBE_URL, waLink } from "../config";
import { businesses } from "../data/work";
import { hello, picked } from "../lib/message";
import Clip from "./Clip";
import Projector from "./Projector";
import Say from "./Say";
import { needNames, type Pick } from "./Services";
import type { Show } from "./Viewer";

type Biz = { biz: string; setBiz: (b: string) => void };
const BizPick = ({ biz, setBiz, id }: Biz & { id: string }) => (
  <select id={id} value={biz} onChange={(e) => setBiz(e.target.value)}>
    <option value="">my own business</option>
    {businesses.map((b) => <option key={b.name}>{b.name}</option>)}
  </select>
);
const PHONE = "+91 93715 25982";

const WaIcon = () => (
  <svg className="wa" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5 0-1.1.1-1.8-.1-3.3-1.100-5.4-3.9-6.5-5.7-.6-1-.9-2-.6-3 .3-.8.9-1.4 1.4-1.500h.7c.3 0 .5 0 .7.6l.8 2c.1.2 0 .4-.1.6l-.7.9c.7 1.300 1.800 2.200 3.200 2.800l1-1.200c.2-.2.4-.3.6-.2l2 1c.3.1.4.2.4.4 0 .2.100.6-.1 1z" />
  </svg>
);
export const WaButton = ({ text = hello(""), className = "", children }: { text?: string; className?: string; children: ReactNode }) => (
  <a className={`btn green ${className}`} href={waLink(text)} target="_blank" rel="noopener"><WaIcon />{children}</a>
);

const links = [["#services", "What we do"], ["#work", "Work"], ["#start", "How to start"], ["#contact", "Contact"]];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="top" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <a href="#main" className="logo"><img src="/images/logo-small.webp" alt="WeFore Media, home" width={300} height={105} /></a>
      <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="nav" aria-label="Main" className={open ? "open" : ""}>
        {links.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      </nav>
      <WaButton className="small"><span>WhatsApp<span className="us"> us</span></span></WaButton>
    </header>
  );
}

type CinemaProps = { onShow: (s: Show) => void; paused: boolean } & Biz;
const clipFor = (biz: string) => businesses.find((b) => b.name === biz)?.clip;

export function Cinema({ onShow, paused, biz, setBiz }: CinemaProps) {
  return (
    <section className="lights" id="lights" aria-labelledby="lights-title">
      <Projector onShow={onShow} paused={paused} tune={clipFor(biz)} />
      <div className="wrap">
        <div className="say">
          <h2 id="lights-title" className="words" data-stick=""><Say a="Lights off." b="What do you run?" /></h2>
          <p>Pick your kind of business and we will put that work on the curtain.</p>
          <div className="irun"><label htmlFor="irun">I run</label><BizPick id="irun" biz={biz} setBiz={setBiz} /></div>
          <div className="act">
            <WaButton text={hello(biz)}>Start on WhatsApp</WaButton>
            <a className="line-link" href="#work">See our work</a>
          </div>
        </div>
      </div>
    </section>
  );
}

const logos: [string, string, number, number][] = [
  ["Tumbledry", "tumbledry", 420, 114], ["Komal Electronics", "komal", 420, 151], ["Platinum Events", "platinum", 242, 300], ["Dent O Clock", "dent", 420, 192],
  ["Student Council", "council", 272, 300], ["Treat Studio", "treat", 420, 146], ["Orbit", "orbit", 288, 300], ["Prakriti", "prakriti", 420, 139],
];
export const Logos = () => (
  <section className="logos wrap" aria-labelledby="logos-title">
    <h2 id="logos-title" className="words" data-stick=""><Say a="If it has a shutter," b="we can shoot it." /></h2>
    <ul>{logos.map(([n, f, w, h]) => <li key={f}><img src={`/images/logos/${f}.webp`} alt={n} width={w} height={h} loading="lazy" /></li>)}</ul>
    <p className="also">Also on our client list: <b>Robominds</b>, <b>Prajay Builders</b> and <b>Tekhook</b>.</p>
  </section>
);

// Testimonials exactly as on the old site.
const quotes = [
  { name: "Darshan & Varsha Gandhi", clip: "kREXc8ugivE", role: "Treat Studio Cafe", text: "WeFore truly understood our vision and brought it to life with exceptional creativity. Their unique content perfectly captured our brand identity and elevated our cafe's aesthetic." },
  { name: "Shubhankar Waichal", clip: "ewwpMy_vgHQ", role: "Platinum Event", text: "The quality of work WeFore delivers is outstanding. They created distinctive content that set our brand apart and beautifully showcased what makes our events special." },
  { name: "Aditya Takawale", clip: "RRo91F2oL8k", role: "Tumbledry", text: "Working with WeFore was a game-changer for our brand identity. Their creative approach and attention to detail resulted in content that truly represents who we are." },
];
export function Quotes({ paused }: { paused: boolean }) {
  const [at, setAt] = useState(0);
  const go = (n: number) => setAt((n + quotes.length) % quotes.length);
  return (
    <section className="night" aria-labelledby="quotes-title">
      <div className="wrap">
        <h2 id="quotes-title" className="words" data-stick=""><Say a="Kind words," b="word for word." /></h2>
        <div className="quote" aria-live="polite">
          {quotes.map((q, i) => (
            <figure key={q.name} hidden={i !== at}>
              <div className="quote-pic"><Clip src={`/clips/${q.clip}.mp4`} poster={`/images/reels/${q.clip}.webp`} alt={`From our work for ${q.role}`} w={400} h={711} paused={paused || i !== at} /></div>
              <div className="quote-say">
                <blockquote>“{q.text}”</blockquote>
                <figcaption><b>{q.name}</b><span>{q.role}</span></figcaption>
              </div>
            </figure>
          ))}
          <div className="quote-nav">
            <button onClick={() => go(at - 1)} aria-label="Previous review"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button onClick={() => go(at + 1)} aria-label="Next review"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
            <span>{at + 1} of {quotes.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { t: "Say hi", p: "Message us on WhatsApp. Tell us what you sell and who buys it." },
  { t: "Pick your scenes", p: "One reel, a set of posters or the whole Instagram. Your call." },
  { t: "We roll", p: "You look after the customers. We look after the content." },
];
// The pictures use the visitor's own choices from higher up the page.
export function Steps({ needs, biz, paused }: { needs: string[]; biz: string; paused: boolean }) {
  const some = ["Reels and video editing", "Graphic design", "Website design"];
  const list = [...needs, ...some.filter((n) => !needs.includes(n))].slice(0, 3);
  const pics = [
    <p className="msg">{hello(biz)}</p>,
    <ul className="ticks">{list.map((n) => <li key={n} className={needs.includes(n) || !needs.length ? "yes" : ""}><i><svg viewBox="0 0 24 24"><path d="M4 13.500c2 1.500 3.500 3.500 4.800 6C11.500 13 15 8 21 3.500" /></svg></i>{n}</li>)}</ul>,
    <div className="dev"><Clip src="/clips/AUUN9XBbomY.mp4" poster="/images/reels/AUUN9XBbomY.webp" w={400} h={711} paused={paused} /></div>,
  ];
  return (
    <section className="steps wrap" id="start" aria-labelledby="steps-title">
      <h2 id="steps-title" className="words" data-stick=""><Say a="Three scenes." b="No drama." /></h2>
      <ol>
        {steps.map((s, i) => (
          <li key={s.t}>
            <div className="step-pic" aria-hidden="true">{pics[i]}</div>
            <h3><i>(0{i + 1})</i> {s.t}</h3>
            <p>{s.p}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Contact({ needs, toggle, biz, setBiz }: Pick & Biz) {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const list = picked(needs, needNames);
  const message = [
    name || business ? `Hi WeFore, ${name ? `I am ${name.trim()}` : "I run"}${business ? `${name ? " from" : ""} ${business.trim()}` : ""}.` + (biz ? ` I run ${biz}.` : "") : hello(biz),
    list,
    note.trim(),
  ].filter(Boolean).join("\n");

  function submit(e: FormEvent) {
    e.preventDefault();
    window.open(waLink(message), "_blank", "noopener");
    setSent(true);
  }

  return (
    <section className="contact-band" id="contact" aria-labelledby="contact-title">
      <div className="contact wrap">
        <form onSubmit={submit}>
          <h2 id="contact-title" className="words" data-stick=""><Say a="Got a shop?" b="Let’s get it on screen." /></h2>
          <p className="lead">Fill this in. WhatsApp opens with the message already written, so you only press send.</p>
          <div className="two">
            <label>Your name<input name="name" autoComplete="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>Business name<input name="business" autoComplete="organization" required maxLength={80} value={business} onChange={(e) => setBusiness(e.target.value)} /></label>
          </div>
          <label className="runs">I run<BizPick id="runs" biz={biz} setBiz={setBiz} /></label>
          <fieldset>
            <legend>What do you need? (optional)</legend>
            {needNames.map((n) => (
              <label key={n} className="chip"><input type="checkbox" checked={needs.includes(n)} onChange={() => toggle(n)} /><span>{n}</span></label>
            ))}
          </fieldset>
          <label>Anything else? (optional)<textarea name="note" rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <div className="mini" aria-hidden="true"><p>Your message</p><p className="msg">{message}</p></div>
          <button className="btn green" type="submit"><WaIcon />Open in WhatsApp</button>
          <p className="sent" role="status">{sent && <>Your message is ready in WhatsApp. Press send there. <a href={waLink(message)} target="_blank" rel="noopener">Open it again</a></>}</p>
        </form>
        <div className="side">
          <div className="phone" aria-label="Your message so far" role="group">
            <p className="phone-top"><img src="/images/logo-small.webp" alt="WeFore Media" width={600} height={210} loading="lazy" /></p>
            <p className="msg">{message}</p>
          </div>
          <div className="direct">
            <img src="/images/qr-whatsapp.svg" alt="QR code that opens a WhatsApp chat with WeFore" width={112} height={112} loading="lazy" />
            <p><span className="scan">On a computer? Scan this with your phone.</span><a href={`tel:+${WHATSAPP_NUMBER}`}>{PHONE}</a><a href={INSTAGRAM_URL} target="_blank" rel="noopener">@weforeofficial on Instagram</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}

export const Footer = () => (
  <footer>
    <p className="end wrap words" data-stick=""><Say a="Small business," b="big screen." /></p>
    <div className="wrap foot">
      <img className="word" src="/art/logo-back.webp" alt="WeFore Media" width={300} height={105} loading="lazy" />
      <nav aria-label="Footer">
        {links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener">Instagram</a>
        <a href={YOUTUBE_URL} target="_blank" rel="noopener">YouTube</a>
      </nav>
    </div>
    <p className="credits wrap">
      Photos, cut and edited: Curtain, <a href="https://www.flickr.com/photos/98075809@N00/8047992888" target="_blank" rel="noopener">“White Curtains” by Christian Lau</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>. Projector, <a href="https://www.flickr.com/photos/157868943@N06/51878086073" target="_blank" rel="noopener">“BAUER T 48” by Open Reel</a>, public domain.
    </p>
  </footer>
);

// Follows the visitor once something is picked: one tap sends the list. It steps aside at the form.
export function PickBar({ needs, biz }: { needs: string[]; biz: string }) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -25% 0px" });
    io.observe(document.querySelector("#contact")!);
    return () => io.disconnect();
  }, []);
  const on = needs.length > 0 && !away;
  return (
    <div className={`pick-bar ${on ? "on" : ""}`} role="status">
      {on && <><p><b>{needs.length} picked</b><span>{needs.length === 1 ? needs[0] : "Ready to send"}</span></p><WaButton className="small" text={`${hello(biz)}\n${picked(needs, needNames)}`}>Send on WhatsApp</WaButton></>}
    </div>
  );
}
