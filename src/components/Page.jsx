import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import StatusBar from "./StatusBar";
import { CircleBtn } from "./BottomSheet";
import { Img } from "./Icon";
import { Spinner } from "./Button";
import { useNav } from "../lib/nav";

/** True while the nearest scroll container is at its top — sticky headers go transparent then, so the first card's shadow isn't clipped. */
export function useAtTop() {
  const ref = useRef(null);
  const [top, setTop] = useState(true);
  useEffect(() => {
    const sc = ref.current?.closest("[data-vscroll]");
    if (!sc) return;
    const on = () => setTop(sc.scrollTop <= 1);
    on();
    sc.addEventListener("scroll", on, { passive: true });
    return () => sc.removeEventListener("scroll", on);
  }, []);
  return [ref, top];
}

/** Sub-page header (status 44 + 56 title row): back 36 · centered 16 SemiBold title · right slot. */
export function PageHeader({ title, right, onBack, className = "bg-surface", titleClass = "text-[16px]", children }) {
  const { pop } = useNav();
  const [ref, top] = useAtTop();
  return (
    <div ref={ref} className={`sticky top-0 z-20 w-full shrink-0 transition-colors duration-200 ${top ? "!bg-transparent" : ""} ${className}`}>
      <StatusBar className="!h-[44px]" />
      <div className="relative flex h-[56px] w-full items-center justify-between px-[16px] pb-[12px] pt-[8px]">
        <CircleBtn icon="arrow-left" className="bg-transparent" label="Quay lại" onClick={onBack || (() => pop())} />
        <p className={`pointer-events-none absolute left-1/2 top-[calc(50%+0.5px)] w-[250px] -translate-x-1/2 -translate-y-1/2 truncate text-center font-semibold ${titleClass}`}>{title}</p>
        {right || <span className="size-[36px]" />}
      </div>
      {children}
    </div>
  );
}

/** Round brand "check" save button (36px). Disabled = subtle grey. */
export function SaveBtn({ onClick, disabled, loading, label = "Lưu" }) {
  return (
    <motion.button whileTap={!disabled ? { scale: 0.9 } : undefined} disabled={disabled || loading} onClick={onClick} aria-label={label}
      className={`flex size-[36px] shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${disabled ? "bg-subtle" : "bg-brand"}`}>
      {loading ? <Spinner className="size-[18px] text-white" /> : <Img name="check-white" className="size-[24px]" />}
    </motion.button>
  );
}

/** iOS toggle switch (tone "green" default, "brand" for permission toggles). */
export function Switch({ on, onChange, label, tone = "green", disabled }) {
  const onBg = tone === "brand" ? "bg-brand" : "bg-success-2";
  return (
    <button role="switch" aria-checked={on} aria-label={label} aria-disabled={disabled} onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      className={`relative h-[24px] w-[50px] shrink-0 rounded-full transition-[background-color,opacity] duration-200 ${on ? onBg : "bg-[#e9e9ea]"} ${disabled ? "opacity-40" : ""}`}>
      <motion.span className="absolute top-[2px] h-[20px] w-[30px] rounded-full bg-white shadow-[0_0_6px_rgba(0,0,0,0.12),0_3px_8px_rgba(0,0,0,0.12)]"
        initial={false} animate={{ left: on ? 18 : 2 }} transition={{ type: "spring", stiffness: 600, damping: 36 }} />
    </button>
  );
}

/** Small status pill (h20). */
export const PILL = {
  green: "bg-[rgba(93,204,121,0.12)] text-success",
  grey: "bg-subtle text-ink-2",
  orange: "bg-[rgba(255,141,40,0.12)] text-[#ff8d28]",
  red: "bg-danger-bg text-danger",
  brand: "bg-brand-soft text-brand",
  blue: "bg-blue-bg text-blue",
};
export function Pill({ tone = "green", children, className = "" }) {
  return <span className={`flex h-[20px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${PILL[tone]} ${className}`}>{children}</span>;
}

/** Initials avatar on brand-soft. */
export function Initials({ text, size = 40, className = "" }) {
  const fs = size >= 52 ? 18 : 16;
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand ${className}`} style={{ width: size, height: size, fontSize: fs }}>{text}</span>
  );
}

/** Outline brand button (h52) with optional plus icon. */
export function OutlineBtn({ children, onClick, icon = "plus20", className = "" }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick}
      className={`flex h-[52px] min-h-[52px] w-full items-center justify-center gap-[6px] overflow-clip rounded-full border border-brand bg-surface px-[16px] transition-colors hover:bg-brand-soft ${className}`}>
      {icon && <Img name={icon} className="size-[20px]" />}
      <span className="whitespace-nowrap text-[16px] font-semibold text-brand">{children}</span>
    </motion.button>
  );
}

/** iOS-style wheel column: 36px rows, 5 visible, scroll-snap. */
export function WheelColumn({ values, value, onChange, format = (v) => String(v).padStart(2, "0"), width = 88 }) {
  const ref = useRef(null);
  const ROW = 36;
  const idx = Math.max(0, values.indexOf(value));
  const settle = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = idx * ROW; }, []); // eslint-disable-line
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const i = Math.round(ref.current.scrollTop / ROW);
      const v = values[Math.min(values.length - 1, Math.max(0, i))];
      if (v !== value) onChange(v);
    }, 80);
  };
  return (
    <div ref={ref} onScroll={onScroll} className="no-scrollbar relative h-[180px] snap-y snap-mandatory overflow-y-auto overscroll-contain" style={{ width }}>
      <div style={{ height: ROW * 2 }} />
      {values.map((v, i) => {
        const d = Math.abs(i - idx);
        return (
          <button key={v} onClick={() => { ref.current.scrollTo({ top: i * ROW, behavior: "smooth" }); onChange(v); }}
            className="flex h-[36px] w-full snap-center items-center justify-center text-[18px] font-semibold transition-opacity duration-150"
            style={{ opacity: d === 0 ? 1 : d === 1 ? 0.6 : 0.35 }}>
            {format(v)}
          </button>
        );
      })}
      <div style={{ height: ROW * 2 }} />
    </div>
  );
}

/** Time Picker/Wheel (hours : minutes) inside a white card. */
export function TimeWheel({ h, m, onChange, hours = [...Array(24).keys()], minutes = [...Array(60).keys()] }) {
  return (
    <div className="relative flex w-full items-center justify-center rounded-[27px] bg-surface py-[16px]">
      <div className="pointer-events-none absolute inset-x-[9.67px] top-1/2 h-[36px] -translate-y-1/2 rounded-[12px] bg-subtle" />
      <div className="relative flex items-center">
        <WheelColumn values={hours} value={h} onChange={(v) => onChange(v, m)} />
        <span className="flex h-[36px] w-[16px] items-center justify-center text-[18px] font-semibold">:</span>
        <WheelColumn values={minutes} value={m} onChange={(v) => onChange(h, v)} />
      </div>
    </div>
  );
}
