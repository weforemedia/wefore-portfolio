import { useEffect, useRef } from "react";
import { useSound } from "../hooks/useSound";

// The full reel, straight from our YouTube channel. One frame is kept and given the next reel, so changing is quick.
// It talks to YouTube's player with small messages; no extra YouTube script is loaded.
interface P { id: string; play: boolean; title: string; onPlaying?: (yes: boolean) => void; onEnd?: () => void; onTime?: (part: number) => void; onBlocked?: () => void }

export default function YouTube({ id, play, title, onPlaying, onEnd, onTime, onBlocked }: P) {
  const box = useRef<HTMLSpanElement>(null);
  const loud = useSound();
  const s = useRef({ id: "", frame: null as HTMLIFrameElement | null, ready: false, state: -1, length: 0, check: 0, shown: false });
  const now = useRef({ play, loud, onPlaying, onEnd, onTime, onBlocked }); now.current = { play, loud, onPlaying, onEnd, onTime, onBlocked };
  const say = (func: string, args: unknown[] = []) => s.current.frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "https://www.youtube-nocookie.com");

  // Some phones refuse sound that a page turns on, and stop the video. Look again after a moment:
  // if the reel is still standing there, carry on silently and say so.
  const listen = (wait: number) => {
    const m = s.current; clearTimeout(m.check);
    m.check = window.setTimeout(() => { if (now.current.loud && now.current.play && m.frame && !document.hidden && m.state !== 1 && m.state !== 3) { say("mute"); say("playVideo"); now.current.onBlocked?.(); } }, wait);
  };

  useEffect(() => {
    const m = s.current, f = document.createElement("iframe");
    f.title = title; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.tabIndex = -1;
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&controls=0&rel=0&fs=0&disablekb=1&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    m.id = id; m.frame = f; box.current!.append(f);
    let hello = 0;
    f.onload = () => { hello = window.setInterval(() => f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"), 250); };
    const hear = (e: MessageEvent) => {
      if (e.source !== f.contentWindow || typeof e.data !== "string") return;
      let d: { event?: string; info?: { playerState?: number; currentTime?: number; duration?: number } | null }; try { d = JSON.parse(e.data); } catch { return; }
      if (!m.ready) { m.ready = true; clearInterval(hello); if (now.current.loud) { say("unMute"); listen(4000); } if (!now.current.play) say("pauseVideo"); }
      const i = d.info; if (!i || typeof i !== "object") return;
      if (i.duration) m.length = i.duration;
      if (typeof i.currentTime === "number" && m.length) now.current.onTime?.(i.currentTime / m.length);
      // The picture underneath stays until YouTube's own title and buttons have mostly gone
      if (m.state === 1 && !m.shown && (i.currentTime ?? 0) > 1.3) { m.shown = true; now.current.onPlaying?.(true); }
      if (typeof i.playerState === "number" && i.playerState !== m.state) {
        m.state = i.playerState;
        if (m.state === 0) now.current.onEnd?.();
      }
    };
    addEventListener("message", hear);
    return () => { clearInterval(hello); clearTimeout(m.check); removeEventListener("message", hear); f.remove(); m.frame = null; m.ready = false; m.state = -1; m.shown = false; };
  }, []);

  useEffect(() => {
    const m = s.current;
    if (id === m.id || !m.frame) return;
    m.id = id; m.length = 0; m.state = -1; m.shown = false; m.frame.title = title;
    onPlaying?.(false);
    if (m.ready) { say("loadVideoById", [id]); if (now.current.loud) listen(5000); }
    else m.frame.src = m.frame.src.replace(/embed\/[\w-]+/, `embed/${id}`);
  }, [id]);
  useEffect(() => { if (s.current.ready) say(play ? "playVideo" : "pauseVideo"); }, [play]);
  useEffect(() => { if (!s.current.ready) return; if (loud) { say("unMute"); say("setVolume", [100]); listen(2500); } else say("mute"); }, [loud]);
  return <span className="yt" ref={box} />;
}
