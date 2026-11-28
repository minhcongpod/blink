import { createStore } from "./miniStore";

/** Branch list shared by Tài khoản (Đổi chi nhánh) and Quản lý chi nhánh. */
export const [useBranches, setBranches, getBranches] = createStore({
  current: "b1",
  list: [
    { id: "b1", name: "Nhà hàng Blink Sài Gòn", addr: "123 Nguyễn Thị Minh Khai, Q.1, TP.HCM", phone: "0901 234 567", status: "Hoạt động", tone: "text-success", verified: true, plan: "max" },
    { id: "b2", name: "Nhà hàng Blink Sài Gòn", addr: "123 Nguyễn Thị Minh Khai, Q.1, TP.HCM", phone: "0901 234 567", status: "Hạn chế", tone: "text-[#ff8d28]", verified: false, plan: "max" },
    { id: "b3", name: "Nhà hàng Blink Sài Gòn", addr: "123 Nguyễn Thị Minh Khai, Q.1, TP.HCM", phone: "0901 234 567", status: "Chấm dứt", tone: "text-danger", verified: true, plan: "max" },
  ],
});
