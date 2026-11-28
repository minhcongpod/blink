import { createStore } from "./miniStore";

/** Gói dịch vụ state: current plan, usage, requests & history. */
export const [usePlan, setPlan, getPlan] = createStore({
  current: "pro",
  staff: 8,
  until: "30/09/2027",
  paid: 3,
  cancelAtEnd: false,
  requests: [
    { id: "r1", type: "upgrade", plan: "max", yearly: true, sent: "02/11/2026", status: "pending", date: "12/12/2026" },
  ],
  history: [
    { id: "h2", title: "Nâng cấp lên Pro Max", plan: "max", sent: "02/11/2026", cycle: "Chu kỳ năm", status: "approved", date: "12/12/2026" },
    { id: "h3", title: "Đăng ký gói Pro", plan: "pro", sent: "02/11/2026", cycle: "Chu kỳ năm", status: "rejected", date: "12/12/2026" },
  ],
});

export const REQ_STATUS = {
  pending: { label: "Chờ xử lý", cls: "bg-[rgba(229,148,0,0.11)] text-[#e59400]" },
  rejected: { label: "Từ chối", cls: "bg-danger-bg text-danger" },
  approved: { label: "Đã duyệt", cls: "bg-[rgba(93,204,121,0.12)] text-success" },
};
