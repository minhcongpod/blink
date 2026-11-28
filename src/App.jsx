import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { NavProvider, useNav } from "./lib/nav";
import { StoreProvider, useStore } from "./lib/store";
import BottomBar from "./components/BottomBar";
import BottomSheet from "./components/BottomSheet";
import Dialog, { ConfirmDialog } from "./components/Dialog";
import Snackbar from "./components/Snackbar";
import NavHeader from "./components/NavHeader";
import Home from "./screens/Home";
import Orders from "./screens/Orders";
import OrderDetail from "./screens/OrderDetail";
import ChangeRoom from "./screens/ChangeRoom";
import QuickBook from "./screens/QuickBook";
import OrderFilter from "./screens/sheets/OrderFilter";
import { CancelOrder, ConfirmChange, PaySheet, QrSheet } from "./screens/sheets/OrderSheets";
import { SCREENS as EXTRA_SCREENS, SHEETS as EXTRA_SHEETS, TABS as EXTRA_TABS } from "./screens/registry";
import DemoPanel from "./components/DemoPanel";
import { FixedStatusBar } from "./components/StatusBar";
import { useAuth, setAuth } from "./lib/auth";
import { Login, Splash } from "./screens/onboard/Auth";
import { NewHome } from "./screens/onboard/NewUser";

const DARK_TOP = new Set(["kyc-camera"]);

const TAB_SCREENS = { home: Home, orders: Orders, ...EXTRA_TABS };
const SCREENS = { "order-detail": OrderDetail, "change-room": ChangeRoom, ...EXTRA_SCREENS };
const SHEETS = {
  "quick-book": { C: QuickBook },
  "edit-order": { C: QuickBook },
  "order-filter": { C: OrderFilter },
  "cancel-order": { C: CancelOrder },
  "confirm-change": { C: ConfirmChange },
  pay: { C: PaySheet },
  confirm: { C: ConfirmDialog, kind: "dialog" },
  qr: { C: QrSheet, className: "mx-[8px] mb-[8px] !w-[calc(100%-16px)] !rounded-[27px] !bg-transparent" },
  ...EXTRA_SHEETS,
};

function Placeholder({ title }) {
  return (
    <div className="flex min-h-full flex-col bg-subtle">
      <NavHeader title={title} />
      <p className="p-[32px] text-center text-[14px] text-ink-2">Màn hình này thuộc đợt 2.</p>
    </div>
  );
}

const pushT = { type: "tween", duration: 0.38, ease: [0.32, 0.72, 0, 1] };

function Layer({ children, depth, index }) {
  // index 0 = base tabs; top layer slides in from right; covered layers shift -28% (iOS parallax)
  const covered = index < depth;
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden bg-surface"
      initial={index === 0 ? false : { x: "100%" }}
      animate={{ x: covered ? "-28%" : "0%" }}
      exit={{ x: "100%", transition: pushT }}
      transition={pushT}
      style={{ zIndex: index + 1, boxShadow: index > 0 ? "-12px 0 32px rgba(0,0,0,0.08)" : undefined }}
    >
      <motion.div className="pointer-events-none absolute inset-0 z-[60] bg-black" initial={false} animate={{ opacity: covered ? 0.12 : 0 }} transition={pushT} style={{ pointerEvents: covered ? "auto" : "none" }} />
      {children}
    </motion.div>
  );
}

function ScrollArea({ children, className = "" }) {
  return <div data-vscroll className={`no-scrollbar absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain ${className}`}>{children}</div>;
}

// screens with their own sticky header already paint behind the status bar
const hasStickyTop = (el) => !!el.querySelector(":scope > * > .sticky.top-0");

function Shell() {
  const nav = useNav();
  if (typeof window !== "undefined") { window.__nav = nav; window.__auth = setAuth; }
  const { tab, setTab, stack, sheets, closeSheet, openSheet } = nav;
  const { phase } = useAuth();
  const inApp = phase === "app";
  const Tab = TAB_SCREENS[tab] || (() => <Placeholder title={tab} />);
  const depth = stack.length;
  const [scrolled, setScrolled] = useState(false);
  const topKey = stack.length ? stack[stack.length - 1].id : tab;
  useEffect(() => {
    // re-read the visible scroll position after a tab switch / push / pop
    const t = setTimeout(() => {
      const els = document.querySelectorAll("[data-vscroll]");
      const el = els[els.length - 1];
      setScrolled(!!el && el.scrollTop > 4 && !hasStickyTop(el));
    }, 420);
    return () => clearTimeout(t);
  }, [topKey]);
  const onScroll = (e) => { const el = e.target; if (el.hasAttribute?.("data-vscroll")) setScrolled(el.scrollTop > 4 && !hasStickyTop(el)); };
  return (
    <div className="relative h-full w-full overflow-hidden bg-surface" onScrollCapture={onScroll}>
      <AnimatePresence initial={false}>
        <Layer key="base" depth={depth} index={0}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={inApp ? tab : phase === "guest" ? "guest" : "auth"} className="absolute inset-0" initial={{ opacity: 0, scale: 0.995 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: inApp ? 0.22 : 0.35 }}>
              <ScrollArea>{inApp ? <Tab /> : phase === "guest" ? <NewHome /> : <Login />}</ScrollArea>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {inApp && (
              <motion.div key="bb" className="absolute inset-x-0 bottom-0 z-30" initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: "spring", stiffness: 360, damping: 34 }}>
                <BottomBar tab={tab} onTab={setTab} onFab={() => openSheet("quick-book", {})} />
              </motion.div>
            )}
          </AnimatePresence>
        </Layer>
        {stack.map((s, i) => {
          const C = SCREENS[s.name] || (() => <Placeholder title={s.props.title || s.name} />);
          return (
            <Layer key={s.id} depth={depth} index={i + 1}>
              <ScrollArea><C {...s.props} /></ScrollArea>
            </Layer>
          );
        })}
      </AnimatePresence>
      <AnimatePresence>
        {sheets.map((sh) => {
          const def = SHEETS[sh.name];
          if (!def) return null;
          const close = () => closeSheet(sh.id);
          if (def.kind === "dialog") return <Dialog key={sh.id} onClose={close} px={def.px}><def.C {...sh.props} onClose={close} /></Dialog>;
          return (
            <BottomSheet key={sh.id} onClose={close} className={def.className} maxH={def.maxH}>
              <def.C {...sh.props} onClose={close} />
            </BottomSheet>
          );
        })}
      </AnimatePresence>
      <FixedStatusBar scrolled={scrolled} dark={DARK_TOP.has(stack[stack.length - 1]?.name)} />
      <AnimatePresence>{phase === "splash" && <Splash key="splash" onDone={() => setAuth({ phase: "auth" })} />}</AnimatePresence>
      <Snackbar />
    </div>
  );
}

/** Phone (or installed PWA): app fills 100% of the screen. Desktop: centred 390-wide mobile column + review panel. */
const isDevice = () => window.matchMedia("(max-width: 599px), (display-mode: standalone)").matches || navigator.standalone === true;

function AppFrame({ children }) {
  const [device, setDevice] = useState(isDevice);
  useEffect(() => {
    const fit = () => { const d = isDevice(); setDevice(d); document.documentElement.classList.toggle("device", d); };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  if (device) return <div className="fixed inset-0 overflow-hidden bg-surface">{children}</div>;
  return (
    <div className="flex h-full w-full items-center justify-center gap-[40px] overflow-hidden bg-[#ececf2] p-[24px]">
      <div className="relative h-full max-h-[844px] w-[390px] shrink-0 overflow-hidden rounded-[32px] bg-white shadow-[0_24px_64px_rgba(30,0,60,0.18)]">
        {children}
      </div>
      <DemoPanel />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <NavProvider>
        <AppFrame>
          <Shell />
        </AppFrame>
      </NavProvider>
    </StoreProvider>
  );
}
