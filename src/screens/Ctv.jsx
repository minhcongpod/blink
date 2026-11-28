import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CircleBtn } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { PageHeader } from "../components/Page";
import EmptyState from "../components/EmptyState";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";
import { Bar, Btn, SCARD } from "./Staff";

const BADGE = {
  pending: ["Chờ dùng", "bg-[rgba(93,204,121,0.12)] text-[#258f40]"],
  used: ["Đã dùng", "bg-[rgba(229,148,0,0.11)] text-[#ff8d28]"],
  expired: ["Hết hạn", "bg-subtle text-ink-2"],
};
const LINK = (n) => `dev.blinkgo.tech/pages/portal/index.php?role=manager-ctv-${n}`;
export const [useCtv, setCtv] = createStore({
  invites: [
    { n: 1, status: "pending", expires: "11/11/2026" },
    { n: 2, status: "used", expires: "11/11/2026" },
    { n: 3, status: "expired", expires: "11/11/2026" },
  ],
});
const plus7 = () => { const d = new Date(Date.now() + 7 * 864e5), p = (x) => String(x).padStart(2, "0"); return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`; };

export function CtvList() {
  const nav = useNav();
  const { invites } = useCtv();
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const [desc, setDesc] = useState(true);
  const [busy, setBusy] = useState(false);
  const list = useMemo(() => {
    const l = invites.filter((x) => !q || `lời mời ctv #${x.n}`.includes(q.toLowerCase().trim()));
    return desc ? [...l].reverse() : l;
  }, [invites, q, desc]);
  const create = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const n = Math.max(0, ...invites.map((x) => x.n)) + 1;
      setCtv((s) => ({ invites: [...s.invites, { n, status: "pending", expires: plus7() }] }));
      nav.openSheet("ctv-invite", { n });
    }, 600);
  };
  const open = (x) => (x.status === "pending" ? nav.openSheet("ctv-invite", { n: x.n }) : nav.showToast(x.status === "used" ? "Lời mời đã được sử dụng" : "Lời mời đã hết hạn"));
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Cộng tác viên" right={
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Tìm kiếm" onClick={() => { setSearching((v) => !v); setQ(""); }} className="flex size-[36px] items-center justify-center rounded-full">
          <Icon name="search24" size={24} className={searching ? "text-brand" : "text-ink"} />
        </motion.button>
      } />
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px] pt-[4px]">
        <AnimatePresence initial={false}>
          {searching && (
            <motion.label initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 44 }} exit={{ opacity: 0, height: 0 }}
              className="flex w-full shrink-0 items-center gap-[8px] overflow-hidden rounded-[20px] border border-brand bg-surface px-[12px]">
              <Img name="search24g" className="size-[24px]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã lời mời"
                className="min-w-0 flex-1 bg-transparent text-[14px] caret-brand outline-none placeholder:text-[12px] placeholder:text-[#bfbfbf]" />
              {q && <button onClick={() => setQ("")} aria-label="Xoá"><Img name="times20-img" className="size-[20px]" /></button>}
            </motion.label>
          )}
        </AnimatePresence>
        {invites.length === 0 ? (
          <EmptyState img="empty-ctv" className="flex-1 pb-[60px]" title="Quán chưa có cộng tác viên" desc="Mời công tác viên qua link công khai. Khi họ đăng ký xong, hồ sơ sẽ hiện ở đây."
            action="Tạo lời mời CTV" actionClass="bg-brand-tint text-[14px]" onAction={create} />
        ) : (
          <>
            <div className="flex w-full items-center justify-between px-[4px] pt-[4px]">
              <p className="text-[14px]">{list.length} lời mời</p>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setDesc((v) => !v)} className="flex items-center gap-[4px] text-[14px] font-medium text-brand">
                {desc ? "Mới nhất" : "Cũ nhất"}<Img name="sort-vertical" className="size-[20px]" />
              </motion.button>
            </div>
            {list.length === 0 && <EmptyState img="search24g" className="py-[80px]" title="Không tìm thấy lời mời" desc="Thử tìm bằng số thứ tự lời mời, ví dụ #2." />}
            <AnimatePresence initial={false}>
              {list.map((x) => {
                const [label, cls] = BADGE[x.status];
                return (
                  <motion.button key={x.n} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.99 }} onClick={() => open(x)}
                    className={`${SCARD} flex-row items-center gap-[12px] p-[16px] text-left`}>
                    <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[44px]"><Img name="envelope-star24" className="size-[24px]" /></span>
                    <span className="flex min-w-px flex-1 flex-col gap-[2px]">
                      <span className="truncate text-[14px] font-semibold">Lời mời CTV #{x.n}</span>
                      <span className="text-[12px] text-ink-2">Hết hạn {x.expires}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-[4px]">
                      <span className={`flex h-[20px] items-center rounded-full px-[12px] text-[12px] font-semibold ${cls}`}>{label}</span>
                      <Img name="angle-right16" className="size-[16px]" />
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </>
        )}
      </div>
      {invites.length > 0 && <Bar><Btn loading={busy} className="gap-[6px]" onClick={create}><Img name="plus20w" className="size-[20px]" />Tạo lời mời CTV</Btn></Bar>}
    </div>
  );
}

function MicAvatar({ size = 52 }) {
  return (
    <span className="relative shrink-0 rounded-full border border-white/50" style={{ width: size, height: size }}>
      <Img name="mic-stand-a" className="absolute inset-0 size-full rounded-full object-cover" />
      <Img name="mic-stand-b" className="absolute inset-0 size-full rounded-full object-cover" />
      <Img name="verify-ctv" className="absolute bottom-[-1px] right-[-1px] size-[15.4px]" />
    </span>
  );
}

export function CtvInviteSheet({ n, onClose }) {
  const nav = useNav();
  const link = LINK(n);
  const copy = () => { try { navigator.clipboard?.writeText(`https://${link}`); } catch { /* ignore */ } nav.showToast("Đã sao chép link"); };
  const share = () => (navigator.share ? navigator.share({ url: `https://${link}` }).catch(() => {}) : copy());
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[28px]">
      <div className="relative flex h-[63px] w-full shrink-0 items-center bg-brand-soft px-[16px] pb-[8px] pt-[20px]">
        <CircleBtn icon="times" onClick={onClose} label="Đóng" />
        <p className="pointer-events-none absolute inset-x-[64px] top-[27px] truncate text-center text-[18px] font-semibold">Lời mời công tác viên</p>
      </div>
      <div className="flex w-full flex-col items-center gap-[12px] bg-gradient-to-b from-brand-soft to-white px-[16px] pb-[var(--sab)]">
        <div className="flex w-full flex-col items-center gap-[4px]">
          <MicAvatar />
          <div className="flex w-full flex-col items-center gap-[2px] text-center">
            <p className="text-[16px] font-semibold">Nhà hàng Blink Sài Gòn</p>
            <p className="w-full max-w-[284px] text-[14px] text-ink-2">123 Nguyễn Thị Minh Khai, Quận 1, Thành phố Hồ Chí Minh</p>
            <p className="text-[12px] font-semibold text-brand">Hiệu lực: 7 ngày</p>
          </div>
        </div>
        <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.12, type: "spring", stiffness: 380, damping: 26 }}
          className="relative size-[150px] shrink-0 rounded-[15px] border-[0.75px] border-brand-soft shadow-[0_3px_3px_rgba(147,34,239,0.06)]">
          <Img name="ctv-qr" className="absolute inset-0 size-full rounded-[15px] object-cover" />
          <span className="absolute left-[63px] top-[67.5px] size-[21.75px] bg-surface"><Img name="mic-stand-b" className="size-full object-cover" /></span>
        </motion.div>
        <div className="flex h-[44px] w-full items-center gap-[10px] rounded-[14px] bg-brand-soft px-[16px] py-[8px]">
          <p className="min-w-px flex-1 truncate text-[12px]">https://{link}</p>
          <motion.button whileTap={{ scale: 0.85 }} onClick={copy} aria-label="Sao chép"><Img name="copy-alt24" className="size-[24px]" /></motion.button>
        </div>
        <div className="flex w-full items-center gap-[8px]">
          <motion.button whileTap={{ scale: 0.96 }} onClick={share} className="flex min-w-px flex-1 items-center justify-center gap-[8px] rounded-[14px] py-[8px] text-[14px] font-semibold">
            <Img name="share20" className="size-[20px]" />Chia sẻ
          </motion.button>
          <span className="h-[24px] w-px bg-line" />
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => nav.showToast("Đã lưu mã QR vào thư viện ảnh")} className="flex min-w-px flex-1 items-center justify-center gap-[8px] rounded-[14px] py-[8px] text-[14px] font-semibold">
            <Img name="download20" className="size-[20px]" />Tải mã
          </motion.button>
        </div>
      </div>
    </div>
  );
}
