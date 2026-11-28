import { motion } from "framer-motion";
import { Icon, Img } from "./Icon";
import { a, has } from "../lib/assets";

const TABS = [
  { k: "home", label: "Trang chủ" },
  { k: "orders", label: "Đơn hàng" },
  null, // FAB gap
  { k: "business", label: "Thống kê" },
  { k: "account", label: "Tài khoản" },
];

function TabItem({ t, active, onClick }) {
  const on = has(`tab-${t.k}-on`) && a(`tab-${t.k}-on`);
  const off = has(`tab-${t.k}`);
  return (
    <button onClick={onClick} className="group relative flex min-w-px flex-1 flex-col items-center justify-end gap-[4px] outline-none">
      <motion.span whileTap={{ scale: 0.86 }} className="relative size-[24px]">
        {active && on ? <img src={on} alt="" className="size-[24px]" /> : <Icon name={off ? `tab-${t.k}` : `tab-${t.k}-on`} className={active ? "text-brand" : "text-ink"} />}
      </motion.span>
      <span className={`whitespace-nowrap text-center text-[11px] font-semibold transition-colors duration-200 ${active ? "text-brand" : "text-ink"}`}>{t.label}</span>
    </button>
  );
}

/** Figma "BottomBar" 390x100 – fade white bg, curved bar with notch + center FAB. */
export default function BottomBar({ tab, onTab, onFab }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-b from-white/0 to-white to-50%" style={{ height: "calc(70px + var(--sab))" }}>
      <div className="absolute inset-[17px_0_-1.13px_0]">
        <div className="absolute inset-[-23.75%_-4.62%_-19.02%_-4.62%]"><Img name="barcurve" className="size-full" /></div>
      </div>
      <div className="pointer-events-auto absolute left-0 top-[17px] flex h-[80px] w-full items-start justify-center gap-[8px] px-[16px] pt-[11px]">
        {TABS.map((t, i) =>
          t ? <TabItem key={t.k} t={t} active={tab === t.k} onClick={() => onTab(t.k)} /> : <div key={i} className="h-[41px] w-[95.2px] shrink-0" />
        )}
      </div>
      <motion.button
        aria-label="Đặt phòng nhanh"
        onClick={onFab}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.03 }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
        className="pointer-events-auto absolute left-1/2 top-0 size-[72px] -translate-x-1/2 rounded-full outline-none"
      >
        {/* drawn with CSS + inline SVG (an <img> SVG with filters is rasterised blurry on iOS Safari) */}
        <span className="absolute inset-0 rounded-full shadow-[0_4.5px_9px_rgba(140,0,255,0.24),inset_0_-3.33px_6.7px_rgba(255,255,255,0.65)]"
          style={{ background: "radial-gradient(circle 37px at 48.5% 48.8%, #a536ff 0%, #8c00ff 100%)" }} />
        <svg viewBox="9 4.5 72 72" className="absolute inset-0 size-full" style={{ filter: "drop-shadow(0 0 1.15px rgba(255,255,255,0.6)) drop-shadow(0 0 6.2px rgba(255,255,255,0.25))" }} aria-hidden>
          <path fill="#fff" d="M56.1941 36.9315C54.7973 35.6598 53.0693 34.7494 51.1253 34.3737C50.1605 29.5327 45.9846 25.9778 41.0166 25.8767C35.415 25.7755 30.5046 30.2264 30.375 35.9055V49.2291C30.375 52.4661 33.2982 55.125 36.4806 55.125H49.3829C51.9605 55.125 54.2933 54.0701 56.1221 52.4516C60.7733 48.3042 60.7877 41.1222 56.1941 36.9315ZM49.4694 50.9054L36.423 50.9343C35.4438 50.9343 34.5222 49.9661 34.5222 48.9979L34.551 36.0356C34.551 32.683 37.5462 30.0385 40.8438 30.053C43.6086 30.0674 45.9558 31.8738 46.8198 34.446C42.111 35.5587 38.7846 39.6627 38.6694 44.417C38.6406 45.6742 39.447 46.7002 40.6566 46.7725C41.9094 46.8303 42.8598 45.8476 42.8598 44.576C42.8742 41.2956 45.5238 38.55 48.807 38.3766C52.1189 38.2032 55.0421 40.6598 55.4021 44.0268C55.7765 47.5528 53.0405 50.8187 49.4694 50.9054Z" />
        </svg>
      </motion.button>
    </div>
  );
}
