import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { PageHeader } from "../components/Page";
import EmptyState from "../components/EmptyState";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";
import { now } from "../lib/staff";
import { Bar, Btn, RadioRow, SCARD, TextTabs } from "./Staff";

const ADDR = "123 Nguyễn Thị Minh Khai, Quận 1, Thành phố Hồ Chí Minh";
export const P_STATUS = {
  active: ["Đang hợp tác", "bg-[rgba(93,204,121,0.12)] text-[#258f40]"],
  paused: ["Tạm dừng", "bg-subtle text-ink-2"],
  ended: ["Đã kết thúc", "bg-danger-bg text-danger"],
  sent: ["Đã gửi", "bg-[rgba(229,148,0,0.11)] text-[#ff8d28]"],
};
export const [usePartners, setPartners] = createStore({
  list: [
    { id: 1, name: "Lẩu Hoa Sen", addr: ADDR, phone: "0901 234 567", status: "incoming", since: "" },
    { id: 2, name: "Nhà hàng Bếp Mộc", addr: ADDR, phone: "0902 555 018", status: "active", since: "12/09/2026" },
    { id: 3, name: "Quán Ốc Cô Ba", addr: ADDR, phone: "0903 118 220", status: "paused", since: "02/08/2026" },
  ],
});
const TABS = ["Tất cả", "Đang hợp tác", "Chờ xử lý", "Đã kết thúc"];
const inTab = (t, s) => t === TABS[0] || (t === TABS[1] ? s === "active" || s === "paused" : t === TABS[2] ? s === "incoming" || s === "sent" : s === "ended");
const upd = (id, patch) => setPartners((s) => ({ list: s.list.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
const Letter = ({ name }) => <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[14px] bg-brand-tint text-[14px] font-semibold text-brand">{name.trim()[0].toUpperCase()}</span>;
const Pill = ({ s }) => <span className={`flex h-[20px] shrink-0 items-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${P_STATUS[s][1]}`}>{P_STATUS[s][0]}</span>;

export function PartnerList() {
  const nav = useNav();
  const { list } = usePartners();
  const [tab, setTab] = useState(TABS[0]);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const [desc, setDesc] = useState(true);
  const [busy, setBusy] = useState(null);
  const shown = useMemo(() => {
    const k = q.toLowerCase().trim();
    const l = list.filter((x) => inTab(tab, x.status) && (!k || x.name.toLowerCase().includes(k)));
    return desc ? l : [...l].reverse();
  }, [list, tab, q, desc]);
  const incoming = shown.filter((x) => x.status === "incoming");
  const rest = shown.filter((x) => x.status !== "incoming");
  const accept = (x) => { setBusy(`a${x.id}`); setTimeout(() => { setBusy(null); upd(x.id, { status: "active", since: now().date }); nav.showToast(`Đã hợp tác với ${x.name}`); }, 600); };
  const reject = (x) => nav.openSheet("confirm", {
    title: `Từ chối ${x.name}?`, desc: "Đối tác sẽ nhận được thông báo và có thể gửi lại yêu cầu sau.", confirm: "Từ chối", cancel: "Để sau",
    onConfirm: () => { setPartners((s) => ({ list: s.list.filter((p) => p.id !== x.id) })); nav.showToast("Đã từ chối yêu cầu hợp tác"); },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Hợp tác đối tác" right={
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Tìm kiếm" onClick={() => { setSearching((v) => !v); setQ(""); }} className="flex size-[36px] items-center justify-center rounded-full">
          <Icon name="search24" size={24} className={searching ? "text-brand" : "text-ink"} />
        </motion.button>
      }>
        <TextTabs items={TABS} value={tab} onChange={setTab} className="!gap-[16px] !px-[16px] !pt-0 [&>button]:h-[40px] [&>button]:justify-between [&>button]:px-[8px] [&>button]:pt-[12px]" />
      </PageHeader>
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px] pt-[16px]">
        <AnimatePresence initial={false}>
          {searching && (
            <motion.label initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 44 }} exit={{ opacity: 0, height: 0 }}
              className="flex w-full shrink-0 items-center gap-[8px] overflow-hidden rounded-[20px] border border-brand bg-surface px-[12px]">
              <Img name="search24g" className="size-[24px]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên đối tác"
                className="min-w-0 flex-1 bg-transparent text-[14px] caret-brand outline-none placeholder:text-[12px] placeholder:text-[#bfbfbf]" />
              {q && <button onClick={() => setQ("")} aria-label="Xoá"><Img name="times20-img" className="size-[20px]" /></button>}
            </motion.label>
          )}
        </AnimatePresence>
        <div className="flex w-full items-center justify-between px-[4px] pt-[4px]">
          <p className="text-[14px]">{shown.length} đối tác</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setDesc((v) => !v)} className="flex items-center gap-[4px] text-[14px] font-medium text-brand">
            {desc ? "Mới nhất" : "Cũ nhất"}<Img name="sort-vertical" className="size-[20px]" />
          </motion.button>
        </div>
        {shown.length === 0 && <EmptyState img="empty-staff" className="py-[100px]" title={q ? "Không tìm thấy đối tác" : "Chưa có đối tác trong mục này"} desc={q ? "Thử tìm bằng tên khác." : "Gửi yêu cầu hợp tác để kết nối với quán khác."} />}
        <AnimatePresence initial={false} mode="popLayout">
          {incoming.length > 0 && (
            <motion.div key="incoming" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }} className={`${SCARD} gap-[12px] p-[16px]`}>
              <div className="flex w-full items-center justify-between text-[14px]"><span>Chờ bạn trả lời</span><span className="font-medium">{incoming.length} yêu cầu</span></div>
              {incoming.map((x) => (
                <div key={x.id} className="flex w-full flex-col gap-[12px]">
                  <div className="flex w-full items-start gap-[12px]">
                    <Letter name={x.name} />
                    <div className="flex min-w-px flex-1 flex-col gap-[2px]"><p className="text-[14px] font-semibold">{x.name}</p><p className="text-[12px] text-ink-2">{x.addr}</p></div>
                  </div>
                  <div className="flex w-full gap-[8px]">
                    <Btn tone="soft" className="!h-[36px] !text-[14px]" onClick={() => reject(x)}>Từ chối</Btn>
                    <Btn className="!h-[36px] !text-[14px]" loading={busy === `a${x.id}`} onClick={() => accept(x)}>Chấp nhận</Btn>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
          {rest.map((x) => (
            <motion.button key={x.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} whileTap={{ scale: 0.99 }}
              onClick={() => nav.push("partner-detail", { id: x.id })} className={`${SCARD} flex-row items-center gap-[12px] p-[16px] text-left`}>
              <Letter name={x.name} />
              <span className="flex min-w-px flex-1 flex-col gap-[2px]">
                <span className="text-[14px] font-semibold">{x.name}</span>
                <span className="line-clamp-2 text-[12px] text-ink-2">{x.addr}</span>
              </span>
              <span className="flex shrink-0 items-center gap-[4px]"><Pill s={x.status} /><Img name="angle-right-small" className="size-[20px]" /></span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <Bar><Btn onClick={() => nav.openSheet("partner-request")}>Gửi yêu cầu hợp tác</Btn></Bar>
    </div>
  );
}

export function PartnerDetail({ id }) {
  const nav = useNav();
  const p = usePartners().list.find((x) => x.id === id);
  if (!p) return <div className="flex min-h-full w-full flex-col bg-surface"><PageHeader title="Chi tiết hợp tác" /><EmptyState img="empty-staff" className="py-[120px]" title="Đối tác không còn tồn tại" /></div>;
  const pick = () => nav.openSheet("partner-status", {
    value: p.status,
    onPick: (s) => {
      if (s === p.status) return;
      const apply = () => { upd(p.id, { status: s, since: s === "active" && !p.since ? now().date : p.since }); nav.showToast(`Đã chuyển sang “${P_STATUS[s][0]}”`); };
      if (s === "ended") nav.openSheet("confirm", { title: `Kết thúc hợp tác với ${p.name}?`, desc: "Hai quán sẽ không còn chuyển khách cho nhau. Bạn có thể gửi lại yêu cầu sau.", confirm: "Kết thúc", cancel: "Giữ lại", onConfirm: apply });
      else apply();
    },
  });
  const editable = p.status !== "sent";
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Chi tiết hợp tác" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px] pt-[4px]">
        <div className={`${SCARD} flex-row items-start gap-[12px] p-[16px]`}>
          <Letter name={p.name} />
          <div className="flex min-w-px flex-1 flex-col gap-[2px]">
            <div className="flex w-full items-start gap-[8px]"><p className="min-w-px flex-1 text-[14px] font-semibold">{p.name}</p><Pill s={p.status} /></div>
            <p className="text-[12px] text-ink-2">{p.addr}</p>
          </div>
        </div>
        <motion.button whileTap={editable ? { scale: 0.99 } : undefined} onClick={editable ? pick : undefined} className={`${SCARD} flex-row items-center gap-[8px] p-[16px] text-left text-[14px]`}>
          <span className="min-w-px flex-1">Trạng thái</span>
          <span className="font-medium">{P_STATUS[p.status][0]}</span>
          {editable && <Icon name="sort-vertical" size={20} className="text-ink" />}
        </motion.button>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[16px] font-semibold">Thông tin nhà hàng</p>
          {[["Tên đối tác", p.name], ["SĐT liên hệ", p.phone], [p.status === "sent" ? "Ngày gửi yêu cầu" : "Ngày bắt đầu hợp tác", p.since || "-"]].map(([k, v], i) => (
            <div key={k} className={`flex w-full items-center gap-[8px] text-[14px] ${i < 2 ? "border-b border-subtle pb-[12px]" : ""}`}>
              <span className="shrink-0">{k}</span><span className="min-w-px flex-1 truncate text-right text-ink-2">{v}</span>
            </div>
          ))}
        </div>
        {p.status === "sent" && (
          <Btn tone="subtle" className="w-full flex-none" onClick={() => nav.openSheet("confirm", {
            title: "Rút yêu cầu hợp tác?", desc: `${p.name} sẽ không thấy yêu cầu này nữa.`, confirm: "Rút yêu cầu", cancel: "Giữ lại",
            onConfirm: () => { setPartners((s) => ({ list: s.list.filter((x) => x.id !== p.id) })); nav.pop(); nav.showToast("Đã rút yêu cầu hợp tác"); },
          })}>Rút yêu cầu</Btn>
        )}
      </div>
    </div>
  );
}

export function PartnerStatusSheet({ value, onPick, onClose }) {
  const opts = ["active", "paused", "ended"];
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Trạng thái hợp tác" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="mx-[16px] mt-[8px] flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {opts.map((s, i) => <RadioRow key={s} title={P_STATUS[s][0]} on={value === s} last={i === opts.length - 1} onClick={() => { onClose(); setTimeout(() => onPick(s), 200); }} />)}
      </div>
    </div>
  );
}

const DIRECTORY = { "0909123456": "Karaoke Hồng Hạc", "0908765432": "Nhà hàng Gió Biển" };
export function PartnerRequestSheet({ onClose }) {
  const nav = useNav();
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const digits = phone.replace(/\D/g, "");
  const found = DIRECTORY[digits] || (digits.length >= 10 ? `Quán ${digits.slice(-4)}` : "");
  const send = () => {
    if (!/^0\d{9}$/.test(digits)) return setErr("Số điện thoại không hợp lệ");
    setBusy(true);
    setTimeout(() => {
      setPartners((s) => ({ list: [...s.list, { id: Date.now(), name: found, addr: ADDR, phone: phone, status: "sent", since: now().date }] }));
      onClose(); nav.showToast(`Đã gửi yêu cầu tới ${found}`);
    }, 700);
  };
  return (
    <div className="flex w-full flex-col gap-[12px] pb-[var(--sab)]">
      <SheetHeader title="Gửi yêu cầu hợp tác" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <p className="px-[16px] text-[14px] text-ink-2">Nhập số điện thoại chủ quán bạn muốn hợp tác. Hai quán có thể chuyển khách cho nhau khi yêu cầu được chấp nhận.</p>
      <label className={`mx-[16px] flex flex-col gap-[8px] rounded-[27px] border bg-surface p-[16px] transition-colors ${err ? "border-danger" : "border-transparent"}`}>
        <span className="text-[14px]">Số điện thoại <span className="text-danger">*</span></span>
        <input autoFocus inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 13)); setErr(""); }} placeholder="Nhập số điện thoại"
          className="w-full bg-transparent text-[14px] caret-brand outline-none placeholder:text-[#bfbfbf]" />
        <AnimatePresence>{err && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">{err}</motion.span>}</AnimatePresence>
      </label>
      <AnimatePresence>
        {found && !err && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-[16px] flex items-center gap-[12px] rounded-[27px] bg-surface p-[16px]">
            <Letter name={found} />
            <div className="flex min-w-px flex-1 flex-col gap-[2px]"><p className="text-[14px] font-semibold">{found}</p><p className="truncate text-[12px] text-ink-2">{ADDR}</p></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex gap-[12px] px-[16px] pt-[4px]">
        <Btn tone="white" onClick={onClose}>Hủy</Btn>
        <Btn loading={busy} disabled={!digits} onClick={send}>Gửi yêu cầu</Btn>
      </div>
    </div>
  );
}
