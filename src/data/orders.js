// Seed orders (mirrors Figma "Lịch sử đơn hàng" + 5 trạng thái chi tiết đơn)
export const ORDER_STATUS = {
  pending: { label: "Chờ xác nhận", text: "text-warn", tone: "warn" },
  booked: { label: "Đã đặt", card: "Đã xác nhận", text: "text-blue", tone: "blue" },
  live: { label: "Đang hoạt động", text: "text-live", tone: "live" },
  done: { label: "Hoàn thành", text: "text-ok", tone: "success" },
  cancelled: { label: "Đã hủy", text: "text-danger", tone: "danger" },
};

const base = { phone: "0912345678", guests: 10, source: "Booking chủ quán", booker: "Hải Yến", goods: 0, note: "", tag: "none" };
export const SEED_ORDERS = [
  { ...base, id: "o3", code: "#1110", roomId: "r4", guest: "Minh Coong", date: "22/10/2026", time: "19:30", durH: 3, status: "live", elapsed: 2 * 3600 + 15 * 60 + 1, group: "Hôm nay", created: "12:30", amount: 3375000 },
  { ...base, id: "o1", code: "#1112", roomId: "r3", guest: "Minh Coong", date: "22/10/2026", time: "22:00", durH: 2, status: "pending", hold: 12 * 60, expire: "21:57 · 22/10/2026", group: "Hôm nay", created: "12:30", amount: 3375000 },
  { ...base, id: "o2", code: "#1111", roomId: "r2", guest: "Minh Coong", date: "22/10/2026", time: "22:00", durH: 2, status: "booked", tag: "heart", confirmedAt: "21:30 · 22/10/2026", group: "Hôm nay", created: "12:30", amount: 3375000 },
  { ...base, id: "o4", code: "#1108", roomId: "r1", guest: "Minh Coong", date: "21/10/2026", time: "21:00", durH: 2.5, status: "done", checkIn: "21:00 · 21/10/2026", checkOut: "23:30 · 21/10/2026", used: "2 giờ 30 phút", createdAt: "19:45 · 21/10/2026", method: "Tiền mặt", group: "Hôm nay", created: "12:30", amount: 3000000 },
  { ...base, id: "o5", code: "#1107", roomId: "r5", guest: "Minh Coong", date: "22/10/2026", time: "22:00", durH: 2, status: "cancelled", cancelReason: "Khách không đến", cancelledAt: "21:40 · 22/10/2026", group: "Hôm nay", created: "12:30", amount: 3375000 },
  { ...base, id: "o6", code: "#1106", roomId: "r6", guest: "Minh Coong", date: "22/10/2026", time: "22:00", durH: 2, status: "booked", confirmedAt: "21:30 · 21/10/2026", group: "Hôm qua", created: "12:30", amount: 3375000 },
  { ...base, id: "o7", code: "#1105", roomId: "r7", guest: "Lan Anh", date: "24/10/2026", time: "20:00", durH: 2.5, status: "done", checkIn: "20:00 · 24/10/2026", checkOut: "22:30 · 24/10/2026", used: "2 giờ 30 phút", createdAt: "18:10 · 24/10/2026", method: "Chuyển khoản", group: "24/10/2026", created: "12:30", amount: 3375000 },
  { ...base, id: "o8", code: "#1104", roomId: "r1", guest: "Quốc Bảo", date: "24/10/2026", time: "21:00", durH: 2, status: "cancelled", cancelReason: "Khách không đến", cancelledAt: "20:40 · 24/10/2026", group: "24/10/2026", created: "12:30", amount: 3375000 },
];
