import { motion } from "framer-motion";
import { Icon, Img } from "./Icon";

/** White rounded card (r=27, p=16). */
export function Card({ children, className = "", gap = "gap-[12px]" }) {
  return <div className={`flex w-full flex-col items-start rounded-[27px] bg-surface p-[16px] ${gap} ${className}`}>{children}</div>;
}

export const Divider = ({ className = "" }) => <div className={`h-px w-full shrink-0 bg-line-soft ${className}`} />;

/** Inline form row: label left, input right (Figma 14 Regular / 14 Medium right-aligned). */
export function InputRow({ label, value, onChange, placeholder, type = "text", inputMode, right, error, maxLength }) {
  return (
    <div className="flex w-full flex-col">
      <label className="flex w-full items-center gap-[8px] overflow-clip">
        <span className="shrink-0 whitespace-nowrap text-[14px]">{label}</span>
        <span className="flex min-w-px flex-1 items-center justify-end gap-[8px]">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            type={type}
            inputMode={inputMode}
            maxLength={maxLength}
            className="min-w-0 flex-1 bg-transparent text-right text-[14px] font-medium text-ink caret-brand outline-none placeholder:text-[#bfbfbf]"
          />
          {right}
        </span>
      </label>
      {error && (
        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="pt-[4px] text-right text-[12px] font-medium text-danger">
          {error}
        </motion.p>
      )}
    </div>
  );
}

/** Row label + value + chevron (ListItem). */
export function ListRow({ label, value, onClick, icon, chevron = true, valueClass = "text-ink-2", className = "", danger }) {
  return (
    <motion.button whileTap={onClick ? { scale: 0.99 } : undefined} onClick={onClick} className={`flex w-full items-center gap-[8px] text-left outline-none ${className}`}>
      {icon && <Icon name={icon} size={24} className={danger ? "text-danger" : "text-ink"} />}
      <span className={`min-w-px flex-1 text-[14px] ${danger ? "text-danger" : ""}`}>{label}</span>
      {value != null && <span className={`shrink-0 whitespace-nowrap text-right text-[14px] font-medium ${valueClass}`}>{value}</span>}
      {chevron && <Icon name="angle-right-small" size={20} className="text-ink-2" />}
    </motion.button>
  );
}

/** +/- stepper (32px circles). */
export function Stepper({ value, onChange, min = 1, max = 99 }) {
  const dec = value > min, inc = value < max;
  return (
    <div className="flex items-center gap-[4px]">
      <motion.button whileTap={dec ? { scale: 0.88 } : undefined} disabled={!dec} onClick={() => onChange(value - 1)} aria-label="Giảm" className={`flex size-[32px] items-center justify-center rounded-full transition-colors ${dec ? "bg-brand-soft text-brand" : "bg-subtle text-line"}`}>
        <span className="h-[2px] w-[12px] rounded-full bg-current" />
      </motion.button>
      <div className="flex w-[47px] items-center justify-center overflow-hidden">
        <motion.p key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-[16px] font-semibold tabular-nums">{value}</motion.p>
      </div>
      <motion.button whileTap={inc ? { scale: 0.88 } : undefined} disabled={!inc} onClick={() => onChange(value + 1)} aria-label="Tăng" className={`flex size-[32px] items-center justify-center rounded-full transition-colors ${inc ? "bg-brand text-white" : "bg-subtle text-line"}`}>
        <Icon name="plus24" size={24} />
      </motion.button>
    </div>
  );
}

/** Two-line date chip (Chip / Đang chọn | Mặc định). */
export function DateChip({ top, bottom, active, onClick }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`flex h-[44px] min-w-px flex-1 flex-col items-center justify-center overflow-clip rounded-[14px] px-[14px] py-[6px] whitespace-nowrap transition-colors duration-200 ${active ? "bg-brand text-white" : "bg-subtle"}`}
    >
      <span className={`mb-[-1px] text-[11px] font-medium ${active ? "" : "text-ink-2"}`}>{top}</span>
      <span className="text-[14px] font-semibold">{bottom}</span>
    </motion.button>
  );
}

/** Input/Karaoke – grey pill with label + value (tap to pick). */
export function PickField({ label, value, onClick, active }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick} className={`flex h-[44px] min-w-px flex-1 items-center rounded-[14px] px-[14px] py-[8px] outline-none ring-brand transition-shadow ${active ? "ring-2" : ""} bg-subtle`}>
      <span className="min-w-px flex-1 text-left text-[12px] font-medium text-ink-2">{label}</span>
      <span className="whitespace-nowrap text-right text-[14px] font-semibold">{value}</span>
    </motion.button>
  );
}

export const TAGS = [
  { k: "none", icon: "tag-none", label: "Không" },
  { k: "star", icon: "tag-star", label: "VIP" },
  { k: "heart", icon: "tag-heart", label: "Hẹn hò" },
  { k: "cake", icon: "tag-cake", label: "Sinh nhật" },
  { k: "crown", icon: "tag-crown", label: "Khách quen" },
  { k: "sparkle", icon: "tag-sparkle", label: "Sự kiện" },
];

/** Tag/Icon option row – 44px circles. */
export function TagPicker({ value, onChange }) {
  return (
    <div className="flex w-full items-start justify-between overflow-clip">
      {TAGS.map((t) => {
        const on = value === t.k;
        return (
          <motion.button
            key={t.k}
            whileTap={{ scale: 0.88 }}
            aria-label={t.label}
            aria-pressed={on}
            onClick={() => onChange(t.k)}
            className={`flex size-[44px] items-center justify-center rounded-full border transition-colors duration-200 ${on ? "border-transparent bg-brand-soft" : "border-white bg-subtle"}`}
          >
            {t.k === "none" ? <Icon name="tag-none" size={24} className={on ? "text-brand" : "text-ink-2"} /> : <Img name={t.icon} className="size-[24px]" />}
          </motion.button>
        );
      })}
    </div>
  );
}

/** Pill chip (Bộ lọc / Lý do). `tone` = surface bg colour when inactive. */
export function Chip({ children, active, onClick, tone = "subtle" }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-[36px] shrink-0 items-center rounded-full px-[12px] text-[14px] font-medium whitespace-nowrap transition-colors duration-200 ${active ? "bg-brand text-white" : tone === "white" ? "bg-surface text-ink" : "bg-subtle text-ink"}`}
    >
      {children}
    </motion.button>
  );
}

/** Multi-line text area card ("Lý do hủy"). */
export function TextAreaCard({ label, value, onChange, placeholder, autoFocus }) {
  return (
    <label className="flex h-[100px] w-full flex-col gap-[8px] rounded-[20px] bg-surface p-[16px] focus-within:ring-2 focus-within:ring-brand/30">
      <span className="text-[14px]">{label}</span>
      <textarea autoFocus={autoFocus} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={2} className="w-full flex-1 resize-none bg-transparent text-[14px] text-ink caret-brand outline-none placeholder:text-[#a3a3a3]" />
    </label>
  );
}
