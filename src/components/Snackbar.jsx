import { AnimatePresence, motion } from "framer-motion";
import { useNav } from "../lib/nav";
import { Icon } from "./Icon";

export default function Snackbar() {
  const { toast, hideToast } = useNav();
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[110px] z-[70] flex justify-center px-[16px]">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 500, damping: 34 }}
            onClick={hideToast}
            className="pointer-events-auto flex min-h-[48px] w-full items-center gap-[8px] rounded-[16px] bg-inverse/95 px-[16px] py-[12px] text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-[8px]"
          >
            {toast.icon !== false && <Icon name={toast.icon || "check20"} size={20} className={toast.tone === "error" ? "text-danger" : "text-success-2"} />}
            <p className="min-w-px flex-1 text-[14px] font-medium">{toast.text}</p>
            {toast.action && (
              <button onClick={(e) => { e.stopPropagation(); toast.onAction?.(); hideToast(); }} className="text-[14px] font-semibold text-brand-on-dark">
                {toast.action}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
