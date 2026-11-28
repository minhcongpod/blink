import { motion } from "framer-motion";
import { Icon, Img } from "./Icon";
import { ORDER_STATUS } from "../data/orders";
import { fmtClock, fmtMMSS } from "../data/mock";
import { useTick } from "../lib/useTick";
import { useStore } from "../lib/store";

const money = (n) => n.toLocaleString("vi-VN").replace(/,/g, ".") + " đ";

function Meta({ o }) {
  const t = useTick();
  if (o.status === "live")
    return (
      <div className="flex h-[24px] items-center gap-[4px]">
        <Icon name="sing20" size={20} className="text-live" />
        <p className="whitespace-nowrap text-[12px] font-medium tabular-nums text-live">{fmtClock((o.elapsed || 0) + t)}</p>
      </div>
    );
  if (o.status === "pending")
    return (
      <div className="flex items-center gap-[4px]">
        <Icon name="hourglass" size={16} className="text-warn" />
        <p className="whitespace-nowrap text-[12px] font-medium tabular-nums text-warn">Giữ chỗ còn {fmtMMSS(Math.max(0, (o.hold || 0) - t))}</p>
      </div>
    );
  if (o.status === "booked")
    return (
      <div className="flex w-full items-center gap-[4px]">
        <Icon name="user-edit" size={16} className="text-blue" />
        <p className="truncate text-[12px] font-medium text-blue">{o.time} {o.date.slice(0, 5)} · {o.guest}</p>
      </div>
    );
  if (o.status === "done") return <p className="whitespace-nowrap text-[14px] font-semibold">{money(o.amount + (o.goods || 0))}</p>;
  return <p className="truncate text-[12px] font-medium text-ink-2">Lý do: {o.cancelReason}</p>;
}

/** order-history card (Figma 2257:7982 variants). */
export default function OrderCard({ o, onClick }) {
  const { roomById } = useStore();
  const room = roomById(o.roomId);
  const st = ORDER_STATUS[o.status];
  return (
    <motion.button
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      className="relative isolate flex w-full items-start gap-[12px] rounded-[20px] bg-surface py-[12px] pl-[12px] pr-[16px] text-left drop-shadow-[0_4px_14px_rgba(41,10,92,0.12)] outline-none"
    >
      <div className="relative z-[2] w-[100px] shrink-0 self-stretch overflow-hidden rounded-[14px]">
        <Img name={room?.img || "order-img"} className="absolute inset-0 size-full rounded-[14px] object-cover" />
      </div>
      <div className="relative z-[1] flex min-h-[64px] min-w-px flex-1 flex-col justify-center gap-[12px] self-stretch">
        <div className="flex w-full items-start justify-between gap-[8px] whitespace-nowrap">
          <div className="flex min-w-0 flex-col justify-center gap-[2px]">
            <p className="truncate text-[14px] font-semibold">{room?.name}</p>
            <p className="truncate text-[12px] text-ink-2">{o.code} · {o.created || o.time}</p>
          </div>
          <p className={`shrink-0 text-[12px] font-semibold ${st.text}`}>{st.card || st.label}</p>
        </div>
        <Meta o={o} />
      </div>
    </motion.button>
  );
}
