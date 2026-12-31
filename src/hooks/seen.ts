import { useEffect, useRef, useState } from "react";
import { usePrefs } from "./prefs";

/** Returns a class that holds an entrance animation ("wait") until the element is on screen, then plays it once ("go"). Empty without JavaScript or motion. */
export function useSeen<T extends HTMLElement>() {
  const { motion } = usePrefs(), ref = useRef<T>(null), [state, set] = useState<"" | "wait" | "go">("");
  useEffect(() => {
    if (!motion) return set("");
    set("wait");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set("go"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(ref.current!); return () => io.disconnect();
  }, [motion]);
  return [ref, state] as const;
}
