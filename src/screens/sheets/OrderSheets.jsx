import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { SheetHeader } from "../../components/BottomSheet";
import { Chip, TextAreaCard, Card, Divider } from "../../components/Form";
import { Icon, Img } from "../../components/Icon";
import Button from "../../components/Button";
import { useStore } from "../../lib/store";
import { useNav } from "../../lib/nav";

const money = (n) => n.toLocaleString("vi-VN").replace(/,/g, ".") + " đ";

/** Figma "Hủy đặt phòng" (2982:9916). */
export function CancelOrder({ orderId, onClose }) {
  const { cancelOrder } = useStore();
  const { showToast } = useNav();
  const REASONS = ["Khách không đến", "Khách đổi lịch", "Khách yêu cầu hủy", "Sai thông tin đặt phòng", "Không còn phòng phù hợp"];
  const [reason, setReason] = useState("Khách không đến");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const final = text.trim() || reason;
  return (
    <>
      <SheetHeader title="Hủy đặt phòng" onClose={onClose} />
      <div className="flex w-full flex-col gap-[8px] px-[16px] pb-[var(--sab)]">
        <TextAreaCard label="Lý do hủy" value={text} onChange={setText} placeholder="Ví dụ: Khách đổi lịch..." />
        <div className="flex w-full flex-wrap gap-[8px]">
          {REASONS.map((r) => <Chip key={r} tone="white" active={!text.trim() && reason === r} onClick={() => { setReason(r); setText(""); }}>{r}</Chip>)}
        </div>
        <Button variant="danger" className="mt-[8px] w-full" disabled={!final} loading={loading}
          onClick={() => { setLoading(true); setTimeout(() => { cancelOrder(orderId, final); onClose(); showToast("Đã hủy đặt phòng"); }, 600); }}>
          Hủy đặt phòng
        </Button>
      </div>
    </>
  );
}

export function PriceCompare({ from, to }) {
  const diff = (to.price - from.price);
  return (
    <div className="flex w-full items-center justify-between">
      <div className="flex flex-col items-start">
        <p className="text-[14px]">{from.name}</p>
        <p className="text-[16px] font-semibold text-brand">{from.price}K/giờ</p>
      </div>
      <Icon name="arrow-right" size={24} />
      <div className="flex flex-col items-end">
        <p className="text-[14px]">{to.name}</p>
        <p className="text-[16px] font-semibold text-brand">{to.price}K/giờ</p>
      </div>
      <span className="hidden">{diff}</span>
    </div>
  );
}

/** Figma "Xác nhận đổi phòng" (2982:9935). */
export function ConfirmChange({ orderId, toRoomId, onClose }) {
  const { orderById, roomById, changeRoom } = useStore();
  const { pop, showToast } = useNav();
  const o = orderById(orderId);
  const from = roomById(o.roomId), to = roomById(toRoomId);
  const REASONS = ["Khách yêu cầu", "Điều phối phòng"];
  const [reason, setReason] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const diff = to.price - from.price;
  return (
    <>
      <SheetHeader title="Xác nhận đổi phòng" onClose={onClose} />
      <div className="flex w-full flex-col gap-[8px] px-[16px] pb-[var(--sab)]">
        <TextAreaCard label="Lý do đổi phòng" value={text} onChange={setText} placeholder="Ví dụ: Khách yêu cầu" />
        <div className="flex w-full flex-wrap gap-[8px]">
          {REASONS.map((r) => <Chip key={r} tone="white" active={!text.trim() && reason === r} onClick={() => { setReason(r); setText(""); }}>{r}</Chip>)}
        </div>
        <Card className="mt-[8px]">
          <PriceCompare from={from} to={to} />
          <Divider />
          <div className="flex w-full items-center justify-between">
            <p className="text-[14px] font-semibold">Chênh lệch</p>
            <p className="text-[16px] font-semibold text-brand">{diff >= 0 ? "" : "-"}{Math.abs(diff)}K/giờ</p>
          </div>
        </Card>
        <Button className="mt-[8px] w-full" loading={loading}
          onClick={() => { setLoading(true); setTimeout(() => { changeRoom(orderId, toRoomId); onClose(); pop(); showToast(`Đã chuyển sang ${to.name}`); }, 600); }}>
          Xác nhận
        </Button>
      </div>
    </>
  );
}

/** Figma "Mã xác nhận đặt phòng" (2982:9967) – floating card sheet. */
export function QrSheet({ onClose }) {
  const { showToast } = useNav();
  const url = "https://dev.blinkgo.tech/pages/portal/index.php?role=manager-4717";
  const copy = async () => { try { await navigator.clipboard.writeText(url); } catch {} showToast("Đã sao chép liên kết"); };
  return (
    <div className="flex w-full flex-col items-center rounded-[27px]">
      <div className="relative flex h-[63px] w-full items-center justify-between rounded-t-[27px] bg-brand-soft px-[16px] pb-[8px] pt-[20px]">
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Đóng" onClick={onClose} className="flex size-[36px] items-center justify-center rounded-full bg-surface">
          <Icon name="times" size={24} />
        </motion.button>
        <p className="absolute left-1/2 top-[27px] w-[250px] -translate-x-1/2 text-center text-[18px] font-semibold">Mã xác nhận đặt phòng</p>
      </div>
      <div className="flex w-full flex-col items-center justify-center gap-[8px] rounded-b-[38px] bg-gradient-to-b from-brand-soft to-white to-[26.19%] px-[16px] pb-[var(--sab)]">
        <p className="w-full text-center text-[14px] text-ink-2">Gửi mã QR hoặc liên kết này cho khách<br />để xác nhận booking nhanh.</p>
        <p className="text-[26px] font-semibold text-brand">4717</p>
        <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 22 }} className="relative size-[200px] rounded-[20px] border border-subtle">
          <Img name="qr-image" className="absolute inset-0 size-full rounded-[20px] object-cover" />
        </motion.div>
        <div className="flex h-[48px] w-full items-center justify-center gap-[10px] rounded-[20px] bg-subtle px-[12px] py-[8px]">
          <Icon name="link" size={24} />
          <p className="min-w-px flex-1 truncate text-[12px]">{url}</p>
          <motion.button whileTap={{ scale: 0.85 }} aria-label="Sao chép" onClick={copy}><Icon name="copy" size={24} className="text-brand" /></motion.button>
        </div>
        <div className="flex w-full items-center justify-center gap-[8px]">
          <motion.button whileTap={{ scale: 0.96 }} onClick={copy} className="flex min-w-px flex-1 items-center justify-center gap-[8px] rounded-[14px] py-[8px] active:bg-subtle">
            <Icon name="share" size={20} /><span className="text-[14px] font-semibold">Chia sẻ</span>
          </motion.button>
          <div className="h-[24px] w-px bg-line-soft" />
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => showToast("Đã lưu mã QR vào máy")} className="flex min-w-px flex-1 items-center justify-center gap-[8px] rounded-[14px] py-[8px] active:bg-subtle">
            <Icon name="download" size={20} /><span className="text-[14px] font-semibold">Tải mã</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

/** Figma "Thanh toán tiền" (2982:9987). */
export function PaySheet({ orderId, onClose }) {
  const { orderById, completeOrder } = useStore();
  const { showToast } = useNav();
  const o = orderById(orderId);
  const METHODS = ["Tiền mặt", "Chuyển khoản", "Thẻ"];
  const [method, setMethod] = useState("Tiền mặt");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const total = 3000000 + (o.goods || 0);
  return (
    <>
      <SheetHeader title="Thanh toán tiền" onClose={onClose} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[var(--sab)]">
        <div className="flex w-full gap-[12px]">
          <div className="flex min-w-px flex-1 flex-col gap-[4px] rounded-[20px] bg-surface p-[16px]">
            <p className="text-[12px]">Thời gian tính thực tế</p>
            <p className="text-[14px] font-semibold">21:00 - 23:28</p>
          </div>
          <div className="flex min-w-px flex-1 flex-col gap-[4px] rounded-[20px] bg-surface p-[16px]">
            <p className="text-[12px]">Làm tròn thanh toán</p>
            <p className="text-[14px] font-semibold text-brand">2 giờ 30 phút</p>
          </div>
        </div>
        <Card>
          {[["Tiền giờ", money(3000000)], ["Tiền hàng", money(o.goods || 0)], ["Phương thức thanh toán", method]].map(([l, r]) => (
            <div key={l} className="flex w-full items-center justify-between text-[14px]"><p className="text-ink-2">{l}</p><p className="font-medium">{r}</p></div>
          ))}
          <Divider />
          <div className="flex w-full items-center justify-between"><p className="text-[14px] font-semibold">Tổng cộng</p><p className="text-[16px] font-semibold text-brand">{money(total)}</p></div>
        </Card>
        <div className="w-full rounded-[20px] bg-surface">
          <button onClick={() => setOpen((v) => !v)} className="flex h-[48px] w-full items-center gap-[8px] px-[16px] outline-none">
            <span className="min-w-px flex-1 text-left text-[14px] text-ink-2">Phương thức</span>
            <span className="text-[14px] font-medium">{method}</span>
            <motion.span animate={{ rotate: open ? 180 : 0 }}><Icon name="caret-down" size={20} /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="flex flex-col px-[8px] pb-[8px]">
                  {METHODS.map((m) => (
                    <button key={m} onClick={() => { setMethod(m); setOpen(false); }} className={`flex h-[44px] items-center justify-between rounded-[14px] px-[8px] text-[14px] ${m === method ? "bg-brand-soft font-semibold text-brand" : ""}`}>
                      {m}{m === method && <Icon name="check16" size={16} className="text-brand" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Button className="w-full" loading={loading} onClick={() => { setLoading(true); setTimeout(() => { completeOrder(orderId, method); onClose(); showToast("Thanh toán thành công · Đơn đã hoàn thành"); }, 700); }}>Xác nhận</Button>
      </div>
    </>
  );
}
