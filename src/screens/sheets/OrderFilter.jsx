import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { SheetHeader, CircleBtn } from "../../components/BottomSheet";
import { Card, Chip, TagPicker } from "../../components/Form";
import { Icon } from "../../components/Icon";
import Button from "../../components/Button";
import { EMPTY_FILTER } from "../Orders";

const RANGES = [
  { k: "today", label: "Hôm nay", text: "22/10/2026" },
  { k: "yesterday", label: "Hôm qua", text: "21/10/2026" },
  { k: "24/10", label: "24/10/2026", text: "24/10/2026" },
  { k: "10-11", label: "10/10 - 11/10", text: "10/10/2026 - 11/10/2026" },
];
const STATUSES = [
  { k: "all", label: "Tất cả" },
  { k: "pending", label: "Chờ xác nhận" },
  { k: "booked", label: "Đã đặt" },
  { k: "live", label: "Đang hoạt động" },
  { k: "done", label: "Hoàn tất" },
  { k: "cancelled", label: "Đã hủy" },
];

/** Figma "Bộ lọc đơn" (2982:9709 / 2982:9740). */
export default function OrderFilter({ value, onApply, onClose }) {
  const [f, setF] = useState(value || EMPTY_FILTER);
  const [openRange, setOpenRange] = useState(false);
  const range = RANGES.find((r) => r.k === f.range);
  const dirty = f.range || f.status || f.tag !== "none";
  return (
    <>
      <SheetHeader
        title="Bộ lọc đơn"
        onClose={onClose}
        right={
          <motion.div whileTap={{ rotate: -180 }} transition={{ duration: 0.3 }}>
            <CircleBtn icon="rotate" label="Đặt lại" onClick={() => setF(EMPTY_FILTER)} />
          </motion.div>
        }
      />
      <div className="no-scrollbar flex w-full flex-col gap-[8px] overflow-y-auto px-[16px] pb-[var(--sab)]">
        <div className="w-full rounded-[27px] bg-surface">
          <button onClick={() => setOpenRange((v) => !v)} className="flex h-[48px] w-full items-center gap-[8px] px-[16px] outline-none">
            <span className="min-w-px flex-1 text-left text-[14px]">Thời gian</span>
            <span className={`whitespace-nowrap text-[14px] font-medium ${range ? "text-ink" : "text-[#bfbfbf]"}`}>{range ? range.text : "Vui lòng chọn"}</span>
            <Icon name="calendar" size={20} className="text-brand" />
          </button>
          <AnimatePresence initial={false}>
            {openRange && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }} className="overflow-hidden">
                <div className="flex flex-wrap gap-[8px] px-[16px] pb-[16px]">
                  {RANGES.map((r) => (
                    <Chip key={r.k} active={f.range === r.k} onClick={() => { setF((x) => ({ ...x, range: x.range === r.k ? null : r.k })); setOpenRange(false); }}>{r.label}</Chip>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Card gap="gap-[8px]">
          <p className="text-[16px] font-semibold">Trạng thái</p>
          <div className="flex w-full flex-wrap gap-[8px]">
            {STATUSES.map((s) => <Chip key={s.k} active={f.status === s.k} onClick={() => setF((x) => ({ ...x, status: s.k }))}>{s.label}</Chip>)}
          </div>
        </Card>
        <Card gap="gap-[8px]">
          <p className="text-[16px] font-semibold">Loại đơn</p>
          <TagPicker value={f.tag} onChange={(tag) => setF((x) => ({ ...x, tag }))} />
        </Card>
        <Button className="w-full" onClick={() => { onApply(f); onClose(); }}>Áp dụng</Button>
      </div>
    </>
  );
}
