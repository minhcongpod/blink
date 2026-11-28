import { motion } from "framer-motion";
import { useId } from "react";

const BADGE = {
  brand: "bg-brand-tint text-brand",
  warn: "bg-warn-bg text-warn",
  blue: "bg-blue-bg text-blue",
  info: "bg-info-bg text-info",
  live: "bg-live-bg text-live",
  success: "bg-success-bg text-ok",
  danger: "bg-danger-bg text-danger",
  muted: "bg-subtle text-ink-2",
};

/** Underline tabs (Figma "Tabs") – horizontal scroll, animated 2px indicator. */
export function UnderlineTabs({ items, value, onChange, className = "" }) {
  const id = useId();
  return (
    <div className={`no-scrollbar flex w-full items-end gap-[12px] overflow-x-auto border-b border-line bg-surface px-[8px] pt-[8px] ${className}`}>
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} onClick={() => onChange(t.value)} className="relative flex h-[37px] min-w-[70px] shrink-0 flex-col items-center justify-between pt-[7px] outline-none">
            <span className="flex items-center gap-[8px] px-[4px]">
              <span className={`whitespace-nowrap text-[14px] font-semibold transition-colors duration-200 ${on ? "text-brand" : "text-ink"}`}>{t.label}</span>
              {t.count != null && t.count !== 0 && (
                <span className={`flex h-[16px] items-start rounded-full px-[5px] text-[11px] font-semibold ${BADGE[t.tone || "brand"]}`}>{t.count}</span>
              )}
            </span>
            {on ? (
              <motion.span layoutId={`ul-${id}`} transition={{ type: "spring", stiffness: 500, damping: 38 }} className="h-[2px] w-[45px] rounded-t-[2px] bg-brand" />
            ) : (
              <span className="h-[2px]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Segmented control (Tabs Ngày/Tháng/Năm) – glass track, gradient pill. */
export function Segmented({ items, value, onChange, className = "", size = "sm" }) {
  const id = useId();
  const h = size === "sm" ? "h-[24px] px-[12px] text-[12px]" : "h-[32px] px-[14px] text-[14px] flex-1";
  return (
    <div className={`flex items-start gap-[2px] overflow-clip rounded-full border border-line-glass bg-glass p-[2px] ${className}`}>
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} onClick={() => onChange(t.value)} className={`relative flex items-center justify-center rounded-full outline-none ${h}`}>
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#9b5cf6]"
              />
            )}
            <span className={`relative whitespace-nowrap transition-colors duration-200 ${on ? "font-semibold text-white" : "font-medium text-ink"}`}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Equal-width underline tabs (Figma "Period" – Tất cả / Đang dùng / Đã dừng). */
export function EqualTabs({ items, value, onChange, className = "" }) {
  const id = useId();
  return (
    <div className={`flex w-full items-start gap-[16px] overflow-clip border-b border-subtle bg-surface px-[16px] ${className}`}>
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} onClick={() => onChange(t.value)} className="relative flex h-[40px] min-w-px flex-1 flex-col items-center justify-between px-[4px] pt-[12px] outline-none">
            <span className={`whitespace-nowrap text-[14px] font-semibold transition-colors duration-200 ${on ? "text-brand" : "text-ink"}`}>
              {t.label}
              {t.count != null && <span className="ml-[4px] text-[12px] font-medium text-ink-2">{t.count}</span>}
            </span>
            {on ? <motion.span layoutId={`eq-${id}`} transition={{ type: "spring", stiffness: 500, damping: 38 }} className="h-[2px] w-full rounded-t-[2px] bg-brand" /> : <span className="h-[2px]" />}
          </button>
        );
      })}
    </div>
  );
}
