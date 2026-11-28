import { useEffect, useState } from "react";
// 1s global ticker for countdown / elapsed timers
const subs = new Set();
let t = 0;
setInterval(() => { t++; subs.forEach((f) => f(t)); }, 1000);
export function useTick() {
  const [v, setV] = useState(t);
  useEffect(() => { subs.add(setV); return () => subs.delete(setV); }, []);
  return v;
}
