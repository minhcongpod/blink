import { motion } from "framer-motion";
import { Img } from "./Icon";

/**
 * Per-screen status-bar spacer: keeps each design's top height (44 / 49 / 62),
 * the visible clock & icons are rendered once by <FixedStatusBar/> so they never scroll.
 */
export default function StatusBar({ className = "" }) {
  return <div aria-hidden className={`sb h-[49px] w-full shrink-0 ${className}`} />;
}

/** iOS status bar pinned to the top of the phone; frosted backdrop fades in once content scrolls under it. */
export function FixedStatusBar({ scrolled, dark }) {
  return (
    <div className="fsb pointer-events-none absolute inset-x-0 top-0 z-[55] h-[47px]">
      <motion.div
        className="absolute inset-0 bg-white/75 backdrop-blur-[14px]"
        initial={false}
        animate={{ opacity: scrolled && !dark ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
      <div className={`relative flex h-full w-full items-center justify-between px-[25px] pt-[2px] transition-[filter] duration-300 ${dark ? "invert" : ""}`}>
        <Img name="status-time" className="h-[21px] w-[54px]" />
        <Img name="status-right" className="h-[12px] w-[70.4px]" />
      </div>
    </div>
  );
}
