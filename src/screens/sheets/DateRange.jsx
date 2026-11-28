import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { SheetHeader, CircleBtn } from "../../components/BottomSheet";
import { Chip } from "../../components/Form";
import { Icon } from "../../components/Icon";
import Button from "../../components/Button";

const TODAY = new Date(2026, 9, 22);
const fmt = (d) => (d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` : "");
const same = (a, b) => a && b && a.toDateString() === b.toDateString();
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const PRESETS = {
  "Hôm qua": () => { const y = addDays(TODAY, -1); return [y, y]; },
  "Tuần trước": () => [new Date(2026, 9, 12), new Date(2026, 9, 18)],
  "Tháng trước": () => [new Date(2026, 8, 1), new Date(2026, 8, 30)],
};

/** Figma "Kinh doanh · Chọn khoảng thời gian" (2373:1751 / 2343:4772). */
export default function DateRange({ value, onApply, onClose, cta = "Xem báo cáo" }) {
  const [start, setStart] = useState(value?.[0] || null);
  const [end, setEnd] = useState(value?.[1] || null);
  const [preset, setPreset] = useState(null);
  const [month, setMonth] = useState(new Date((value?.[0] || TODAY).getFullYear(), (value?.[0] || TODAY).getMonth(), 1));
  const [dir, setDir] = useState(0);

  const pick = (d) => {
    setPreset(null);
    if (!start || end) { setStart(d); setEnd(null); }
    else if (d < start) { setEnd(start); setStart(d); }
    else setEnd(d);
  };
  const usePreset = (k) => { const [a, b] = PRESETS[k](); setPreset(k); setStart(a); setEnd(b); setDir(0); setMonth(new Date(a.getFullYear(), a.getMonth(), 1)); };
  const nav = (n) => { setDir(n); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)); };

  const first = (month.getDay() + 6) % 7; // Monday first
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const done = start && end;

  return (
    <>
      <SheetHeader title="Chọn khoảng thời gian" onClose={onClose} right={<CircleBtn icon="rotate" label="Đặt lại" onClick={() => { setStart(null); setEnd(null); setPreset(null); }} />} />
      <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[var(--sab)] pt-[8px]">
        <div className="flex gap-[8px]">
          {Object.keys(PRESETS).map((k) => <Chip key={k} tone="white" active={preset === k} onClick={() => usePreset(k)}><span className="font-semibold">{k}</span></Chip>)}
        </div>
        <div className="flex items-center gap-[8px]">
          {[start, end].map((d, i) => (
            <div key={i} className={`flex h-[40px] min-w-px flex-1 items-center rounded-[14px] bg-surface px-[12px] text-[14px]`}>
              {d ? <span className="font-semibold">{fmt(d)}</span> : <span className="text-ink-3">--/--/----</span>}
            </div>
          )).reduce((acc, el, i) => (i ? [...acc, <Icon key="sep" name="angle-right-small" size={20} />, el] : [el]), [])}
        </div>
        <div className="overflow-hidden rounded-[27px] bg-surface px-[16px] pb-[16px] pt-[12px]">
          <div className="flex h-[36px] items-center justify-between">
            <CircleBtn icon="angle-right-small" label="Tháng trước" className="bg-transparent rotate-180" size={32} onClick={() => nav(-1)} />
            <p className="text-[16px] font-semibold">Tháng {month.getMonth() + 1}, {month.getFullYear()}</p>
            <CircleBtn icon="angle-right-small" label="Tháng sau" className="bg-transparent" size={32} onClick={() => nav(1)} />
          </div>
          <div className="mt-[8px] grid grid-cols-7 text-center text-[12px] text-ink-2">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => <span key={d} className="py-[4px]">{d}</span>)}
          </div>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={month.toISOString()}
              custom={dir}
              initial={{ x: dir * 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: dir * -60, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-[4px] grid grid-cols-7 gap-y-[8px]"
            >
              {cells.map((d, i) => {
                if (!d) return <span key={i} />;
                const future = d > TODAY;
                const isS = same(d, start), isE = same(d, end);
                const inR = start && end && d > start && d < end;
                const col = (first + d.getDate() - 1) % 7;
                return (
                  <div key={i} className="relative flex h-[36px] items-center justify-center">
                    {(inR || (isS && end && !same(start, end)) || (isE && start && !same(start, end))) && (
                      <span className={`absolute inset-y-0 bg-brand-soft ${isS ? "left-1/2 right-0" : isE ? "left-0 right-1/2" : "inset-x-0"} ${inR && col === 0 ? "rounded-l-full" : ""} ${inR && col === 6 ? "rounded-r-full" : ""}`} />
                    )}
                    <motion.button
                      whileTap={future ? undefined : { scale: 0.85 }}
                      disabled={future}
                      onClick={() => pick(d)}
                      className={`relative flex size-[36px] items-center justify-center rounded-full text-[14px] transition-colors ${isS || isE ? "bg-brand font-semibold text-white" : same(d, TODAY) ? "font-semibold text-brand" : future ? "text-[#c7c7cc]" : "text-ink"}`}
                    >
                      {d.getDate()}
                    </motion.button>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        <Button className="w-full" disabled={!done} onClick={() => { onApply?.([start, end], preset); onClose(); }}>{cta}</Button>
      </div>
    </>
  );
}
export { fmt as fmtDate };
