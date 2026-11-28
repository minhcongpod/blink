import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const NavCtx = createContext(null);
export const useNav = () => useContext(NavCtx);

let uid = 0;
export function NavProvider({ children }) {
  const [tab, setTab] = useState("home");
  const [stack, setStack] = useState([]); // [{id, name, props}]
  const [sheets, setSheets] = useState([]); // [{id, name, props}]
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const push = useCallback((name, props = {}) => setStack((s) => [...s, { id: ++uid, name, props }]), []);
  const pop = useCallback((n = 1) => setStack((s) => s.slice(0, Math.max(0, s.length - n))), []);
  const replace = useCallback((name, props = {}) => setStack((s) => [...s.slice(0, -1), { id: ++uid, name, props }]), []);
  const reset = useCallback(() => { setStack([]); setSheets([]); }, []);
  const openSheet = useCallback((name, props = {}) => setSheets((s) => [...s, { id: ++uid, name, props }]), []);
  const closeSheet = useCallback((id) => setSheets((s) => (id ? s.filter((x) => x.id !== id) : s.slice(0, -1))), []);
  const showToast = useCallback((text, opts = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ id: ++uid, text, ...opts });
    toastTimer.current = setTimeout(() => setToast(null), opts.duration || 2600);
  }, []);

  const value = useMemo(
    () => ({ tab, setTab, stack, push, pop, replace, reset, sheets, openSheet, closeSheet, toast, showToast, hideToast: () => setToast(null) }),
    [tab, stack, sheets, toast, push, pop, replace, reset, openSheet, closeSheet, showToast]
  );
  return <NavCtx.Provider value={value}>{children}</NavCtx.Provider>;
}
