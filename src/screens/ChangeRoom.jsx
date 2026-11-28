import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { DetailHeader } from "./OrderDetail";
import { Icon, Img } from "../components/Icon";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";
import { useNav } from "../lib/nav";

function Radio({ on }) {
  return (
    <span className={`relative flex size-[24px] items-center justify-center rounded-full transition-all duration-200 ${on ? "border-[6px] border-brand" : "border-[1.5px] border-line"}`}>
      <motion.span initial={false} animate={{ scale: on ? 1 : 0 }} className="size-[8px] rounded-full bg-white" />
    </span>
  );
}

function RoomRow({ room, right, onClick, selected }) {
  return (
    <motion.button
      layout
      whileTap={onClick ? { scale: 0.985 } : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-[12px] rounded-[20px] bg-surface p-[12px] pr-[16px] text-left shadow-[0_4px_28px_-6px_rgba(41,10,92,0.12)] outline-none ring-brand transition-shadow ${selected ? "ring-[1.5px]" : ""}`}
    >
      <Img name={room.img} className="h-[68px] w-[100px] shrink-0 rounded-[14px] object-cover" />
      <div className="flex min-w-px flex-1 flex-col items-start">
        <p className="text-[12px] font-medium">{room.name}</p>
        <p className="text-[18px] font-semibold text-brand">{room.price}K/giờ</p>
        <p className="text-[12px] text-ink-2">{room.guests} người</p>
      </div>
      {right}
    </motion.button>
  );
}

/** Figma "Đổi phòng" (2982:9771). */
export default function ChangeRoom({ orderId }) {
  const { orderById, roomById, rooms } = useStore();
  const { openSheet } = useNav();
  const o = orderById(orderId);
  const cur = roomById(o.roomId);
  const [asc, setAsc] = useState(true);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const list = useMemo(
    () => rooms.filter((r) => r.status === "free" && r.id !== cur.id && r.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => (asc ? a.price - b.price : b.price - a.price) || a.name.localeCompare(b.name)),
    [rooms, asc, q]
  );
  const to = sel && roomById(sel);
  const diff = to ? to.price - cur.price : 0;
  return (
    <div className="relative flex min-h-full w-full flex-col bg-surface">
      <DetailHeader title="Đổi phòng" />
      <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[24px]">
        <RoomRow room={cur} right={<span className="rounded-full bg-success-bg px-[6px] py-[2px] text-[9px] font-bold text-ok">HIỆN TẠI</span>} />
        <div className="flex w-full items-center justify-between">
          <p className="text-[16px] font-semibold">Chọn phòng mới</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setAsc((v) => !v)} className="flex items-center gap-[4px] text-[14px] font-medium text-brand">
            {asc ? "Thấp - Cao" : "Cao - Thấp"}
            <Icon name="sort-vertical" size={20} className="text-brand" />
          </motion.button>
        </div>
        <label className="flex h-[44px] w-full items-center gap-[8px] rounded-[20px] bg-subtle px-[12px] focus-within:ring-2 focus-within:ring-brand/30">
          <Icon name="search" size={24} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm phòng trống" className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#bfbfbf]" />
        </label>
        <div className="flex w-full flex-col gap-[8px]">
          <AnimatePresence mode="popLayout">
            {list.map((r) => <RoomRow key={r.id} room={r} selected={sel === r.id} onClick={() => setSel(r.id)} right={<Radio on={sel === r.id} />} />)}
          </AnimatePresence>
          {list.length === 0 && <EmptyState className="py-[40px]" img="empty-room" title="Không có phòng trống" desc="Thử tìm với tên phòng khác." />}
        </div>
      </div>
      <div className="sticky bottom-0 z-10 mt-auto flex flex-col gap-[12px] rounded-t-[27px] bg-surface px-[16px] pb-[var(--sab)] pt-[20px] shadow-[0_-4px_24px_rgba(41,10,92,0.08)]">
        <div className="flex w-full items-center justify-between">
          <div className="flex flex-col items-start"><p className="text-[14px]">{cur.name}</p><p className="text-[16px] font-semibold text-brand">{cur.price}K/giờ</p></div>
          <Icon name="arrow-right" size={24} />
          <div className="flex flex-col items-end">
            <p className="text-[14px]">{to ? to.name : "–"}</p>
            <AnimatePresence mode="wait"><motion.p key={sel} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[16px] font-semibold text-brand">{to ? `${to.price}K/giờ` : "Chọn phòng"}</motion.p></AnimatePresence>
          </div>
        </div>
        <div className="flex w-full items-end justify-between gap-[12px]">
          <div className="flex flex-col items-start">
            <p className="text-[12px] text-ink-2">Chênh lệch</p>
            <p className="text-[18px] font-semibold text-brand">{diff < 0 ? "-" : ""}{Math.abs(diff)}K/giờ</p>
          </div>
          <Button className="w-[195px] !rounded-full" disabled={!sel} onClick={() => openSheet("confirm-change", { orderId, toRoomId: sel })}>Chuyển phòng</Button>
        </div>
      </div>
    </div>
  );
}
