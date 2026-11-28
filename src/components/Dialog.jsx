import { motion } from "framer-motion";
import { useState } from "react";
import { Spinner } from "./Button";

/** Centered alert dialog: dark overlay fade + card spring-in. Tap outside to dismiss. */
export default function Dialog({ onClose, children, px = "px-[24px]" }) {
  return (
    <div className={`absolute inset-0 z-50 flex items-center justify-center ${px}`}>
      <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <motion.div
        role="alertdialog"
        className="relative flex min-w-px max-w-[400px] flex-1 flex-col items-center gap-[16px] rounded-[27px] bg-surface p-[16px] drop-shadow-[0px_4px_14px_rgba(41,10,92,0.12)]"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 520, damping: 34 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Figma "Đóng phòng / Đóng Tầng" alert. */
export function ConfirmDialog({ title, desc, confirm = "Xác nhận", cancel = "Giữ nguyên", tone = "danger", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const ok = () => { setBusy(true); setTimeout(() => { onConfirm?.(); onClose(); }, 450); };
  return (
    <>
      <div className="flex w-full flex-col items-center gap-[8px] px-[8px] text-center">
        <p className="text-[18px] font-semibold">{title}</p>
        {desc && <p className="w-full text-[14px]">{desc}</p>}
      </div>
      <div className="flex w-full flex-col gap-[8px]">
        <motion.button whileTap={{ scale: 0.97 }} onClick={ok} disabled={busy}
          className={`flex h-[44px] w-full items-center justify-center rounded-[20px] px-[16px] text-[14px] font-semibold text-white ${tone === "danger" ? "bg-danger" : "bg-brand"}`}>
          {busy ? <Spinner className="size-[18px]" /> : confirm}
        </motion.button>
        <motion.button whileTap={{ scale: 0.97 }} onClick={onClose} className="flex h-[44px] w-full items-center justify-center rounded-[20px] bg-subtle px-[12px] text-[14px] font-semibold">
          {cancel}
        </motion.button>
      </div>
    </>
  );
}
