import type { ReactNode } from "react";
import { isHidden, knownVideo } from "../data/work";
import Clip from "./Clip";
import Live from "./Live";
import { WaButton } from "./Sections";
import type { Show } from "./Viewer";

type P = { onShow: (s: Show) => void; paused: boolean };

// Three clients, one full screen each. Every picture and clip is from the work we made for them.
export default function Stories({ onShow, paused }: P) {
  const screen = (n: string, alt: string, extra = false) => <Clip extra={extra} src={`/story/${n}.mp4`} poster={`/story/${n}.webp`} alt={alt} paused={paused} />;
  const list: { id: string; name: string; look: string; line: string; text: string; watch: string; show: ReactNode }[] = [
    {
      id: "lF7nXuMr8UU", name: "Robominds", look: "sun", line: "The robots do the talking.", watch: "Watch the coach reel",
      text: "Robotics classes. We put the machines and the coach on camera, so parents can look into a class before they visit one.",
      show: (
        <>
          <div className="dev d1"><Live id="lF7nXuMr8UU" title="Meet the coach, Robominds" still="/images/reels/lF7nXuMr8UU.webp" alt="The Robominds coach with the words: But you know what?" paused={paused} /></div>
          <img className="bot" src="/art/robot-big.webp" alt="A robot arm, cut out of the Robominds reel" width={520} height={413} loading="lazy" />
        </>
      ),
    },
    {
      id: "k8oQpPCAg0o", name: "Tumbledry", look: "sea", line: "A stain in the lead role.", watch: "Watch a stain come out",
      text: "Laundry and dry cleaning. We filmed the cleaning itself, step by step, and made the posters for festivals and offers.",
      show: (
        <>
          <img className="post p1" src="/images/cards/poster-2.webp" alt="Christmas offer poster for Tumbledry" width={240} height={300} loading="lazy" />
          <div className="dev d2">{screen("td-visit", "Reel: a customer visits the laundry", true)}</div>
          <div className="dev d3">{screen("td-care", "Reel: ironing and a suit on a hanger", true)}</div>
          <div className="dev d1"><Live id="k8oQpPCAg0o" title="How a stain comes out, Tumbledry" still="/story/td-stain.webp" alt="Reel: a stained T-shirt is cleaned" paused={paused} /></div>
          <img className="post p2" src="/images/cards/poster-6.webp" alt="Independence Day poster for Tumbledry" width={240} height={300} loading="lazy" />
        </>
      ),
    },
    {
      id: "E2x9nOA9aJ8", name: "Komal Electronics", look: "fire", line: "A whole showroom, in your pocket.", watch: "Walk through the showroom",
      text: "Electronics store. One reel walks you past the TVs and the fridges before you leave home.",
      show: <div className="strips">{screen("ko-a", "Reel: the Samsung TV wall", true)}<Live id="E2x9nOA9aJ8" title="Inside the showroom, Komal Electronics" still="/story/ko-b.webp" alt="Reel: walking past the TVs" paused={paused} />{screen("ko-c", "Reel: the row of fridges", true)}</div>,
    },
  ];
  return (
    <section className="stories" aria-labelledby="stories-title">
      <h2 id="stories-title" className="sr">Three clients, up close</h2>
      {list.filter((s) => !isHidden(s.id)).map((s) => (
        <article key={s.id} className={`story ${s.look}`}>
          <div className="story-in wrap">
            <div className="story-say">
              <h3>{s.name}</h3>
              <p className="big">{s.line}</p>
              <p>{s.text}</p>
              <div className="act">
                <WaButton text={`Hi WeFore, I saw your work for ${s.name}. I want something like this for my business.`}>I want this too</WaButton>
                <button className="btn see" onClick={() => { const v = knownVideo(s.id)!; onShow({ title: v.title, client: v.client, ytId: v.id }); }}>{s.watch}</button>
              </div>
            </div>
            <div className="story-show">{s.show}</div>
          </div>
        </article>
      ))}
    </section>
  );
}
