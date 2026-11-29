import { AnimatePresence, motion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { Img } from "../components/Icon";
import { Spinner } from "../components/Button";
import { PageHeader, SaveBtn } from "../components/Page";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";
import { fmtHM, setSetup, useSetup } from "./Setup";

const CARD = "rounded-[27px] bg-surface shadow-card";
const STATUSES = ["Đang hoạt động", "Tạm ngưng"];
const MAX_IMG = 8;

/** Thông tin quán (Figma 3016:19020 trống · 3016:19075 đã có dữ liệu). */
export const [useStore, setStore] = createStore({
  logo: true,
  cover: true,
  gallery: [1, 2, 3, 4],
  status: STATUSES[0],
  name: "Nhà hàng Blink Sài Gòn",
  addr: "123 Nguyễn Thị Minh Khai, Quận 1, Thành phố Hồ Chí Minh",
  phone: "09123456789",
});

function Field({ label, value, onChange, placeholder, multiline, inputMode, maxLength, error }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!multiline || !ref.current) return;
    ref.current.style.height = "0px";
    ref.current.style.height = `${ref.current.scrollHeight}px`;
  }, [value, multiline]);
  const cls = "w-full resize-none bg-transparent text-[14px] font-medium leading-[normal] text-ink caret-brand outline-none placeholder:font-normal placeholder:text-ink-2";
  return (
    <label className="flex w-full flex-col items-start gap-[2px] border-b-[0.8px] border-subtle pb-[12px]">
      <span className="whitespace-nowrap text-[12px] text-ink-2">{label}</span>
      {multiline
        ? <textarea ref={ref} rows={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} className={cls} />
        : <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength} className={cls} />}
      <AnimatePresence>{error && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">{error}</motion.span>}</AnimatePresence>
    </label>
  );
}

function PickRow({ label, value, placeholder, onClick, last }) {
  return (
    <button onClick={onClick} className={`flex w-full flex-col items-start gap-[2px] text-left active:opacity-60 ${last ? "" : "border-b-[0.8px] border-subtle pb-[12px]"}`}>
      <span className="whitespace-nowrap text-[12px] text-ink-2">{label}</span>
      <span className="flex w-full items-center gap-[4px]">
        <span className={`min-w-px flex-1 text-[14px] ${value ? "font-medium" : "text-ink-2"}`}>{value || placeholder}</span>
        <Img name="angle-right-small" className="size-[20px]" />
      </span>
    </button>
  );
}

export function StoreInfo() {
  const nav = useNav();
  const saved = useStore();
  const setup = useSetup();
  const [f, setF] = useState(saved);
  const [busy, setBusy] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState({});
  const [open, setOpen] = useState(setup.open);
  const bank = setup.bank;
  const dirty = JSON.stringify(f) !== JSON.stringify(saved) || fmtHM(open) !== fmtHM(setup.open);
  const set = (patch) => { setF((p) => ({ ...p, ...patch })); setErr({}); };
  const upload = (k, fn) => { if (busy) return; setBusy(k); setTimeout(() => { fn(); setBusy(null); }, 700); };

  const hours = () => nav.openSheet("time-wheel", { title: "Giờ mở cửa", h: open?.[0] ?? 11, m: open?.[1] ?? 0, onApply: (h, m) => setOpen([h, m]) });
  const save = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Vui lòng nhập tên cơ sở";
    if (!f.addr.trim()) e.addr = "Vui lòng nhập địa chỉ";
    if (!/^0\d{8,10}$/.test(f.phone.replace(/\s/g, ""))) e.phone = "Hotline không hợp lệ";
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    setTimeout(() => {
      setStore({ ...f, name: f.name.trim(), addr: f.addr.trim() });
      setSetup({ open });
      setSaving(false); nav.pop(); nav.showToast("Đã cập nhật thông tin quán");
    }, 700);
  };

  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[calc(var(--sab)+24px)]">
      <PageHeader title="Cập nhật thông tin quán" right={<SaveBtn onClick={save} disabled={!dirty} loading={saving} />} />
      <div className="flex w-full flex-col gap-[12px] px-[16px]">
        {/* logo */}
        <div className="flex w-full items-center justify-center px-[16px] py-[8px]">
          <motion.button whileTap={{ scale: 0.95 }} aria-label="Đổi logo quán" onClick={() => (f.logo ? set({ logo: false }) : upload("logo", () => set({ logo: true })))}
            className={`relative flex size-[80px] items-center justify-center rounded-full ${f.logo ? "bg-brand-tint" : "bg-subtle"}`}>
            <AnimatePresence mode="wait" initial={false}>
              {busy === "logo" ? <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Spinner className="size-[24px] text-brand" /></motion.span>
                : f.logo ? <motion.span key="l" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0"><Img name="si-logo" className="size-full rounded-full object-cover" /></motion.span>
                : <motion.span key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Img name="image32" className="size-[32px]" /></motion.span>}
            </AnimatePresence>
            <span className="absolute bottom-[-6px] right-[-5px] flex size-[32px] items-center justify-center rounded-full border-2 border-white bg-brand"><Img name="br-edit20w" className="size-[20px]" /></span>
          </motion.button>
        </div>

        {/* Hình ảnh quán */}
        <div className={`flex w-full flex-col gap-[8px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Hình ảnh quán</p>
          <AnimatePresence mode="wait" initial={false}>
            {f.cover ? (
              <motion.div key="c" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative flex h-[136px] w-full flex-col justify-end overflow-clip rounded-[12px] px-[16px]">
                <Img name="si-cover" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-b from-[rgba(0,0,0,0)] from-20% to-[rgba(0,0,0,0.95)]" />
                <button onClick={() => set({ cover: false })} aria-label="Xoá ảnh bìa" className="absolute right-0 top-0 pr-[8px] pt-[8px]"><Img name="times20-img" className="size-[20px]" /></button>
                <p className="relative pb-[12px] text-[14px] font-semibold text-white">Ảnh bìa</p>
              </motion.div>
            ) : (
              <motion.button key="u" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.98 }} onClick={() => upload("cover", () => set({ cover: true }))}
                className="mt-[4px] flex w-full items-center gap-[12px] rounded-[12px] border-[0.8px] border-dashed border-brand bg-surface p-[16px] text-left">
                <Img name="image-plus28" className="size-[28px]" />
                <span className="flex min-w-px flex-1 flex-col gap-[2px] whitespace-nowrap">
                  <span className="text-[14px] font-semibold">Ảnh bìa</span>
                  <span className="text-[12px] text-ink-2">{busy === "cover" ? "Đang tải lên..." : "Chấp nhận tệp PNG,JPG"}</span>
                </span>
                {busy === "cover" ? <Spinner className="size-[18px] text-brand" /> : <span className="whitespace-nowrap text-[14px] font-semibold text-brand">Tải lên</span>}
              </motion.button>
            )}
          </AnimatePresence>
          {f.gallery.length > 0 && (
            <div className="grid w-full grid-cols-4 gap-[8px]">
              <AnimatePresence initial={false}>
                {f.gallery.map((id) => (
                  <motion.div key={id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="relative aspect-square overflow-clip rounded-[12px] bg-surface">
                    <Img name="si-gal" className="absolute inset-0 size-full object-cover" />
                    <button onClick={() => set({ gallery: f.gallery.filter((x) => x !== id) })} aria-label="Xoá ảnh" className="absolute right-0 top-0 p-[4px]"><Img name="times20-img" className="size-[20px]" /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
          {f.gallery.length < MAX_IMG && (
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => upload("gal", () => set({ gallery: [...f.gallery, Date.now()] }))}
              className="mt-[4px] flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[14px] bg-brand-soft py-[8px]">
              {busy === "gal" ? <Spinner className="size-[18px] text-brand" /> : <Img name="plus20b" className="size-[20px]" />}
              <span className="whitespace-nowrap text-[14px] font-semibold text-brand">{busy === "gal" ? "Đang tải lên..." : "Thêm ảnh quán"}</span>
            </motion.button>
          )}
        </div>

        {/* Trạng thái */}
        <button onClick={() => set({ status: STATUSES[(STATUSES.indexOf(f.status) + 1) % STATUSES.length] })} className={`flex w-full items-start p-[16px] text-left active:opacity-70 ${CARD}`}>
          <span className="min-w-px flex-1 text-[14px]">Trạng thái</span>
          <span className="flex shrink-0 items-center gap-[4px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={f.status} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="whitespace-nowrap text-[14px] font-medium">{f.status}</motion.span>
            </AnimatePresence>
            <Img name="sort-vertical" className="size-[20px]" />
          </span>
        </button>

        {/* Thông tin chung */}
        <div className={`flex w-full flex-col gap-[12px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Thông tin chung</p>
          <Field label="Tên cơ sở" value={f.name} onChange={(v) => set({ name: v })} placeholder="Nhập tên cơ sở" maxLength={60} error={err.name} />
          <Field label="Địa chỉ" value={f.addr} onChange={(v) => set({ addr: v })} placeholder="Nhập địa chỉ" multiline maxLength={160} error={err.addr} />
          <Field label="Hotline" value={f.phone} onChange={(v) => set({ phone: v.replace(/[^\d ]/g, "") })} placeholder="Nhập hotline" inputMode="tel" maxLength={14} error={err.phone} />
          <PickRow label="Giờ mở cửa" value={open ? fmtHM(open) : ""} placeholder="Chọn giờ mở cửa" onClick={hours} />
          <PickRow label="Tài khoản ngân hàng" value={bank ? `${bank.code} - ${bank.acct}` : ""} placeholder="Chọn ngân hàng" onClick={() => nav.openSheet("bank-picker")} last />
        </div>
      </div>
    </div>
  );
}
