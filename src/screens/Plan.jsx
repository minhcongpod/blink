import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon, Img } from "../components/Icon";
import { Spinner } from "../components/Button";
import { PageHeader } from "../components/Page";
import EmptyState from "../components/EmptyState";
import { BillingToggle, PLANS, PlanCard, PromoLine, planById, planFill, vnd } from "../components/Plan";
import { useNav } from "../lib/nav";
import { getPlan, REQ_STATUS, setPlan, usePlan } from "../lib/plan";
import { getBranches } from "../lib/branches";

const FLUTE_OP = [0.15, 0.24, 0.34, 0.43, 0.52, 0.61, 0.71, 0.8, 0.89, 0.98, 1, 1, 1, 1, 1, 1, 1, 1];
const CARD = "flex w-full shrink-0 flex-col overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card";
const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
const upper = (p) => p.name.toUpperCase();

function Glass({ p, children, className = "", selected }) {
  return (
    <div className={`relative flex w-full shrink-0 flex-col overflow-clip rounded-[27px] border-solid shadow-card ${selected ? "border-2 border-transparent" : "border border-white"} ${className}`}
      style={{ background: selected ? `${planFill(p)}, ${p.grad} border-box` : p.bg }}>
      <span className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 round ${selected ? 25 : 26}px)` }}>
        <Img name={`pl-pat-${p.id}`} className={`absolute right-[-3px] size-[206.437px] ${p.centerPattern ? "top-1/2 -translate-y-1/2" : "bottom-[-3px]"}`} />
        <span className="absolute inset-0" style={{ backgroundImage: `linear-gradient(${p.glass}deg, rgba(255,255,255,0.35) 14.286%, rgba(255,255,255,0.1) 85.714%)` }} />
        <span className="absolute inset-y-0 right-0 flex">
          {FLUTE_OP.map((o, i) => <span key={i} className="h-full w-[19.854px] bg-gradient-to-r from-[rgba(255,255,255,0.45)] via-[rgba(255,255,255,0.05)] to-[rgba(255,255,255,0.3)] backdrop-blur-[2.5px]" style={{ opacity: o }} />)}
        </span>
      </span>
      {children}
    </div>
  );
}

function StatusPill({ status }) {
  const s = REQ_STATUS[status];
  return <span className={`flex h-[20px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${s.cls}`}>{s.label}</span>;
}

function KV({ k, v, sub, strong, vClass = "" }) {
  return (
    <div className="flex w-full items-start gap-[16px] overflow-clip">
      <p className={`shrink-0 text-[14px] ${strong ? "font-semibold text-ink" : "text-ink-2"} max-w-[150px]`}>{k}</p>
      <div className="flex min-w-px flex-1 flex-col items-end gap-[2px] overflow-clip">
        <div className={`w-full text-right ${strong ? "text-[16px] font-semibold" : "text-[14px] font-medium"} ${vClass}`}>{v}</div>
        {sub && <p className="w-full text-right text-[12px] text-ink-2">{sub}</p>}
      </div>
    </div>
  );
}

const PlanTag = ({ p }) => (
  <span className="inline-flex items-center justify-end gap-[4px]"><Img name={`pl-ic-${p.id}`} className="size-[20px]" /><span className="font-semibold uppercase [font-stretch:100%]">{p.name}</span></span>
);

function BottomBar({ children }) {
  return <div className="sticky bottom-0 z-10 mt-auto flex w-full gap-[12px] bg-surface px-[16px] pb-[var(--sab)] pt-[8px]">{children}</div>;
}
function Primary({ children, onClick, loading, className = "bg-brand text-white" }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} disabled={loading} onClick={onClick}
      className={`flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full px-[16px] text-[16px] font-semibold ${className}`}>
      {loading ? <Spinner className="size-[20px]" /> : children}
    </motion.button>
  );
}

/* ---------- current plan card (Gói hiện tại / *) ---------- */
function CurrentCard({ s }) {
  const p = planById(s.current);
  const max = { basic: 5, pro: 10, max: 30, ultra: 99, ultraplus: 999 }[p.id];
  const pct = Math.min(100, (s.staff / max) * 100);
  return (
    <Glass p={p} className="gap-[12px] p-[16px]">
      <div className="relative flex w-full items-center gap-[8px] overflow-clip">
        <Img name={`pl-ic-${p.id}`} className="size-[24px]" />
        <p className="min-w-px flex-1 text-[14px] font-semibold">{upper(p)}</p>
        <span className="flex h-[20px] shrink-0 items-center justify-center rounded-full px-[12px] text-[12px] font-semibold text-white" style={{ background: p.grad }}>Gói hiện tại</span>
      </div>
      <div className="relative flex w-full flex-col gap-[4px] overflow-clip">
        <div className="flex items-end gap-[2px]">
          <p className="text-[26px] font-semibold leading-[27.758px]" style={{ color: p.dark }}>{s.staff}</p>
          <p className="whitespace-nowrap text-[14px] text-ink-2">/{max === 999 ? "∞" : max} nhân sự</p>
        </div>
        <div className="relative h-[6px] w-full overflow-clip rounded-[3px] bg-surface">
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }} className="absolute inset-y-0 left-0 rounded-[3px]" style={{ background: p.grad }} />
        </div>
      </div>
      {p.id !== "basic" && (
        <span className="relative flex h-[24px] items-center gap-[4px] self-start overflow-clip rounded-full border-[0.5px] pl-[10px] pr-[12px]" style={{ borderColor: p.dark, color: p.dark }}>
          <Icon name="check16-plan" size={16} />
          <span className="whitespace-nowrap text-[12px] font-semibold">Max360</span>
        </span>
      )}
      <div className="relative flex w-full items-start gap-[12px] overflow-clip whitespace-nowrap">
        <div className="flex min-w-px flex-1 flex-col gap-[2px]"><p className="text-[12px] text-ink-2">Đăng ký đến</p><p className="text-[14px] font-medium">{s.until}</p></div>
        <div className="flex min-w-px flex-1 flex-col gap-[2px]"><p className="text-[12px] text-ink-2">Đã thanh toán</p><p className="text-[14px] font-medium">Kỳ {s.paid}/12</p></div>
      </div>
    </Glass>
  );
}

function RequestBody({ r, divider, caps = true }) {
  const p = planById(r.plan);
  return (
    <>
      <div className="flex w-full items-center gap-[8px] overflow-clip">
        <Img name={`pl-ic-${p.id}`} className="size-[24px]" />
        <p className={`min-w-px flex-1 text-[14px] font-semibold ${caps ? "uppercase [font-stretch:100%]" : ""}`}>{p.name}</p>
        <StatusPill status={r.status} />
      </div>
      {divider && <div className="h-px w-full bg-subtle" />}
      <div className="flex w-full flex-col gap-[8px]">
        <KV k="Chu kỳ" v={r.yearly ? "Năm · trả theo tháng" : "Tháng"} />
        <KV k="Ngày gửi" v={r.sent} />
        <KV k="Kỳ áp dụng" v="Kỳ tiếp theo" />
      </div>
    </>
  );
}

/* ---------- Gói dịch vụ (2996:11637 · variants 12187/12285/12383/12459) ---------- */
export function PlanHome() {
  const nav = useNav();
  const s = usePlan();
  const pending = s.requests.find((r) => r.status === "pending");
  const cancel = () => {
    if (s.current === "basic") return nav.showToast("Bạn đang dùng gói miễn phí BASIC");
    if (s.cancelAtEnd) {
      setPlan({ cancelAtEnd: false });
      return nav.showToast("Đã khôi phục gia hạn tự động");
    }
    nav.openSheet("plan-cancel");
  };
  const rows = [
    ["rotate20", "Gia hạn gói", () => (s.current === "basic" ? nav.showToast("Gói BASIC miễn phí, không cần gia hạn") : nav.push("plan-renew"))],
    ["note20", "Lịch sử gói", () => nav.push("plan-history")],
  ];
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Gói dịch vụ" titleClass="text-[18px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        <CurrentCard s={s} />
        <AnimatePresence initial={false}>
          {pending && (
            <motion.button key={pending.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, padding: 0 }} whileTap={{ scale: 0.99 }}
              onClick={() => nav.push("plan-requests")} className={`${CARD} gap-[12px] text-left`}>
              <p className="whitespace-nowrap text-[16px] font-semibold">Yêu cầu nâng cấp gói</p>
              <div className="flex w-full flex-col gap-[8px]"><RequestBody r={pending} caps={false} /></div>
            </motion.button>
          )}
        </AnimatePresence>
        <div className={`${CARD} gap-[16px]`}>
          <p className="whitespace-nowrap text-[16px] font-semibold">Quản lý gói</p>
          <div className="flex w-full flex-col gap-[12px]">
            {rows.map(([ic, l, fn]) => (
              <motion.button key={l} whileTap={{ scale: 0.99 }} onClick={fn} className="flex w-full items-start gap-[12px] text-left">
                <Img name={ic} className="size-[20px]" />
                <span className="flex min-w-px flex-1 items-center gap-[12px] border-b-[0.8px] border-brand-soft pb-[16px]">
                  <span className="min-w-px flex-1 text-[14px]">{l}</span>
                  <Img name="angle-right-small" className="size-[20px]" />
                </span>
              </motion.button>
            ))}
            <motion.button whileTap={{ scale: 0.99 }} onClick={cancel} className="flex w-full items-start gap-[12px] text-left">
              <Img name="times20-red" className="size-[20px]" />
              <span className="min-w-px flex-1 text-[14px] text-danger">{s.cancelAtEnd ? `Đã đặt huỷ cuối kỳ · Khôi phục` : "Huỷ gói"}</span>
            </motion.button>
          </div>
        </div>
      </div>
      <BottomBar>
        <Primary onClick={() => nav.push("plan-upgrade", { editId: pending?.id })}>Nâng cấp gói</Primary>
      </BottomBar>
    </div>
  );
}

/* ---------- Nâng cấp gói dịch vụ (2996:11083 / 11358) ---------- */
export function PlanUpgrade({ editId }) {
  const nav = useNav();
  const s = usePlan();
  const editing = s.requests.find((r) => r.id === editId);
  const [yearly, setYearly] = useState(editing ? editing.yearly : true);
  const [sel, setSel] = useState(editing?.plan || "max");
  const go = () => {
    if (sel === s.current) return nav.showToast("Đây là gói bạn đang dùng", { icon: "times", tone: "error" });
    if (sel === "basic") return nav.showToast("Không thể nâng cấp xuống BASIC", { icon: "times", tone: "error" });
    nav.push("plan-review", { type: "upgrade", plan: sel, yearly, editId });
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Nâng cấp gói dịch vụ" titleClass="text-[14px] text-brand" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        <p className="w-full text-center text-[20px] font-semibold">Chọn gói theo cách quán bạn<br />vận hành</p>
        <BillingToggle yearly={yearly} onChange={setYearly} />
        <PromoLine />
        {PLANS.map((p) => (
          <PlanCard key={p.id} plan={p} yearly={yearly} current={p.id === s.current} selected={sel === p.id} onSelect={() => setSel(p.id)} />
        ))}
      </div>
      <BottomBar><Primary onClick={go}>Dùng thử ngay</Primary></BottomBar>
    </div>
  );
}

/* ---------- Gia hạn gói (2996:11735) ---------- */
export function PlanRenew() {
  const nav = useNav();
  const s = usePlan();
  const p = planById(s.current);
  const price = p.price / 2;
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Gia hạn gói" titleClass="text-[18px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        <div className="pointer-events-none w-full"><PlanCard plan={p} yearly selected onSelect={() => {}} hideRadio /></div>
        <div className={`${CARD} gap-[12px]`}>
          <p className="text-[16px] font-semibold">Thông tin gia hạn</p>
          <KV k="Gói" v={<PlanTag p={p} />} />
          <KV k="Kỳ sắp tới" v={`Kỳ tháng ${Math.min(12, s.paid + 1)}/12`} />
          <KV k="Số tiền kỳ" v={vnd(price)} />
          <KV k="Phí vượt nhân sự đến hạn" v="0đ" />
          <div className="h-px w-full bg-subtle" />
          <KV k="Tổng thanh toán" v={vnd(price)} strong vClass="text-brand" />
        </div>
      </div>
      <BottomBar><Primary onClick={() => nav.push("plan-review", { type: "renew", plan: p.id, yearly: true })}>Tiếp tục</Primary></BottomBar>
    </div>
  );
}

/* ---------- Xem lại yêu cầu (2996:11824) ---------- */
export function PlanReview({ type, plan, yearly, editId }) {
  const nav = useNav();
  const [busy, setBusy] = useState(false);
  const p = planById(plan);
  const per = yearly ? p.price / 2 : p.price;
  const branch = getBranches().list.find((b) => b.id === getBranches().current);
  const send = () => {
    setBusy(true);
    setTimeout(() => {
      if (type === "renew") {
        setPlan((st) => ({ paid: Math.min(12, st.paid + 1) }));
        nav.pop(2);
        nav.showToast("Đã gửi yêu cầu gia hạn");
        return;
      }
      const r = { id: editId || `r${Date.now()}`, type, plan, yearly, sent: today(), status: "pending", date: today() };
      setPlan((st) => ({ requests: editId ? st.requests.map((x) => (x.id === editId ? r : x)) : [r, ...st.requests] }));
      nav.pop(2);
      nav.showToast(editId ? "Đã cập nhật yêu cầu" : "Đã gửi yêu cầu nâng cấp");
    }, 700);
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Xem lại yêu cầu" titleClass="text-[18px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        <div className="flex w-full items-center gap-[10px] overflow-clip rounded-[20px] bg-[#ebf4ff] px-[16px] py-[12px]">
          <span className="flex size-[24px] shrink-0 items-center justify-center"><Img name="info18" className="size-[18px]" /></span>
          <p className="min-w-px flex-1 text-[14px] text-blue">Admin sẽ xử lý yêu cầu sau khi thu tiền.</p>
        </div>
        <div className={`${CARD} gap-[12px]`}>
          <p className="text-[16px] font-semibold">{type === "renew" ? "Thông tin gia hạn" : "Thông tin nâng cấp"}</p>
          <div className="flex w-full flex-col gap-[12px]">
            <KV k="Cơ sở" v={branch?.name || "Karaoke Blink Sài Gòn"} />
            <KV k="Loại yêu cầu" v={type === "renew" ? "Gia hạn" : "Nâng cấp"} />
            <KV k="Gói" v={<PlanTag p={p} />} />
            <KV k="Chu kỳ" v={yearly ? "Năm · trả theo tháng" : "Tháng"} sub={yearly ? `12 kỳ × ${vnd(per)}` : `1 kỳ × ${vnd(per)}`} />
            <KV k="Áp dụng dự kiến" v="Từ kỳ tiếp theo" sub="Sau khi Admin xác nhận thu tiền" />
          </div>
          <div className="h-px w-full bg-subtle" />
          <KV k="Thanh toán mỗi kỳ" v={vnd(yearly ? per * 12 : per)} strong />
        </div>
      </div>
      <BottomBar><Primary loading={busy} onClick={send}>Gửi yêu cầu</Primary></BottomBar>
    </div>
  );
}

/* ---------- Yêu cầu nâng cấp (2996:11877 · Ân hạn 11928) ---------- */
const TABS = [["pending", "Chờ xử lý"], ["rejected", "Bị từ chối"], ["approved", "Đã duyệt"]];
export function PlanRequests() {
  const nav = useNav();
  const s = usePlan();
  const [tab, setTab] = useState("pending");
  const [changed, setChanged] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const list = s.requests.filter((r) => r.status === tab);
  const pending = s.requests.find((r) => r.status === "pending");
  // demo: admin processes the pending request a few seconds after opening
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setChanged(true), 6000);
    return () => clearTimeout(t);
  }, [pending?.id]);
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setPlan((st) => ({ requests: st.requests.map((r) => (r.status === "pending" ? { ...r, status: "approved" } : r)) }));
      setChanged(false); setRefreshing(false); setTab("approved");
    }, 700);
  };
  const withdraw = () => nav.openSheet("confirm", {
    title: "Rút yêu cầu nâng cấp?", desc: "Yêu cầu sẽ bị huỷ và Admin không xử lý nữa.", confirm: "Rút yêu cầu", cancel: "Giữ nguyên",
    onConfirm: () => { setPlan((st) => ({ requests: st.requests.filter((r) => r.id !== pending.id) })); nav.showToast("Đã rút yêu cầu"); },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Yêu cầu nâng cấp" titleClass="text-[18px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        <AnimatePresence initial={false}>
          {changed && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="w-full overflow-hidden">
              <div className="flex w-full flex-col gap-[4px] overflow-clip rounded-[20px] bg-[rgba(255,176,32,0.18)] px-[16px] py-[12px]">
                <div className="flex w-full items-center gap-[8px]">
                  <span className="flex size-[24px] items-center justify-center"><Img name="warn-tri" className="h-[18px] w-[20.25px]" /></span>
                  <p className="whitespace-nowrap text-[14px] font-semibold">Dữ liệu đã thay đổi</p>
                  {refreshing && <Spinner className="ml-auto size-[16px] text-[#ff8d28]" />}
                </div>
                <p className="w-full text-[12px] text-ink-2">Admin vừa xử lý yêu cầu này. Tải lại để xem kết quả mới nhất. <button onClick={refresh} className="text-[#ff8d28]">Xem kết quả mới nhất</button></p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex w-full items-start gap-[4px] rounded-full bg-subtle p-[3px]">
          {TABS.map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)} className="relative flex min-w-px flex-1 items-center justify-center rounded-full px-[16px] py-[6px]">
              {tab === v && <motion.span layoutId="req-tab" transition={{ type: "spring", stiffness: 520, damping: 38 }} className="absolute inset-0 rounded-full bg-brand" />}
              <span className={`relative whitespace-nowrap text-[12px] font-semibold transition-colors ${tab === v ? "text-white" : "text-ink"}`}>{l}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="flex w-full flex-col gap-[12px]">
            {list.length ? list.map((r) => (
              <div key={r.id} className={`${CARD} gap-[12px]`}><RequestBody r={r} divider /></div>
            )) : (
              <EmptyState img="empty-orders" className="py-[64px]" title="Chưa có yêu cầu" desc={`Không có yêu cầu nào ở mục "${TABS.find((t) => t[0] === tab)[1]}".`} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {tab === "pending" && pending && (
        <BottomBar>
          <Primary className="bg-danger-bg text-danger" onClick={withdraw}>Rút yêu cầu</Primary>
          <Primary onClick={() => nav.push("plan-upgrade", { editId: pending.id })}>Chỉnh sửa</Primary>
        </BottomBar>
      )}
    </div>
  );
}

/* ---------- Lịch sử gói dịch vụ (2996:11995) ---------- */
export function PlanHistory() {
  const s = usePlan();
  const items = [
    ...s.requests.map((r) => ({ id: r.id, title: `${r.type === "renew" ? "Gia hạn" : "Nâng cấp lên"} ${planById(r.plan).name}`, plan: r.plan, sent: r.sent, cycle: r.yearly ? "Chu kỳ năm" : "Chu kỳ tháng", status: r.status, date: r.date })),
    ...s.history,
  ];
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Lịch sử gói dịch vụ" titleClass="text-[18px]" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[24px]">
        {items.length ? items.map((h, i) => (
          <motion.div key={h.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="flex w-full items-center gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
            <Img name={`pl-ic-${h.plan}`} className="size-[24px]" />
            <div className="flex min-w-px flex-1 flex-col gap-[4px] overflow-clip">
              <p className="truncate text-[14px] font-semibold">{h.title}</p>
              <p className="truncate text-[12px] text-ink-2">Gửi {h.sent} · {h.cycle}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-[4px]">
              <StatusPill status={h.status} />
              <p className="whitespace-nowrap text-[12px] text-ink-2">{h.date}</p>
            </div>
          </motion.div>
        )) : <EmptyState img="empty-orders" className="py-[80px]" title="Chưa có lịch sử" desc="Các yêu cầu đăng ký, nâng cấp, gia hạn sẽ hiển thị ở đây." />}
      </div>
    </div>
  );
}

/* ---------- Bottom sheet / Huỷ gói (2996:12178) ---------- */
export function PlanCancel({ onClose }) {
  const nav = useNav();
  const s = getPlan();
  const p = planById(s.current);
  const [busy, setBusy] = useState(false);
  const ok = () => {
    setBusy(true);
    setTimeout(() => { setPlan({ cancelAtEnd: true }); onClose(); nav.showToast(`Gói ${p.name} sẽ kết thúc vào ${s.until}`); }, 600);
  };
  return (
    <div className="flex w-full flex-col gap-[24px] px-[20px] pb-[var(--sab)] pt-[28px]">
      <div className="flex w-full flex-col gap-[12px]">
        <p className="text-[20px] font-semibold">Huỷ gói {p.name} cuối kỳ?</p>
        <p className="w-full text-[14px] leading-[20px] text-ink-2">Bạn vẫn được sử dụng gói đến {s.until}; sau thời điểm này cơ sở chuyển về BASIC (5 nhân sự, không Max360). Nhân sự vượt hạn mức có thể bị khoá.</p>
      </div>
      <div className="flex w-full gap-[16px]">
        <Primary className="bg-subtle text-ink" onClick={onClose}>Quay lại</Primary>
        <Primary className="bg-danger text-white" loading={busy} onClick={ok}>Xác nhận hủy</Primary>
      </div>
    </div>
  );
}
