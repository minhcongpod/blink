import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState, useSyncExternalStore } from "react";
import StatusBar from "../components/StatusBar";
import { CircleBtn, SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { Spinner } from "../components/Button";
import { useNav } from "../lib/nav";
import { Switch, useAtTop } from "../components/Page";

/* ---------- tiny shared store (profile, branch, login methods) ---------- */
let state = {
  profile: { phone: "09123456789", name: "Minh Coong", gender: "Nam", dob: "2026-12-12", nick: "", email: "" },
  branch: "b1",
  notify: true,
  google: false,
  apple: true,
};
const subs = new Set();
const setState = (fn) => { state = { ...state, ...fn(state) }; subs.forEach((f) => f()); };
const useAcc = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);

import { useBranches, setBranches } from "../lib/branches";
import { BellBadge } from "./Notifications";
import { useStore } from "./StoreInfo";

const fmtPhone = (p) => p.replace(/\D/g, "").replace(/^(\d{4})(\d{3})(\d+)$/, "$1 $2 $3");
const fmtDob = (iso) => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
const CARD = "rounded-[27px] bg-surface shadow-[0px_4px_28px_-6px_rgba(41,10,92,0.12)]";

export function ProMax() {
  return (
    <span className="flex h-[17px] shrink-0 items-center justify-center gap-[4px] overflow-clip rounded-full bg-gradient-to-r from-[#6d28d9] to-[#9b5cf6] px-[6px]">
      <Img name="premium" className="size-[12px]" />
      <span className="whitespace-nowrap text-[9px] font-bold text-white">PRO MAX</span>
    </span>
  );
}


function Tile({ icon, label, onClick }) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} onClick={onClick}
      className="flex min-w-px flex-1 items-center gap-[6px] rounded-[14px] bg-subtle py-[12px] pl-[12px] pr-[4px] text-left max-[379px]:gap-[4px] max-[379px]:pl-[10px] max-[379px]:pr-[2px] transition-colors hover:bg-brand-soft">
      <span className="flex size-[20px] shrink-0 items-center justify-center"><Img name={icon} className={icon === "op-plan" ? "h-[13.9px] w-[17.1px]" : "size-[20px]"} /></span>
      <span className="min-w-px flex-1 text-[12px] font-medium">{label}</span>
    </motion.button>
  );
}

function SettingRow({ icon, label, right, onClick, last, danger }) {
  const Cmp = onClick ? motion.button : "div";
  return (
    <Cmp {...(onClick ? { whileTap: { scale: 0.99 }, onClick } : {})} className="flex w-full items-start gap-[12px] text-left">
      <Img name={icon} className="size-[20px]" />
      <span className={`flex min-w-px flex-1 items-center gap-[12px] ${last ? "" : "border-b-[0.8px] border-brand-soft pb-[16px]"}`}>
        <span className={`min-w-px flex-1 text-[14px] ${danger ? "text-danger" : ""}`}>{label}</span>
        {right}
      </span>
    </Cmp>
  );
}

/** Figma "Tài khoản" (3016:18786). */
export default function Account() {
  const nav = useNav();
  const acc = useAcc();
  const br = useBranches();
  const store = useStore();
  const b0 = br.list.find((b) => b.id === br.current) || br.list[0];
  const branch = b0.id === "b1" ? { ...b0, name: store.name, addr: store.addr } : b0;
  const ROUTES = { "Thông báo": "notifications", "Thông tin quán": "store-info", "Cập nhật thông tin quán": "store-info", "Thiết lập quán": "store-setup", "Quản lý chi nhánh": "branch-list", "Nhân sự": "staff", "Thu ngân": "cashier", "Gói dịch vụ": "plan", "Cộng tác viên": "ctv", "Hợp tác đối tác": "partners", "Danh bạ khách hàng": "contacts" };
  const later = (title) => (ROUTES[title] ? nav.push(ROUTES[title]) : nav.push("phase2", { title }));
  const OPS = [
    ["op-setup", "Thiết lập quán"], ["op-staff", "Nhân sự"],
    ["op-branch", "Quản lý chi nhánh"], ["op-cashier", "Thu ngân"],
    ["op-plan", "Gói dịch vụ"], ["op-ctv", "Cộng tác viên"],
  ];
  const CUSTOMER = [
    ["acc-img7", ["Hợp tác", "đối tác"]], ["acc-img8", ["Danh bạ", "khách hàng"]],
    ["acc-img9", ["Quà tặng"]], ["acc-img10", ["Lời mời", "phòng"]],
  ];
  return (
    <div className="relative min-h-full w-full pb-[110px]" style={{ backgroundImage: "linear-gradient(180deg, #f5eaff 0%, #f9f8ff 26.187%)" }}>
      <StatusBar className="!h-[44px]" />
      <div className="flex h-[52px] w-full items-center justify-between px-[16px] py-[4px]">
        <p className="whitespace-nowrap text-[26px] font-semibold">Tài khoản</p>
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Thông báo" onClick={() => later("Thông báo")} className="relative flex size-[32px] items-center justify-center rounded-full bg-surface p-[8px]">
          <Img name="acc2-bell" className="size-[20px]" />
          <BellBadge />
        </motion.button>
      </div>

      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[12px]">
        {/* user card */}
        <motion.button whileTap={{ scale: 0.985 }} onClick={() => nav.push("account-info")} className="flex w-full items-center gap-[8px] overflow-clip rounded-[27px] bg-surface px-[16px] py-[12px] text-left">
          <span className="relative flex size-[44px] shrink-0 items-center justify-center rounded-full bg-brand-tint">
            <span className="text-[18px] font-semibold text-brand">C</span>
            <Img name="verify" className="absolute bottom-[-2px] right-[-2px] size-[16px]" />
          </span>
          <span className="flex min-w-px flex-1 flex-col items-start gap-[4px]">
            <span className="flex max-w-full items-center gap-[4px]">
              <span className="truncate text-[14px] font-semibold">{acc.profile.name || "Minh Coong"}</span>
              <span className="flex h-[20px] shrink-0 items-center rounded-full bg-brand-soft px-[12px] text-[12px] font-medium text-brand">Chủ quán</span>
            </span>
            <span className="text-[12px] text-ink-2">{fmtPhone(acc.profile.phone)}</span>
          </span>
          <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full"><Img name="acc2-edit" className="size-[20px]" /></span>
        </motion.button>

        {/* store card */}
        <div className={`flex w-full flex-col overflow-clip ${CARD}`}>
          <motion.button whileTap={{ scale: 0.99 }} onClick={() => later("Thông tin quán")} className="relative flex h-[160px] w-full flex-col items-center justify-end overflow-clip rounded-[27px] p-[12px] text-left">
            <Img name="acc-room" className="absolute inset-0 size-full rounded-[27px] object-cover" />
            <span className="absolute inset-0 rounded-[27px] bg-gradient-to-b from-[rgba(13,8,20,0.35)] via-[rgba(13,8,20,0.05)] via-35% to-[#0d0814]" />
            <span className="relative flex w-full items-start gap-[12px]">
              <Img name="acc-mic" className="size-[36px] shrink-0 rounded-full border-[1.5px] border-white object-cover" />
              <span className="flex min-w-px flex-1 flex-col justify-center gap-[2px]">
                <span className="flex w-full items-center gap-[4px] overflow-clip">
                  <ProMax />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={branch.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="min-w-px flex-1 truncate text-[14px] font-semibold text-white">{branch.name}</motion.span>
                  </AnimatePresence>
                  <span className="flex shrink-0 items-center">
                    {branch.verified && <Img name="verify" className="size-[16px]" />}
                    <Img name="angle-right-white" className="size-[20px]" />
                  </span>
                </span>
                <span className="flex w-full items-center gap-[6px] whitespace-nowrap text-[12px]">
                  <span className="min-w-px flex-1 truncate text-white opacity-80">{branch.addr}</span>
                  <span className={`shrink-0 font-semibold ${branch.status === "Hoạt động" ? "text-[#4ade80]" : branch.tone}`}>• {branch.status}</span>
                </span>
              </span>
            </span>
          </motion.button>
          <div className="flex h-[52px] w-full items-center justify-center gap-[16px] overflow-clip px-[16px] py-[12px]">
            <button onClick={() => nav.openSheet("branches")} className="flex min-w-px flex-1 items-center justify-center gap-[8px] active:opacity-60">
              <Img name="acc2-swap" className="size-[16px]" /><span className="whitespace-nowrap text-[14px] font-medium">Đổi chi nhánh</span>
            </button>
            <span className="h-[20px] w-px shrink-0 bg-line-soft" />
            <button onClick={() => later("Cập nhật thông tin quán")} className="flex min-w-px flex-1 items-center justify-center gap-[8px] active:opacity-60">
              <Img name="acc2-pen" className="size-[16px]" /><span className="whitespace-nowrap text-[14px] font-medium">Cập nhật hồ sơ</span>
            </button>
          </div>
        </div>

        {/* Vận hành quán */}
        <div className={`flex w-full flex-col gap-[12px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Vận hành quán</p>
          <div className="grid w-full grid-cols-2 gap-[8px]">
            {OPS.map(([ic, l]) => <Tile key={l} icon={ic} label={l} onClick={() => later(l)} />)}
          </div>
        </div>

        {/* Khách hàng và kinh doanh */}
        <div className={`flex w-full flex-col gap-[16px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Khách hàng và kinh doanh</p>
          <div className="flex w-full items-start justify-between">
            {CUSTOMER.map(([ic, l]) => (
              <motion.button key={ic} whileTap={{ scale: 0.92 }} onClick={() => later(l.join(" "))} className="flex shrink-0 flex-col items-center gap-[8px] rounded-[14px] px-[8px]">
                <Img name={ic} className="size-[28px] object-cover" />
                <span className="whitespace-nowrap text-center text-[12px]">{l.map((x, i) => <span key={i} className="block">{x}</span>)}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* settings */}
        <div className={`flex w-full flex-col gap-[12px] overflow-clip p-[16px] ${CARD}`}>
          <SettingRow icon="bell-ink" label="Nhận thông báo"
            right={<Switch label="Nhận thông báo" on={acc.notify} onChange={(v) => { setState(() => ({ notify: v })); nav.showToast(v ? "Đã bật thông báo" : "Đã tắt thông báo"); }} />} />
          <SettingRow icon="question" label="Trợ giúp & Hỗ trợ" onClick={() => later("Trợ giúp & Hỗ trợ")} right={<Img name="angle-right-small" className="size-[20px]" />} />
          <SettingRow icon="log-in" label="Phương thức đăng nhập" onClick={() => nav.openSheet("login-methods")} right={<Img name="angle-right-small" className="size-[20px]" />} />
          <SettingRow icon="log-out" label="Đăng xuất" danger last onClick={() => nav.showToast("Đã đăng xuất (bản demo)", { icon: "log-out", tone: "error" })} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Thông tin tài khoản (3016:19139) ---------- */
function Row({ label, children, last, onClick }) {
  const Cmp = onClick ? "button" : "label";
  return (
    <Cmp onClick={onClick} className={`flex w-full items-start gap-[8px] text-left ${last ? "" : "border-b-[0.8px] border-subtle pb-[12px]"} ${onClick ? "active:opacity-60" : ""}`}>
      <span className="shrink-0 whitespace-nowrap text-[14px]">{label}</span>
      {children}
    </Cmp>
  );
}
const inputCls = "min-w-px flex-1 bg-transparent text-right text-[14px] font-medium text-ink caret-brand outline-none placeholder:font-normal placeholder:text-[#bfbfbf]";

export function AccountInfo() {
  const nav = useNav();
  const acc = useAcc();
  const [f, setF] = useState(acc.profile);
  const [err, setErr] = useState({});
  const [saving, setSaving] = useState(false);
  const dobRef = useRef(null);
  const dirty = JSON.stringify(f) !== JSON.stringify(acc.profile);
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })); };
  const save = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Vui lòng nhập họ và tên";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Email không hợp lệ";
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    setTimeout(() => { setState(() => ({ profile: { ...f, name: f.name.trim() } })); setSaving(false); nav.pop(); nav.showToast("Đã cập nhật thông tin tài khoản"); }, 700);
  };
  const [hdr, atTop] = useAtTop();
  const Err = ({ k }) => (
    <AnimatePresence>{err[k] && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="-mt-[6px] w-full text-right text-[12px] font-medium text-danger">{err[k]}</motion.p>}</AnimatePresence>
  );
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[40px]">
      <div ref={hdr} className={`sticky top-0 z-20 w-full transition-colors duration-200 ${atTop ? "bg-transparent" : "bg-surface"}`}>
        <StatusBar className="!h-[44px]" />
        <div className="relative flex h-[56px] w-full items-center justify-between px-[16px] pb-[12px] pt-[8px]">
          <CircleBtn icon="arrow-left" className="bg-transparent" label="Quay lại" onClick={() => nav.pop()} />
          <p className="pointer-events-none absolute left-1/2 top-[calc(50%+0.5px)] w-[250px] -translate-x-1/2 -translate-y-1/2 truncate text-center text-[16px] font-semibold">Thông tin tài khoản</p>
          <motion.button whileTap={dirty ? { scale: 0.9 } : undefined} disabled={!dirty || saving} onClick={save} aria-label="Lưu"
            className={`flex size-[36px] items-center justify-center rounded-full transition-colors duration-200 ${dirty ? "bg-brand shadow-bevel" : "bg-subtle"}`}>
            {saving ? <Spinner className="size-[18px] text-white" /> : <Img name="check-grey" className="size-[24px]" />}
          </motion.button>
        </div>
      </div>

      <div className="flex w-full flex-col gap-[12px] px-[16px]">
        <div className="flex w-full flex-col items-center justify-center px-[16px] py-[8px]">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => nav.showToast("Đổi ảnh đại diện sẽ có ở đợt 2")} aria-label="Đổi ảnh đại diện" className="relative flex size-[80px] items-center justify-center rounded-full bg-subtle">
            <span className="text-[26px] font-semibold text-white">C</span>
            <span className="absolute bottom-[-6px] right-[-5px] flex size-[32px] items-center justify-center rounded-full border-2 border-white bg-brand"><Img name="edit-ink" className="size-[20px]" /></span>
          </motion.button>
        </div>

        <div className={`flex w-full flex-col gap-[12px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Hồ sơ Công việc</p>
          <Row label="Số điện thoại"><span className="flex min-w-px flex-1 justify-end text-[14px] font-medium text-ink-2">{fmtPhone(f.phone)}</span></Row>
          <Row label="Họ và tên"><input value={f.name} onChange={(e) => set("name")(e.target.value)} placeholder="Nhập họ và tên" className={inputCls} /></Row>
          <Err k="name" />
          <Row label="Giới tính" onClick={() => set("gender")(f.gender === "Nam" ? "Nữ" : f.gender === "Nữ" ? "Khác" : "Nam")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={f.gender} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="min-w-px flex-1 text-right text-[14px] font-medium">{f.gender}</motion.span>
            </AnimatePresence>
            <Img name="angle-right-small" className="size-[20px]" />
          </Row>
          <Row label="Ngày sinh" onClick={() => { try { dobRef.current.showPicker(); } catch { dobRef.current.focus(); } }}>
            <span className="min-w-px flex-1 text-right text-[14px] font-medium">{fmtDob(f.dob)}</span>
            <Img name="angle-right-small" className="size-[20px]" />
            <input ref={dobRef} type="date" value={f.dob} onChange={(e) => e.target.value && set("dob")(e.target.value)} className="pointer-events-none absolute size-0 opacity-0" tabIndex={-1} aria-hidden />
          </Row>
          <Row label="Biệt danh"><input value={f.nick} onChange={(e) => set("nick")(e.target.value)} placeholder="Nhập biệt danh" className={inputCls} maxLength={30} /></Row>
          <Row label="Email" last><input value={f.email} onChange={(e) => set("email")(e.target.value)} placeholder="Nhập email" type="email" inputMode="email" className={inputCls} /></Row>
          <Err k="email" />
        </div>

        <div className={`flex w-full flex-col justify-center gap-[12px] overflow-clip p-[16px] ${CARD}`}>
          <p className="text-[16px] font-semibold">Hồ sơ danh tính</p>
          <button onClick={() => nav.push("phase2", { title: "Căn cước công dân" })} className="flex w-full items-center gap-[8px] text-left active:opacity-60">
            <span className="flex min-w-px flex-1 items-center gap-[8px]">
              <span className="whitespace-nowrap text-[14px]">Căn cước công dân</span>
              <span className="flex h-[20px] shrink-0 items-center rounded-full bg-[rgba(93,204,121,0.12)] px-[12px] text-[12px] font-semibold text-[#258f40]">Đã xác thực</span>
            </span>
            <Img name="angle-right-small" className="size-[20px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Đổi chi nhánh sheet (3016:18693) ---------- */
export function Branches({ onClose }) {
  const nav = useNav();
  const br = useBranches();
  const [busy, setBusy] = useState(null);
  const pick = (b) => {
    if (b.id === br.current || busy) return;
    if (b.status === "Chấm dứt") { nav.showToast("Chi nhánh đã chấm dứt hoạt động", { icon: "times", tone: "error" }); return; }
    setBusy(b.id);
    setTimeout(() => { setBranches({ current: b.id }); setBusy(null); onClose(); nav.showToast("Đã chuyển chi nhánh"); }, 550);
  };
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Đổi chi nhánh" onClose={onClose} titleClass="text-[16px]" className="!pt-[20px] h-[63px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] py-[8px]">
        {br.list.map((b) => {
          const on = b.id === br.current;
          return (
            <motion.button key={b.id} whileTap={{ scale: 0.98 }} onClick={() => pick(b)} aria-pressed={on}
              className="flex w-full items-start gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] text-left">
              <span className="relative size-[36px] shrink-0">
                <Img name="acc-mic" className="size-[36px] rounded-full border-[1.5px] border-white object-cover" />
                {b.verified && <Img name="verify" className="absolute right-[-3.09px] top-[26px] size-[15.4px]" />}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-[4px]">
                <span className="flex w-full items-start gap-[12px]">
                  <span className="flex min-w-px flex-1 flex-col items-start gap-[6px] overflow-clip">
                    <ProMax />
                    <span className="flex max-w-full items-center gap-[4px]">
                      <span className="truncate text-[14px] font-semibold">{b.name}</span>
                      <Img name="verify" className="size-[16px]" />
                    </span>
                  </span>
                  <span className="flex size-[24px] shrink-0 items-center justify-center">
                    {busy === b.id ? <Spinner className="size-[18px] text-brand" /> : (
                      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 22 }}>
                        <Img name={on ? "br-radio-on" : "br-radio-off"} className="size-[20px]" />
                      </motion.span>
                    )}
                  </span>
                </span>
                <span className="w-full text-[12px] text-ink-2">{b.addr}</span>
                <span className="flex w-full items-center gap-[4px] overflow-clip whitespace-nowrap text-[12px]">
                  <span className="text-ink-2">{b.phone}</span>
                  <span className={`font-semibold ${b.tone}`}>• {b.status}</span>
                </span>
              </span>
            </motion.button>
          );
        })}
        <motion.button whileTap={{ scale: 0.98 }} onClick={() => { onClose(); nav.push("branch-create"); }}
          className="flex h-[52px] min-h-[52px] w-full items-center justify-center gap-[6px] overflow-clip rounded-full border border-brand bg-surface px-[16px] transition-colors hover:bg-brand-soft">
          <Img name="plus20" className="size-[20px]" />
          <span className="whitespace-nowrap text-[16px] font-semibold text-brand">Thêm chi nhánh</span>
        </motion.button>
      </div>
    </div>
  );
}

/* ---------- Phương thức đăng nhập sheet (3016:19391) ---------- */
function Badge({ children }) {
  return (
    <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex h-[20px] shrink-0 items-center overflow-clip rounded-full bg-[rgba(93,204,121,0.12)] px-[12px] text-[12px] font-semibold text-success">
      {children}
    </motion.span>
  );
}
function MethodRow({ icon, img, title, badge, sub, action, actionTone = "text-brand", chevron = true, onAction, loading, divider }) {
  return (
    <div className="flex w-full items-center gap-[12px] overflow-clip px-[16px]">
      {img ? <Img name={img} className="size-[28px] object-cover" /> : <Img name={icon} className="size-[28px]" />}
      <div className={`flex min-w-px flex-1 items-center gap-[12px] py-[12px] ${divider ? "border-b-[0.8px] border-subtle" : ""}`}>
        <div className="flex min-w-px flex-1 flex-col items-start gap-[2px]">
          <span className="flex max-w-full items-center gap-[6px] overflow-clip">
            <span className="whitespace-nowrap text-[14px] font-semibold">{title}</span>
            {badge && <Badge>{badge}</Badge>}
          </span>
          <span className="w-full text-[12px] text-ink-2">{sub}</span>
        </div>
        <button onClick={onAction} disabled={loading} className={`flex h-[24px] shrink-0 items-center gap-[4px] active:opacity-60 ${actionTone}`}>
          {loading ? <Spinner className="size-[16px]" /> : <span className="whitespace-nowrap text-center text-[14px] font-semibold">{action}</span>}
          {chevron && !loading && <Icon name="angle-right-small" size={20} className="text-brand" />}
        </button>
      </div>
    </div>
  );
}

export function LoginMethods({ onClose }) {
  const nav = useNav();
  const acc = useAcc();
  const [busy, setBusy] = useState(null);
  const run = (k, fn, msg) => { setBusy(k); setTimeout(() => { fn(); setBusy(null); nav.showToast(msg); }, 700); };
  return (
    <div className="flex w-full flex-col">
      {/* Figma title on this frame reads "Giờ mở cửa" (copy error); using the frame's name. */}
      <SheetHeader title="Phương thức đăng nhập" onClose={onClose} titleClass="text-[16px]" className="!pt-[20px] h-[63px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[var(--sab)] pt-[8px]">
        <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface">
          <MethodRow icon="lock" title="Mật khẩu" sub="Đổi lần cuối 01/01/2026" action="Đổi" divider onAction={() => { onClose(); nav.push("phase2", { title: "Đổi mật khẩu" }); }} />
          <MethodRow icon="mobile" title="Số điện thoại" badge="Đã xác minh" sub="0912 356 789" action="Đổi số" onAction={() => { onClose(); nav.push("phase2", { title: "Đổi số điện thoại" }); }} />
        </div>
        <div className="flex w-full flex-col overflow-clip rounded-[27px] bg-surface">
          <MethodRow img="google" title="Google" badge={acc.google && "Đã liên kết"} sub={acc.google ? "Đăng nhập bằng Google" : "Chưa liên kết"} divider
            action={acc.google ? "Huỷ liên kết" : "Liên kết"} actionTone={acc.google ? "text-ink-2" : "text-brand"} chevron={!acc.google} loading={busy === "g"}
            onAction={() => run("g", () => setState((s) => ({ google: !s.google })), acc.google ? "Đã huỷ liên kết Google" : "Đã liên kết Google")} />
          <MethodRow img="apple" title="Apple" badge={acc.apple && "Đã liên kết"} sub={acc.apple ? "Đăng nhập bằng Apple ID" : "Chưa liên kết"}
            action={acc.apple ? "Huỷ liên kết" : "Liên kết"} actionTone={acc.apple ? "text-ink-2" : "text-brand"} chevron={!acc.apple} loading={busy === "a"}
            onAction={() => run("a", () => setState((s) => ({ apple: !s.apple })), acc.apple ? "Đã huỷ liên kết Apple" : "Đã liên kết Apple")} />
        </div>
        <motion.button whileTap={{ scale: 0.98 }} disabled={busy === "o"} onClick={() => run("o", () => {}, "Đã đăng xuất các thiết bị khác")}
          className="flex w-full items-center overflow-clip rounded-[27px] bg-surface p-[16px] text-left">
          <span className="flex w-full items-start gap-[12px]">
            <Img name="log-out" className="size-[24px]" />
            <span className="flex min-w-px flex-1 items-center py-[4px]">
              <span className="min-w-px flex-1 text-[14px] text-danger">Đăng xuất các thiết bị khác</span>
              {busy === "o" && <Spinner className="size-[16px] text-danger" />}
            </span>
          </span>
        </motion.button>
      </div>
    </div>
  );
}
