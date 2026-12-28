// Sound for every reel on the page. We want it on, but no browser lets a page make sound before
// the visitor's first tap or click. So reels start silent, and the first tap anywhere brings the sound.
let on = false, touched = false;
const all = new Set<() => void>();
export const sound = {
  on: () => on,
  touched: () => touched,
  set(v: boolean) { touched = true; if (v !== on) { on = v; all.forEach((f) => f()); } },
  watch(f: () => void) { all.add(f); return () => { all.delete(f); }; },
};
if (typeof document !== "undefined") {
  const first = (e: Event) => {
    if ((e.target as Element | null)?.closest?.("a, .mute")) return; // leaving the page, or the sound button itself
    document.removeEventListener("click", first); document.removeEventListener("keydown", key);
    if (!touched) sound.set(true);
  };
  const key = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") first(e); };
  document.addEventListener("click", first); document.addEventListener("keydown", key);
}
