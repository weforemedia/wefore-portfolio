import { useEffect, useState } from "react";
import { sound } from "../lib/sound";
export function useSound() {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(sound.on()); return sound.watch(() => setOn(sound.on())); }, []);
  return on;
}
