import { useLayoutEffect, useState } from "react";

/** Live size of an element ([width, height]); defaults to the 390×844 Figma frame until measured. */
export function useBox(ref) {
  const [box, setBox] = useState([390, 844]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setBox([el.clientWidth || 390, el.clientHeight || 844]);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}
