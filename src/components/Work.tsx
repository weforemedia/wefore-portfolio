import { useMemo, useState } from "react";
import { leadFirst, type WorkType } from "../data/work";
import { useWork } from "../hooks/useWork";
import Clip from "./Clip";
import type { Show } from "./Viewer";

const types: [WorkType | "all", string][] = [["all", "All"], ["reel", "Reels"], ["story", "Motion stories"], ["poster", "Posters"]];
const FIRST = 8;

export default function Work({ onShow, paused }: { onShow: (s: Show) => void; paused: boolean }) {
  const items = useWork();
  const [type, setType] = useState<WorkType | "all">("all");
  const [client, setClient] = useState("");
  const [all, setAll] = useState(false);

  const clients = useMemo(() => [...new Set(items.map((w) => w.client).filter(Boolean))], [items]);
  const found = (type === "all" ? leadFirst(items) : items).filter((w) => (type === "all" || w.type === type) && (!client || w.client === client));
  const shown = all ? found : found.slice(0, FIRST);

  return (
    <section className="work wrap" id="work" aria-labelledby="work-title">
      <div className="work-head">
        <h2 id="work-title">Now showing. <span role="status" className="count soft">{found.length === 1 ? "1 piece" : `${found.length} pieces`}</span></h2>
        <div className="filters">
          <div className="types" role="group" aria-label="Type of work">
            {types.map(([t, name]) => (
              <button key={t} aria-pressed={type === t} onClick={() => { setType(t); setAll(false); }}>{name}</button>
            ))}
          </div>
          <label className="pick">
            <span>Client</span>
            <select value={client} onChange={(e) => { setClient(e.target.value); setAll(false); }}>
              <option value="">All clients</option>
              {clients.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </div>

      {found.length === 0 && (
        <p className="none">Nothing here for {client} yet. <button onClick={() => { setType("all"); }}>Show everything for {client}</button></p>
      )}
      <ul className={all ? "grid" : "grid strip"} key={type + client} tabIndex={all ? undefined : 0} aria-label="Work">
        {shown.map((w, i) => (
          <li key={w.key} style={{ "--n": i % FIRST } as React.CSSProperties}>
            <button onClick={() => onShow(w)} aria-label={`${w.type === "poster" ? "See" : "Play"} ${w.title}${w.client ? `, ${w.client}` : ""}`}>
{w.clip
                ? <Clip hover src={w.clip} poster={w.image} w={400} h={711} paused={paused} />
                : <img src={w.image} alt="" loading="lazy" decoding="async" width={400} height={Math.round(400 * (w.ratio ?? 16 / 9))} />}
            </button>
            <p><b>{w.client || w.title}</b>{w.client && <span>{w.title}</span>}</p>
          </li>
        ))}
      </ul>
      {found.length > FIRST && (
        <button className="btn ink" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${found.length}`}</button>
      )}
    </section>
  );
}
