import { AnimatePresence, motion } from "framer-motion";
import { useId, useMemo, useRef, useState } from "react";
import { Icon, Img } from "../components/Icon";
import { PageHeader } from "../components/Page";
import EmptyState from "../components/EmptyState";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";
import { Bar, Btn, SCARD } from "./Staff";

export const [useContacts, setContacts] = createStore({
  list: [
    { id: 1, name: "Minh Coong", phone: "0901 234 568", note: "", bookings: 3, mine: true },
    { id: 2, name: "Bảo Ngọc", phone: "0901 777 345", note: "", bookings: 3, mine: true },
    { id: 3, name: "Chị Hạnh · Công ty Sao Mai", phone: "0901 777 345", note: "Khách công ty, hay đặt phòng VIP", bookings: 3, mine: false },
  ],
});
const TABS = ["Tất cả", "Của tôi", "Của người khác"];
const fmtPhone = (v) => v.replace(/\D/g, "").slice(0, 11).replace(/^(\d{4})(\d{0,3})(\d{0,4}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" "));
const initial = (n) => (n.trim()[0] || "?").toUpperCase();

function EqTabs({ value, onChange }) {
  const id = useId();
  return (
    <div className="flex w-full gap-[16px] px-[16px]">
      {TABS.map((t) => {
        const on = t === value;
        return (
          <button key={t} onClick={() => onChange(t)} className="relative flex h-[40px] min-w-px flex-1 items-start justify-center pt-[12px]">
            <span className={`whitespace-nowrap text-[14px] font-semibold transition-colors ${on ? "text-brand" : "text-ink"}`}>{t}</span>
            {on && <motion.span layoutId={`eq-${id}`} transition={{ type: "spring", stiffness: 500, damping: 38 }} className="absolute inset-x-[4px] bottom-0 h-[2px] rounded-full bg-brand" />}
          </button>
        );
      })}
    </div>
  );
}

export function ContactList() {
  const nav = useNav();
  const { list } = useContacts();
  const [tab, setTab] = useState(TABS[0]);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const [desc, setDesc] = useState(true);
  const shown = useMemo(() => {
    const k = q.toLowerCase().trim(), kd = k.replace(/\s/g, "");
    const l = list.filter((x) => (tab === TABS[0] || (tab === TABS[1] ? x.mine : !x.mine)) && (!k || x.name.toLowerCase().includes(k) || (kd && x.phone.replace(/\s/g, "").includes(kd))));
    return desc ? l : [...l].reverse();
  }, [list, tab, q, desc]);
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Danh bạ khách hàng" right={
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Tìm kiếm" onClick={() => { setSearching((v) => !v); setQ(""); }} className="flex size-[36px] items-center justify-center rounded-full">
          <Icon name="search24" size={24} className={searching ? "text-brand" : "text-ink"} />
        </motion.button>
      }>
        <EqTabs value={tab} onChange={setTab} />
      </PageHeader>
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px] pt-[16px]">
        <AnimatePresence initial={false}>
          {searching && (
            <motion.label initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 44 }} exit={{ opacity: 0, height: 0 }}
              className="flex w-full shrink-0 items-center gap-[8px] overflow-hidden rounded-[20px] border border-brand bg-surface px-[12px]">
              <Img name="search24g" className="size-[24px]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc số điện thoại"
                className="min-w-0 flex-1 bg-transparent text-[14px] caret-brand outline-none placeholder:text-[12px] placeholder:text-[#bfbfbf]" />
              {q && <button onClick={() => setQ("")} aria-label="Xoá"><Img name="times20-img" className="size-[20px]" /></button>}
            </motion.label>
          )}
        </AnimatePresence>
        {list.length === 0 ? (
          <EmptyState img="empty-staff" className="flex-1 pb-[60px]" title="Chưa có liên hệ nào" desc="Khách đặt phòng sẽ tự động lưu vào danh bạ. Bạn cũng có thể thêm thủ công." action="Thêm liên hệ" actionClass="bg-brand-tint text-[14px]" onAction={() => nav.push("contact-edit")} />
        ) : (
          <>
            <div className="flex w-full items-center justify-between px-[4px] pt-[4px]">
              <p className="text-[14px]">{shown.length} liên hệ</p>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setDesc((v) => !v)} className="flex items-center gap-[4px] text-[14px] font-medium text-brand">
                {desc ? "Mới nhất" : "Cũ nhất"}<Img name="sort-vertical" className="size-[20px]" />
              </motion.button>
            </div>
            {shown.length === 0 && <EmptyState img="search24g" className="py-[80px]" title={q ? "Không tìm thấy liên hệ" : "Chưa có liên hệ trong mục này"} desc={q ? "Thử tìm bằng tên khác hoặc số điện thoại." : undefined} />}
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((x) => (
                <motion.button key={x.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} whileTap={{ scale: 0.99 }}
                  onClick={() => nav.push("contact-edit", { id: x.id })} className={`${SCARD} flex-row items-center gap-[12px] p-[16px] text-left`}>
                  <span className="flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-brand-tint text-[14px] font-semibold text-brand">
                    {x.photo ? <img src={x.photo} alt="" className="size-full object-cover" /> : initial(x.name)}
                  </span>
                  <span className="flex min-w-px flex-1 flex-col gap-[2px]">
                    <span className="truncate text-[14px] font-semibold">{x.name}</span>
                    <span className="truncate text-[12px] text-ink-2">{x.phone} · {x.bookings} lần đặt</span>
                  </span>
                  <Img name="angle-right16" className="size-[16px]" />
                </motion.button>
              ))}
            </AnimatePresence>
          </>
        )}
      </div>
      {list.length > 0 && <Bar><Btn className="gap-[6px]" onClick={() => nav.push("contact-edit")}><Img name="plus20w" className="size-[20px]" />Thêm liên hệ</Btn></Bar>}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, last, err, ...rest }) {
  return (
    <label className={`flex w-full flex-col ${last ? "" : "border-b-[0.8px] border-subtle pb-[12px]"}`}>
      <span className="flex w-full items-center gap-[8px] text-[14px]">
        <span className="shrink-0 whitespace-nowrap">{label}</span>
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="min-w-px flex-1 bg-transparent text-right caret-brand outline-none placeholder:text-[#bfbfbf]" {...rest} />
      </span>
      <AnimatePresence>{err && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="pt-[4px] text-right text-[12px] font-medium text-danger">{err}</motion.span>}</AnimatePresence>
    </label>
  );
}

export function ContactEdit({ id }) {
  const nav = useNav();
  const { list } = useContacts();
  const orig = list.find((x) => x.id === id);
  const [f, setF] = useState(() => ({ name: orig?.name || "", phone: orig?.phone || "", note: orig?.note || "", photo: orig?.photo || "" }));
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const file = useRef();
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: k === "phone" ? fmtPhone(v) : v })); setErrs((e) => ({ ...e, [k]: undefined })); };
  const dirty = orig ? ["name", "phone", "note", "photo"].some((k) => (orig[k] || "") !== f[k]) : !!(f.name || f.phone || f.note || f.photo);
  const back = () => (dirty ? nav.openSheet("confirm", { title: "Bỏ thay đổi?", desc: "Thông tin bạn vừa nhập sẽ không được lưu.", confirm: "Bỏ thay đổi", cancel: "Tiếp tục sửa", onConfirm: () => nav.pop() }) : nav.pop());
  const save = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Vui lòng nhập họ và tên";
    const d = f.phone.replace(/\D/g, "");
    if (!d) e.phone = "Vui lòng nhập số điện thoại";
    else if (!/^0\d{9,10}$/.test(d)) e.phone = "Số điện thoại không hợp lệ";
    else if (list.some((x) => x.id !== id && x.phone.replace(/\D/g, "") === d)) e.phone = "Số điện thoại đã có trong danh bạ";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setTimeout(() => {
      const data = { name: f.name.trim(), phone: f.phone, note: f.note.trim(), photo: f.photo };
      setContacts((s) => ({ list: orig ? s.list.map((x) => (x.id === id ? { ...x, ...data } : x)) : [{ id: Date.now(), bookings: 0, mine: true, ...data }, ...s.list] }));
      nav.pop(); nav.showToast(orig ? "Đã cập nhật liên hệ" : "Đã thêm liên hệ");
    }, 600);
  };
  const del = () => nav.openSheet("confirm", {
    title: "Xoá liên hệ?", desc: `${orig.name} sẽ bị xoá khỏi danh bạ. Lịch sử đặt phòng vẫn được giữ nguyên.`, confirm: "Xoá", cancel: "Hủy", tone: "danger",
    onConfirm: () => { setContacts((s) => ({ list: s.list.filter((x) => x.id !== id) })); nav.pop(); nav.showToast("Đã xoá liên hệ"); },
  });
  const pick = (e) => { const fl = e.target.files?.[0]; if (fl) set("photo")(URL.createObjectURL(fl)); e.target.value = ""; };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title={orig ? "Chỉnh sửa liên hệ" : "Thêm liên hệ"} onBack={back} />
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px] pt-[4px]">
        <div className="flex w-full items-center justify-center px-[16px] py-[8px]">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => file.current?.click()} aria-label="Đổi ảnh" className="relative flex size-[80px] items-center justify-center rounded-full bg-subtle">
            {f.photo ? <img src={f.photo} alt="" className="size-full rounded-full object-cover" /> : <Img name="user32" className="size-[32px]" />}
            <span className="absolute bottom-[-3px] right-[-3px] flex size-[32px] items-center justify-center rounded-full border-2 border-white bg-brand"><Img name="edit20w" className="size-[20px]" /></span>
          </motion.button>
          <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
        </div>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[16px] font-semibold">Thông tin khách</p>
          <div className="flex w-full flex-col gap-[12px]">
            <Field label="Tên" value={f.name} onChange={set("name")} placeholder="Nhập họ và tên" maxLength={60} err={errs.name} />
            <Field label="Số điện thoại" value={f.phone} onChange={set("phone")} placeholder="Nhập số điện thoại" inputMode="tel" err={errs.phone} />
            <Field label="Ghi chú" value={f.note} onChange={set("note")} placeholder={orig ? "-" : "Nhập ghi chú"} maxLength={120} last />
          </div>
        </div>
      </div>
      <Bar>
        {orig && <Btn tone="subtle" onClick={del}>Xoá</Btn>}
        <Btn loading={busy} onClick={save}>Lưu liên hệ</Btn>
      </Bar>
    </div>
  );
}
