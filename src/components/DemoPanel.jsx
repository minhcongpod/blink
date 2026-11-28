import { motion } from "framer-motion";
import { useNav } from "../lib/nav";
import { useStore } from "../lib/store";
import { getStaff, setStaff, useStaff } from "../lib/staff";
import { setCtv, useCtv } from "../screens/Ctv";
import { setCashier, useCashier } from "../screens/Cashier";
import { getAuth, setAuth } from "../lib/auth";
import { setRegFloors, REG_SEED } from "../lib/regFloors";

const STAFF_SEED = getStaff().list;
let CTV_SEED;

function Toggle({ label, on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-[12px] py-[6px] text-left text-[13px]">
      <span>{label}</span>
      <span className={`relative h-[22px] w-[38px] rounded-full transition-colors ${on ? "bg-brand" : "bg-line"}`}>
        <motion.span layout className="absolute top-[2px] size-[18px] rounded-full bg-white shadow" style={{ left: on ? 18 : 2 }} />
      </span>
    </button>
  );
}

/** Desktop-only side panel: jump to any screen / toggle data states for review. */
export default function DemoPanel() {
  const nav = useNav();
  const { demo, setDemo } = useStore();
  const go = (fn) => { if (getAuth().phase !== "app") setAuth({ phase: "app" }); nav.reset(); setTimeout(fn, 60); };
  const guest = (fn) => { setAuth({ phase: "guest" }); nav.reset(); if (fn) setTimeout(fn, 60); };
  const auth = (fn) => { setAuth({ phase: "auth" }); nav.reset(); if (fn) setTimeout(fn, 60); };
  const acc = (name, props) => () => go(() => { nav.setTab("account"); setTimeout(() => nav.push(name, props), 60); });
  const staff = useStaff();
  const ctv = useCtv();
  const cashier = useCashier();
  CTV_SEED ??= ctv.invites;
  const groups = [
    ["Khách hàng mới", [
      ["Splash", () => { nav.reset(); setAuth({ phase: "splash" }); }],
      ["Đăng nhập", () => auth()],
      ["Mật khẩu", () => auth(() => { setAuth({ phone: "0912345678" }); nav.push("auth-password"); })],
      ["Đăng ký", () => auth(() => nav.push("auth-register"))],
      ["Nhập OTP", () => auth(() => { setAuth({ phone: "0987654321" }); nav.push("auth-otp", { purpose: "register" }); })],
      ["Quên mật khẩu", () => auth(() => nav.push("auth-forgot"))],
      ["Home khách mới", () => guest()],
      ["Thông tin tài khoản", () => guest(() => nav.push("nu-account"))],
      ["Chụp chân dung", () => guest(() => nav.push("kyc-camera", { kind: "portrait" }))],
      ["Chụp CCCD", () => guest(() => nav.push("kyc-camera", { kind: "id" }))],
      ["Đăng ký nhà hàng", () => guest(() => { setRegFloors({ floors: REG_SEED }); nav.push("nu-register"); })],
      ["Đăng ký thành công", () => guest(() => nav.openSheet("reg-success"))],
    ]],
    ["Trang chủ", [
      ["Home", () => go(() => nav.setTab("home"))],
      ["Đặt phòng nhanh", () => nav.openSheet("quick-book", {})],
    ]],
    ["Đơn hàng", [
      ["Lịch sử đơn", () => go(() => nav.setTab("orders"))],
      ["Bộ lọc đơn", () => go(() => { nav.setTab("orders"); setTimeout(() => nav.openSheet("order-filter", { onApply: () => {} }), 250); })],
      ["Chờ xác nhận", () => go(() => nav.push("order-detail", { orderId: "o1" }))],
      ["Đã đặt", () => go(() => nav.push("order-detail", { orderId: "o2" }))],
      ["Mở phòng", () => go(() => nav.push("order-detail", { orderId: "o3" }))],
      ["Hoàn thành", () => go(() => nav.push("order-detail", { orderId: "o4" }))],
      ["Đã hủy", () => go(() => nav.push("order-detail", { orderId: "o5" }))],
      ["Đổi phòng", () => go(() => nav.push("change-room", { orderId: "o2" }))],
      ["Mã xác nhận", () => nav.openSheet("qr", {})],
      ["Snackbar mất mạng", () => nav.showToast("Mất kết nối internet", { icon: "wifi-off", tone: "error", action: "Thử lại", duration: 5000, onAction: () => nav.showToast("Đã kết nối lại") })],
    ]],
    ["Kinh doanh", [["Kinh doanh", () => go(() => nav.setTab("business"))]]],
    ["Tài khoản", [
      ["Tài khoản", () => go(() => nav.setTab("account"))],
      ["Thông tin tài khoản", () => go(() => { nav.setTab("account"); setTimeout(() => nav.push("account-info"), 60); })],
      ["Đổi chi nhánh", () => nav.openSheet("branches")],
      ["Phương thức đăng nhập", () => nav.openSheet("login-methods")],
    ]],
    ["Đợt 2 · Thiết lập", [
      ["Thiết lập quán", acc("store-setup")],
      ["Tầng và phòng", acc("floors-rooms")],
      ["Nhãn đơn", acc("labels")],
      ["Cấu hình đặt phòng", acc("booking-config")],
    ]],
    ["Đợt 2 · Chi nhánh & gói", [
      ["Cơ sở của tôi", acc("branch-list")],
      ["Tạo chi nhánh", acc("branch-create")],
      ["Gói dịch vụ", acc("plan")],
      ["Nâng cấp gói", acc("plan-upgrade")],
      ["Lịch sử gói", acc("plan-history")],
    ]],
    ["Đợt 2 · Nhân sự", [
      ["Danh sách nhân sự", acc("staff")],
      ["Chi tiết · Đang làm", acc("staff-detail", { id: 1 })],
      ["Chi tiết · Tạm dừng", acc("staff-detail", { id: 2 })],
      ["Chi tiết · Kết thúc", acc("staff-detail", { id: 3 })],
      ["Mời nhân sự", acc("staff-invite")],
      ["Quyền theo vai trò", acc("role-perms")],
      ["Quyền riêng (Bình)", acc("staff-perms", { id: 2 })],
      ["Quản lý chi nhánh", acc("managers")],
      ["Bổ nhiệm quản lý", acc("appoint-manager", { branchId: "gv" })],
    ]],
    ["Đợt 2 · Khác", [
      ["Thu ngân", acc("cashier")],
      ["Cộng tác viên", acc("ctv")],
      ["Danh bạ khách hàng", acc("contacts")],
      ["Hợp tác đối tác", acc("partners")],
    ]],
  ];
  return (
    <aside className="hidden max-h-[min(844px,calc(100dvh-48px))] w-[240px] shrink-0 flex-col gap-[16px] overflow-y-auto rounded-[24px] bg-white/70 p-[18px] text-ink shadow-[0_10px_40px_rgba(30,0,60,0.08)] backdrop-blur lg:flex">
      <div>
        <p className="text-[15px] font-semibold">Blink Karaoke · Prototype</p>
        <p className="mt-[2px] text-[12px] text-ink-2">Bấm thẳng trong khung điện thoại, hoặc nhảy nhanh tới màn bên dưới.</p>
      </div>
      <div className="rounded-[16px] bg-subtle px-[12px] py-[6px]">
        <p className="pt-[4px] text-[11px] font-semibold uppercase text-ink-2">Trạng thái dữ liệu</p>
        <Toggle label="Có phòng" on={demo.hasRooms} onChange={(v) => setDemo((d) => ({ ...d, hasRooms: v }))} />
        <Toggle label="Có đơn hàng" on={demo.hasOrders} onChange={(v) => setDemo((d) => ({ ...d, hasOrders: v }))} />
        <Toggle label="Có nhân sự" on={staff.list.length > 0} onChange={(v) => setStaff({ list: v ? STAFF_SEED : [] })} />
        <Toggle label="Có lời mời CTV" on={ctv.invites.length > 0} onChange={(v) => setCtv({ invites: v ? CTV_SEED : [] })} />
        <Toggle label="Thu ngân hoạt động" on={cashier.active} onChange={(v) => setCashier({ active: v })} />
        <Toggle label="Lỗi tải nhân sự" on={staff.loadError} onChange={(v) => setStaff({ loadError: v })} />
      </div>
      {groups.map(([g, items]) => (
        <div key={g} className="flex flex-col gap-[4px]">
          <p className="text-[11px] font-semibold uppercase text-ink-2">{g}</p>
          {items.map(([l, fn]) => (
            <button key={l} onClick={fn} className="rounded-[10px] px-[10px] py-[6px] text-left text-[13px] transition-colors hover:bg-brand-soft hover:text-brand">{l}</button>
          ))}
        </div>
      ))}
    </aside>
  );
}
