// A headline whose words rise into place one after another. "b" is the quieter second half.
export default function Say({ a, b }: { a: string; b?: string }) {
  const words = (t: string, from: number) => t.split(" ").map((w, i) => <span key={i} className="w"><span style={{ "--n": from + i } as React.CSSProperties}>{w}</span>{" "}</span>);
  return <>{words(a, 0)}{b && <span className="soft">{words(b, a.split(" ").length)}</span>}</>;
}
