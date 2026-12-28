// Runs something once the page has not been scrolled for a moment, so heavy starts never fall into a scroll.
export function whenCalm(run: () => void, quiet = 280) {
  let t = window.setTimeout(done, quiet);
  const again = () => { clearTimeout(t); t = window.setTimeout(done, quiet); };
  function done() { stop(); run(); }
  function stop() { clearTimeout(t); removeEventListener("scroll", again); }
  addEventListener("scroll", again, { passive: true });
  return stop;
}
