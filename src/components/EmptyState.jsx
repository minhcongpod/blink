import { motion } from "framer-motion";
import { Img } from "./Icon";

export default function EmptyState({ img, title, desc, action, onAction, className = "", actionClass = "bg-brand-soft text-[14px]" }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={`flex flex-col items-center justify-center gap-[16px] px-[16px] ${className}`}>
      {img && <Img name={img} className="size-[52px]" />}
      <div className="flex flex-col items-center gap-[4px] text-center text-[14px]">
        <p className="font-semibold">{title}</p>
        {desc && <p className="whitespace-pre-line text-ink-2">{desc}</p>}
      </div>
      {action && (
        <motion.button whileTap={{ scale: 0.96 }} onClick={onAction} className={`flex h-[40px] items-center rounded-full px-[20px] font-semibold text-brand ${actionClass}`}>
          {action}
        </motion.button>
      )}
    </motion.div>
  );
}
