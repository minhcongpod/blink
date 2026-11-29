import { AnimatePresence, motion } from "framer-motion";
import { BellBadge } from "./Notifications";
import { useMemo, useState } from "react";
import StatusBar from "../components/StatusBar";
import { Icon, Img } from "../components/Icon";
import { Segmented, UnderlineTabs } from "../components/Tabs";
import RoomCard from "../components/RoomCard";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";
import { useNav } from "../lib/nav";
import { a } from "../lib/assets";

const PLAN_BG =
  "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 358 167' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.9'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(39.578 6.2254 -2.904 18.462 289.4 -45.554)'><stop stop-color='rgba(140,0,255,1)' offset='0'/><stop stop-color='rgba(147,16,255,1)' offset='0.0375'/><stop stop-color='rgba(153,33,255,1)' offset='0.075'/><stop stop-color='rgba(167,66,255,1)' offset='0.15'/><stop stop-color='rgba(180,98,255,1)' offset='0.225'/><stop stop-color='rgba(193,131,255,1)' offset='0.3'/><stop stop-color='rgba(219,183,255,1)' offset='0.55658'/><stop stop-color='rgba(245,234,255,1)' offset='0.81316'/><stop stop-color='rgba(255,255,255,1)' offset='1'/></radialGradient></defs></svg>\"), linear-gradient(66deg, rgb(189,134,235) 0%, rgb(215,176,247) 15.21%, rgb(255,255,255) 59.08%, rgb(255,255,255) 85.22%, rgb(227,203,248) 99.26%)";

const REVENUE = {
  day: { v: "10.000.000đ", d: "10%", cmp: "so với hôm qua" },
  month: { v: "286.500.000đ", d: "8%", cmp: "so với tháng trước" },
  year: { v: "3.120.000.000đ", d: "12%", cmp: "so với năm trước" },
};

export function HomeHeader({ onStore }) {
  const { push, openSheet } = useNav();
  return (
    <div className="relative flex w-full flex-col items-start pb-[16px]">
      <div className="absolute left-0 top-0 h-[297.6px] w-full overflow-hidden">
        <Img name="home-hero" className="absolute left-[-28.46%] top-[-0.35%] h-full w-[128.24%]" />
      </div>
      <StatusBar />
      <div className="relative flex h-[52px] w-full items-center px-[16px] py-[8px]">
        <div className="flex w-full items-center gap-[16px]">
          <button onClick={onStore || (() => openSheet("branches"))} className="flex min-w-px flex-1 items-center gap-[8px] text-left outline-none active:opacity-70">
            <span className="relative size-[32px] shrink-0 overflow-hidden rounded-full border-[1.5px] border-white">
              <Img name="avatar-mic" className="absolute inset-0 size-full rounded-full object-cover" />
            </span>
            <span className="flex min-w-px flex-1 items-center gap-[4px] overflow-clip">
              <span className="flex h-[17px] shrink-0 items-center justify-center gap-[4px] overflow-clip rounded-full bg-gradient-to-r from-[#6d28d9] to-[#9b5cf6] px-[6px]">
                <Img name="premium" className="size-[12px]" />
                <span className="whitespace-nowrap text-[9px] font-bold text-white">PRO MAX</span>
              </span>
              <span className="min-w-px flex-1 truncate text-[14px] font-semibold">Nhà hàng Blink Sài Gòn</span>
              <Icon name="angle-right-small" size={20} />
            </span>
          </button>
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => push("notifications")} aria-label="Thông báo" className="relative flex size-[32px] shrink-0 items-center justify-center rounded-full bg-white p-[8px]">
            <Img name="bell" className="size-[20px]" />
            <BellBadge />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function PlanCard({ empty }) {
  const [range, setRange] = useState("day");
  const { setTab } = useNav();
  const r = REVENUE[range];
  return (
    <div className="relative z-0 mb-[-12px] w-full px-[16px]">
      <div
        onClick={() => setTab("business")}
        className="relative flex h-[167px] w-full cursor-pointer flex-col items-start gap-[16px] overflow-clip rounded-t-[27px] border-[1.5px] border-line-glass p-[12px] shadow-button"
        style={{ backgroundImage: PLAN_BG }}
      >
        <div className="absolute right-[-1.5px] top-[-1.5px] h-[167px] w-[164px] overflow-clip">
          <div className="absolute right-[-5.37px] top-[7.35px] flex h-[220.5px] w-[172.14px] items-center justify-center">
            <div className="flex-none rotate-180 -scale-y-100">
              <div
                className="relative h-[220.5px] w-[172.14px]"
                style={{ maskImage: `url("${a("plan-girl-mask")}")`, maskMode: "alpha", maskRepeat: "no-repeat", maskPosition: "-2.227px -7.349px", maskSize: "179.65px 204px" }}
              >
                <Img name="plan-girl" className="absolute inset-0 size-full object-cover object-bottom" />
              </div>
            </div>
          </div>
        </div>
        <div className="relative flex flex-col items-start gap-[16px]" onClick={(e) => e.stopPropagation()}>
          <Segmented
            value={range}
            onChange={setRange}
            items={[{ value: "day", label: "Ngày" }, { value: "month", label: "Tháng" }, { value: "year", label: "Năm" }]}
          />
          <div className="flex flex-col items-start gap-[8px] pl-[8px]">
            <div className="flex flex-col items-start overflow-clip whitespace-nowrap font-semibold">
              <p className="mb-[-2px] text-[14px]">Doanh thu</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={range + empty} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="text-[26px] text-brand">
                  {empty ? "0đ" : r.v}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className={`flex items-center gap-[2px] overflow-clip ${empty ? "opacity-0" : ""}`}>
              <div className="flex h-[20px] items-center overflow-clip rounded-full bg-success-bg py-[3px] pl-[4px] pr-[6px]">
                <Img name="angle-up-small" className="size-[16px]" />
                <p className="whitespace-nowrap text-[12px] font-semibold text-success">{r.d}</p>
              </div>
              <p className="whitespace-nowrap text-[12px]"> {r.cmp}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Floor({ floor, rooms, onBook, onOpen, onFav }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex w-full flex-col items-start">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-[8px] px-[16px] pt-[16px] text-left outline-none">
        <p className="min-w-px flex-1 text-[18px] font-semibold">{floor.name}</p>
        <p className="whitespace-nowrap text-[14px] font-medium text-ink-2">{rooms.length} phòng</p>
        <motion.span animate={{ rotate: open ? -90 : 90 }} transition={{ duration: 0.25 }} className="flex size-[24px] items-center justify-center">
          <Icon name="angle-right-24" size={24} />
        </motion.span>
      </button>
      {/* CSS grid 0fr→1fr collapse: no JS height measuring, reliable on iOS Safari */}
      <div className="grid w-full transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }} aria-hidden={!open}>
        <div className="min-h-0 overflow-hidden">
          <div className="no-scrollbar flex w-full snap-x snap-mandatory scroll-px-[16px] items-start gap-[8px] overflow-x-auto px-[16px] py-[8px]">
            <AnimatePresence mode="popLayout">
              {rooms.map((r) => (
                <RoomCard key={r.id} room={r} onBook={() => onBook(r)} onOpen={() => onOpen(r)} onFav={() => onFav(r)} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { floors, patchRoom, setDemo } = useStore();
  const { openSheet, push } = useNav();
  const [filter, setFilter] = useState("all");
  const all = floors.flatMap((f) => f.rooms);
  const count = (s) => all.filter((r) => r.status === s).length;
  const empty = floors.length === 0;
  const tabs = useMemo(
    () => [
      { value: "all", label: "Tất cả" },
      { value: "free", label: "Trống", count: empty ? null : count("free"), tone: "brand" },
      { value: "pending", label: "Chờ xác nhận", count: empty ? null : count("pending"), tone: "warn" },
      { value: "booked", label: "Đã đặt", count: empty ? null : count("booked"), tone: "blue" },
      { value: "live", label: "Đang hoạt động", count: empty ? null : count("live"), tone: "live" },
    ],
    [floors]
  );
  const shown = floors.map((f) => ({ f, rooms: f.rooms.filter((r) => filter === "all" || r.status === filter) })).filter((x) => x.rooms.length);

  return (
    <div className="relative flex min-h-full w-full flex-col bg-surface pb-[110px]">
      <HomeHeader />
      <PlanCard empty={empty} />
      <div className={`relative z-[1] flex w-full flex-1 flex-col ${empty ? "bg-subtle" : "bg-surface"}`}>
        <UnderlineTabs items={tabs} value={filter} onChange={setFilter} className="rounded-t-[16px]" />
        {empty ? (
          <EmptyState
            className="h-[432px] bg-surface"
            img="empty-room"
            title="Chưa có phòng"
            desc={"Thêm phòng để bắt đầu nhận khách\nvà theo dõi trạng thái tại đây."}
            action="Thiết lập phòng"
            onAction={() => setDemo((d) => ({ ...d, hasRooms: true }))}
          />
        ) : shown.length === 0 ? (
          <EmptyState className="h-[360px]" img="empty-room" title="Không có phòng" desc="Không có phòng nào ở trạng thái này." />
        ) : (
          <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            {shown.map(({ f, rooms }) => (
              <Floor
                key={f.id}
                floor={f}
                rooms={rooms}
                onBook={(r) => openSheet("quick-book", { roomId: r.id })}
                onOpen={(r) => push("order-detail", { orderId: r.orderId })}
                onFav={(r) => patchRoom(r.id, (x) => ({ favorite: !x.favorite }))}
              />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
