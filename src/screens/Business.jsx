import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import StatusBar from "../components/StatusBar";
import { CircleBtn } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { useNav } from "../lib/nav";
import { fmtDate } from "./sheets/DateRange";

const PERIODS = ["Hôm nay", "7 ngày", "30 ngày", "Tháng này"];
const DATA = {
  "Hôm nay": { label: "Doanh thu hôm nay", v: "18.500.000 đ", bars: [45, 20, 25, 33, 38, 55, 68], k: ["8", "16 giờ", "330.000 đ"] },
  "7 ngày": { label: "Doanh thu 7 ngày", v: "96.200.000 đ", bars: [40, 52, 30, 61, 45, 68, 58], k: ["46", "92 giờ", "1.920.000 đ"] },
  "30 ngày": { label: "Doanh thu 30 ngày", v: "412.000.000 đ", bars: [38, 46, 55, 50, 62, 58, 68], k: ["198", "380 giờ", "8.240.000 đ"] },
  "Tháng này": { label: "Doanh thu tháng này", v: "286.500.000 đ", bars: [30, 42, 48, 55, 50, 60, 68], k: ["131", "262 giờ", "5.730.000 đ"] },
  custom: { label: "Doanh thu", v: "1.120.000.000 đ", bars: [50, 35, 44, 58, 40, 62, 68], k: ["540", "1.040 giờ", "22.400.000 đ"] },
};
const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const MIX = [
  ["Tiền giờ", "11.100.000 đ", "60%", "bg-brand", 194],
  ["Tiền hàng", "4.625.000 đ", "25%", "bg-brand-on-dark", 81],
  ["Dịch vụ", "1.850.000 đ", "10%", "bg-brand-tint", 32],
  ["Phụ thu khác", "925.000 đ", "5%", "bg-brand-soft", 16],
];
const ROOMS = [
  ["Luxury 2", "5.200.000 đ", "2 đơn", "biz-r1", "bg-brand", "text-brand", 100],
  ["Luxury 6", "4.300.000 đ", "2 đơn", "biz-r2", "bg-live", "text-live", 83.05],
  ["VIP 03", "3.100.000 đ", "1 đơn", "biz-r3", "bg-[#ff8d28]", "text-[#ff8d28]", 60.17],
  ["Luxury 1", "2.600.000 đ", "1 đơn", "biz-r4", "bg-brand-on-dark", "text-ink", 50],
  ["Luxury 3", "2.000.000 đ", "1 đơn", "biz-r5", "bg-brand-on-dark", "text-ink", 38.14],
  ["VIP 01", "1.600.000 đ", "1 đơn", "biz-r1", "bg-brand-on-dark", "text-ink", 30.7],
  ["VIP 02", "1.200.000 đ", "1 đơn", "biz-r2", "bg-brand-on-dark", "text-ink", 23],
];
const PEOPLE = [
  ["Nguyễn Văn Anh", "4 đơn", "150.000 đ", null],
  ["Trần Thu Hà", "3 đơn", "110.000 đ", "TH"],
  ["Lê Minh", "1 đơn", "70.000 đ", "LM"],
  ["Phạm Quỳnh", "1 đơn", "50.000 đ", "PQ"],
];

function Rank({ i }) {
  if (i === 0) return <span className="flex size-[24px] shrink-0 items-center justify-center overflow-clip rounded-[8px] bg-brand"><Img name="trophy" className="size-[16px]" /></span>;
  const c = i === 1 ? "bg-live text-white" : i === 2 ? "bg-[#ff8d28] text-white" : "bg-surface text-ink shadow-[0_0_1px_rgba(12,26,75,0.24),0_2.8px_5.3px_rgba(50,50,71,0.05)]";
  return <span className={`flex size-[24px] shrink-0 items-center justify-center rounded-[8px] text-[12px] font-semibold ${c}`}>{i + 1}</span>;
}

function Section({ title, children, more, onMore }) {
  return (
    <div className="flex w-full flex-col items-start gap-[16px] overflow-clip rounded-[20px] bg-surface p-[16px]">
      <p className="text-[12px] font-semibold uppercase">{title}</p>
      {children}
      {more && <button onClick={onMore} className="flex h-[24px] w-full items-center justify-center text-[12px] font-semibold text-brand active:opacity-60">{more}</button>}
    </div>
  );
}

/** Figma "Kinh doanh" (2341:1144). */
export default function Business() {
  const { openSheet, showToast } = useNav();
  const [period, setPeriod] = useState(null);
  const [range, setRange] = useState([new Date(2026, 6, 25), new Date(2026, 9, 22)]);
  const [moreRooms, setMoreRooms] = useState(false);
  const [morePeople, setMorePeople] = useState(false);
  const d = DATA[range ? "custom" : period || "Hôm nay"];
  const openRange = () => openSheet("date-range", { value: range, onApply: (r) => { setRange(r); setPeriod(null); } });

  return (
    <div className="relative min-h-full w-full pb-[110px]" style={{ backgroundImage: "linear-gradient(122.5deg, rgb(239,220,254) 1.95%, rgb(249,248,255) 66%)" }}>
      <StatusBar className="!h-[44px]" />
      <div className="flex h-[52px] w-full items-center justify-between px-[16px] py-[4px]">
        <div className="flex flex-col items-start gap-[2px]">
          <p className="whitespace-nowrap text-[20px] font-semibold">Thống kê</p>
          <button onClick={() => openSheet("branches")} className="flex items-center gap-[8px] active:opacity-60">
            <span className="whitespace-nowrap text-[14px]">Nhà hàng Blink · Quận 1</span>
            <Img name="caret-down-brand" className="size-[20px]" />
          </button>
        </div>
        <div className="flex items-start gap-[8px]">
          <CircleBtn icon="calendar" iconClass="text-brand" label="Chọn thời gian" onClick={openRange} />
          <CircleBtn icon="download24" iconClass="text-brand" label="Xuất báo cáo" onClick={() => showToast("Đã xuất báo cáo Excel")} />
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-[12px] px-[16px] pb-[24px] pt-[8px]">
        <div className="relative flex w-full items-start gap-[4px] rounded-full border border-brand-tint bg-surface p-[4px]">
          {PERIODS.map((p) => {
            const on = !range && (period || "Hôm nay") === p;
            return (
              <button key={p} onClick={() => { setPeriod(p); setRange(null); }} className="relative flex min-w-px flex-1 items-center justify-center rounded-full py-[6px] outline-none">
                {on && <motion.span layoutId="biz-period" transition={{ type: "spring", stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-full bg-brand" />}
                <span className={`relative whitespace-nowrap text-[12px] font-semibold transition-colors ${on ? "text-white" : "text-ink"}`}>{p}</span>
              </button>
            );
          })}
        </div>
        <AnimatePresence initial={false}>
          {range && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 40, opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="w-full overflow-hidden">
              <div className="flex h-[40px] w-full items-center gap-[6px] rounded-[20px] border border-brand bg-surface px-[12px] drop-shadow-[0_4px_2px_rgba(147,34,239,0.06)]">
                <button onClick={openRange} className="flex min-w-px flex-1 items-center gap-[6px] text-left">
                  <Icon name="calendar" size={24} className="text-brand" />
                  <span className="min-w-px flex-1 text-[12px] font-semibold">{fmtDate(range[0]).replace(/^0/, "").replace("/0", "/")} - {fmtDate(range[1]).replace(/^0/, "")}</span>
                </button>
                <button aria-label="Xoá khoảng thời gian" onClick={() => { setRange(null); setPeriod("Hôm nay"); }} className="active:scale-90"><Icon name="times" size={24} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex w-full flex-col items-start gap-[8px] overflow-clip rounded-[20px] bg-gradient-to-b from-[#a43df8] to-[#8000e8] p-[16px] shadow-[0_8px_24px_rgba(140,0,255,0.25)]">
          <div className="flex w-full flex-col items-start gap-[4px] whitespace-nowrap font-semibold">
            <p className="text-[12px] text-brand-tint">{d.label}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={d.v} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="text-[20px] text-white">{d.v}</motion.p>
            </AnimatePresence>
          </div>
          <div className="flex h-[88px] w-full items-end gap-[8px]">
            {d.bars.map((h, i) => (
              <div key={i} className="flex min-w-px flex-1 flex-col items-center gap-[4px]">
                <motion.div initial={false} animate={{ height: h }} transition={{ type: "spring", stiffness: 260, damping: 26, delay: i * 0.02 }} className={`w-full rounded-[6px] ${i === 6 ? "bg-white" : "bg-white/10"}`} />
                <p className={`whitespace-nowrap text-[11px] font-medium ${i === 6 ? "text-white" : "text-brand-tint"}`}>{DAYS[i]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex w-full items-start gap-[8px]">
          {[["receipt", "Đơn hoàn tất"], ["clock", "Giờ hoạt động"], ["badge-dollar", "Hoa hồng"]].map(([ic, l], i) => (
            <div key={l} className="flex min-w-px flex-1 flex-col items-start gap-[8px] rounded-[20px] border border-brand-soft bg-surface p-[16px]">
              <Icon name={ic} size={24} className="text-brand" />
              <div className="flex w-full flex-col items-start gap-[2px] whitespace-nowrap">
                <p className="text-[12px] text-ink-2">{l}</p>
                <p className="text-[14px] font-semibold">{d.k[i]}</p>
              </div>
            </div>
          ))}
        </div>

        <Section title="Cơ cấu doanh thu">
          <div className="flex h-[12px] w-full items-start overflow-clip rounded-full">
            {MIX.map(([, , , c, w], i) => <motion.div key={i} initial={{ width: 0 }} animate={{ width: w }} transition={{ duration: 0.6, delay: i * 0.08, ease: [0.32, 0.72, 0, 1] }} className={`h-[12px] shrink-0 ${c}`} />)}
          </div>
          {MIX.map(([l, v, p, c], i) => (
            <div key={l} className="flex w-full items-center gap-[8px]">
              <span className={`shrink-0 rounded-full ${c} ${i < 2 ? "size-[8px]" : "size-[10px]"}`} />
              <p className="min-w-px flex-1 text-[12px]">{l}</p>
              <p className="whitespace-nowrap text-[12px] font-semibold">{v}</p>
              <p className="whitespace-nowrap text-right text-[11px] font-medium text-brand">· {p}</p>
            </div>
          ))}
        </Section>

        <Section title="Top phòng doanh thu" more={moreRooms ? "Thu gọn" : "Xem thêm"} onMore={() => setMoreRooms((v) => !v)}>
          <div className="flex w-full flex-col items-start gap-[16px]">
            <AnimatePresence initial={false}>
              {ROOMS.slice(0, moreRooms ? 7 : 5).map(([n, v, c, img, bar, txt, pct], i) => (
                <motion.div key={n} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex w-full items-center gap-[12px]">
                  <Rank i={i} />
                  <div className="relative size-[40px] shrink-0 overflow-hidden rounded-[10px] border border-brand-soft"><Img name={img} className="absolute inset-0 size-full object-cover" /></div>
                  <div className="flex min-w-px flex-1 flex-col justify-center gap-[4px]">
                    <div className="flex w-full items-center justify-between overflow-clip whitespace-nowrap text-[12px] font-semibold">
                      <p className="min-w-px flex-1 truncate uppercase">{n}</p>
                      <p className={txt}>{v}</p>
                    </div>
                    <div className="relative h-[4px] w-full overflow-clip rounded-full bg-brand-soft">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.32, 0.72, 0, 1] }} className={`absolute left-0 top-0 h-[4px] rounded-full ${bar}`} />
                    </div>
                    <p className="truncate text-[11px] font-medium text-ink-2">{c}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </Section>

        <Section title="Top hoa hồng">
          <div className="flex w-full flex-col items-start gap-[12px]">
            <AnimatePresence initial={false}>
              {PEOPLE.slice(0, morePeople ? 4 : 3).map(([n, c, v, ini], i) => (
                <motion.div key={n} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex w-full flex-col gap-[12px]">
                  {i > 0 && <div className="h-px w-full bg-brand-soft" />}
                  <div className="flex w-full items-center gap-[12px]">
                    <Rank i={i} />
                    {ini ? (
                      <span className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12px] font-semibold text-brand">{ini}</span>
                    ) : (
                      <span className="relative size-[36px] shrink-0 overflow-hidden rounded-full border border-brand-soft">
                        <Img name="biz-av-bg" className="absolute inset-0 size-full rounded-full object-cover" />
                        <Img name="biz-av" className="absolute left-[-33%] top-[-59.18%] h-[358.41%] w-[166%]" />
                      </span>
                    )}
                    <div className="flex min-w-px flex-1 flex-col justify-center gap-[2px] whitespace-nowrap">
                      <p className="truncate text-[12px] font-semibold">{n}</p>
                      <p className="truncate text-[11px] font-medium text-ink-2">{c}</p>
                    </div>
                    <p className="whitespace-nowrap text-[12px] font-semibold">{v}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <button onClick={() => setMorePeople((v) => !v)} className="flex h-[24px] w-full items-center justify-center text-[12px] font-semibold text-brand active:opacity-60">{morePeople ? "Thu gọn" : "Xem thêm"}</button>
          </div>
        </Section>
      </div>
    </div>
  );
}
