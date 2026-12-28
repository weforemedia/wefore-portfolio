import { useEffect, useRef } from "react";

export type Show = { title: string; client: string; ytId?: string; full?: string };

// The big viewer. YouTube loads only once this is open.
export default function Viewer({ show, onClose }: { show: Show | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (show && !d.open) d.showModal();
    if (!show && d.open) d.close();
  }, [show]);
  const name = show ? [show.title, show.client].filter(Boolean).join(", ") : "";

  return (
    <dialog ref={ref} className="viewer" aria-label={name || "Viewer"} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {show && (
        <div className="viewer-in">
          <div className="viewer-bar">
            <p><b>{show.title}</b>{show.client && <span>{show.client}</span>}</p>
            <button className="btn yellow small" onClick={onClose} autoFocus>Close</button>
          </div>
          {show.ytId ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${show.ytId}?autoplay=1&playsinline=1&rel=0`}
              title={name}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <img src={show.full} alt={name} />
          )}
        </div>
      )}
    </dialog>
  );
}
