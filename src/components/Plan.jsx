import { motion } from "framer-motion";
import { Img } from "./Icon";
import { useTick } from "../lib/useTick";

/** Service plans (Figma "Plan / Basic | Pro | Pro Max | Pro Ultra | Pro Ultra +"). */
export const PLANS = [
  {
    id: "basic", dark: "#626f82", grad: "linear-gradient(90deg, rgba(98,111,130,0.6), #626f82)", name: "Basic", price: 0, color: "#626f82", desc: "Gói 0 đồng cho nhà hàng nhỏ",
    bg: "linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(130,140,156,0.19) 60%, rgba(98,111,130,0.28) 100%), #fff",
    glass: 163.54, centerPattern: true, features: [["Tối đa ", "5", " nhân sự"]], check: "pl-check-basic",
  },
  {
    id: "pro", dark: "#0958d9", grad: "linear-gradient(90deg, rgba(22,119,255,0.6), #0958d9)", name: "Pro", price: 5000000, color: "#0088ff", desc: "Dành cho nhà hàng đơn lẻ",
    bg: "linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(45,122,236,0.19) 50%, rgba(9,88,217,0.28) 100%), #fff",
    glass: 158, features: [["Tối đa ", "10", " nhân sự"], "Tặng kèm phần mềm Max360", "Kết nối kho Max360"],
  },
  {
    id: "max", dark: "#6400b7", grad: "linear-gradient(90deg, #b96eff, #6400b7)", name: "Pro Max", price: 10000000, color: "#8c00ff", desc: "Dành cho nhà hàng đông khách", recommended: true,
    bg: "linear-gradient(90deg, rgba(161,46,255,0.1) 0%, rgba(100,0,183,0.28) 100%), #fff",
    glass: 156.05, features: [["Tối đa ", "30", " nhân sự"], "Tặng kèm phần mềm Max360", "Kết nối kho Max360"],
  },
  {
    id: "ultra", dark: "#dc3b7b", grad: "linear-gradient(90deg, rgba(239,34,123,0.6), #dc3b7b)", name: "Pro Ultra", price: 20000000, color: "#ef227b", desc: "Dành cho cơ sở lớn",
    bg: "linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(236,147,182,0.1) 50%, rgba(220,59,123,0.28) 100%), #fff",
    glass: 156.45, features: [["Tối đa ", "99", " nhân sự"], "Tặng kèm phần mềm Max360", "Kết nối kho Max360"],
  },
  {
    id: "ultraplus", dark: "#e18700", grad: "linear-gradient(90deg, rgba(255,176,32,0.8), #e18700)", name: "Pro Ultra +", price: 20000000, color: "#e59400", desc: "Dành cho chuỗi và cơ sở quy mô lớn",
    bg: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(253,210,130,0.1) 50%, rgba(225,135,0,0.28) 100%), #fff",
    glass: 153.88, features: ["Không giới hạn nhân sự", "Từ nhân sự thứ 100: 99.000đ/người/tháng", "Tặng kèm phần mềm Max360", "Kết nối kho Max360"],
  },
];
export const planById = (id) => PLANS.find((p) => p.id === id) || PLANS[0];
export const vnd = (n) => `${n.toLocaleString("vi-VN").replace(/,/g, ".")}đ`;

/** Plan bg (gradient + white) as padding-box layers so a gradient border can sit underneath. */
export const planFill = (p) => p.bg.replace(/, #fff$/, "").concat(" padding-box, linear-gradient(#fff, #fff) padding-box");

const FLUTE_OP = [0.15, 0.24, 0.34, 0.43, 0.52, 0.61, 0.71, 0.8, 0.89, 0.98, 1, 1, 1, 1, 1, 1, 1, 1];

/** Radio (28 hit / 23.33 ring) tinted with the plan colour. */
function PlanRadio({ on, color }) {
  return (
    <span className="flex size-[28px] shrink-0 items-center justify-center">
      <span className="relative flex size-[23.333px] items-center justify-center rounded-full border transition-colors duration-200"
        style={{ borderColor: on ? color : color === "#8c00ff" ? "#c183ff" : color, background: on ? color : "#fff" }}>
        <motion.span initial={false} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 26 }}
          className="size-[11.667px] rounded-full bg-white" />
      </span>
    </span>
  );
}

/** Glass plan card with Blink pattern + vertical flutes. */
export function PlanCard({ plan: p, selected, onSelect, yearly, current, badge, hideRadio }) {
  const price = yearly ? p.price / 2 : p.price;
  return (
    <motion.button whileTap={{ scale: 0.985 }} onClick={onSelect} aria-pressed={selected}
      className={`relative flex w-full shrink-0 flex-col items-start gap-[16px] overflow-clip rounded-[27px] border-solid pb-[12px] pl-[20px] pr-[12px] pt-[12px] text-left shadow-card transition-[border-width] duration-150 ${selected ? "border-2 border-transparent" : "border border-white"}`}
      style={{ background: selected ? `${planFill(p)}, ${p.grad} border-box` : p.bg }}>
      {/* decor layer clipped with clip-path: overflow + radius không cắt được backdrop-blur trên Chrome/Safari */}
      <span className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 round ${selected ? 25 : 26}px)` }}>
        <Img name={`pl-pat-${p.id}`} className={`absolute right-[-2.5px] size-[206.437px] ${p.centerPattern ? "top-1/2 -translate-y-1/2" : "bottom-[-2.5px]"}`} />
        <span className="absolute inset-0" style={{ backgroundImage: `linear-gradient(${p.glass}deg, rgba(255,255,255,0.35) 14.286%, rgba(255,255,255,0.1) 85.714%)` }} />
        <span className="absolute inset-y-0 right-0 flex">
          {FLUTE_OP.map((o, i) => (
            <span key={i} className="h-full w-[19.854px] bg-gradient-to-r from-[rgba(255,255,255,0.45)] via-[rgba(255,255,255,0.05)] to-[rgba(255,255,255,0.3)] backdrop-blur-[2.5px]" style={{ opacity: o }} />
          ))}
        </span>
      </span>
      <span className={`relative flex w-full flex-col items-start ${p.id === "basic" ? "gap-[4px]" : "gap-[2px]"}`}>
        <span className="flex w-full items-center gap-[8px]">
          <span className="flex min-w-px flex-1 items-center gap-[8px]">
            <Img name={`pl-ic-${p.id}`} className="size-[24px]" />
            <span className="min-w-px flex-1 text-[14px] font-semibold uppercase [font-stretch:100%]">{p.name}</span>
            {current ? (
              <span className="flex h-[20px] shrink-0 items-center justify-center rounded-full bg-surface px-[12px] text-[12px] font-semibold">Gói hiện tại</span>
            ) : p.recommended ? (
              <span className="flex h-[20px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#b96eff] to-[#6400b7] px-[12px] text-[12px] font-semibold text-white">Khuyên dùng</span>
            ) : badge}
          </span>
          {!hideRadio && <PlanRadio on={selected} color={p.color} />}
        </span>
        <span className="flex items-center gap-[4px] whitespace-nowrap">
          <motion.span key={`${p.id}${yearly}`} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-[20px] font-semibold" style={{ color: p.price === 0 ? p.color : p.color }}>{vnd(price)}</motion.span>
          {p.price > 0 && <span className="text-[12px] text-ink-2">/ Tháng</span>}
        </span>
        {p.price > 0 && !yearly && <span className="whitespace-nowrap text-[12px]" style={{ color: p.color }}>Mua theo năm chỉ {vnd(p.price / 2)}/tháng</span>}
        <span className="whitespace-nowrap text-[12px] text-ink-2">{p.desc}</span>
      </span>
      <span className="relative flex w-full flex-col items-start gap-[6px]">
        {p.features.map((f, i) => (
          <span key={i} className={`flex w-full gap-[6px] ${p.id === "basic" ? "items-center" : "items-start"}`}>
            {p.id === "basic" ? <Img name="pl-check-basic" className="size-[20px]" /> : <span className="flex h-[20px] items-center"><Img name="pl-check" className="size-[16px]" /></span>}
            <span className="min-w-px flex-1 text-[14px] leading-[20px]">
              {Array.isArray(f) ? <>{f[0]}<b className="font-semibold">{f[1]}</b>{f[2]}</> : f}
            </span>
          </span>
        ))}
      </span>
    </motion.button>
  );
}

/** "Theo tháng | Theo năm -50%" brand toggle (h36). */
export function BillingToggle({ yearly, onChange }) {
  const opts = [[false, "Theo tháng"], [true, "Theo năm"]];
  return (
    <div className="flex h-[36px] w-full shrink-0 items-start gap-[4px] overflow-clip rounded-full bg-subtle p-[2px]">
      {opts.map(([v, l]) => {
        const on = v === yearly;
        return (
          <button key={l} onClick={() => onChange(v)} className="relative flex h-full min-w-px flex-1 items-center justify-center gap-[8px] rounded-full px-[12px]">
            {on && <motion.span layoutId="billing-pill" transition={{ type: "spring", stiffness: 520, damping: 38 }} className="absolute inset-0 rounded-full bg-brand" />}
            <span className={`relative whitespace-nowrap text-[14px] font-semibold transition-colors ${on ? "text-white" : "text-ink"}`}>{l}</span>
            {v && <span className="relative flex h-[18px] items-center rounded-[59px] bg-surface px-[6px] text-[11px] font-semibold text-brand">-50%</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Live promo countdown ("07 ngày 01:43:18"). */
const PROMO_END = Date.now() + ((7 * 24 + 1) * 3600 + 43 * 60 + 18) * 1000;
export function PromoLine() {
  useTick();
  const s = Math.max(0, Math.floor((PROMO_END - Date.now()) / 1000));
  const p = (n) => String(n).padStart(2, "0");
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return (
    <p className="w-full text-center text-[14px]">
      Ưu đãi giảm 50% khi mua gói năm, kết thúc sau<br />
      <span className="font-medium text-brand">{p(d)} ngày {p(h)}:{p(m)}:{p(s % 60)}</span>
    </p>
  );
}
