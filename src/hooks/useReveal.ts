import { useEffect } from "react";

// Things marked data-stick land on the page as you reach them; the ticker slides with the scroll.
// Without script, or with reduced motion, everything is simply there.
export function useReveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-stick]")].filter((e) => e.getBoundingClientRect().top > innerHeight);
    els.forEach((e) => e.classList.add("wait"));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove("wait");
        e.target.classList.add("land");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((e) => io.observe(e));

    const strip = document.querySelector<HTMLElement>(".ticker p");
    let raf = 0;
    const slide = () => {
      raf = 0;
      if (strip) strip.style.transform = `translate3d(${-((scrollY * 0.35) % (strip.scrollWidth / 2))}px,0,0)`;
    };
    const onScroll = () => { raf ||= requestAnimationFrame(slide); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
}
