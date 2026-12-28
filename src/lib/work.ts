import { isHidden, knownVideo, videoClip, videoImage, type WorkItem, type WorkType } from "../data/work";

// Pull the 11-character YouTube ID out of a link or a bare ID.
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// Minimal CSV parser: handles quoted fields and commas inside quotes.
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

// Sheet columns (header row, any order): type | link | client | title | show
// type: reel or story. link: YouTube link or ID. client and title: optional. show: "no" hides the row.
export function workFromCsv(text: string): WorkItem[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const col = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
  const iType = col("type");
  const iLink = col("link");
  const iTitle = col("title");
  const iShow = col("show");
  const iClient = col("client");
  if (iType < 0 || iLink < 0) return [];

  const items: WorkItem[] = [];
  rows.forEach((r, n) => {
    const type = (r[iType] ?? "").trim().toLowerCase() as WorkType;
    if (type !== "reel" && type !== "story") return;
    if (iShow >= 0 && (r[iShow] ?? "").trim().toLowerCase() === "no") return;
    const id = youtubeId(r[iLink] ?? "");
    if (!id || isHidden(id)) return;
    const known = knownVideo(id);
    const cell = (i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    items.push({
      key: `sheet-${n}-${id}`,
      type,
      title: cell(iTitle) || known?.title || (type === "reel" ? "Reel" : "Motion story"),
      client: cell(iClient) || known?.client || "",
      ytId: id,
      image: videoImage(id),
      clip: videoClip(id),
    });
  });
  return items;
}
