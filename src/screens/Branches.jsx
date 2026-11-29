import { AnimatePresence, motion, Reorder } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import StatusBar from "../components/StatusBar";
import { Img } from "../components/Icon";
import { Spinner } from "../components/Button";
import { OutlineBtn, PageHeader, Switch } from "../components/Page";
import { BillingToggle, PLANS, PlanCard, PromoLine, planById } from "../components/Plan";
import { useNav } from "../lib/nav";
import { getBranches, setBranches, useBranches } from "../lib/branches";
import { ProMax } from "./Account";
import { FloorStepper, RoomRow } from "./FloorsRooms";
import { getRegFloors, REG_SEED, setRegFloors, useRegFloors } from "../lib/regFloors";
import { setAuth } from "../lib/auth";

const pad = (n) => String(n).padStart(2, "0");
const fmtRange = (o, c) => (o && c ? `${pad(o[0])}:${pad(o[1])} – ${pad(c[0])}:${pad(c[1])}${c[0] * 60 + c[1] <= o[0] * 60 + o[1] ? " hôm sau" : ""}` : "");

/* ---------- BR-01 · Cơ sở của tôi (3016:22532) ---------- */
export function BranchCard({ b, onClick, right }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick}
      className="flex w-full items-start gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] text-left shadow-card">
      <span className="relative size-[36px] shrink-0">
        <Img name={b.logo ? "br-logo-ph" : "acc-mic"} className="size-[36px] rounded-full border-[1.5px] border-white object-cover" />
        {b.verified && <Img name="verify" className="absolute right-[-3.09px] top-[26px] size-[15.4px]" />}
      </span>
      <span className="flex min-w-px flex-1 flex-col gap-[4px]">
        <span className="flex w-full items-start gap-[12px]">
          <span className="flex min-w-px flex-1 flex-col items-start gap-[6px] overflow-clip">
            <ProMax />
            <span className="flex max-w-full items-center gap-[4px]">
              <span className="truncate text-[14px] font-semibold">{b.name}</span>
              {b.verified && <Img name="verify" className="size-[16px]" />}
            </span>
          </span>
          {right}
        </span>
        <span className="w-full text-[12px] text-ink-2">{b.addr}</span>
        <span className="flex w-full items-center gap-[4px] overflow-clip whitespace-nowrap text-[12px]">
          <span className="text-ink-2">{b.phone}</span>
          <span className={`font-semibold ${b.tone}`}>• {b.status}</span>
        </span>
      </span>
    </motion.button>
  );
}

export function BranchList() {
  const nav = useNav();
  const { list, current } = useBranches();
  const pick = (b) => {
    if (b.status === "Chấm dứt") return nav.showToast("Chi nhánh đã chấm dứt hoạt động", { icon: "times", tone: "error" });
    if (b.id === current) return nav.showToast("Đây là chi nhánh đang dùng");
    setBranches({ current: b.id });
    nav.showToast("Đã chuyển chi nhánh");
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Cơ sở của tôi" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[32px] pt-[4px]">
        <AnimatePresence initial={false}>
          {list.map((b) => (
            <motion.div key={b.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full">
              <BranchCard b={b} onClick={() => pick(b)} />
            </motion.div>
          ))}
        </AnimatePresence>
        <OutlineBtn onClick={() => nav.push("branch-create")}>Tạo chi nhánh</OutlineBtn>
      </div>
    </div>
  );
}

/* ---------- step chips ---------- */
const STEPS = ["Thông tin", "Gói dịch vụ", "Phòng"];
function StepChips({ step, onGo }) {
  return (
    <div className="flex w-full items-center overflow-clip">
      {STEPS.map((l, i) => {
        const n = i + 1, done = n < step, on = n === step;
        return (
          <div key={l} className="contents">
            {i > 0 && <span className="h-px min-w-[8px] flex-1 bg-line" />}
            <motion.button whileTap={done ? { scale: 0.95 } : undefined} onClick={() => done && onGo(n)}
              className={`flex h-[36px] shrink-0 items-center gap-[6px] overflow-clip rounded-full pl-[8px] pr-[12px] transition-colors duration-200 ${on ? "border border-brand bg-brand-soft" : done ? "border border-transparent bg-brand-soft" : "border border-transparent bg-subtle"}`}>
              <span className={`flex size-[20px] items-center justify-center rounded-full transition-colors ${on || done ? "bg-brand text-white" : "bg-surface"}`}>
                <AnimatePresence mode="wait" initial={false}>
                  {done ? (
                    <motion.span key="d" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Img name="step-check14" className="size-[14px]" /></motion.span>
                  ) : (
                    <motion.span key="n" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-[12px] font-semibold">{n}</motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className={`whitespace-nowrap text-[12px] font-semibold ${on || done ? "text-ink" : "text-ink-2"}`}>{l}</span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- field ---------- */
function Field({ label, value, onChange, placeholder, inputMode, last, error, multiline, maxLength }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (multiline && ref.current) { ref.current.style.height = "0px"; ref.current.style.height = `${ref.current.scrollHeight}px`; }
  }, [value, multiline]);
  const Cmp = multiline ? "textarea" : "input";
  return (
    <label className={`flex w-full flex-col gap-[2px] ${last ? "" : "border-b-[0.8px] pb-[12px]"} ${error ? "border-danger" : "border-subtle"}`}>
      <span className="whitespace-nowrap text-[12px] text-ink-2">{label}</span>
      <Cmp ref={ref} rows={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength}
        className="w-full resize-none overflow-hidden bg-transparent text-[14px] font-medium leading-[normal] text-ink caret-brand outline-none placeholder:font-normal placeholder:text-ink-2" />
      <AnimatePresence>
        {error && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">{error}</motion.span>}
      </AnimatePresence>
    </label>
  );
}

function PickRow({ label, value, placeholder, onClick, error }) {
  return (
    <button onClick={onClick} className="flex w-full flex-col gap-[2px] text-left">
      <span className="whitespace-nowrap text-[12px] text-ink-2">{label}</span>
      <span className="flex w-full items-center justify-end gap-[4px]">
        <span className={`min-w-px flex-1 text-[14px] ${value ? "font-medium text-ink" : "text-ink-2"}`}>{value || placeholder}</span>
        <Img name="angle-right-small" className="size-[20px]" />
      </span>
      <AnimatePresence>
        {error && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">{error}</motion.span>}
      </AnimatePresence>
    </button>
  );
}

/* ---------- BR-02 · Thông tin (3016:22622 / 22682) ---------- */
function StepInfo({ d, set, errors, reg }) {
  const nav = useNav();
  const [busy, setBusy] = useState(null);
  const upload = (k) => { if (busy) return; setBusy(k); setTimeout(() => { set({ [k]: true }); setBusy(null); }, 700); };
  const hours = () => nav.openSheet("time-wheel", {
    title: "Giờ mở cửa", h: d.open?.[0] ?? 18, m: d.open?.[1] ?? 0,
    onApply: (h, m) => setTimeout(() => nav.openSheet("time-wheel", {
      title: "Giờ đóng cửa", h: d.close?.[0] ?? 2, m: d.close?.[1] ?? 0,
      onApply: (h2, m2) => set({ open: [h, m], close: [h2, m2] }),
    }), 280),
  });
  return (
    <>
      <div className="flex w-full flex-col items-center justify-center gap-[16px] rounded-[27px] px-[16px] py-[8px]">
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => (d.logo ? set({ logo: false }) : upload("logo"))} aria-label="Tải logo"
          className="relative flex size-[80px] items-center justify-center rounded-full bg-subtle">
          <AnimatePresence mode="wait" initial={false}>
            {busy === "logo" ? <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Spinner className="size-[24px] text-brand" /></motion.span>
              : d.logo ? <motion.span key="l" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 rounded-full bg-brand-tint"><Img name="br-logo-ph" className="size-full rounded-full object-cover" /></motion.span>
              : <motion.span key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Img name="image32" className="size-[32px]" /></motion.span>}
          </AnimatePresence>
          <span className="absolute bottom-[-6px] right-[-5px] flex size-[32px] items-center justify-center rounded-full border-2 border-white bg-brand">
            <Img name="br-edit20w" className="size-[20px]" />
          </span>
        </motion.button>
        <p className="w-full text-center text-[16px] font-semibold">Logo</p>
      </div>
      <div className="flex w-full flex-col gap-[8px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
        <p className="w-full text-[16px] font-semibold">Ảnh bìa</p>
        <AnimatePresence mode="wait" initial={false}>
          {d.cover ? (
            <motion.div key="img" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative h-[150px] w-full overflow-clip rounded-[20px]">
              <Img name="br-cover" className="absolute inset-0 size-full object-cover" />
              <button onClick={() => set({ cover: false })} aria-label="Xoá ảnh bìa" className="absolute right-0 top-0 pr-[8px] pt-[8px]">
                <Img name="times20-img" className="size-[20px]" />
              </button>
            </motion.div>
          ) : (
            <motion.button key="up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.98 }} onClick={() => upload("cover")}
              className="flex w-full items-center gap-[12px] rounded-[12px] border-[0.8px] border-dashed border-brand bg-surface p-[16px] text-left">
              <Img name="image-plus28" className="size-[28px]" />
              <span className="min-w-px flex-1 whitespace-nowrap text-[12px] text-ink-2">{busy === "cover" ? "Đang tải lên..." : "Chấp nhận tệp PNG,JPG"}</span>
              {busy === "cover" ? <Spinner className="size-[18px] text-brand" /> : <span className="whitespace-nowrap text-[14px] font-semibold text-brand">Tải lên</span>}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
        <p className="w-full text-[16px] font-semibold">{reg ? "Thông tin nhà hàng" : "Thông tin chi nhánh"}</p>
        <Field label={reg ? "Tên nhà hàng" : "Tên chi nhánh"} value={d.name} onChange={(v) => set({ name: v })} placeholder={reg ? "Nhập tên nhà hàng" : "Nhập tên chi nhánh"} error={errors.name} maxLength={60} />
        <Field label="Địa chỉ" value={d.addr} onChange={(v) => set({ addr: v })} placeholder="Nhập địa chỉ" error={errors.addr} multiline maxLength={160} />
        <Field label="Hotline" value={d.phone} onChange={(v) => set({ phone: v.replace(/[^\d ]/g, "") })} placeholder="Nhập hotline" inputMode="tel" error={errors.phone} maxLength={14} />
        <PickRow label="Giờ mở cửa" value={fmtRange(d.open, d.close)} placeholder="Chọn giờ mở cửa" onClick={hours} error={errors.hours} />
      </div>
    </>
  );
}

/* ---------- BR-03 · Chọn gói (3016:22742 / 25374) ---------- */
function StepPlan({ d, set }) {
  return (
    <div className="flex w-full flex-col items-start gap-[12px]">
      <p className="w-full text-center text-[20px] font-semibold">Chọn gói theo cách quán bạn<br />vận hành</p>
      <BillingToggle yearly={d.yearly} onChange={(v) => set({ yearly: v })} />
      <PromoLine />
      {PLANS.map((p) => (
        <PlanCard key={p.id} plan={p} yearly={d.yearly} current={p.id === "basic"} selected={d.plan === p.id} onSelect={() => set({ plan: p.id })} />
      ))}
    </div>
  );
}

/* ---------- BR-04 · Tầng và phòng ban đầu (3016:23026) ---------- */
function StepRooms({ d, set }) {
  const nav = useNav();
  const floors = d.floors;
  const setFloors = (fn) => set({ floors: fn(floors) });
  const minus = () => {
    if (floors.length <= 1) return;
    const last = floors[floors.length - 1];
    if (last.rooms > 0) return nav.showToast(`${last.name} đang có phòng`, { icon: "times", tone: "error" });
    setFloors((fs) => fs.slice(0, -1));
  };
  const addRoom = () => {
    const i = floors.findLastIndex((f) => f.on);
    if (i < 0) return nav.showToast("Hãy mở ít nhất một tầng", { icon: "times", tone: "error" });
    setFloors((fs) => fs.map((f, j) => (j === i ? { ...f, rooms: f.rooms + 1 } : f)));
    nav.showToast(`Đã thêm phòng vào ${floors[i].name}`);
  };
  return (
    <>
      <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
        <div className="flex w-full items-center overflow-clip">
          <p className="min-w-px flex-1 whitespace-nowrap text-[14px] font-semibold">Số tầng</p>
          <div className="flex items-center gap-[30px]">
            <motion.button whileTap={{ scale: 0.85 }} onClick={minus} disabled={floors.length <= 1} aria-label="Bớt tầng" className={`transition-opacity ${floors.length <= 1 ? "opacity-30" : ""}`}>
              <Img name="minus28" className="size-[28px]" />
            </motion.button>
            <motion.p key={floors.length} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="min-w-[10px] text-right text-[16px] font-semibold">{floors.length}</motion.p>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setFloors((fs) => [...fs, { id: `nf${Date.now()}`, name: `TẦNG ${fs.length + 1}`, on: true, rooms: 0 }])} aria-label="Thêm tầng">
              <Img name="plus28" className="size-[28px]" />
            </motion.button>
          </div>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {floors.map((f) => (
          <motion.div key={f.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="w-full shrink-0">
            <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
              <div className="flex w-full items-center gap-[12px] overflow-clip">
                <span className={`flex min-w-px flex-1 items-center gap-[4px] transition-opacity ${f.on ? "" : "opacity-50"}`}>
                  <span className="min-w-px flex-1 text-[14px] font-semibold">{f.name}</span>
                  <span className="whitespace-nowrap text-[12px] text-ink-2">{f.rooms ? `${f.rooms} phòng` : "Chưa có phòng"}</span>
                </span>
                <Switch label={`Mở ${f.name}`} on={f.on} onChange={(v) => setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, on: v } : x)))} />
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <OutlineBtn icon="plus20" onClick={addRoom}>Thêm phòng</OutlineBtn>
    </>
  );
}

/* ---------- Đăng ký nhà hàng · Phòng (3016:26999 / 32115) ---------- */
function StepRoomsReg() {
  const nav = useNav();
  const { floors } = useRegFloors();
  const setFloors = (fn) => setRegFloors((st) => ({ floors: fn(st.floors) }));
  const removeFloor = () => {
    const last = floors[floors.length - 1];
    if (floors.length <= 1) return;
    if (last.rooms.length) return nav.showToast(`${last.name} còn phòng, hãy chuyển phòng trước khi bớt tầng`, { icon: "times", tone: "error" });
    setFloors((fs) => fs.slice(0, -1));
  };
  const toggleFloor = (f, on) => {
    if (on) return setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, closed: false } : x)));
    nav.openSheet("confirm", {
      title: `Đóng ${f.name}?`, confirm: "Đóng tầng",
      desc: "Không nhận đặt phòng mới ở tầng này. Đơn đã đặt vẫn được giữ, phòng đang hoạt động vẫn tiếp tục. Tầng và phòng vẫn hiện trong màn quản lý.",
      onConfirm: () => setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, closed: true } : x))),
    });
  };
  const toggleRoom = (f, r, on) => {
    const apply = (closed) => setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, rooms: x.rooms.map((y) => (y.id === r.id ? { ...y, closed } : y)) } : x)));
    if (on) return apply(false);
    nav.openSheet("confirm", { title: `Đóng phòng ${r.name.toUpperCase()}?`, confirm: "Đóng phòng", desc: "Phòng sẽ không còn trong vận hành nhưng lịch sử đặt phòng vẫn được giữ.", onConfirm: () => apply(true) });
  };
  const addRoom = (floorId) => nav.push("room-editor", { scope: "reg", floorId: floorId || floors.find((f) => !f.closed)?.id || floors[0].id });
  return (
    <>
      <div className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
        <span className="min-w-px flex-1 text-[14px] font-semibold">Số tầng</span>
        <FloorStepper value={floors.length} onMinus={removeFloor} onPlus={() => setFloors((fs) => [...fs, { id: `rf${Date.now()}`, name: `Tầng ${fs.length + 1}`, rooms: [] }])} />
      </div>
      <AnimatePresence initial={false}>
        {floors.map((f) => (
          <motion.div key={f.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginTop: -12 }}
            className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
            <div className="flex w-full items-center gap-[8px] overflow-clip">
              <span className={`flex min-w-px flex-1 items-center gap-[4px] overflow-clip whitespace-nowrap ${f.closed ? "opacity-50" : ""}`}>
                <span className="text-[16px] font-semibold">{f.name}</span>
                <span className="text-[12px] text-ink-2">· {f.rooms.length ? `${f.rooms.length} phòng` : "Chưa có phòng"}</span>
              </span>
              <Switch label={`Mở ${f.name}`} on={!f.closed} onChange={(v) => toggleFloor(f, v)} />
            </div>
            {f.rooms.length > 0 && (
              <Reorder.Group as="div" axis="y" values={f.rooms} onReorder={(rs) => setFloors((fs) => fs.map((x) => (x.id === f.id ? { ...x, rooms: rs } : x)))} className="flex w-full flex-col gap-[12px]">
                {f.rooms.map((r, i) => <RoomRow key={r.id} room={r} last={i === f.rooms.length - 1} onToggle={(v) => toggleRoom(f, r, v)} onOpen={() => nav.push("room-editor", { scope: "reg", roomId: r.id })} />)}
              </Reorder.Group>
            )}
            {!f.rooms.length && floors.some((x) => x.rooms.length) && (
              <button onClick={() => addRoom(f.id)} className="flex w-full items-center justify-center gap-[4px] overflow-clip rounded-[14px] border border-dashed border-brand-on-dark bg-surface p-[16px]">
                <Img name="plus20-light" className="size-[20px]" />
                <span className="whitespace-nowrap text-[12px] text-brand-on-dark">Kéo phòng chưa xếp vào đây</span>
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
      <OutlineBtn icon="plus20" onClick={() => addRoom()}>Thêm phòng</OutlineBtn>
    </>
  );
}

/* ---------- flow ---------- */
const EMPTY = { name: "", addr: "", phone: "", open: null, close: null, logo: false, cover: false, yearly: false, plan: "max", floors: [{ id: "nf1", name: "TẦNG 1", on: true, rooms: 0 }] };

export function CreateBranch({ mode }) {
  const nav = useNav();
  const reg = mode === "register";
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const scroller = useRef(null);
  const set = (p) => { setD((s) => ({ ...s, ...p })); setErrors((e) => { const n = { ...e }; Object.keys(p).forEach((k) => delete n[k === "open" ? "hours" : k]); return n; }); };
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); scroller.current?.closest("[data-vscroll]")?.scrollTo({ top: 0, behavior: "smooth" }); };
  const dirty = d.name || d.addr || d.phone || d.logo || d.cover;
  const back = () => {
    if (step > 1) return go(step - 1);
    if (!dirty) return nav.pop();
    if (reg) return nav.openSheet("confirm", { title: "Huỷ đăng ký nhà hàng?", desc: "Thông tin bạn đã nhập sẽ không được lưu.", confirm: "Huỷ đăng ký", cancel: "Tiếp tục nhập", onConfirm: () => { setRegFloors({ floors: REG_SEED }); nav.pop(); } });
    nav.openSheet("confirm", { title: "Huỷ tạo chi nhánh?", desc: "Thông tin bạn đã nhập sẽ không được lưu.", confirm: "Huỷ tạo", cancel: "Tiếp tục nhập", onConfirm: () => nav.pop() });
  };
  const validate = () => {
    const e = {};
    if (!d.name.trim()) e.name = "Vui lòng nhập tên chi nhánh";
    if (!d.addr.trim()) e.addr = "Vui lòng nhập địa chỉ";
    const digits = d.phone.replace(/\D/g, "");
    if (!digits) e.phone = "Vui lòng nhập hotline";
    else if (!/^0\d{8,10}$/.test(digits)) e.phone = "Hotline không hợp lệ";
    if (!d.open) e.hours = "Vui lòng chọn giờ mở cửa";
    setErrors(e);
    return !Object.keys(e).length;
  };
  const finish = (skip) => {
    setBusy(skip ? "skip" : "done");
    if (reg) {
      return setTimeout(() => {
        setBusy(false);
        const fl = getRegFloors().floors;
        setAuth({ restaurant: { name: d.name.trim(), addr: d.addr.trim(), phone: d.phone.trim(), plan: d.plan, yearly: d.yearly, cover: !!d.cover, logo: !!d.logo, open: d.open, floors: fl.length, rooms: fl.reduce((a, f) => a + f.rooms.length, 0) } });
        nav.push("reg-welcome");
      }, 700);
    }
    setTimeout(() => {
      const fl = skip ? [] : d.floors;
      const b = {
        id: `b${Date.now()}`, name: d.name.trim(), addr: d.addr.trim(), phone: d.phone.trim(), status: "Hoạt động", tone: "text-success",
        verified: false, logo: d.logo, plan: d.plan, hours: fmtRange(d.open, d.close),
        floors: fl.length, rooms: fl.reduce((a, f) => a + f.rooms, 0),
      };
      setBranches({ list: [...getBranches().list, b] });
      nav.replace("branch-success", { id: b.id });
    }, 600);
  };
  return (
    <div ref={scroller} className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title={reg ? "Đăng ký nhà hàng" : "Tạo chi nhánh"} onBack={back} />
      <div className="flex w-full flex-1 flex-col gap-[12px] overflow-x-clip px-[16px] pb-[24px]">
        <StepChips step={step} onGo={go} />
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={step} custom={dir} variants={{ in: (k) => ({ x: 40 * k, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (k) => ({ x: -40 * k, opacity: 0 }) }}
            initial="in" animate="on" exit="out" transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className={`flex w-full flex-col ${step === 2 ? "gap-[16px] pt-[4px]" : "gap-[12px]"}`}>
            {step === 1 && <StepInfo d={d} set={set} errors={errors} reg={reg} />}
            {step === 2 && <StepPlan d={d} set={set} />}
            {step === 3 && (reg ? <StepRoomsReg /> : <StepRooms d={d} set={set} />)}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sticky bottom-0 z-10 flex w-full gap-[12px] bg-surface px-[16px] pb-[var(--sab)] pt-[8px]">
        {step === 1 && (
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => (validate() ? go(2) : nav.showToast("Vui lòng điền đủ thông tin", { icon: "times", tone: "error" }))}
            className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">Tiếp tục</motion.button>
        )}
        {step === 2 && (
          <>
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => go(1)} className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-subtle px-[16px] text-[16px] font-semibold">Quay lại</motion.button>
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => go(3)} className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">Tiếp tục</motion.button>
          </>
        )}
        {step === 3 && (
          <>
            <motion.button whileTap={{ scale: 0.98 }} disabled={!!busy} onClick={() => (reg ? go(2) : finish(true))} className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-subtle px-[16px] text-[16px] font-semibold">
              {busy === "skip" ? <Spinner className="size-[20px] text-ink" /> : reg ? "Quay lại" : "Bỏ qua"}
            </motion.button>
            <motion.button whileTap={{ scale: 0.98 }} disabled={!!busy} onClick={() => finish(false)} className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">
              {busy === "done" ? <Spinner className="size-[20px] text-white" /> : "Hoàn thành"}
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- BR-05 · Chi nhánh đã được tạo (3016:23060) ---------- */
export function BranchSuccess({ id }) {
  const nav = useNav();
  const b = useBranches().list.find((x) => x.id === id) || getBranches().list[0];
  const plan = planById(b.plan);
  const rows = [
    ["Tên", b.name], ["Hotline", b.phone], ["Địa chỉ", b.addr], ["Giờ mở cửa", b.hours || "—"],
    ["Gói nhân sự", plan.id === "basic" ? "Cơ Bản" : plan.name], ["Phòng", b.floors ? `${b.floors} tầng · ${b.rooms} phòng` : "Chưa thiết lập"],
  ];
  const acts = [
    ["user-plus20", "Mời nhân sự", "Gửi link mời Booking, Lễ tân, Phục vụ", () => nav.push("staff-invite")],
    ["user-star20", "Bổ nhiệm quản lý", "Giao chi nhánh cho người quản lý", () => nav.push("appoint-manager")],
    ["wallet20", "Thiết lập Thu ngân", "Đăng nhập máy Thu ngân bằng hotline", () => nav.push("cashier")],
  ];
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <StatusBar className="!h-[62px]" />
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] py-[24px]">
        <div className="flex w-full flex-col items-center gap-[8px] overflow-clip pb-[8px]">
          <motion.span initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.1 }}
            className="flex size-[60px] items-center justify-center">
            <Img name="success-3d" className="size-[56.724px]" />
          </motion.span>
          <p className="whitespace-nowrap text-[18px] font-semibold">Tạo chi nhánh thành công</p>
          <p className="w-full text-center text-[14px] text-ink-2">{b.name} đã sẵn sàng. Bạn có thể mời nhân sự và mở nhận đặt phòng ngay.</p>
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <p className="text-[16px] font-semibold">Thông tin chi nhánh</p>
          <div className="flex w-full flex-col gap-[12px]">
            {rows.map(([l, v], i) => (
              <div key={l} className={`flex w-full flex-col justify-center gap-[2px] overflow-clip ${i < rows.length - 1 ? "border-b border-subtle pb-[12px]" : ""}`}>
                <p className="whitespace-nowrap text-[12px] text-ink-2">{l}</p>
                <p className="w-full text-[14px] font-medium">{v}</p>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          {acts.map(([ic, t, s, fn], i) => (
            <motion.button key={t} whileTap={{ scale: 0.98 }} onClick={fn} className={`flex w-full items-center gap-[12px] overflow-clip text-left ${i < acts.length - 1 ? "border-b border-subtle pb-[12px]" : ""}`}>
              <Img name={ic} className="size-[20px]" />
              <span className="flex min-w-px flex-1 flex-col gap-[2px] overflow-clip">
                <span className="whitespace-nowrap text-[14px] font-semibold">{t}</span>
                <span className="w-full text-[12px] text-ink-2">{s}</span>
              </span>
              <Img name="angle-right16" className="size-[16px]" />
            </motion.button>
          ))}
        </motion.div>
      </div>
      <div className="sticky bottom-0 z-10 flex w-full bg-surface px-[16px] pb-[var(--sab)] pt-[8px]">
        <motion.button whileTap={{ scale: 0.98 }} onClick={() => (nav.stack[nav.stack.length - 2]?.name === "branch-list" ? nav.pop() : nav.replace("branch-list"))} className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">Về danh sách</motion.button>
      </div>
    </div>
  );
}
