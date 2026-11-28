import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import StatusBar from "../components/StatusBar";
import { Icon, Img } from "../components/Icon";
import { UnderlineTabs } from "../components/Tabs";
import OrderCard from "../components/OrderCard";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";
import { useNav } from "../lib/nav";
import { ORDER_STATUS } from "../data/orders";

export const EMPTY_FILTER = { range: null, status: null, tag: "none" };

export default function Orders() {
  const { orders, roomById } = useStore();
  const { push, openSheet } = useNav();
  const [tab, setTab] = useState("all");
  const [showSearch, setShowSearch] = useState(true);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const filtered = filter.range || (filter.status && filter.status !== "all") || filter.tag !== "none";

  const count = (s) => orders.filter((o) => o.status === s).length;
  const tabs = [
    { value: "all", label: "Tất cả" },
    ...Object.entries(ORDER_STATUS).map(([k, v]) => ({ value: k, label: v.label, count: count(k), tone: k === "booked" ? "info" : v.tone })),
  ];

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab !== "all" && o.status !== tab) return false;
      if (filter.status && filter.status !== "all" && o.status !== filter.status) return false;
      if (filter.tag !== "none" && o.tag !== filter.tag) return false;
      if (filter.range === "24/10" && o.group !== "24/10/2026") return false;
      if (filter.range === "today" && o.group !== "Hôm nay") return false;
      if (filter.range === "yesterday" && o.group !== "Hôm qua") return false;
      if (!s) return true;
      const room = roomById(o.roomId);
      return [o.guest, o.code, o.phone, room?.name].some((x) => x && x.toLowerCase().includes(s));
    });
  }, [orders, tab, q, filter]);

  const groups = list.reduce((acc, o) => { (acc[o.group] ||= []).push(o); return acc; }, {});
  const noOrders = orders.length === 0;

  return (
    <div className="relative flex min-h-full w-full flex-col bg-surface pb-[110px]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[844px] bg-gradient-to-b from-brand-soft to-white to-[26.19%]" />
      <div className="sticky top-0 z-20">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-soft to-[#fbf7ff]" />
        <StatusBar className="!h-[44px]" />
        <div className="flex w-full flex-col gap-[8px] px-[16px] py-[4px]">
          <div className="flex w-full items-center justify-between">
            <p className="whitespace-nowrap text-[20px] font-semibold">Lịch sử đơn hàng</p>
            <div className="flex h-[40px] items-center gap-[8px]">
              <motion.button whileTap={{ scale: 0.88 }} aria-label="Tìm kiếm" onClick={() => !noOrders && setShowSearch((v) => !v)} className="flex size-[36px] items-center justify-center rounded-full">
                <Icon name="search" size={24} className={showSearch && !noOrders ? "text-brand" : "text-ink"} />
              </motion.button>
              <motion.button whileTap={{ scale: 0.88 }} aria-label="Bộ lọc" onClick={() => openSheet("order-filter", { value: filter, onApply: setFilter })} className="relative size-[36px]">
                <Img name={filtered ? "filter-btn-dot" : "filter-btn"} className="size-[36px]" />
              </motion.button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {showSearch && !noOrders && (
              <motion.label
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 40, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="flex w-full items-center gap-[8px] overflow-hidden rounded-[20px] bg-surface px-[12px] focus-within:ring-2 focus-within:ring-brand/30"
              >
                <Icon name="search" size={24} className="text-ink" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên khách, mã đơn, SĐT, phòng" className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#bfbfbf]" />
                {q && (
                  <button onClick={() => setQ("")} aria-label="Xoá" className="flex size-[20px] items-center justify-center rounded-full bg-line">
                    <Icon name="times" size={14} className="text-white" />
                  </button>
                )}
              </motion.label>
            )}
          </AnimatePresence>
        </div>
        <UnderlineTabs items={tabs} value={tab} onChange={setTab} className="!border-subtle !bg-transparent" />
      </div>

      {noOrders ? (
        <EmptyState
          className="flex-1 py-[120px]"
          img="empty-orders"
          title="Chưa có đơn nào"
          desc="Đơn đặt phòng sẽ hiện ở đây khi có khách đặt."
          action="Đặt phòng"
          onAction={() => openSheet("quick-book", {})}
        />
      ) : list.length === 0 ? (
        <EmptyState className="flex-1 py-[100px]" img="empty-orders" title="Không tìm thấy đơn" desc={"Thử đổi từ khoá, trạng thái\nhoặc xoá bộ lọc."} action={filtered || q ? "Xoá bộ lọc" : undefined} onAction={() => { setFilter(EMPTY_FILTER); setQ(""); }} />
      ) : (
        <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="relative">
          {Object.entries(groups).map(([g, os]) => (
            <div key={g} className="flex w-full flex-col gap-[8px] px-[16px] pt-[16px]">
              <div className="flex h-[20px] w-full items-end gap-[6px] whitespace-nowrap px-[8px]">
                <p className="text-[16px] font-semibold">{g}</p>
                <p className="text-[14px] text-ink-2">{os.length} đơn</p>
              </div>
              <AnimatePresence mode="popLayout">
                {os.map((o) => <OrderCard key={o.id} o={o} onClick={() => push("order-detail", { orderId: o.id })} />)}
              </AnimatePresence>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
