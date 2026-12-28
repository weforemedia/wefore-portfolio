import { useState } from "react";
import Hero from "./components/Hero";
import { Cinema, Contact, Footer, Header, Logos, PickBar, Quotes, Steps } from "./components/Sections";
import Services from "./components/Services";
import Stories from "./components/Stories";
import Work from "./components/Work";
import Viewer, { type Show } from "./components/Viewer";
import { useReveal } from "./hooks/useReveal";

export default function App() {
  const [needs, setNeeds] = useState<string[]>([]); // ticked services, shared by the list and the form
  const [biz, setBiz] = useState(""); // "I run ...", shared by the projector, the steps and the form
  const [show, setShow] = useState<Show | null>(null); // what is open in the big viewer
  const toggle = (n: string) => setNeeds((a) => (a.includes(n) ? a.filter((x) => x !== n) : [...a, n]));
  const busy = !!show;
  useReveal();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero onShow={setShow} paused={busy} />
        <Stories onShow={setShow} paused={busy} />
        <Services needs={needs} toggle={toggle} paused={busy} />
        <Work onShow={setShow} paused={busy} />
        <Logos />
        <Quotes paused={busy} />
        <Steps needs={needs} biz={biz} paused={busy} />
        <Cinema onShow={setShow} paused={busy} biz={biz} setBiz={setBiz} />
        <Contact needs={needs} toggle={toggle} biz={biz} setBiz={setBiz} />
      </main>
      <Footer />
      <PickBar needs={needs} biz={biz} />
      <Viewer show={show} onClose={() => setShow(null)} />
    </>
  );
}
