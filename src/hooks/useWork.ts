import { useEffect, useState } from "react";
import { WORK_SHEET_CSV } from "../config";
import { builtInWork, type WorkItem } from "../data/work";
import { workFromCsv } from "../lib/work";

// Starts with the built-in list (so the page is never empty), then swaps in the
// sheet list if it loads and has at least one valid row. Posters always come from the built-in list.
export function useWork(): WorkItem[] {
  const [items, setItems] = useState<WorkItem[]>(builtInWork);

  useEffect(() => {
    if (!WORK_SHEET_CSV) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    fetch(WORK_SHEET_CSV, { signal: controller.signal, cache: "no-cache" })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then((text) => {
        const fromSheet = workFromCsv(text);
        if (fromSheet.length === 0) return;
        const posters = builtInWork.filter((w) => w.type === "poster");
        setItems([...fromSheet, ...posters]);
      })
      .catch(() => {
        /* keep the built-in list */
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return items;
}
