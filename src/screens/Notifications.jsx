import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Icon } from "../components/Icon";
import EmptyState from "../components/EmptyState";
import { PageHeader } from "../components/Page";
import { EqualTabs } from "../components/Tabs";
import { createStore } from "../lib/miniStore";
import { useNav } from "../lib/nav";

/* Thông báo: không có trong Figma, thiết kế theo hệ thống Blink (thẻ bo 27, icon tròn tint, chấm chưa đọc tím). */
const KIND = {
  booking: { icon: "calendar", tone: "text-brand bg-brand-tint" },
  staff: { icon: "user-plus20", tone: "text-[#0088ff] bg-[rgba(0,136,255,0.12)]" },
  money: { icon: "wallet20", tone: "text-[#258f40] bg-[rgba(93,204,121,0.12)]" },
  warn: { icon: "clock20o", tone: "text-[#ff8d28] bg-[rgba(255,141,40,0.12)]" },
  system: { icon: "crown20", tone: "text-brand bg-brand-soft" },
};

export const [useNotis, setNotis] = createStore({
  list: [
    { id: "n1", kind: "booking", cat: "booking", title: "Đơn đặt phòng mới", body: "Anh Tuấn đặt phòng VIP 02 lúc 20:00 hôm nay, 6 khách.", time: "2 phút trước", day: "Hôm nay", read: false, to: ["order-detail", { orderId: "o1" }] },
    { id: "n2", kind: "warn", cat: "booking", title: "Khách sắp đến muộn", body: "Đơn #BK1024 đã quá giờ nhận phòng 10 phút. Phòng sẽ được giữ thêm 5 phút.", time: "18 phút trước", day: "Hôm nay", read: false, to: ["order-detail", { orderId: "o2" }] },
    { id: "n3", kind: "money", cat: "booking", title: "Thanh toán thành công", body: "Phòng 105 đã thanh toán 1.250.000đ qua chuyển khoản.", time: "1 giờ trước", day: "Hôm nay", read: false, to: ["order-detail", { orderId: "o4" }] },
    { id: "n4", kind: "staff", cat: "system", title: "Nhân sự mới tham gia", body: "Trần Thu Hà đã chấp nhận lời mời với vai trò Thu ngân.", time: "3 giờ trước", day: "Hôm nay", read: true, to: ["staff"] },
    { id: "n5", kind: "system", cat: "system", title: "Gói Pro Max sắp hết hạn", body: "Gói dịch vụ của bạn hết hạn ngày 30/09/2027. Gia hạn sớm để không gián đoạn.", time: "Hôm qua, 09:12", day: "Hôm qua", read: true, to: ["plan"] },
    { id: "n6", kind: "booking", cat: "booking", title: "Đơn đặt phòng bị huỷ", body: "Chị Lan đã huỷ đơn phòng 203 lúc 19:30.", time: "Hôm qua, 08:40", day: "Hôm qua", read: true, to: ["order-detail", { orderId: "o3" }] },
  ],
});
export const useUnread = () => useNotis().list.filter((n) => !n.read).length;

/** Red count badge for the bell buttons. */
export function BellBadge() {
  const n = useUnread();
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
          className="absolute -right-[3px] -top-[3px] flex h-[16px] min-w-[16px] items-center justify-center rounded-full border-[1.5px] border-white bg-danger px-[3px] text-[9px] font-bold leading-none text-white">
          {n > 9 ? "9+" : n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Item({ n, onOpen, onRemove }) {
  const k = KIND[n.kind];
  return (
    <motion.div layout initial={false} exit={{ opacity: 0, x: -60, height: 0, marginTop: 0 }} transition={{ duration: 0.25 }} className="relative w-full">
      <motion.button whileTap={{ scale: 0.985 }} onClick={onOpen} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.6, right: 0 }}
        onDragEnd={(_, i) => i.offset.x < -90 && onRemove()}
        className={`flex w-full items-start gap-[12px] rounded-[27px] p-[16px] text-left transition-colors ${n.read ? "bg-surface shadow-card" : "bg-brand-soft"}`}>
        <span className={`flex size-[40px] shrink-0 items-center justify-center rounded-full ${k.tone}`}><Icon name={k.icon} size={20} /></span>
        <span className="flex min-w-px flex-1 flex-col gap-[4px]">
          <span className="flex w-full items-center gap-[8px]">
            <span className="min-w-px flex-1 truncate text-[14px] font-semibold">{n.title}</span>
            {!n.read && <span className="size-[8px] shrink-0 rounded-full bg-brand" />}
          </span>
          <span className="text-[13px] leading-[1.35] text-ink-2">{n.body}</span>
          <span className="text-[12px] text-[#a0a0a0]">{n.time}</span>
        </span>
      </motion.button>
    </motion.div>
  );
}

export function Notifications() {
  const nav = useNav();
  const { list } = useNotis();
  const [tab, setTab] = useState("all");
  const unread = list.filter((n) => !n.read).length;
  const shown = list.filter((n) => tab === "all" || n.cat === tab);
  const days = [...new Set(shown.map((n) => n.day))];
  const patch = (id, p) => setNotis((s) => ({ list: s.list.map((n) => (n.id === id ? { ...n, ...p } : n)) }));
  const open = (n) => { patch(n.id, { read: true }); if (n.to) nav.push(...n.to); };
  const remove = (n) => { setNotis((s) => ({ list: s.list.filter((x) => x.id !== n.id) })); nav.showToast("Đã xoá thông báo"); };
  const readAll = () => { setNotis((s) => ({ list: s.list.map((n) => ({ ...n, read: true })) })); nav.showToast("Đã đánh dấu tất cả là đã đọc"); };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface pb-[calc(var(--sab)+24px)]">
      <PageHeader title="Thông báo"
        right={<motion.button whileTap={unread ? { scale: 0.9 } : undefined} disabled={!unread} onClick={readAll} aria-label="Đánh dấu tất cả đã đọc"
          className={`flex size-[36px] items-center justify-center rounded-full transition-colors ${unread ? "bg-brand-soft text-brand" : "bg-subtle text-[#bfbfbf]"}`}><Icon name="check-double" size={22} /></motion.button>}>
        <EqualTabs value={tab} onChange={setTab} items={[
          { value: "all", label: "Tất cả", count: unread || null },
          { value: "booking", label: "Đặt phòng" },
          { value: "system", label: "Hệ thống" },
        ]} />
      </PageHeader>
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pt-[12px]">
        {shown.length === 0 ? (
          <EmptyState img="nh-bell" className="flex-1 py-[80px]" title="Chưa có thông báo" desc="Thông báo về đơn đặt phòng, nhân sự và gói dịch vụ sẽ hiện ở đây." />
        ) : days.map((d) => (
          <div key={d} className="flex w-full flex-col gap-[8px]">
            <p className="px-[4px] text-[12px] font-semibold uppercase tracking-[0.5px] text-ink-2">{d}</p>
            <AnimatePresence initial={false}>
              {shown.filter((n) => n.day === d).map((n) => <Item key={n.id} n={n} onOpen={() => open(n)} onRemove={() => remove(n)} />)}
            </AnimatePresence>
          </div>
        ))}
        {shown.length > 0 && <p className="pt-[4px] text-center text-[12px] text-[#a0a0a0]">Vuốt sang trái để xoá thông báo</p>}
      </div>
    </div>
  );
}
