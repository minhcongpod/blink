import { createStore } from "./miniStore";

export const ROLES = ["Phó quản lý", "Booking", "Lễ tân", "Phục vụ"];
export const ROLE_DESC = {
  "Phó quản lý": "Hỗ trợ vận hành chi nhánh theo quyền được cấp",
  Booking: "Tạo đơn, chăm sóc khách, tạo lời mời",
  "Phục vụ": "Mở, chuyển phòng, cập nhật món, dọn phòng",
  "Lễ tân": "Xem tình trạng phòng và đơn theo thời gian thực",
};

const BR = "Nhà hàng Blink Sài Gòn";
const mk = (id, name, role, status, extra = {}) => ({
  id, name, role, status, branch: BR, code: `NV${String(id).padStart(3, "0")}`, phone: "0901 234 567",
  start: "12/09/2026", since: "12/12/2026", ...extra,
});

/** Permission catalogue per role (ROL-02). locked = cannot change. */
export const PERM_GROUPS = [
  { title: "Đơn đặt phòng", items: [
    { k: "view", t: "Xem đơn đặt phòng" },
    { k: "create", t: "Tạo đơn", d: "Tạo đơn mới cho khách tại quầy hoặc qua điện thoại" },
    { k: "edit", t: "Sửa đơn", d: "Đổi giờ, đổi phòng, sửa ghi chú" },
    { k: "cancel", t: "Huỷ đơn" },
  ] },
  { title: "Khách hàng và lời mời", items: [
    { k: "contacts", t: "Xem danh bạ khách hàng" },
    { k: "contactsEdit", t: "Quản lý danh bạ", d: "Thêm, sửa, gắn nhãn khách" },
    { k: "invite", t: "Tạo lời mời phòng", d: "Có hoặc không kèm quà" },
  ] },
  { title: "Không đổi được", locked: true, items: [
    { k: "staff", t: "Quản lý nhân sự", d: "Ngoài phạm vi của Booking" },
    { k: "dup", t: "Chống đặt trùng phòng", d: "Quy tắc an toàn, luôn bật" },
  ] },
];
export const PERM_LABEL = Object.fromEntries(PERM_GROUPS.flatMap((g) => g.items.map((i) => [i.k, i.t])));

export const [useStaff, setStaff, getStaff] = createStore({
  loadError: false,
  list: [
    mk(1, "An", "Booking", "active", { history: true }),
    mk(2, "Bình", "Booking", "paused", { overrides: { cancel: "grant", invite: "revoke" } }),
    mk(3, "Chi", "Phục vụ", "ended", { endDate: "12/12/2026" }),
    mk(4, "Dũng", "Phục vụ", "active"),
    mk(5, "Giang", "Lễ tân", "active"),
    mk(6, "Hà", "Booking", "active"),
    mk(7, "Khoa", "Phục vụ", "active"),
  ],
  slotsMax: 5,
  slotsBase: 2,
  invites: [
    { id: "M-0142", role: "Booking", status: "pending", note: "Hết hạn 19/11/2026", link: "blink.vn/nv/K8D2-Q7", expires: "19/11/2026 23:59", created: "12/11/2026 10:24" },
    { id: "M-0143", role: "Lễ tân", status: "confirm", note: "Đã nhập SĐT 0903 *** 218", link: "blink.vn/nv/P2LK-9X", expires: "19/11/2026 23:59", created: "12/11/2026 11:02" },
    { id: "M-0139", role: "Phục vụ", status: "expired", note: "Hết hạn 05/11/2026 · đã trả vị trí" },
    { id: "M-0137", role: "Booking", status: "rejected", note: "Người nhận từ chối" },
  ],
  roles: {
    Booking: { view: true, create: true, edit: true, cancel: false, contacts: true, contactsEdit: false, invite: true, staff: false, dup: true },
  },
  roleMeta: [
    { role: "Quản lý chi nhánh", icon: "crown20", count: 1, on: 18, total: 20 },
    { role: "Phó quản lý", icon: "user-shield20", count: 1, on: 14, total: 18 },
    { role: "Booking", icon: "user-tag20", count: 3, total: 9, edited: true },
    { role: "Phục vụ", icon: "user-check20", count: 2, on: 5, total: 7 },
    { role: "Lễ tân", icon: "user20", count: 1, on: 2, total: 4 },
  ],
  managers: {
    b1: { status: "active", name: "Minh", phone: "0912 *** 789", since: "01/10/2026" },
    tdc: { status: "pending", phone: "0938 *** 456", expires: "17/11/2026 21:00", link: "blink.vn/ql/GV-7H2K" },
  },
});

export const STATUS = {
  active: { label: "ĐANG LÀM", short: "Đang làm", cls: "bg-[rgba(93,204,121,0.12)] text-success", h: "h-[16px]" },
  paused: { label: "Tạm dừng", short: "Tạm dừng", cls: "bg-[rgba(255,176,32,0.18)] text-[#ff8d28]", h: "h-[20px]" },
  ended: { label: "Kết thúc", short: "Kết thúc", cls: "bg-subtle text-ink-2", h: "h-[20px]" },
};

export const INVITE_BADGE = {
  pending: ["CHỜ HOÀN TẤT", "bg-[rgba(229,148,0,0.11)] text-[#e59400]"],
  confirm: ["CHỜ XÁC NHẬN", "bg-brand-soft text-brand"],
  expired: ["HẾT HẠN", "bg-subtle text-ink-2"],
  rejected: ["TỪ CHỐI", "bg-danger-bg text-danger"],
};

export const now = () => {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return { hm: `${p(d.getHours())}:${p(d.getMinutes())}`, dm: `${p(d.getDate())}/${p(d.getMonth() + 1)}`, date: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` };
};
