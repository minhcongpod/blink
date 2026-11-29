import { useAtTop } from "../components/Page";
import { AnimatePresence, motion } from "framer-motion";
import { Fragment, useState } from "react";
import StatusBar from "../components/StatusBar";
import { CircleBtn } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import Button from "../components/Button";
import { TAGS } from "../components/Form";
import { useStore } from "../lib/store";
import { useNav } from "../lib/nav";
import { useTick } from "../lib/useTick";
import { fmtMMSS, pad } from "../data/mock";

const money = (n) => n.toLocaleString("vi-VN").replace(/,/g, ".") + " đ";
const durText = (h) => (h % 1 ? `${Math.floor(h)} giờ ${Math.round((h % 1) * 60)} phút` : `${h} giờ`);

const HERO = {
  pending: { label: "Chờ xác nhận", dot: "dot-warn", text: "text-warn-dark", pill: "bg-warn-bg-dark" },
  booked: { label: "Đã đặt", dot: "dot-info", text: "text-info", pill: "bg-info-bg" },
  live: { label: "Đang hoạt động", dot: "dot-live", text: "text-live-dark", pill: "bg-live-bg-dark" },
  done: { label: "Hoàn thành", dotBg: "bg-[#4ade80]", text: "text-[#4ade80]", pill: "bg-[rgba(52,199,89,0.2)]" },
  cancelled: { label: "Đã hủy", text: "text-danger", pill: "" },
};

/** Detail header (iPhone 17 status bar 62 + 52 title row). */
export function DetailHeader({ title, right, onBack, className = "bg-surface" }) {
  const { pop } = useNav();
  const [ref, top] = useAtTop();
  return (
    <div ref={ref} className={`sticky top-0 z-20 w-full shrink-0 transition-colors duration-200 ${top ? "!bg-transparent" : ""} ${className}`}>
      <StatusBar className="!h-[62px]" />
      <div className="flex h-[52px] w-full items-center gap-[16px] overflow-clip px-[16px] pb-[12px] pt-[8px]">
        <CircleBtn icon="arrow-left" size={40} label="Quay lại" onClick={onBack || (() => pop())} />
        <p className="min-w-px flex-1 truncate text-center text-[18px] font-semibold">{title}</p>
        {right || <span className="size-[40px]" />}
      </div>
    </div>
  );
}

function Pill({ children, className = "" }) {
  return <div className={`flex h-[32px] items-center gap-[8px] overflow-clip rounded-full bg-overlay px-[10px] backdrop-blur-[10px] ${className}`}>{children}</div>;
}

function LiveTimer({ o }) {
  const t = useTick();
  const s = (o.elapsed || 0) + t;
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad);
  return (
    <div className="flex items-center gap-[4px]">
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="text-[26px] font-semibold text-live">:</span>}
          <span className="flex h-[44px] w-[50px] items-center justify-center rounded-[12px] bg-surface text-[26px] font-semibold tabular-nums text-live">{p}</span>
        </Fragment>
      ))}
    </div>
  );
}

function Hero({ o, room, onFav }) {
  const t = useTick();
  const h = HERO[o.status];
  const right =
    o.status === "pending" ? { icon: "hourglass", text: `Giữ chỗ còn ${fmtMMSS(Math.max(0, (o.hold || 0) - t))}`, c: "text-warn-dark", bg: "bg-warn-bg-dark" }
    : o.status === "booked" ? { icon: "user-edit", text: `${o.time} ${o.date.slice(0, 5)} · ${o.guest}`, c: "text-info", bg: "bg-info-bg" }
    : o.status === "done" ? { icon: "check16", text: `Đã dùng ${o.used}`, c: "text-[#4ade80]", bg: "bg-[rgba(52,199,89,0.2)]" }
    : null;
  return (
    <div className="relative z-[2] mb-[-34px] flex h-[160px] w-full shrink-0 flex-col items-start justify-between overflow-clip rounded-[27px] p-[12px] shadow-[0_4px_28px_-6px_rgba(41,10,92,0.12)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[27px]">
        <Img name={room.img} className="absolute size-full rounded-[27px] object-cover" />
        <div className="absolute inset-0 rounded-[27px] bg-gradient-to-b from-[rgba(13,8,20,0.35)] via-[rgba(13,8,20,0.05)] via-35% to-[#0d0814]" />
      </div>
      <div className="relative flex w-full items-center justify-between overflow-clip">
        <div className="flex items-center gap-[4px]">
          {o.status === "booked" && o.tag === "heart" && (
            <motion.button whileTap={{ scale: 0.88 }} onClick={onFav} aria-label="Yêu thích" className="flex size-[32px] items-center justify-center rounded-full bg-white">
              <Icon name="heart-btn" size={22} className="text-live" />
            </motion.button>
          )}
          <Pill>
            {h.dot ? <Img name={h.dot} className="size-[6px]" /> : <span className={`size-[6px] rounded-full ${h.dotBg || "bg-danger"}`} />}
            <p className={`whitespace-nowrap text-[12px] font-semibold ${h.text}`}>{h.label}</p>
          </Pill>
        </div>
        {!["live", "cancelled"].includes(o.status) && (
          <Pill className="px-[12px]"><p className="whitespace-nowrap text-[12px] font-medium text-white">{o.guests} khách</p></Pill>
        )}
      </div>
      <div className="relative flex w-full items-end gap-[12px] pl-[8px]">
        <div className="flex min-w-[84px] flex-1 flex-col items-start overflow-clip">
          <p className="w-full truncate text-[14px] font-medium text-white">{room.name}</p>
          <p className="whitespace-nowrap text-[16px] font-semibold text-brand-on-dark">{room.price}K/giờ</p>
        </div>
        {right && (
          <div className="relative flex h-[36px] min-w-0 max-w-[230px] shrink items-center justify-center gap-[4px] overflow-clip rounded-full bg-overlay px-[16px] backdrop-blur-[4px]">
            <span className={`absolute inset-0 ${right.bg}`} />
            <Icon name={right.icon} size={16} className={`relative ${right.c}`} />
            <p className={`relative truncate text-[14px] font-medium tabular-nums ${right.c}`}>{right.text}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Cell({ label, children, muted, className = "" }) {
  return (
    <div className={`flex min-w-px flex-1 flex-col items-start gap-[2px] overflow-clip whitespace-nowrap ${className}`}>
      <p className="text-[12px] text-ink-2">{label}</p>
      <div className={`text-[14px] ${muted ? "text-[#bfbfbf]" : "font-medium text-ink"}`}>{children}</div>
    </div>
  );
}

function InfoGrid({ o }) {
  const tag = TAGS.find((t) => t.k === o.tag);
  const C = {
    code: <Cell label="Mã đơn">{o.code}</Cell>,
    booker: <Cell label="Booking">{o.booker}</Cell>,
    time: <Cell label="Giờ đến">{o.time} · {o.date}</Cell>,
    dur: <Cell label="Thời lượng">{o.status === "done" ? o.used : durText(o.durH)}</Cell>,
    guest: <Cell label="Khách hàng">{o.guest}</Cell>,
    phone: <Cell label="Số điện thoại"><a href={`tel:${o.phone}`} className="font-medium text-brand">{o.phone}</a></Cell>,
    guests: <Cell label="Số khách">{o.guests}</Cell>,
    tag: <Cell label="Loại đơn" muted={!tag || tag.k === "none"}>{!tag || tag.k === "none" ? "–" : <Img name={tag.icon} className="size-[20px]" />}</Cell>,
    expire: <Cell label="Hết hạn xác nhận">{o.expire}</Cell>,
    confirmed: <Cell label="Xác nhận lúc">{o.confirmedAt}</Cell>,
    cancelled: <Cell label="Hủy lúc">{o.cancelledAt}</Cell>,
    source: <Cell label="Nguồn đơn">{o.source}</Cell>,
    in: <Cell label="Nhận phòng">{o.checkIn}</Cell>,
    out: <Cell label="Trả phòng">{o.checkOut}</Cell>,
    created: <Cell label="Ngày tạo đơn">{o.createdAt || "19:45 · 22/10/2026"}</Cell>,
    reason: <Cell label="Lý do hủy">{o.cancelReason}</Cell>,
    note: <Cell label="Ghi chú" muted={!o.note}>{o.note || "–"}</Cell>,
  };
  const rows = {
    pending: [["code", "booker"], ["time", "dur"], ["guest", "phone"], ["guests", "tag"], ["expire", "source"], ["note"]],
    booked: [["code", "booker"], ["time", "dur"], ["guest", "phone"], ["guests", "tag"], ["confirmed", "source"], ["note"]],
    live: [["code", "booker"], ["time", "dur"], ["guest", "phone"], ["guests", "tag"], ["note"]],
    done: [["code", "booker"], ["guest", "phone"], ["guests", "tag"], ["in", "out"], ["dur", "created"], ["note"]],
    cancelled: [["code", "booker"], ["time", "dur"], ["guest", "phone"], ["guests", "tag"], ["cancelled", "source"], ["reason"], ["note"]],
  }[o.status];
  return (
    <div className="flex w-full flex-col items-start gap-[8px] bg-surface px-[16px]">
      {rows.map((r, i) => (
        <Fragment key={i}>
          {i > 0 && <div className="h-[0.8px] w-full shrink-0 bg-subtle" />}
          <div className="flex w-full items-start gap-[16px] overflow-clip">{r.map((k) => <Fragment key={k}>{C[k]}</Fragment>)}</div>
        </Fragment>
      ))}
    </div>
  );
}

function ActionRow({ onEdit, onChange }) {
  return (
    <div className="flex w-full items-center justify-between rounded-b-[27px] bg-surface">
      <motion.button whileTap={{ scale: 0.96 }} onClick={onEdit} className="flex h-[52px] min-w-px flex-1 items-center justify-center gap-[8px] rounded-[19px] px-[16px] py-[12px] outline-none active:bg-subtle">
        <Icon name="pen" size={20} className="text-brand" />
        <span className="whitespace-nowrap text-[14px] font-semibold">Chỉnh sửa</span>
      </motion.button>
      <div className="h-[24px] w-px shrink-0 bg-line-soft" />
      <motion.button whileTap={{ scale: 0.96 }} onClick={onChange} className="flex h-[52px] min-w-px flex-1 items-center justify-center gap-[8px] rounded-[19px] px-[16px] py-[12px] outline-none active:bg-subtle">
        <Icon name="exchange" size={20} className="text-brand" />
        <span className="whitespace-nowrap text-[14px] font-semibold">Đổi phòng</span>
      </motion.button>
    </div>
  );
}

function Row({ l, r, bold }) {
  return (
    <div className={`flex w-full items-center justify-between overflow-clip whitespace-nowrap ${bold ? "font-semibold" : "text-[14px]"}`}>
      <p className={bold ? "text-[14px]" : "text-ink-2"}>{l}</p>
      <p className={bold ? "text-[16px]" : "font-medium"}>{r}</p>
    </div>
  );
}

function Invoice({ o }) {
  const total = o.amount + (o.goods || 0);
  const com = Math.round(o.amount * 0.1);
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-col items-start gap-[8px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-[0_4px_28px_-6px_rgba(41,10,92,0.12)]">
      <p className="text-[16px] font-semibold">Hóa đơn</p>
      <div className="flex w-full flex-col gap-[8px]">
        <Row l="Tiền giờ" r={money(o.amount)} />
        <Row l="Tiền hàng" r={money(o.goods || 0)} />
        {o.status === "done" && <Row l="Phương thức" r={o.method} />}
        <div className="h-px w-full bg-subtle" />
        <Row l="Tổng cộng" r={money(total)} bold />
      </div>
      <div className="flex w-full flex-col justify-center gap-[8px] rounded-[19px] bg-subtle p-[16px]">
        <Row l="Hoa hồng tiền giờ (10%)" r={money(com)} />
        <Row l="Hoa hồng tiền hàng" r="0 đ" />
        <Row l="Người nhận hoa hồng" r={o.booker} />
        <div className="h-px w-full bg-line" />
        <div className="flex w-full items-center gap-[4px]">
          <Icon name="badge-dollar" size={24} className="text-brand" />
          <p className="min-w-px flex-1 text-[14px] font-semibold">Hoa hồng</p>
          <p className="whitespace-nowrap text-right text-[16px] font-semibold">{money(com)}</p>
        </div>
      </div>
    </motion.div>
  );
}

/** Figma "Chi tiết đơn hàng" – 5 trạng thái (2982:10016 / 10120 / 10190 / 10293 / 10395). */
export default function OrderDetail({ orderId }) {
  const { orderById, roomById, openRoom, updateOrder, reorder } = useStore();
  const { push, openSheet, showToast } = useNav();
  const [busy, setBusy] = useState(null);
  const o = orderById(orderId);
  if (!o) return <div className="p-10">Không tìm thấy đơn</div>;
  const room = roomById(o.roomId);
  const active = ["pending", "booked", "live"].includes(o.status);

  const doOpen = () => {
    setBusy("open");
    setTimeout(() => { openRoom(o.id); setBusy(null); showToast(`Đã mở phòng ${room.name}`); }, 600);
  };

  return (
    <div className="relative flex min-h-full w-full flex-col bg-surface">
      <DetailHeader title="Chi tiết đơn hàng" right={<CircleBtn icon="qr-code" iconClass="text-brand" label="Mã xác nhận" onClick={() => openSheet("qr", { orderId })} />} />
      <div className="flex w-full flex-col items-start gap-[12px] px-[16px] pb-[8px]">
        <motion.div layout className="flex w-full flex-col items-start drop-shadow-[0_4px_14px_rgba(41,10,92,0.12)]">
          <AnimatePresence initial={false}>
            {o.status === "live" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 95, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mb-[-27px] flex w-full items-start justify-between overflow-hidden rounded-t-[27px] bg-[#fde3ee] px-[16px] pt-[12px]"
              >
                <p className="pt-[6px] text-[12px] font-semibold uppercase leading-[1.35]">Thời gian<br />hoạt động</p>
                <LiveTimer o={o} />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="relative isolate flex w-full flex-col items-start">
            <Hero o={o} room={room} onFav={() => updateOrder(o.id, { tag: "none" })} />
            <Img name="ticket-notch" className="relative z-[1] h-[50px] w-full" />
          </div>
          <motion.div layout className="flex w-full flex-col items-start">
            <InfoGrid o={o} />
            {active ? (
              <ActionRow onEdit={() => openSheet("edit-order", { orderId })} onChange={() => push("change-room", { orderId })} />
            ) : (
              <div className="h-[16px] w-full rounded-b-[27px] bg-surface" />
            )}
          </motion.div>
        </motion.div>
        {["pending", "live", "done"].includes(o.status) && <Invoice o={o} />}
      </div>

      <div className="pointer-events-none sticky bottom-0 z-10 mt-auto flex w-full gap-[12px] bg-gradient-to-b from-white/0 to-white to-30% px-[16px] pb-[var(--sab)] pt-[24px]">
        <AnimatePresence mode="popLayout" initial={false}>
          {(o.status === "pending" || o.status === "booked") && (
            <motion.div key="a" className="pointer-events-auto flex w-full gap-[12px]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              <Button variant="ghost" className="min-w-px flex-1 !rounded-full" onClick={() => openSheet("cancel-order", { orderId })}>Hủy đặt</Button>
              <Button className="min-w-px flex-1 !rounded-full" loading={busy === "open"} onClick={doOpen}>Mở phòng</Button>
            </motion.div>
          )}
          {o.status === "live" && (
            <motion.div key="b" className="pointer-events-auto flex w-full gap-[12px]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              <Button variant="ghost" className="min-w-px flex-1 !rounded-full" onClick={() => showToast("Đã gửi yêu cầu thanh toán tới thu ngân")}>Gọi thanh toán</Button>
              <Button className="min-w-px flex-1 !rounded-full" onClick={() => openSheet("pay", { orderId })}>Hoàn thành</Button>
            </motion.div>
          )}
          {o.status === "cancelled" && (
            <motion.div key="c" className="pointer-events-auto w-full" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              <Button className="w-full !rounded-full" onClick={() => openSheet("quick-book", { roomId: o.roomId, prefill: reorder(o.id) })}>Đặt lại đơn này</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
