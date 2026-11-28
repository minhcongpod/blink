import { motion, useDragControls } from "framer-motion";
import { Icon } from "./Icon";

export const sheetSpring = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 };

/**
 * Bottom sheet: backdrop fade + slide-up, drag grabber to dismiss, tap backdrop to close.
 * Mounted inside <AnimatePresence> by SheetHost.
 */
export default function BottomSheet({ onClose, children, className = "bg-subtle", maxH = "calc(100% - var(--sat) + 11px)", dismissible = true }) {
  const controls = useDragControls();
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <motion.div
        className="absolute inset-0 bg-black/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={() => dismissible && onClose()}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        className={`relative flex w-full flex-col overflow-hidden rounded-t-[27px] ${className}`}
        style={{ maxHeight: maxH }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={sheetSpring}
        drag={dismissible ? "y" : false}
        dragListener={false}
        dragControls={controls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
      >
        <div className="absolute left-1/2 top-0 z-10 h-[24px] w-[120px] -translate-x-1/2 cursor-grab touch-none active:cursor-grabbing" onPointerDown={(e) => controls.start(e)}>
          <div className="mx-auto mt-[8px] h-[5px] w-[36px] rounded-[3px] bg-[#bfbfbf]" />
        </div>
        {children}
      </motion.div>
    </div>
  );
}

/** Sheet header: close button (36px white circle) + centered 18 SemiBold title. */
export function SheetHeader({ title, onClose, right, closeIcon = "times", className = "", titleClass = "text-[18px]" }) {
  return (
    <div className={`relative flex w-full shrink-0 items-center justify-between px-[16px] pb-[8px] pt-[16px] ${className}`}>
      <CircleBtn icon={closeIcon} onClick={onClose} label="Đóng" />
      <p className={`pointer-events-none absolute inset-x-[64px] top-[27px] truncate text-center font-semibold ${titleClass}`}>{title}</p>
      {right || <span className="size-[36px]" />}
    </div>
  );
}

export function CircleBtn({ icon, onClick, label, className = "bg-surface", iconClass = "text-ink", size = 36 }) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      aria-label={label}
      onClick={onClick}
      className={`flex shrink-0 items-center justify-center rounded-full outline-none transition-colors ${className}`}
      style={{ width: size, height: size }}
    >
      <Icon name={icon} size={24} className={iconClass} />
    </motion.button>
  );
}
