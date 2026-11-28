import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { SheetHeader } from "../components/BottomSheet";
import { Card, DateChip, Divider, InputRow, PickField, Stepper, TagPicker } from "../components/Form";
import Button from "../components/Button";
import { Icon, Img } from "../components/Icon";
import { useNav } from "../lib/nav";
import { useStore, useOrders } from "../lib/store";


const DATES = [
  { k: 0, top: "Hôm nay", bottom: "29/9" },
  { k: 1, top: "Ngày mai", bottom: "30/9" },
  { k: 2, top: "Ngày kia", bottom: "1/10" },
];
const TIMES = Array.from({ length: 22 }, (_, i) => { const h = 13 + Math.floor(i / 2); return `${String(h % 24).padStart(2, "0")}:${i % 2 ? "30" : "00"}`; });
const DURS = ["01:00", "01:30", "02:00", "02:30", "03:00", "04:00", "05:00", "06:00"];

function OptionGrid({ options, value, onPick }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }} className="w-full overflow-hidden">
      <div className="grid grid-cols-4 gap-[8px] pt-[4px]">
        {options.map((o) => (
          <motion.button whileTap={{ scale: 0.94 }} key={o} onClick={() => onPick(o)} className={`h-[36px] rounded-[12px] text-[14px] font-semibold transition-colors ${o === value ? "bg-brand text-white" : "bg-subtle"}`}>
            {o}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

/** Figma "Đặt phòng nhanh" bottom sheet (2960:11309 / 2976:5100). */
export default function QuickBook({ roomId, onClose, prefill, orderId }) {
  const { rooms, roomById } = useStore();
  const { createOrder, orderById, updateOrder } = useOrders();
  const editing = orderId ? orderById(orderId) : null;
  const init = editing || prefill || {};
  const { push, showToast } = useNav();
  const free = editing ? [roomById(editing.roomId)] : rooms.filter((r) => r.status === "free" || r.id === roomId);
  const [idx, setIdx] = useState(Math.max(0, free.findIndex((r) => r.id === roomId)));
  const room = free[idx] || roomById(roomId) || rooms[0];
  const [date, setDate] = useState(0);
  const [time, setTime] = useState(editing?.time || "20:00");
  const [dur, setDur] = useState(editing ? `${String(Math.floor(editing.durH)).padStart(2, "0")}:${editing.durH % 1 ? "30" : "00"}` : "02:00");
  const [pick, setPick] = useState(null);
  const [name, setName] = useState(init.guest || "");
  const [phone, setPhone] = useState(init.phone || "");
  const [note, setNote] = useState(init.note || "");
  const [guests, setGuests] = useState(init.guests || 1);
  const [tag, setTag] = useState(init.tag || "none");
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState(false);
  const scroller = useRef();

  const submit = () => {
    const e = {};
    if (!name.trim()) e.name = "Vui lòng nhập tên khách hàng";
    if (!/^0\d{9}$/.test(phone)) e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    setErr(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    if (editing) {
      setTimeout(() => {
        const h = +dur.slice(0, 2) + +dur.slice(3) / 60;
        updateOrder(editing.id, { guest: name.trim(), phone, note, guests, tag, time, durH: h });
        onClose();
        showToast("Đã lưu thay đổi");
      }, 500);
      return;
    }
    setTimeout(() => {
      const id = createOrder({ roomId: room.id, guest: name.trim(), phone, note, guests, tag, date: DATES[date].bottom, time, dur });
      onClose();
      showToast("Đặt phòng thành công");
      setTimeout(() => push("order-detail", { orderId: id }), 180);
    }, 700);
  };

  const swipe = (dir) => free.length > 1 && setIdx((i) => (i + dir + free.length) % free.length);

  return (
    <>
      <SheetHeader
        title={editing ? "Chỉnh sửa đặt phòng" : "Đặt phòng nhanh"}
        onClose={onClose}
        right={editing && (
          <motion.button whileTap={{ scale: 0.9 }} aria-label="Lưu" onClick={submit} className="flex size-[36px] items-center justify-center rounded-full bg-brand">
            {loading ? <span className="size-[18px] animate-spin rounded-full border-[2.5px] border-white border-r-transparent" /> : <Icon name="check" size={24} className="text-white" />}
          </motion.button>
        )}
      />
      <div ref={scroller} className="no-scrollbar flex w-full flex-col items-start gap-[8px] overflow-y-auto px-[16px] pb-[24px]">
        {/* Room carousel */}
        <motion.div
          className="relative flex h-[160px] w-full shrink-0 cursor-grab touch-pan-y flex-col items-center justify-end overflow-clip rounded-[27px] p-[12px] active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, i) => { if (i.offset.x < -50) swipe(1); else if (i.offset.x > 50) swipe(-1); }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={room.id} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-0 rounded-[27px]">
              <Img name={room.img} className="absolute size-full rounded-[27px] object-cover" />
              <div className="absolute inset-0 rounded-[27px] bg-gradient-to-b from-[rgba(13,8,20,0.35)] via-[rgba(13,8,20,0.05)] via-35% to-[#0d0814]" />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none relative flex w-full flex-col items-start overflow-clip px-[8px]">
            <p className="w-full text-[14px] font-medium text-white">{room.name}</p>
            <div className="flex w-full items-center justify-between">
              <p className="min-w-px flex-1 text-[16px] font-semibold text-brand-on-dark">{room.price}K/giờ</p>
              <div className="pointer-events-auto flex items-center justify-center gap-[6px]">
                {Array.from({ length: Math.max(free.length, 1) }).slice(0, 5).map((_, i) => {
                  const on = i === idx % 5;
                  const far = Math.abs(i - (idx % 5)) > 1;
                  return <motion.button key={i} onClick={() => setIdx(i)} layout className={`rounded-[8px] ${on ? "h-[8px] w-[14px] bg-white" : far ? "size-[6px] bg-white/50" : "size-[8px] bg-white/50"}`} />;
                })}
              </div>
              <p className="min-w-px flex-1 text-right text-[14px] font-medium text-white">{room.guests} khách</p>
            </div>
          </div>
        </motion.div>

        {/* Date / time */}
        <Card>
          <div className="flex w-full items-start gap-[8px]">
            {DATES.map((d) => <DateChip key={d.k} top={d.top} bottom={d.bottom} active={date === d.k} onClick={() => setDate(d.k)} />)}
          </div>
          <div className="flex w-full items-start gap-[8px]">
            <PickField label="Giờ đến:" value={time} active={pick === "time"} onClick={() => setPick((p) => (p === "time" ? null : "time"))} />
            <PickField label="Thời lượng:" value={dur} active={pick === "dur"} onClick={() => setPick((p) => (p === "dur" ? null : "dur"))} />
          </div>
          <AnimatePresence initial={false}>
            {pick === "time" && <OptionGrid key="t" options={TIMES} value={time} onPick={(v) => { setTime(v); setPick(null); }} />}
            {pick === "dur" && <OptionGrid key="d" options={DURS} value={dur} onPick={(v) => { setDur(v); setPick(null); }} />}
          </AnimatePresence>
        </Card>

        {/* Customer */}
        <Card>
          <InputRow label="Tên khách hàng" value={name} onChange={(v) => { setName(v); setErr((e) => ({ ...e, name: null })); }} placeholder="Nguyễn Văn Anh" error={err.name}
            right={<button aria-label="Danh bạ" onClick={(e) => { e.preventDefault(); setName("Nguyễn Văn Anh"); setPhone("0912345678"); setErr({}); }} className="active:scale-90"><Img name="address-book" className="size-[24px]" /></button>} />
          <Divider />
          <InputRow label="Số điện thoại" value={phone} onChange={(v) => { setPhone(v.replace(/\D/g, "")); setErr((e) => ({ ...e, phone: null })); }} placeholder="0912345678" inputMode="numeric" maxLength={10} error={err.phone} />
          <Divider />
          <InputRow label="Ghi chú" value={note} onChange={setNote} placeholder="–" />
          <Divider />
          <div className="flex w-full items-center gap-[8px]">
            <p className="whitespace-nowrap text-[14px]">Số khách</p>
            <div className="flex min-w-px flex-1 items-center justify-end">
              <Stepper value={guests} onChange={setGuests} min={1} max={room.guests} />
            </div>
          </div>
        </Card>

        <Card gap="gap-[8px]">
          <p className="text-[14px]">Loại đơn</p>
          <TagPicker value={tag} onChange={setTag} />
        </Card>

        {!editing && <Button className="w-full" loading={loading} onClick={submit}>Đặt phòng</Button>}
      </div>
    </>
  );
}
