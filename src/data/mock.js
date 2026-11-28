// Sample data for the prototype (giống dữ liệu mẫu trong Figma)
export const STATUS = {
  free: { label: "Trống" },
  pending: { label: "Chờ xác nhận", dot: "dot-warn", text: "text-warn-dark", pill: "bg-warn-bg-dark", icon: "hourglass" },
  booked: { label: "Đã đặt", dot: "dot-info", text: "text-info", pill: "bg-info-bg", icon: "user-edit" },
  live: { label: "Đang hoạt động", dot: "dot-live", text: "text-live-dark", pill: "bg-live-bg-dark", icon: "sing" },
};

export const FLOORS = [
  {
    id: "f1",
    name: "Tầng 1",
    rooms: [
      { id: "r1", name: "Luxury 1", price: 800, guests: 10, img: "room-1", status: "free" },
      { id: "r2", name: "Luxury 2", price: 800, guests: 10, img: "room-2", status: "booked", favorite: true, at: "22:00 22/10", guest: "Minh Coong", orderId: "o2" },
      { id: "r3", name: "Luxury 3", price: 800, guests: 10, img: "room-3", status: "pending", hold: 12 * 60, orderId: "o1" },
      { id: "r4", name: "Luxury 4", price: 800, guests: 10, img: "room-4", status: "live", elapsed: 2 * 3600 + 15 * 60 + 1, orderId: "o3" },
    ],
  },
  {
    id: "f2",
    name: "Tầng 2",
    rooms: [
      { id: "r5", name: "VIP 1", price: 600, guests: 10, img: "room-1", status: "free" },
      { id: "r6", name: "VIP 2", price: 900, guests: 10, img: "room-2", status: "free" },
      { id: "r7", name: "VIP 3", price: 1000, guests: 10, img: "room-3", status: "free" },
    ],
  },
];

export const fmtMoney = (n) => n.toLocaleString("vi-VN").replace(/,/g, ".") + "đ";
export const pad = (n) => String(n).padStart(2, "0");
export const fmtClock = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
export const fmtMMSS = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
