import { motion } from "framer-motion";
import { Img, Icon } from "./Icon";
import { STATUS, fmtClock, fmtMMSS } from "../data/mock";
import { useTick } from "../lib/useTick";

const SHADE = "absolute inset-0 rounded-[27px] bg-gradient-to-b from-[rgba(13,8,20,0.35)] via-[rgba(13,8,20,0.05)] via-35% to-[rgba(13,8,20,0.9)] to-80%";

function Info({ room }) {
  return (
    <div className="flex w-full flex-col overflow-clip">
      <p className="w-full truncate text-[14px] font-medium text-white">{room.name}</p>
      <div className="flex w-full items-end justify-between">
        <p className="min-w-px flex-1 text-[16px] font-semibold text-brand-on-dark">{room.price}K/giờ</p>
        <p className="shrink-0 whitespace-nowrap text-[12px] font-medium text-white">{room.guests} khách</p>
      </div>
    </div>
  );
}

function Live({ room }) {
  const t = useTick();
  const st = STATUS[room.status];
  let text = "";
  if (room.status === "booked") text = `${room.at} · ${room.guest}`;
  if (room.status === "pending") text = `Giữ chỗ còn ${fmtMMSS(Math.max(0, room.hold - t))}`;
  if (room.status === "live") text = fmtClock(room.elapsed + t);
  return (
    <div className="relative flex h-[40px] w-full items-center justify-center gap-[4px] overflow-clip rounded-full bg-overlay px-[12px] backdrop-blur-[4px]">
      <span className={`absolute inset-0 rounded-full ${st.pill}`} />
      <Icon name={st.icon} size={16} className={`relative ${st.text}`} />
      <p className={`relative truncate text-[14px] font-semibold tabular-nums ${st.text} ${room.status === "booked" ? "min-w-px flex-1" : ""}`}>{text}</p>
    </div>
  );
}

/** Room card 220x280 (Figma "Room card / Trống | Đã đặt | Chờ xác nhận | Đang hoạt động"). */
export default function RoomCard({ room, onBook, onOpen, onFav }) {
  const st = STATUS[room.status];
  const free = room.status === "free";
  return (
    <motion.div
      layout
      whileTap={free ? undefined : { scale: 0.98 }}
      onClick={free ? undefined : onOpen}
      className={`relative flex h-[280px] w-[220px] shrink-0 snap-start flex-col items-start overflow-clip rounded-[27px] p-[12px] ${free ? "justify-end" : "cursor-pointer justify-between"}`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[27px]">
        <Img name={room.img} className="absolute size-full rounded-[27px] object-cover" />
        <div className={SHADE} />
      </div>
      {!free && (
        <div className="relative flex w-full items-start justify-between">
          <div className="flex h-[24px] items-center gap-[8px] overflow-clip rounded-full bg-overlay px-[10px] backdrop-blur-[10px]">
            <Img name={st.dot} className="size-[6px]" />
            <p className={`whitespace-nowrap text-[12px] font-semibold ${st.text}`}>{st.label}</p>
          </div>
          {room.status === "booked" && (
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={(e) => { e.stopPropagation(); onFav?.(); }}
              aria-label="Yêu thích"
              className="flex size-[36px] items-center justify-center rounded-full bg-white backdrop-blur-[10px]"
            >
              <motion.span key={String(room.favorite)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 15 }}>
                <Icon name="heart-btn" size={24} className={room.favorite ? "text-live" : "text-line"} />
              </motion.span>
            </motion.button>
          )}
        </div>
      )}
      <div className="relative flex w-full flex-col items-start justify-end gap-[8px]">
        <Info room={room} />
        {free ? (
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onBook}
            className="flex h-[40px] w-full items-center justify-center overflow-clip rounded-full bg-brand px-[16px] text-[14px] font-semibold text-white shadow-glow transition-[filter] hover:brightness-110"
          >
            Đặt phòng
          </motion.button>
        ) : (
          <Live room={room} />
        )}
      </div>
    </motion.div>
  );
}
