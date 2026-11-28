import { AnimatePresence, motion, Reorder, useDragControls } from "framer-motion";
import { useMemo, useState } from "react";
import { SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { PageHeader, SaveBtn, Switch } from "../components/Page";
import { useStore } from "../lib/store";
import { useNav } from "../lib/nav";
import { setRegFloors, useRegFloors } from "../lib/regFloors";

/** Floors source: live store, or the registration draft when scope === "reg". */
export function useFloors(scope) {
  const live = useStore();
  const reg = useRegFloors();
  if (scope !== "reg") return live;
  return { allFloors: reg.floors, setFloors: (fn) => setRegFloors((st) => ({ floors: typeof fn === "function" ? fn(st.floors) : fn })) };
}

const money = (n) => n.toLocaleString("vi-VN").replace(/,/g, ".");
const SLOT_COLORS = ["#8C00FF", "#EF227B", "#FF8D28", "#0088FF", "#2FB350"];
const pad = (n) => String(n).padStart(2, "0");
const hm = (m) => (m == null ? "--:--" : `${pad(Math.floor(m / 60))}:${pad(m % 60)}`);

/* ---------- Stepper (36px, Số tầng) ---------- */
export function FloorStepper({ value, onMinus, onPlus }) {
  return (
    <div className="flex items-center gap-[12px] overflow-clip">
      <motion.button whileTap={{ scale: 0.88 }} onClick={onMinus} aria-label="Bớt tầng" disabled={value === 0}
        className={`flex size-[36px] items-center justify-center rounded-full transition-colors ${value === 0 ? "bg-subtle text-line" : "bg-brand-soft text-brand"}`}>
        <span className="h-[1.5px] w-[11px] rounded-full bg-current" />
      </motion.button>
      <motion.p key={value} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="h-[22px] w-[24px] text-center text-[16px] font-semibold">{value}</motion.p>
      <motion.button whileTap={{ scale: 0.88 }} onClick={onPlus} aria-label="Thêm tầng" className="flex size-[36px] items-center justify-center rounded-full bg-brand">
        <Icon name="plus20" size={20} className="text-white" />
      </motion.button>
    </div>
  );
}

export function RoomRow({ room, last, onToggle, onOpen }) {
  const controls = useDragControls();
  const off = room.closed;
  return (
    <Reorder.Item value={room} dragListener={false} dragControls={controls} as="div"
      whileDrag={{ scale: 1.02, boxShadow: "0 8px 24px rgba(41,10,92,0.16)", zIndex: 5 }}
      className={`relative flex w-full items-center gap-[8px] overflow-clip bg-surface ${last ? "" : "border-b border-brand-soft pb-[12px]"}`}>
      <span onPointerDown={(e) => controls.start(e)} className="flex size-[20px] shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing" aria-label="Kéo để sắp xếp">
        <Img name="drag-vertical" className="size-[20px]" />
      </span>
      <button onClick={onOpen} className="flex min-w-px flex-1 items-center gap-[8px] text-left">
        <Img name={room.img} className={`size-[48px] shrink-0 rounded-[12px] object-cover transition-opacity ${off ? "opacity-40" : ""}`} />
        <span className={`flex min-w-px flex-1 flex-col gap-[2px] overflow-clip whitespace-nowrap text-[12px] transition-opacity ${off ? "opacity-50" : ""}`}>
          <span className="truncate font-semibold">{room.name}</span>
          <span className="flex w-full items-center gap-[4px] overflow-clip">
            <span className="font-semibold text-brand">{money(room.price * 1000)}đ</span>
            <span className="text-ink-2">· {room.guests} người</span>
          </span>
        </span>
      </button>
      <Switch label={`Mở ${room.name}`} on={!off} onChange={onToggle} />
    </Reorder.Item>
  );
}

/** Figma "Tầng và phòng" (3016:30499 list, 3016:30567 empty). */
export default function FloorsRooms() {
  const nav = useNav();
  const { allFloors: floors, setFloors } = useStore();
  const total = floors.length;
  const addFloor = () => setFloors((fs) => [...fs, { id: `f${Date.now()}`, name: `Tầng ${fs.length + 1}`, rooms: [] }]);
  const removeFloor = () => {
    const last = floors[floors.length - 1];
    if (!last) return;
    if (last.rooms.length) { nav.showToast(`${last.name} còn phòng, hãy chuyển phòng trước khi bớt tầng`, { icon: "times", tone: "error" }); return; }
    setFloors((fs) => fs.slice(0, -1));
  };
  const setRooms = (fid, rooms) => setFloors((fs) => fs.map((f) => (f.id === fid ? { ...f, rooms } : f)));
  const toggleFloor = (f, on) => {
    if (on) { setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, closed: false } : x))); nav.showToast(`Đã mở ${f.name}`); return; }
    nav.openSheet("confirm", {
      title: `Đóng ${f.name}?`, confirm: "Đóng tầng",
      desc: "Không nhận đặt phòng mới ở tầng này. Đơn đã đặt vẫn được giữ, phòng đang hoạt động vẫn tiếp tục. Tầng và phòng vẫn hiện trong màn quản lý.",
      onConfirm: () => { setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, closed: true } : x))); nav.showToast(`Đã đóng ${f.name}`); },
    });
  };
  const toggleRoom = (f, r, on) => {
    const apply = (closed) => setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, rooms: x.rooms.map((y) => (y.id === r.id ? { ...y, closed } : y)) } : x)));
    if (on) { apply(false); nav.showToast(`Đã mở ${r.name}`); return; }
    nav.openSheet("confirm", {
      title: `Đóng phòng ${r.name.toUpperCase()}?`, confirm: "Đóng phòng",
      desc: "Phòng sẽ không còn trong vận hành nhưng lịch sử đặt phòng vẫn được giữ.",
      onConfirm: () => { apply(true); nav.showToast(`Đã đóng ${r.name}`); },
    });
  };
  const addRoom = (floorId) => {
    if (!total) { nav.showToast("Hãy thêm ít nhất 1 tầng trước", { icon: "times", tone: "error" }); return; }
    nav.push("room-editor", { floorId });
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title={total ? "Tầng và phòng" : "Tầng"} />
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px] pt-[4px]">
        <div className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <span className="min-w-px flex-1 text-[14px] font-semibold">Số tầng</span>
          <FloorStepper value={total} onMinus={removeFloor} onPlus={addFloor} />
        </div>
        <AnimatePresence initial={false}>
          {floors.map((f) => (
            <motion.div key={f.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginTop: -12 }}
              className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
              <div className="flex w-full items-center gap-[8px] overflow-clip">
                <span className={`flex min-w-px flex-1 items-center gap-[4px] overflow-clip whitespace-nowrap text-[12px] ${f.closed ? "opacity-50" : ""}`}>
                  <span className="font-semibold">{f.name}</span>
                  <span className="text-ink-2">· {f.rooms.length ? `${f.rooms.length} phòng` : "Chưa có phòng"}</span>
                </span>
                <Switch label={`Mở ${f.name}`} on={!f.closed} onChange={(v) => toggleFloor(f, v)} />
              </div>
              {f.rooms.length ? (
                <Reorder.Group as="div" axis="y" values={f.rooms} onReorder={(rs) => setRooms(f.id, rs)} className="flex w-full flex-col gap-[12px]">
                  {f.rooms.map((r, i) => (
                    <RoomRow key={r.id} room={r} last={i === f.rooms.length - 1} onToggle={(v) => toggleRoom(f, r, v)} onOpen={() => nav.push("room-editor", { roomId: r.id })} />
                  ))}
                </Reorder.Group>
              ) : (
                <button onClick={() => addRoom(f.id)} className="flex w-full items-center justify-center gap-[4px] overflow-clip rounded-[14px] border border-dashed border-brand-on-dark bg-surface p-[16px] transition-colors hover:bg-brand-soft/50">
                  <Img name="plus20-light" className="size-[20px]" />
                  <span className="whitespace-nowrap text-[12px] text-brand-on-dark">Kéo phòng chưa xếp vào đây</span>
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="sticky bottom-0 z-10 flex w-full bg-subtle px-[16px] pb-[var(--sab)] pt-[8px]">
        <motion.button whileTap={{ scale: 0.98 }} onClick={() => addRoom()} className="flex h-[52px] min-h-[52px] min-w-px flex-1 items-center justify-center gap-[6px] overflow-clip rounded-full bg-brand px-[16px]">
          <Icon name="plus20" size={20} className="text-white" />
          <span className="whitespace-nowrap text-[16px] font-semibold text-white">Thêm phòng</span>
        </motion.button>
      </div>
    </div>
  );
}

/* ---------- Price timeline ---------- */
function Timeline({ slots }) {
  const segs = [];
  slots.forEach((s, i) => {
    const color = SLOT_COLORS[i % SLOT_COLORS.length];
    const label = `${Math.round((s.price || 0) / 1000)}k`;
    if (s.from == null || s.to == null) { segs.push({ a: 0, b: 1440, color, label }); return; }
    const end = s.to + 1;
    if (end > s.from) segs.push({ a: s.from, b: end, color, label });
    else { segs.push({ a: s.from, b: 1440, color, label }); segs.push({ a: 0, b: end, color, label }); }
  });
  return (
    <div className="flex w-full flex-col items-end gap-[8px]">
      <div className="relative h-[16px] w-full overflow-clip rounded-full bg-brand-soft">
        {segs.map((g, i) => (
          <motion.div key={i} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-y-0 flex items-center justify-center overflow-hidden"
            style={{ left: `${(g.a / 1440) * 100}%`, width: `${((g.b - g.a) / 1440) * 100}%`, background: g.color }}>
            {(g.b - g.a) / 1440 > 0.07 && <span className="whitespace-nowrap text-[11px] font-semibold text-white">{g.label}</span>}
          </motion.div>
        ))}
      </div>
      <div className="flex w-full items-center justify-between whitespace-nowrap text-center text-[12px] text-ink-2">
        <span>00:00</span>{slots.some((s) => s.from != null) && <><span>08:00</span><span>16:00</span></>}<span>24:00</span>
      </div>
    </div>
  );
}

function SlotRow({ slot, color, onFrom, onTo, onPrice, onRemove }) {
  const [edit, setEdit] = useState(false);
  return (
    <motion.div layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="w-full">
      <div className="flex w-full items-center gap-[4px] rounded-[14px] bg-subtle p-[12px]">
        <span className="size-[12px] shrink-0 rounded-full" style={{ background: color }} />
        <button onClick={onFrom} className={`min-w-px flex-1 text-center text-[14px] ${slot.from == null ? "text-[#bfbfbf]" : ""}`}>{hm(slot.from)}</button>
        <Img name="arrow-right16" className="size-[16px]" />
        <button onClick={onTo} className={`min-w-px flex-1 text-center text-[14px] ${slot.to == null ? "text-[#bfbfbf]" : ""}`}>{hm(slot.to)}</button>
        <span className="shrink-0 whitespace-nowrap text-right text-[12px] font-semibold">=</span>
        {edit ? (
          <input autoFocus inputMode="numeric" value={slot.price ? money(slot.price) : ""} onBlur={() => setEdit(false)}
            onChange={(e) => onPrice(+e.target.value.replace(/\D/g, "").slice(0, 9) || 0)}
            className="w-[105px] shrink-0 bg-transparent text-center text-[14px] font-medium caret-brand outline-none" placeholder="0" />
        ) : (
          <button onClick={() => setEdit(true)} className="w-[105px] shrink-0 text-center text-[14px] font-medium">{money(slot.price || 0)} đ</button>
        )}
        <button onClick={onRemove} aria-label="Xoá khung giờ" className="flex size-[20px] shrink-0 items-center justify-center overflow-clip rounded-full bg-subtle active:opacity-60">
          <Img name="times20" className="size-[20px]" />
        </button>
      </div>
    </motion.div>
  );
}

const SAMPLE_IMGS = ["rm-img", "room-1", "room-2", "room-3", "room-4"];

/** Figma "Tạo phòng mới" (3016:30325 empty / 3016:30396 filled). */
export function RoomEditor({ roomId, floorId, scope }) {
  const nav = useNav();
  const { allFloors: floors, setFloors } = useFloors(scope);
  const found = useMemo(() => { for (const f of floors) { const r = f.rooms.find((x) => x.id === roomId); if (r) return { f, r }; } return null; }, []); // eslint-disable-line
  const r0 = found?.r;
  const [imgs, setImgs] = useState(r0 ? (r0.images || [r0.img]) : []);
  const [name, setName] = useState(r0?.name || "");
  const [fid, setFid] = useState(found?.f.id || floorId || null);
  const [guests, setGuests] = useState(r0?.guests || 1);
  const [slots, setSlots] = useState(r0?.slots || (r0 ? [{ from: 9 * 60, to: 16 * 60 + 59, price: r0.price * 1000 }] : [{ from: null, to: null, price: 0 }]));
  const [err, setErr] = useState({});
  const [saving, setSaving] = useState(false);
  const floor = floors.find((f) => f.id === fid);
  const valid = name.trim() && fid && slots.length && slots.every((s) => s.from != null && s.to != null && s.price > 0);

  const setSlot = (i, patch) => setSlots((ss) => ss.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const pickTime = (i, key) => {
    const cur = slots[i][key] ?? (key === "from" ? 9 * 60 : 17 * 60 - 1);
    nav.openSheet("time-wheel", { title: key === "from" ? "Giờ bắt đầu" : "Giờ kết thúc", h: Math.floor(cur / 60), m: cur % 60, onApply: (h, m) => setSlot(i, { [key]: h * 60 + m }) });
  };
  const pickFloor = () => nav.openSheet("pick-floor", { scope, value: fid, onPick: (id) => { setFid(id); setErr((e) => ({ ...e, floor: null })); } });
  const save = () => {
    const e = {};
    if (!name.trim()) e.name = "Vui lòng nhập tên phòng";
    if (!fid) e.floor = "Vui lòng chọn tầng";
    if (!slots.length || slots.some((s) => s.from == null || s.to == null || !s.price)) e.slots = "Mỗi khung giờ cần giờ bắt đầu, kết thúc và giá";
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    setTimeout(() => {
      const room = { ...(r0 || { status: "free" }), id: r0?.id || `r${Date.now()}`, name: name.trim(), guests, price: Math.round(slots[0].price / 1000), img: imgs[0] || "room-1", images: imgs, slots };
      setFloors((fs) => fs.map((f) => {
        const rest = f.rooms.filter((x) => x.id !== room.id);
        return f.id === fid ? { ...f, rooms: r0 && found.f.id === fid ? f.rooms.map((x) => (x.id === room.id ? room : x)) : [...rest, room] } : { ...f, rooms: rest };
      }));
      nav.pop(); nav.showToast(r0 ? `Đã cập nhật ${room.name}` : `Đã tạo phòng ${room.name}`);
    }, 600);
  };
  const del = () => nav.openSheet("confirm", {
    title: `Xóa phòng ${r0.name}?`, confirm: "Xóa phòng", desc: "Phòng sẽ bị xoá khỏi sơ đồ. Lịch sử đặt phòng vẫn được giữ.",
    onConfirm: () => { setFloors((fs) => fs.map((f) => ({ ...f, rooms: f.rooms.filter((x) => x.id !== r0.id) }))); nav.pop(); nav.showToast(`Đã xóa ${r0.name}`); },
  });
  const Err = ({ k }) => <AnimatePresence>{err[k] && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">{err[k]}</motion.p>}</AnimatePresence>;

  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <PageHeader title={r0 ? "Thiết lập phòng hát" : "Tạo phòng mới"} right={<SaveBtn onClick={save} disabled={!valid} loading={saving} />} />
      <div className="flex w-full flex-col gap-[12px] px-[16px]">
        {/* images */}
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <div className="flex w-full items-start gap-[8px] text-[14px]">
            <span className="min-w-px flex-1">Hình ảnh phòng</span>
            <span className="shrink-0 whitespace-nowrap text-right font-medium">Tối đa 5 ảnh</span>
          </div>
          {imgs.length === 0 ? (
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => setImgs([SAMPLE_IMGS[0]])} className="flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[14px] bg-brand-soft">
              <Img name="plus20b" className="size-[20px]" />
              <span className="text-[14px] font-semibold text-brand">Thêm ảnh quán</span>
            </motion.button>
          ) : (
            <div className="flex w-full items-start gap-[8px]">
              <AnimatePresence initial={false}>
                {imgs.map((im, i) => (
                  <motion.div key={im + i} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="relative flex size-[60px] shrink-0 items-start justify-end overflow-clip rounded-[19px] bg-surface p-[4px]">
                    <Img name={im} className="absolute inset-0 size-full rounded-[19px] object-cover" />
                    <button onClick={() => setImgs((a) => a.filter((_, j) => j !== i))} aria-label="Xoá ảnh" className="relative flex size-[20px] items-center justify-center rounded-full bg-white/90 active:opacity-60">
                      <Img name="times20-img" className="size-[20px]" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {imgs.length < 5 && (
                <motion.button layout whileTap={{ scale: 0.92 }} onClick={() => setImgs((a) => [...a, SAMPLE_IMGS[a.length % SAMPLE_IMGS.length]])} aria-label="Thêm ảnh"
                  className="flex size-[60px] shrink-0 items-center justify-center rounded-[14px] bg-brand-soft py-[8px]">
                  <Img name="plus20b" className="size-[20px]" />
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* general */}
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <p className="text-[16px] font-semibold">Thông tin chung</p>
          <label className="flex w-full flex-col gap-[4px] border-b-[0.8px] border-subtle pb-[12px]">
            <span className="flex gap-[2px] whitespace-nowrap"><span className="text-[14px]">Tên phòng</span><span className="text-[12px] font-semibold text-brand">*</span></span>
            <input value={name} maxLength={30} onChange={(e) => { setName(e.target.value); setErr((x) => ({ ...x, name: null })); }} placeholder="VD: Blink 01"
              className="w-full bg-transparent text-[14px] font-medium caret-brand outline-none placeholder:font-normal placeholder:text-[#bfbfbf]" />
            <Err k="name" />
          </label>
          <button onClick={pickFloor} className="flex w-full flex-col gap-[4px] border-b-[0.8px] border-subtle pb-[12px] text-left">
            <span className="flex gap-[4px] whitespace-nowrap"><span className="text-[14px]">Tầng</span><span className="text-[12px] font-semibold text-brand">*</span></span>
            <span className="flex w-full items-center justify-end gap-[4px]">
              <span className={`min-w-px flex-1 text-[14px] ${floor ? "font-medium" : "text-[#bfbfbf]"}`}>{floor ? floor.name.replace("Tầng ", "") : "Chọn tầng"}</span>
              <Img name="angle-right-small" className="size-[20px]" />
            </span>
            <Err k="floor" />
          </button>
          <div className="flex w-full items-center gap-[8px]">
            <span className="shrink-0 whitespace-nowrap text-[14px]">Sức chứa</span>
            <span className="flex min-w-px flex-1 justify-end">
              <span className="flex w-[100px] items-center justify-between">
                <motion.button whileTap={guests > 1 ? { scale: 0.85 } : undefined} onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="Giảm"
                  className={`flex size-[28px] items-center justify-center rounded-full transition-colors ${guests > 1 ? "bg-brand-soft text-brand" : "bg-subtle text-[#bfbfbf]"}`}>
                  <span className="h-[1.5px] w-[10px] rounded-full bg-current" />
                </motion.button>
                <motion.span key={guests} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-right text-[16px] font-semibold">{guests}</motion.span>
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setGuests((g) => Math.min(50, g + 1))} aria-label="Tăng" className="flex size-[28px] items-center justify-center rounded-full bg-brand">
                  <Icon name="plus24" size={24} className="text-white" />
                </motion.button>
              </span>
            </span>
          </div>
        </div>

        {/* price table */}
        <div className="flex w-full flex-col gap-[12px] rounded-[27px] bg-surface p-[16px] drop-shadow-[0px_4px_14px_rgba(41,10,92,0.12)]">
          <p className="text-[16px] font-semibold">Bảng giá</p>
          <Timeline slots={slots} />
          <div className="flex w-full flex-col gap-[8px]">
            <AnimatePresence initial={false}>
              {slots.map((s, i) => (
                <SlotRow key={i} slot={s} color={SLOT_COLORS[i % SLOT_COLORS.length]} onFrom={() => pickTime(i, "from")} onTo={() => pickTime(i, "to")}
                  onPrice={(p) => setSlot(i, { price: p })} onRemove={() => setSlots((ss) => ss.filter((_, j) => j !== i))} />
              ))}
            </AnimatePresence>
          </div>
          <Err k="slots" />
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => setSlots((ss) => [...ss, { from: null, to: null, price: 0 }])}
            className="flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[19px] border border-brand py-[8px] transition-colors hover:bg-brand-soft">
            <Img name="plus20b" className="size-[20px]" />
            <span className="whitespace-nowrap text-[14px] font-semibold text-brand">Thêm khung giờ</span>
          </motion.button>
        </div>

        {r0 && (
          <button onClick={del} className="flex w-full items-center justify-center gap-[6px] overflow-clip py-[8px] active:opacity-60">
            <Img name="trash-minus" className="size-[20px]" />
            <span className="whitespace-nowrap text-[14px] font-semibold text-danger">Xóa phòng</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** Small floor picker sheet (used by "Tầng *"). */
export function PickFloor({ value, onPick, onClose, scope }) {
  const { allFloors } = useFloors(scope);
  return (
    <div className="flex w-full flex-col pb-[var(--sab)]">
      <SheetHeader title="Chọn tầng" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="flex w-full flex-col gap-[8px] px-[16px] py-[8px]">
        <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface px-[16px]">
          {allFloors.map((f, i) => (
            <button key={f.id} onClick={() => { onPick(f.id); onClose(); }} className={`flex w-full items-center gap-[12px] py-[14px] text-left active:opacity-60 ${i ? "border-t-[0.8px] border-subtle" : ""}`}>
              <span className="min-w-px flex-1 text-[14px]">{f.name}<span className="text-ink-2"> · {f.rooms.length ? `${f.rooms.length} phòng` : "Chưa có phòng"}</span></span>
              <Img name={value === f.id ? "br-radio-on" : "br-radio-off"} className="size-[20px]" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
