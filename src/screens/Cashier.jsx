import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CircleBtn } from "../components/BottomSheet";
import { Img } from "../components/Icon";
import { PageHeader } from "../components/Page";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";
import { now } from "../lib/staff";
import { Bar, Btn, MicroBadge, Note, SCARD } from "./Staff";

const BRANCH = { name: "Nhà hàng Blink Sài Gòn", addr: "123 Nguyễn Thị Minh Khai, Quận 1" };
const gen = () => Array.from({ length: 3 }, () => String(Math.floor(1000 + Math.random() * 9000))).join("-");
export const [useCashier, setCashier] = createStore({
  active: true, password: "4827-1936-5501", lastChanged: "01/11/2026 09:15", disabledAt: "14/11/2026 10:20", reason: "",
});
const stampFull = () => { const n = now(); return `${n.date} ${n.hm}`; };

function KV({ k, v, last }) {
  return (
    <div className={`flex w-full items-center gap-[8px] text-[14px] ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="shrink-0 whitespace-nowrap text-ink-2">{k}</span>
      <span className="min-w-px flex-1 truncate text-right">{v}</span>
    </div>
  );
}
function BranchHead({ active }) {
  return (
    <div className={`${SCARD} flex-row items-start gap-[12px] p-[16px]`}>
      <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-brand-tint text-[16px] font-semibold text-brand">SG</span>
      <div className="flex min-w-px flex-1 flex-col items-start gap-[4px]">
        <p className="w-full text-[14px] font-semibold">{BRANCH.name}</p>
        <p className="w-full text-[12px] text-ink-2">{BRANCH.addr}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={String(active)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
            {active
              ? <MicroBadge cls="bg-[rgba(93,204,121,0.16)] text-[#34c759] uppercase">Đang hoạt động</MicroBadge>
              : <span className="flex rounded-[59px] bg-danger-bg px-[6px] py-[2px] text-[12px] font-semibold text-danger">Vô hiệu hóa</span>}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* CSH-01 / CSH-06 */
export function Cashier() {
  const nav = useNav();
  const c = useCashier();
  const [busy, setBusy] = useState(false);
  const reactivate = () => {
    setBusy(true);
    setTimeout(() => { setBusy(false); setCashier({ active: true, password: gen(), lastChanged: stampFull(), reason: "" }); nav.showToast("Đã kích hoạt lại Thu ngân"); }, 700);
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Thông tin đăng nhập Thu ngân" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <BranchHead active={c.active} />
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          {c.active ? (
            <>
              <KV k="Mật khẩu" v={<span className="font-semibold tracking-[1px]">••••-••••-••••</span>} />
              <KV k="Thay gần nhất" v={c.lastChanged} last />
            </>
          ) : (
            <>
              <KV k="Mật khẩu" v="Không khả dụng" />
              <KV k="Vô hiệu hoá lúc" v={c.disabledAt} />
              <KV k="Người thực hiện" v="Chủ quán" last />
            </>
          )}
        </div>
        {c.active && <Note>Mật khẩu do Blink cấp cho máy Thu ngân của cơ sở. Không đăng nhập bằng QR và không tự đặt mật khẩu.</Note>}
      </div>
      <div className="sticky bottom-0 z-10 mt-auto flex w-full flex-col gap-[12px] bg-surface px-[16px] pb-[var(--sab)] pt-[8px]">
        {c.active ? (
          <>
            <Btn className="w-full flex-none gap-[6px]" onClick={() => nav.push("cashier-password")}><Img name="eye20w" className="size-[20px]" />Xem mật khẩu</Btn>
            <Btn tone="soft" className="w-full flex-none gap-[6px]" onClick={() => nav.openSheet("cashier-reset")}><Img name="rotate20b" className="size-[20px]" />Đặt lại mật khẩu</Btn>
            <Btn tone="subtle" className="w-full flex-none gap-[6px] !text-danger" onClick={() => nav.openSheet("cashier-disable")}><Img name="user-lock20" className="size-[20px]" />Vô hiệu hoá</Btn>
          </>
        ) : (
          <Btn className="w-full flex-none" loading={busy} onClick={reactivate}>Kích hoạt lại</Btn>
        )}
      </div>
    </div>
  );
}

/* CSH-02 */
export function CashierPassword() {
  const nav = useNav();
  const c = useCashier();
  const [left, setLeft] = useState(30);
  useEffect(() => {
    if (left <= 0) { nav.pop(); nav.showToast("Mật khẩu đã tự ẩn"); return; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Xem lại mật khẩu" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <div className={`${SCARD} items-center gap-[12px] px-[16px] py-[16px]`}>
          <p className="text-[14px] font-medium">Mật khẩu thu ngân</p>
          <motion.p initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.35 }} className="whitespace-nowrap text-[20px] font-semibold">{c.password}</motion.p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { try { navigator.clipboard?.writeText(c.password); } catch { /* ignore */ } nav.showToast("Đã sao chép mật khẩu"); }}
            className="flex h-[36px] items-center justify-center rounded-full bg-brand-soft px-[16px] text-[14px] font-semibold text-brand">Sao chép</motion.button>
        </div>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <KV k="Cơ sở" v={BRANCH.name} />
          <KV k="Tự ẩn sau" v={<span className={`${left <= 10 ? "text-danger" : ""}`}>{`00:${String(left).padStart(2, "0")}`}</span>} />
          <KV k="Thay gần nhất" v={c.lastChanged} last />
        </div>
        <div className="flex w-full items-start gap-[8px] overflow-clip px-[4px]">
          <Img name="shield-exc16" className="size-[16px]" />
          <p className="min-w-px flex-1 text-[12px] text-ink-2">Chỉ đưa mật khẩu trực tiếp cho Thu ngân. Không gửi qua tin nhắn hoặc chụp màn hình.</p>
        </div>
      </div>
      <Bar><Btn className="gap-[6px]" onClick={() => nav.pop()}><Img name="eye-slash20w" className="size-[20px]" />Ẩn mật khẩu</Btn></Bar>
    </div>
  );
}

function SheetHead({ title, onClose }) {
  return (
    <div className="flex h-[63px] w-full items-center gap-[16px] px-[16px] pt-[12px]">
      <CircleBtn icon="times" onClick={onClose} label="Đóng" />
      <p className="min-w-px flex-1 truncate text-center text-[18px] font-semibold">{title}</p>
      <span className="size-[36px] shrink-0" />
    </div>
  );
}

/* CSH-03 */
export function CashierResetSheet({ onClose }) {
  const nav = useNav();
  const [busy, setBusy] = useState(false);
  const ok = () => {
    setBusy(true);
    setTimeout(() => { setCashier({ password: gen(), lastChanged: stampFull() }); onClose(); nav.showToast("Đã cấp mật khẩu mới cho Thu ngân"); }, 700);
  };
  return (
    <div className="flex w-full flex-col">
      <SheetHead title="Đặt lại mật khẩu Thu ngân" onClose={onClose} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[8px] pt-[8px]">
        <p className="text-[14px] text-ink-2">Blink sẽ cấp mật khẩu mới cho máy Thu ngân. Mật khẩu hiện tại hết hiệu lực ngay và máy đang đăng nhập sẽ bị đăng xuất.</p>
        <div className="flex w-full flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
          <KV k="Cơ sở" v={<span className="text-ink">{BRANCH.name}</span>} />
          <KV k="Áp dụng" v="Ngay khi xác nhận" last />
        </div>
      </div>
      <div className="flex w-full gap-[12px] px-[16px] pb-[var(--sab)] pt-[8px]">
        <Btn tone="white" onClick={onClose}>Hủy</Btn>
        <Btn loading={busy} onClick={ok}>Đặt lại</Btn>
      </div>
    </div>
  );
}

/* CSH-04 */
export function CashierDisableSheet({ onClose }) {
  const nav = useNav();
  const [r, setR] = useState("");
  const [busy, setBusy] = useState(false);
  const ok = () => {
    setBusy(true);
    setTimeout(() => { setCashier({ active: false, disabledAt: stampFull(), reason: r.trim() }); onClose(); nav.showToast("Đã vô hiệu hoá Thu ngân"); }, 700);
  };
  return (
    <div className="flex w-full flex-col">
      <SheetHead title="Vô hiệu hoá Thu ngân" onClose={onClose} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[8px] pt-[8px]">
        <p className="text-[14px] text-ink-2">Máy Thu ngân sẽ bị đăng xuất và không đăng nhập được cho đến khi được kích hoạt lại. Đơn và doanh thu đã ghi nhận vẫn được giữ nguyên.</p>
        <label className="flex w-full flex-col gap-[8px] rounded-[27px] bg-surface p-[16px]">
          <span className="text-[14px]">Lý do</span>
          <input value={r} onChange={(e) => setR(e.target.value)} maxLength={120} placeholder="Nhập lý do (không bắt buộc)" className="w-full bg-transparent text-[14px] caret-brand outline-none placeholder:text-ink-2" />
        </label>
      </div>
      <div className="flex w-full gap-[12px] px-[16px] pb-[var(--sab)] pt-[8px]">
        <Btn tone="ghost" onClick={onClose}>Hủy</Btn>
        <Btn tone="danger" loading={busy} onClick={ok}>Vô hiệu hoá</Btn>
      </div>
    </div>
  );
}
