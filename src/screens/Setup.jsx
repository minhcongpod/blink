import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import EmptyState from "../components/EmptyState";
import { EqualTabs } from "../components/Tabs";
import { Initials, OutlineBtn, PageHeader, Pill, SaveBtn, Switch, TimeWheel } from "../components/Page";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";

/* ---------------- data ---------------- */
export const LABEL_ICONS = ["star", "heart", "cake", "crown", "sparkle", "fire", "gift", "briefcase", "mic", "music", "headphones", "speaker"];
export const LABEL_COLORS = ["#8C00FF", "#EF227B", "#FF8D28", "#E59400", "#2FB350", "#0088FF"];
export const BANKS = [
  ["ACB", "Ngân hàng TMCP Á Châu"], ["Agribank", "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam"],
  ["BIDV", "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam"], ["HDBank", "Ngân hàng TMCP Phát triển TP. Hồ Chí Minh"],
  ["MB Bank", "Ngân hàng TMCP Quân đội"], ["MSB", "Ngân hàng TMCP Hàng Hải Việt Nam"], ["OCB", "Ngân hàng TMCP Phương Đông"],
  ["Sacombank", "Ngân hàng TMCP Sài Gòn Thương Tín"], ["SHB", "Ngân hàng TMCP Sài Gòn – Hà Nội"], ["Techcombank", "Ngân hàng TMCP Kỹ Thương Việt Nam"],
  ["TPBank", "Ngân hàng TMCP Tiên Phong"], ["VIB", "Ngân hàng TMCP Quốc tế Việt Nam"], ["Vietcombank", "Ngân hàng TMCP Ngoại thương Việt Nam"],
  ["VietinBank", "Ngân hàng TMCP Công Thương Việt Nam"], ["VPBank", "Ngân hàng TMCP Việt Nam Thịnh Vượng"],
];

export const [useSetup, setSetup, getSetup] = createStore({
  open: [11, 0],
  hold: 15, late: 15, duration: 15, allowOpen: true, buffer: 60,
  bank: { code: "Vietcombank", acct: "19038208420" },
  labels: [
    { id: "l1", name: "Khách quen", icon: "star", color: LABEL_COLORS[0], active: true },
    { id: "l2", name: "VIP", icon: "star", color: LABEL_COLORS[1], active: true },
    { id: "l3", name: "Hẹn hò", icon: "star", color: LABEL_COLORS[2], active: true },
    { id: "l4", name: "Sự kiện công ty", icon: "briefcase", color: LABEL_COLORS[5], active: false },
  ],
  commission: [
    { id: "s1", name: "Minh Coong", init: "MC", short: "An", role: "Booking", code: "1234", room: 10, food: 5, status: "Đang làm" },
    { id: "s2", name: "Trần Thu Hà", init: "TH", short: "Hà", role: "Thu ngân", code: "1235", room: 8, food: 5, status: "Đang làm" },
    { id: "s3", name: "Lê Minh", init: "LM", short: "Minh", role: "Phục vụ", code: "1236", room: 0, food: 0, status: "Tạm dừng" },
  ],
});

const pad = (n) => String(n).padStart(2, "0");
export const fmtHM = ([h, m]) => `${pad(h)}:${pad(m)}`;

/* ---------------- shared rows ---------------- */
function HubRow({ icon, label, value, sub, onClick, faded }) {
  return (
    <motion.button whileTap={{ scale: 0.985 }} onClick={onClick}
      className={`flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] text-left shadow-card transition-opacity ${faded ? "opacity-20" : ""}`}>
      <Img name={icon} className="size-[20px]" />
      {sub ? (
        <span className="flex min-w-px flex-1 flex-col items-start justify-center gap-[2px]">
          <span className="text-[14px]">{label}</span>
          <span className="whitespace-nowrap text-[12px] text-ink-2">{sub}</span>
        </span>
      ) : <span className="min-w-px flex-1 text-[14px]">{label}</span>}
      {value && <span className="whitespace-nowrap text-[14px]">{value}</span>}
      <Img name="angle-right16" className="size-[16px]" />
    </motion.button>
  );
}

/** Figma "Thiết lập quán" (3016:31159). */
export function StoreSetup() {
  const nav = useNav();
  const s = useSetup();
  const openHours = () => nav.openSheet("time-wheel", {
    title: "Giờ mở cửa", h: s.open[0], m: s.open[1],
    onApply: (h, m) => { setSetup({ open: [h, m] }); nav.showToast(`Đã cập nhật giờ mở cửa ${fmtHM([h, m])}`); },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <PageHeader title="Thiết lập quán" />
      <div className="flex w-full flex-col gap-[12px] px-[16px]">
        <HubRow icon="door-open" label="Tầng và phòng" onClick={() => nav.push("floors-rooms")} />
        <HubRow icon="alarm-edit" label="Giờ mở cửa" value={fmtHM(s.open)} onClick={openHours} />
        <HubRow icon="calendar-edit" label="Cấu hình đặt phòng" onClick={() => nav.push("booking-config")} />
        <HubRow icon="tags" label="Nhãn đơn" onClick={() => nav.push("labels")} />
        <HubRow icon="badge-dollar20" label="Hoa hồng" onClick={() => nav.push("commission")} />
        <HubRow icon="bank" label="Tài khoản ngân hàng" sub={s.bank ? `${s.bank.code} - ${s.bank.acct}` : "Chưa liên kết"} onClick={() => nav.openSheet("bank-picker")} />
      </div>
    </div>
  );
}

/* ---------------- Time wheel sheet (Giờ mở cửa / thời lượng) ---------------- */
export function TimeWheelSheet({ title, h = 0, m = 0, onApply, onClose, min, max, hours, unit }) {
  const [v, setV] = useState([h, m]);
  const [err, setErr] = useState("");
  const apply = () => {
    const total = v[0] * 60 + v[1];
    if (min != null && (total < min || total > max)) { setErr(`Chọn trong khoảng ${min} – ${max} ${unit || "phút"}`); return; }
    onApply?.(v[0], v[1]); onClose();
  };
  return (
    <div className="flex w-full flex-col pb-[var(--sab)]">
      <SheetHeader title={title} onClose={onClose} className="!pt-[20px] h-[63px]" right={<SaveBtn onClick={apply} />} />
      <div className="flex w-full flex-col items-center gap-[8px] px-[16px] py-[8px]">
        <TimeWheel h={v[0]} m={v[1]} hours={hours} onChange={(a, b) => { setV([a, b]); setErr(""); }} />
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[12px] font-medium text-danger">{err}</motion.p>}</AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------- Cấu hình đặt phòng (3016:30601 / 30643) ---------------- */
function CfgRow({ label, hint, value, onClick, border, right }) {
  const Cmp = onClick ? motion.button : "div";
  return (
    <Cmp {...(onClick ? { whileTap: { scale: 0.99 }, onClick } : {})} className={`flex w-full items-center gap-[8px] text-left ${border}`}>
      <span className="flex min-w-px flex-1 flex-col gap-[2px] overflow-clip">
        <span className="w-full text-[14px]">{label}</span>
        {hint && <span className="w-full whitespace-pre-wrap text-[12px] text-ink-2">{hint}</span>}
      </span>
      {right || (
        <span className="flex shrink-0 items-center gap-[8px]">
          <motion.span key={value} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="whitespace-nowrap text-[14px] font-semibold">{value}</motion.span>
          <Img name="angle-right-small" className="size-[20px]" />
        </span>
      )}
    </Cmp>
  );
}

export function BookingConfig() {
  const nav = useNav();
  const s = useSetup();
  const [d, setD] = useState({ hold: s.hold, late: s.late, duration: s.duration, allowOpen: s.allowOpen, buffer: s.buffer });
  const [saving, setSaving] = useState(false);
  const dirty = ["hold", "late", "duration", "allowOpen", "buffer"].some((k) => d[k] !== s[k]);
  const pick = (k, title, min, max) => nav.openSheet("time-wheel", {
    title, h: Math.floor(d[k] / 60), m: d[k] % 60, min, max, hours: [...Array(13).keys()],
    onApply: (h, m) => setD((p) => ({ ...p, [k]: h * 60 + m })),
  });
  const save = () => { setSaving(true); setTimeout(() => { setSetup(d); setSaving(false); nav.pop(); nav.showToast("Đã lưu cấu hình đặt phòng"); }, 600); };
  const card = "flex w-full flex-col items-start rounded-[27px] bg-surface p-[16px] drop-shadow-[0px_4px_14px_rgba(41,10,92,0.12)]";
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <PageHeader title="Cấu hình đặt phòng" right={<SaveBtn onClick={save} disabled={!dirty} loading={saving} />} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px]">
        <div className={card}>
          <CfgRow label="Giữ chỗ chờ khách xác nhận" hint="Từ 5 – 120 phút" value={`${d.hold} phút`} border="border-b border-subtle py-[12px]" onClick={() => pick("hold", "Giữ chỗ chờ khách xác nhận", 5, 120)} />
          <CfgRow label="Cho phép đến trễ" hint="Từ  15 – 240 phút" value={`${d.late} phút`} border="pt-[12px]" onClick={() => pick("late", "Cho phép đến trễ", 15, 240)} />
        </div>
        <div className="flex w-full flex-col items-start overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <CfgRow label="Thời lượng chơi dự kiến mặc định của khách hàng" hint="Từ 30 – 720 phút" value={`${d.duration} phút`} onClick={() => pick("duration", "Thời lượng chơi dự kiến", 30, 720)} />
        </div>
        <div className={card}>
          <div className="flex w-full items-center gap-[24px] border-b border-subtle pb-[12px]">
            <span className="min-w-px flex-1 text-[14px]">Cho phép mở phòng khi đơn còn chờ xác nhận</span>
            <Switch label="Cho phép mở phòng khi đơn còn chờ xác nhận" on={d.allowOpen} onChange={(v) => setD((p) => ({ ...p, allowOpen: v }))} />
          </div>
          <CfgRow label="Khoảng đệm giữa hai lượt" value={`${d.buffer} phút`} border="pt-[12px]" onClick={() => pick("buffer", "Khoảng đệm giữa hai lượt", 0, 240)} />
        </div>
      </div>
    </div>
  );
}

/* ---------------- Nhãn đơn (3016:30918 / 30934 / 30985) ---------------- */
function LabelIcon({ icon, color, size = 24 }) {
  return <Icon name={`lb-${icon}`} size={size} style={{ color }} />;
}

export function Labels() {
  const nav = useNav();
  const { labels } = useSetup();
  const [tab, setTab] = useState("all");
  const [asc, setAsc] = useState(true);
  const list = useMemo(() => {
    const l = labels.filter((x) => tab === "all" || (tab === "on" ? x.active : !x.active));
    return asc ? l : [...l].reverse();
  }, [labels, tab, asc]);
  const open = (label) => nav.openSheet("label-editor", { label });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <PageHeader title="Nhãn đơn">
        <EqualTabs items={[{ value: "all", label: "Tất cả" }, { value: "on", label: "Đang dùng" }, { value: "off", label: "Đã dừng" }]} value={tab} onChange={setTab} />
      </PageHeader>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab + (list.length ? "" : "e")} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex w-full flex-1 flex-col">
          {list.length === 0 ? (
            <EmptyState img="empty-tag" className="flex-1 pb-[120px]" title="Chưa có nhãn đơn" desc="Tạo nhãn để phân loại đơn theo dịp, nguồn khách hoặc ưu tiên." action="Tạo nhãn đơn" actionClass="bg-brand-tint text-[12px]" onAction={() => open(null)} />
          ) : (
            <div className="flex w-full flex-col items-center gap-[12px] px-[16px] py-[8px]">
              <div className="flex w-full items-center justify-between overflow-clip px-[4px] pt-[4px]">
                <span className="whitespace-nowrap text-[14px]">{list.length} nhãn</span>
                <button onClick={() => setAsc((v) => !v)} className="flex items-center gap-[4px] active:opacity-60">
                  <span className="whitespace-nowrap text-[14px] font-medium text-brand">Ưu tiên: {asc ? "Thấp - Cao" : "Cao - Thấp"}</span>
                  <motion.span animate={{ rotate: asc ? 0 : 180 }}><Img name="sort-vertical" className="size-[20px]" /></motion.span>
                </button>
              </div>
              <AnimatePresence initial={false}>
                {list.map((l) => (
                  <motion.button layout key={l.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} whileTap={{ scale: 0.98 }} onClick={() => open(l)}
                    className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] text-left shadow-card">
                    <span className="flex size-[40px] shrink-0 items-center justify-center"><LabelIcon icon={l.icon} color={l.color} /></span>
                    <span className="min-w-px flex-1 truncate text-[14px] font-semibold">{l.name}</span>
                    <Pill tone={l.active ? "green" : "grey"}>{l.active ? "Đang dùng" : "Đã dừng"}</Pill>
                    <Img name="angle-right-small" className="size-[20px]" />
                  </motion.button>
                ))}
              </AnimatePresence>
              <OutlineBtn onClick={() => open(null)}>Tạo nhãn đơn</OutlineBtn>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Figma "Tạo nhãn đơn" (3016:31036 / 31075). */
export function LabelEditor({ label, onClose }) {
  const nav = useNav();
  const [name, setName] = useState(label?.name || "");
  const [icon, setIcon] = useState(label?.icon || "star");
  const [color, setColor] = useState(label?.color || LABEL_COLORS[0]);
  const [err, setErr] = useState("");
  const save = () => {
    if (!name.trim()) { setErr("Vui lòng nhập tên nhãn"); return; }
    const item = { id: label?.id || `l${Date.now()}`, name: name.trim(), icon, color, active: label ? label.active : true };
    setSetup((s) => ({ labels: label ? s.labels.map((x) => (x.id === label.id ? item : x)) : [...s.labels, item] }));
    onClose(); nav.showToast(label ? "Đã cập nhật nhãn đơn" : "Đã tạo nhãn đơn");
  };
  const del = () => { setSetup((s) => ({ labels: s.labels.filter((x) => x.id !== label.id) })); onClose(); nav.showToast("Đã xóa nhãn đơn"); };
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title={label ? "Sửa nhãn đơn" : "Tạo nhãn đơn"} onClose={onClose} className="!pt-[20px] h-[63px]" right={<SaveBtn onClick={save} />} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] py-[8px]">
        <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface p-[16px]">
          <label className="flex w-full items-start gap-[8px]">
            <span className="shrink-0 whitespace-nowrap text-[14px]">Tên nhãn</span>
            <input value={name} maxLength={24} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder="Vd: Khách quen"
              className="min-w-px flex-1 bg-transparent text-right text-[14px] font-medium caret-brand outline-none placeholder:font-normal placeholder:text-[#bfbfbf]" />
          </label>
          <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="pt-[4px] text-right text-[12px] font-medium text-danger">{err}</motion.p>}</AnimatePresence>
        </div>
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px]">
          <p className="text-[16px] font-semibold">Ký hiệu</p>
          <div className="flex w-full flex-wrap gap-[12px]">
            {LABEL_ICONS.map((k) => {
              const on = icon === k;
              return (
                <motion.button key={k} whileTap={{ scale: 0.88 }} onClick={() => setIcon(k)} aria-pressed={on} aria-label={k}
                  className={`flex size-[44px] items-center justify-center rounded-full transition-colors duration-200 ${on ? "bg-brand-soft" : "bg-subtle"}`}>
                  <Icon name={`lb-${k}`} size={24} className={on ? "text-brand" : "text-ink"} />
                </motion.button>
              );
            })}
          </div>
        </div>
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px]">
          <p className="text-[16px] font-semibold">Màu sắc</p>
          <div className="flex w-full items-start justify-between">
            {LABEL_COLORS.map((c) => {
              const on = color === c;
              return (
                <motion.button key={c} whileTap={{ scale: 0.88 }} onClick={() => setColor(c)} aria-pressed={on} aria-label={c}
                  className={`relative flex size-[44px] items-center justify-center rounded-full transition-colors duration-200 ${on ? "bg-brand-soft" : "bg-subtle"}`}>
                  <span className="size-[28px] rounded-full" style={{ background: c }} />
                  <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute"><Img name="check16w" className="size-[16px]" /></motion.span>}</AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>
        {label && (
          <button onClick={del} className="flex w-full items-center justify-center gap-[6px] overflow-clip py-[8px] active:opacity-60">
            <Img name="trash-minus" className="size-[20px]" />
            <span className="whitespace-nowrap text-[14px] font-semibold text-danger">Xóa nhãn</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Hoa hồng (3016:30786 / 30836) ---------------- */
export function Commission() {
  const nav = useNav();
  const { commission } = useSetup();
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <PageHeader title="Hoa hồng" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px]">
        <button onClick={() => nav.showToast("Mức hoa hồng chung sắp ra mắt")} className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-brand-soft p-[16px] text-left">
          <Img name="badge-dollar28" className="size-[28px]" />
          <span className="flex min-w-px flex-1 items-center gap-[8px]">
            <span className="flex min-w-px flex-1 flex-col gap-[2px] whitespace-nowrap text-[12px]">
              <span className="font-semibold text-brand">Mức hoa hồng chung</span>
              <span className="text-ink-2">Tối đa mỗi loại 50%</span>
            </span>
            <span className="flex h-[20px] shrink-0 items-center rounded-full border-[0.8px] border-brand-tint bg-surface px-[12px] text-[12px] font-semibold text-brand">Sắp có</span>
          </span>
        </button>
        {commission.map((p) => (
          <motion.button key={p.id} whileTap={{ scale: 0.985 }} onClick={() => nav.openSheet("commission-edit", { id: p.id })}
            className="flex w-full items-start gap-[12px] rounded-[27px] bg-surface p-[16px] text-left drop-shadow-[0px_4px_14px_rgba(41,10,92,0.12)]">
            <Initials text={p.init} />
            <span className="flex min-w-px flex-1 items-center gap-[8px] self-stretch">
              <span className="flex min-w-px flex-1 flex-col justify-center gap-[2px] whitespace-nowrap">
                <span className="truncate text-[14px] font-semibold">{p.name}</span>
                {(p.room > 0 || p.food > 0) && <motion.span key={`${p.room}-${p.food}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[12px] text-ink-2">Phòng {p.room}% • Món {p.food}%</motion.span>}
              </span>
              <Pill tone={p.status === "Đang làm" ? "green" : "grey"}>{p.status}</Pill>
              <Img name="angle-right-small" className="size-[20px]" />
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function PctRow({ label, value, onChange, border }) {
  return (
    <label className={`flex w-full items-center gap-[8px] ${border}`}>
      <span className="flex shrink-0 flex-col justify-center gap-[2px] whitespace-nowrap">
        <span className="text-[14px]">{label}</span>
        <span className="text-[12px] text-ink-2">Từ 0 đến 50</span>
      </span>
      <input value={value} inputMode="numeric" onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 2))}
        className="min-w-px flex-1 bg-transparent text-right text-[14px] font-semibold caret-brand outline-none" />
    </label>
  );
}

export function CommissionEdit({ id, onClose }) {
  const nav = useNav();
  const p = useSetup().commission.find((x) => x.id === id);
  const [room, setRoom] = useState(String(p.room));
  const [food, setFood] = useState(String(p.food));
  const bad = [room, food].some((v) => v === "" || +v > 50);
  const save = () => {
    if (bad) return;
    setSetup((s) => ({ commission: s.commission.map((x) => (x.id === id ? { ...x, room: +room, food: +food } : x)) }));
    onClose(); nav.showToast(`Đã cập nhật hoa hồng cho ${p.short}`);
  };
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Hoa hồng" onClose={onClose} className="!pt-[20px] h-[63px]" right={<SaveBtn onClick={save} disabled={bad} />} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] py-[8px]">
        <div className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px]">
          <Initials text={p.short[0]} size={52} />
          <span className="flex min-w-px flex-1 flex-col gap-[4px] overflow-clip">
            <span className="flex w-full items-center gap-[8px]">
              <span className="min-w-px flex-1 truncate text-[18px] font-semibold">{p.short}</span>
              <Pill tone={p.status === "Đang làm" ? "green" : "grey"}>{p.status}</Pill>
            </span>
            <span className="w-full text-[14px] text-ink-2">{p.role} • Mã nhân viên: {p.code}</span>
          </span>
        </div>
        <div className="flex w-full flex-col gap-[16px] overflow-clip rounded-[27px] bg-surface p-[16px]">
          <PctRow label="Hoa hồng phòng (%)" value={room} onChange={setRoom} border="border-b-[0.8px] border-subtle pb-[16px]" />
          <PctRow label="Hoa hồng món (%)" value={food} onChange={setFood} />
        </div>
        <AnimatePresence>{bad && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-[12px] font-medium text-danger">Mỗi loại hoa hồng từ 0 đến 50%</motion.p>}</AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------- Chọn ngân hàng (3016:30691) ---------------- */
export function BankPicker({ onClose }) {
  const nav = useNav();
  const { bank } = useSetup();
  const [code, setCode] = useState(bank?.code || null);
  const [acct, setAcct] = useState(bank?.acct || "");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const list = BANKS.filter(([c, n]) => (c + " " + n).toLowerCase().includes(q.trim().toLowerCase()));
  const TILES = ["Vietcombank", "VietinBank", "BIDV", "Agribank", "Techcombank", "MB Bank", "ACB", "VPBank", "TPBank", "Sacombank"];
  const save = () => {
    if (!code) { setErr("Vui lòng chọn ngân hàng"); return; }
    if (!/^\d{6,19}$/.test(acct)) { setErr("Số tài khoản gồm 6 – 19 chữ số"); return; }
    setSetup({ bank: { code, acct } }); onClose(); nav.showToast("Đã lưu tài khoản ngân hàng");
  };
  return (
    <div className="flex w-full flex-col pb-[var(--sab)]">
      <SheetHeader title="Chọn ngân hàng" onClose={onClose} className="!pt-[20px] h-[63px]" right={<SaveBtn onClick={save} />} />
      <div className="flex w-full flex-col gap-[12px] overflow-clip px-[16px] py-[8px]">
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px]">
          <p className="text-[16px] font-semibold">Tất cả ngân hàng</p>
          <label className="flex h-[44px] w-full items-center gap-[8px] rounded-[20px] border border-white bg-subtle px-[12px] py-[8px] focus-within:ring-2 focus-within:ring-brand/25">
            <Icon name="search" size={24} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm kiếm" className="min-w-px flex-1 bg-transparent text-[14px] font-medium caret-brand outline-none placeholder:text-[#bfbfbf]" />
          </label>
          {!q && (
            <div className="grid w-full grid-cols-5 gap-[8px]">
              {TILES.map((c) => {
                const on = code === c;
                return (
                  <motion.button key={c} whileTap={{ scale: 0.92 }} onClick={() => { setCode(c); setErr(""); }} aria-label={c} aria-pressed={on}
                    className={`flex h-[58.2px] items-center justify-center rounded-[14px] px-[4px] py-[12px] transition-colors ${on ? "border-[1.5px] border-brand bg-brand-soft" : "border-[1.5px] border-transparent bg-subtle"}`}>
                    <Img name="bank-vcb" className="aspect-[1280/440] w-full object-cover" />
                  </motion.button>
                );
              })}
            </div>
          )}
          <div className="no-scrollbar flex h-[203px] w-full flex-col gap-[8px] overflow-y-auto overscroll-contain">
            {list.length === 0 && <p className="py-[24px] text-center text-[13px] text-ink-2">Không tìm thấy ngân hàng “{q}”</p>}
            {list.map(([c, n]) => {
              const on = code === c;
              return (
                <button key={c} onClick={() => { setCode(c); setErr(""); }} className="flex w-full shrink-0 items-center gap-[12px] border-b-[0.5px] border-subtle pb-[8px] text-left active:opacity-60">
                  <span className="flex size-[32px] shrink-0 items-center justify-center overflow-clip rounded-[8px] border-[0.8px] border-subtle bg-surface px-[2px]"><Img name="bank-vcb" className="aspect-[1280/440] w-full object-cover" /></span>
                  <span className="flex min-w-px flex-1 flex-col gap-[2px] overflow-clip">
                    <span className={`w-full font-semibold ${on ? "text-[14px]" : "text-[12px]"}`}>{c}</span>
                    <span className={`w-full ${on ? "text-[12px] text-ink-2" : "text-[11px] font-medium text-ink-2"}`}>{n}</span>
                  </span>
                  {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Img name="check24-brand" className="size-[24px]" /></motion.span>}
                </button>
              );
            })}
          </div>
        </div>
        <label className="flex w-full items-start gap-[8px] overflow-clip rounded-[27px] bg-surface p-[16px] focus-within:ring-2 focus-within:ring-brand/25">
          <span className="shrink-0 whitespace-nowrap text-[14px] text-ink-2">Số tài khoản</span>
          <input value={acct} inputMode="numeric" onChange={(e) => { setAcct(e.target.value.replace(/\D/g, "").slice(0, 19)); setErr(""); }} placeholder="Nhập số tài khoản"
            className="min-w-px flex-1 bg-transparent text-right text-[14px] font-medium caret-brand outline-none placeholder:font-normal placeholder:text-[#bfbfbf]" />
        </label>
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-[12px] font-medium text-danger">{err}</motion.p>}</AnimatePresence>
      </div>
    </div>
  );
}
