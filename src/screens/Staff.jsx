import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useMemo, useState } from "react";
import { CircleBtn, SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { Spinner } from "../components/Button";
import { PageHeader, SaveBtn, Switch } from "../components/Page";
import EmptyState from "../components/EmptyState";
import { useNav } from "../lib/nav";
import { getStaff, INVITE_BADGE, now, ROLE_DESC, ROLES, setStaff, STATUS, useStaff } from "../lib/staff";

export const SCARD = "flex w-full shrink-0 flex-col overflow-clip rounded-[27px] bg-surface shadow-card";
const upd = (id, fn) => setStaff((s) => ({ list: s.list.map((x) => (x.id === id ? { ...x, ...fn(x) } : x)) }));
const BASE_HISTORY = [
  { ic: "hx-exchange", bg: "bg-brand-soft", t: "Đổi vị trí Booking → Lễ tân", s: "21:45 · 07/11 · bởi Owner" },
  { ic: "hx-edit", bg: "bg-subtle", t: "Đổi biệt danh A → Anh", s: "20:10 · 07/11 · bởi Owner" },
  { ic: "hx-end", bg: "bg-danger-bg", t: "Kết thúc", s: "18:30 · 01/11 · bởi Owner" },
  { ic: "hx-play", bg: "bg-[rgba(93,204,121,0.12)]", t: "Làm việc lại", s: "18:30 · 01/11 · bởi Owner" },
  { ic: "hx-pause", bg: "bg-[rgba(255,141,40,0.16)]", t: "Tạm dừng", r: "Lý do: Nghỉ phép", s: "18:30 · 01/11 · bởi Owner" },
  { ic: "hx-play", bg: "bg-[rgba(93,204,121,0.12)]", t: "Bắt đầu làm việc", s: "09:00 · 05/11" },
];
const addHistory = (id, e) => upd(id, (x) => ({ history: [e, ...(Array.isArray(x.history) ? x.history : BASE_HISTORY)] }));
const stamp = () => { const n = now(); return `${n.hm} · ${n.dm} · bởi Owner`; };

/* ---------- small primitives ---------- */
export function Avatar({ text, size = 40, className = "" }) {
  return <span className={`flex shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12px] font-semibold text-brand ${className}`} style={{ width: size, height: size }}>{text}</span>;
}
function StatusPill({ status, className = "" }) {
  const s = STATUS[status];
  return <span className={`flex ${s.h} shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${s.cls} ${className}`}>{s.label}</span>;
}
export function MicroBadge({ children, cls = "bg-brand-soft text-brand" }) {
  return <span className={`flex shrink-0 items-center rounded-[59px] px-[6px] py-[2px] text-[9px] font-bold ${cls}`}>{children}</span>;
}
export function Note({ children, className = "" }) {
  return (
    <div className={`flex w-full items-start gap-[8px] overflow-clip px-[4px] ${className}`}>
      <Img name="info16" className="size-[16px]" />
      <p className="min-w-px flex-1 text-[12px] text-ink-2">{children}</p>
    </div>
  );
}
export function Btn({ children, onClick, tone = "brand", loading, disabled, className = "" }) {
  const t = { brand: "bg-brand text-white", subtle: "bg-subtle text-ink", ghost: "bg-transparent text-ink", danger: "bg-danger text-white", orange: "bg-[#ff8d28] text-white", soft: "bg-brand-soft text-brand", white: "bg-surface text-ink" }[tone];
  return (
    <motion.button whileTap={!disabled ? { scale: 0.98 } : undefined} disabled={disabled || loading} onClick={onClick}
      className={`flex h-[52px] min-w-px flex-1 items-center justify-center whitespace-nowrap rounded-full px-[12px] text-[16px] font-semibold transition-opacity ${t} ${disabled ? "opacity-40" : ""} ${className}`}>
      {loading ? <Spinner className="size-[20px]" /> : children}
    </motion.button>
  );
}
export function Bar({ children, shadow }) {
  return <div className={`sticky bottom-0 z-10 mt-auto flex w-full gap-[12px] bg-surface px-[16px] pb-[var(--sab)] pt-[8px] ${shadow ? "shadow-[0_-2px_18px_rgba(140,0,255,0.08)]" : ""}`}>{children}</div>;
}
export function TextTabs({ items, value, onChange, className = "" }) {
  const id = useId();
  return (
    <div className={`no-scrollbar flex w-full items-end gap-[12px] overflow-x-auto border-b border-subtle px-[8px] pt-[8px] ${className}`}>
      {items.map((t) => {
        const on = t === value;
        return (
          <button key={t} onClick={() => onChange(t)} className="flex shrink-0 flex-col items-center gap-[4px] pt-[7px]">
            <span className={`whitespace-nowrap text-[14px] font-semibold transition-colors ${on ? "text-brand" : "text-ink"}`}>{t}</span>
            {on ? <motion.span layoutId={`tt-${id}`} transition={{ type: "spring", stiffness: 500, damping: 38 }} className="h-[2px] w-full bg-brand" /> : <span className="h-[2px]" />}
          </button>
        );
      })}
    </div>
  );
}
function KV({ k, v, children, onClick, last, vClass = "text-ink-2" }) {
  const Cmp = onClick ? motion.button : "div";
  return (
    <Cmp {...(onClick ? { whileTap: { scale: 0.99 }, onClick } : {})} className={`flex w-full items-center gap-[8px] text-left ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="shrink-0 whitespace-nowrap text-[14px]">{k}</span>
      <span className={`flex min-w-px flex-1 items-center justify-end gap-[4px] text-right text-[14px] ${vClass}`}>{children ?? <span className="truncate">{v}</span>}</span>
    </Cmp>
  );
}

/* ---------- Danh sách nhân sự (3035:38898 · empty 38968 · error 38988) ---------- */
const FILTERS = ["Tất cả", ...ROLES];
export function StaffList() {
  const nav = useNav();
  const s = useStaff();
  const [tab, setTab] = useState("Tất cả");
  const [desc, setDesc] = useState(true);
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [phase, setPhase] = useState("loading");
  const load = () => { setPhase("loading"); setTimeout(() => setPhase(getStaff().loadError ? "error" : "ok"), 650); };
  useEffect(load, []);
  const counts = { active: 0, paused: 0, ended: 0 };
  s.list.forEach((x) => counts[x.status]++);
  const list = useMemo(() => {
    let l = s.list.filter((x) => tab === "Tất cả" || x.role === tab);
    if (q.trim()) { const k = q.trim().toLowerCase(); l = l.filter((x) => x.name.toLowerCase().includes(k) || x.code.toLowerCase().includes(k)); }
    return desc ? l : [...l].reverse();
  }, [s.list, tab, q, desc]);
  const empty = s.list.length === 0;
  const sub = (x) => (x.status === "active" ? `${x.role} · ${x.branch}` : x.status === "paused" ? `Tạm dừng từ ${x.since}` : `Kết thúc từ ${x.endDate || x.since}`);
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Nhân sự" right={
        <motion.button whileTap={{ scale: 0.9 }} aria-label="Tìm kiếm" onClick={() => { setSearching((v) => !v); setQ(""); }} className="flex size-[36px] items-center justify-center rounded-full">
          <Icon name="search24" size={24} className={searching ? "text-brand" : "text-ink"} />
        </motion.button>
      } />
      <div className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px]">
        <AnimatePresence initial={false}>
          {searching && (
            <motion.label initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 44 }} exit={{ opacity: 0, height: 0 }}
              className="flex w-full shrink-0 items-center gap-[8px] overflow-hidden rounded-[20px] border border-brand bg-surface px-[12px]">
              <Img name="search24g" className="size-[24px]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo biệt danh hoặc mã nhân sự"
                className="min-w-0 flex-1 bg-transparent text-[14px] caret-brand outline-none placeholder:text-[12px] placeholder:text-[#bfbfbf]" />
              {q && <button onClick={() => setQ("")} aria-label="Xoá"><Img name="times20-img" className="size-[20px]" /></button>}
            </motion.label>
          )}
        </AnimatePresence>
        {phase === "error" ? (
          <EmptyState img="wifi-slash" className="flex-1 py-[120px]" title="Chưa tải được danh sách" desc="Kết nối đang chập chờn. Kiểm tra mạng rồi thử lại, dữ liệu nhân sự của bạn vẫn an toàn." action="Thử lại" actionClass="bg-brand-tint text-[14px]"
            onAction={() => { setStaff({ loadError: false }); load(); }} />
        ) : empty && phase === "ok" ? (
          <div className="flex w-full flex-col items-center gap-[24px] pt-[147px]">
            <EmptyState img="empty-staff" title="Quán chưa có nhân sự" desc="Mời nhân sự qua link công khai. Khi họ đăng ký xong, hồ sơ sẽ hiện ở đây." action="Mời nhân sự" actionClass="bg-brand-tint text-[14px]" onAction={() => nav.push("staff-invite")} />
            <div className="flex w-full max-w-[326px] flex-col gap-[12px] rounded-[27px] bg-surface p-[16px] shadow-card">
              {["Bấm Mời nhân sự để tạo link", "Gửi link cho nhân sự qua Zalo, Messenger", "Nhân sự tự điền hồ sơ và xác thực danh tính"].map((t, i) => (
                <div key={i} className="flex items-center gap-[8px]">
                  <span className="flex h-[20px] w-[24px] items-center justify-center rounded-full bg-subtle text-[12px] font-semibold">{i + 1}</span>
                  <span className="text-[12px]">{t}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {!searching && (
              <div className="flex w-full items-start gap-[8px] overflow-clip rounded-[27px] border border-brand-soft bg-surface p-[16px] shadow-card">
                {[["active", "Đang làm", "text-success"], ["paused", "Tạm dừng", "text-[#ff8d28]"], ["ended", "Nghỉ việc", "text-danger"]].map(([k, l, c]) => (
                  <div key={k} className="flex min-w-px flex-1 flex-col items-center gap-[2px]">
                    <motion.p key={counts[k]} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`text-[18px] font-semibold ${c}`}>{counts[k]}</motion.p>
                    <p className="whitespace-nowrap text-[12px] text-ink-2">{l}</p>
                  </div>
                ))}
              </div>
            )}
            <TextTabs items={FILTERS} value={tab} onChange={setTab} />
            <div className="flex w-full flex-col gap-[8px]">
              <div className="flex w-full items-center justify-between px-[4px] pt-[4px]">
                <p className="text-[14px]">{list.length} nhân sự</p>
                <button onClick={() => setDesc((v) => !v)} className="flex items-center gap-[4px]">
                  <span className="text-[14px] font-medium">{desc ? "Mới nhất" : "Cũ nhất"}</span>
                  <motion.span animate={{ rotate: desc ? 0 : 180 }}><Img name="sort-vertical" className="size-[20px]" /></motion.span>
                </button>
              </div>
              {phase === "loading" ? (
                [0, 1, 2, 3].map((i) => <div key={i} className="h-[64px] w-full animate-pulse rounded-[27px] bg-subtle" />)
              ) : list.length ? (
                <AnimatePresence initial={false}>
                  {list.map((x, i) => (
                    <motion.button layout key={x.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }} exit={{ opacity: 0 }}
                      whileTap={{ scale: 0.98 }} onClick={() => nav.push("staff-detail", { id: x.id })}
                      className="flex h-[64px] w-full items-center gap-[12px] rounded-[27px] bg-surface p-[12px] text-left shadow-[0_4px_14px_rgba(41,10,92,0.12)]">
                      <Avatar text={x.name[0]} />
                      <span className="flex min-w-px flex-1 flex-col gap-[4px] overflow-clip">
                        <span className="flex w-full items-center gap-[6px] overflow-clip">
                          <span className="whitespace-nowrap text-[14px] font-semibold">{x.name}</span>
                          <span className="min-w-px flex-1 truncate text-[12px] text-[#bfbfbf]">{x.nick || "Tên biệt danh"}</span>
                        </span>
                        <span className="w-full truncate text-[12px] text-ink-2">{sub(x)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-[4px]">
                        <StatusPill status={x.status} />
                        <Img name="angle-right16" className="size-[16px]" />
                      </span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              ) : (
                <EmptyState img="empty-staff" className="py-[56px]" title={q ? "Không tìm thấy nhân sự" : "Chưa có nhân sự"} desc={q ? `Không có kết quả cho "${q}".` : `Chưa có nhân sự ở vị trí ${tab}.`} />
              )}
            </div>
          </>
        )}
      </div>
      {phase !== "error" && !empty && (
        <Bar shadow>
          <Btn onClick={() => nav.push("staff-invite")}><Icon name="plus20" size={20} className="mr-[6px] text-white" />Mời nhân sự</Btn>
        </Bar>
      )}
    </div>
  );
}

/* ---------- Chi tiết nhân sự (3035:38996 / 39204 / 39281 · 39066 · 39139) ---------- */
const DTABS = ["Hồ sơ công việc", "Hồ sơ danh tính", "Lịch sử"];
export function StaffDetail({ id }) {
  const nav = useNav();
  const x = useStaff().list.find((v) => v.id === id);
  const [tab, setTab] = useState(DTABS[0]);
  const [nick, setNick] = useState(x?.name || "");
  const [role, setRole] = useState(x?.role);
  const [saving, setSaving] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!x) return <div className="flex min-h-full w-full flex-col bg-surface"><PageHeader title="Chi tiết nhân sự" /><EmptyState img="empty-staff" className="py-[120px]" title="Không tìm thấy nhân sự" /></div>;
  const dirty = nick.trim() !== x.name || role !== x.role;
  const save = () => {
    if (!nick.trim()) return nav.showToast("Biệt danh không được để trống", { icon: "times", tone: "error" });
    setSaving(true);
    setTimeout(() => {
      if (role !== x.role) addHistory(x.id, { ic: "hx-exchange", bg: "bg-brand-soft", t: `Đổi vị trí ${x.role} → ${role}`, s: stamp() });
      if (nick.trim() !== x.name) addHistory(x.id, { ic: "hx-edit", bg: "bg-subtle", t: `Đổi biệt danh ${x.name} → ${nick.trim()}`, s: stamp() });
      upd(x.id, () => ({ name: nick.trim(), role }));
      setSaving(false); nav.showToast("Đã lưu thay đổi");
    }, 550);
  };
  const setStatus = (st, reason) => {
    const d = now().date;
    upd(x.id, () => (st === "paused" ? { status: st, since: d, pauseDate: d } : st === "ended" ? { status: st, endDate: d, since: d } : { status: "active", since: d }));
    addHistory(x.id, st === "paused" ? { ic: "hx-pause", bg: "bg-[rgba(255,141,40,0.16)]", t: "Tạm dừng", r: `Lý do: ${reason}`, s: stamp() }
      : st === "ended" ? { ic: "hx-end", bg: "bg-danger-bg", t: "Kết thúc", r: `Lý do: ${reason}`, s: stamp() }
      : { ic: "hx-play", bg: "bg-[rgba(93,204,121,0.12)]", t: "Làm việc lại", s: stamp() });
  };
  const pickStatus = () => nav.openSheet("staff-status", {
    value: x.status, name: x.name,
    onPick: (st) => {
      if (st === x.status) return;
      if (st === "active") return reopen();
      setTimeout(() => nav.openSheet("staff-reason", { kind: st, name: x.name, onConfirm: (r) => { setStatus(st, r); nav.showToast(st === "paused" ? `Đã tạm dừng làm việc với ${x.name}` : `Đã kết thúc làm việc với ${x.name}`); } }), 260);
    },
  });
  const reopen = () => { setBusy(true); setTimeout(() => { setStatus("active"); setBusy(false); nav.showToast(`${x.name} đã làm việc lại`); }, 600); };
  const sub = x.status === "active" ? `Bắt đầu từ ${x.start}` : x.status === "paused" ? `Tạm dừng từ ${x.since}` : `Đã nghỉ từ ${x.endDate || x.since}`;
  const history = Array.isArray(x.history) ? x.history : BASE_HISTORY;
  const mask = (v, n = 4) => (reveal ? v : `•••• •••• ${v.slice(-n)}`);
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Chi tiết nhân sự" right={<SaveBtn disabled={!dirty} loading={saving} onClick={save} />}>
        <div className="px-[16px] pb-[8px]"><TextTabs items={DTABS} value={tab} onChange={setTab} className="!px-0" /></div>
      </PageHeader>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="flex w-full flex-1 flex-col gap-[12px] px-[16px] pb-[24px]">
          {tab === DTABS[0] && (
            <>
              <div className={`${SCARD} flex-row items-center gap-[12px] p-[16px]`}>
                <Avatar text={x.name[0]} />
                <div className="flex min-w-px flex-1 flex-col gap-[4px]">
                  <div className="flex items-center gap-[6px]">
                    <span className="text-[14px] font-semibold">{x.name}</span>
                    <span className="min-w-px flex-1 truncate text-[12px] text-[#bfbfbf]">Tên biệt danh</span>
                    <span className={`flex h-[20px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${STATUS[x.status].cls}`}>{STATUS[x.status].short}</span>
                  </div>
                  <p className="text-[12px] text-ink-2">{sub}</p>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.99 }} onClick={pickStatus} className={`${SCARD} flex-row items-center justify-between p-[16px]`}>
                <span className="text-[14px]">Trạng thái</span>
                <span className="flex items-center gap-[4px]"><span className="text-[14px] font-medium">{STATUS[x.status].short}</span><Img name="sort-vertical" className="size-[20px]" /></span>
              </motion.button>
              <div className={`${SCARD} gap-[12px] p-[16px]`}>
                <label className="flex w-full items-center gap-[8px] border-b border-subtle pb-[12px]">
                  <span className="shrink-0 text-[14px]">Biệt danh</span>
                  <input value={nick} onChange={(e) => setNick(e.target.value)} disabled={x.status === "ended"} maxLength={20}
                    className="min-w-0 flex-1 bg-transparent text-right text-[14px] caret-brand outline-none disabled:text-ink" />
                </label>
                {x.status !== "ended" && (
                  <KV k="Vị trí" vClass="text-ink" onClick={() => nav.openSheet("staff-role", { value: role, onPick: setRole })}>
                    <motion.span key={role} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{role}</motion.span><Img name="sort-vertical" className="size-[20px]" />
                  </KV>
                )}
                {x.status !== "ended" && <KV k="Mã nhân sự" v={x.code} />}
                {x.status === "paused" && <KV k="Chi nhánh" v="Nhà hàng Blink · Quận 1" />}
                <KV k="SĐT liên hệ" v={x.phone} />
                {x.status === "active" && <KV k="Chi nhánh" v="Nhà hàng Blink · Quận 1" />}
                <KV k="Ngày bắt đầu" v={x.start} />
                {x.status === "paused" && <KV k="Ngày tạm dừng" v={x.pauseDate || x.since} />}
                {x.status === "ended" && <KV k="Ngày kết thúc" v={x.endDate || x.since} last />}
                {x.status !== "ended" && (
                  <KV k="Quyền riêng" vClass="text-ink" last onClick={() => nav.push("staff-perms", { id: x.id })}>
                    <span>{Object.keys(x.overrides || {}).length ? `${Object.keys(x.overrides).length} ngoại lệ` : "Theo vai trò"}</span><Img name="angle-right-small" className="size-[20px]" />
                  </KV>
                )}
              </div>
            </>
          )}
          {tab === DTABS[1] && (
            <>
              <div className="flex w-full justify-center py-[8px]"><Avatar text={x.name[0]} size={80} className="!bg-subtle !text-[24px] !text-white" /></div>
              <div className={`${SCARD} gap-[12px] p-[16px]`}>
                <p className="text-[16px] font-semibold">Thông tin căn cước</p>
                <KV k="Họ và tên" v="Nguyễn văn an" vClass="text-ink" />
                <KV k="Số CCCD" v={reveal ? "079201001234" : "•••• •••• 1234"} vClass="text-ink" />
                <KV k="Ngày sinh" v="14/02/2001" vClass="text-ink" />
                <KV k="Giới tính" v="Nam" vClass="text-ink" />
                <KV k="Nguyên quán" v="TP. Hồ Chí Minh" vClass="text-ink" />
                <KV k="Nơi cấp" v="TP. Hồ Chí Minh" vClass="text-ink" />
                <KV k="Ngày cấp" v="20/05/2021" vClass="text-ink" last />
              </div>
              <div className={`${SCARD} gap-[12px] p-[16px]`}>
                <div className="flex items-center justify-between"><p className="text-[14px] text-ink-2">Ảnh CCCD</p><span className="flex h-[20px] items-center rounded-full bg-[rgba(93,204,121,0.12)] px-[12px] text-[12px] font-semibold text-success">Đã xác thực</span></div>
                <div className="flex gap-[12px]">
                  {["Mặt trước", "Mặt sau"].map((l) => (
                    <div key={l} className="relative flex h-[96px] min-w-px flex-1 items-center justify-center overflow-hidden rounded-[14px] bg-subtle">
                      <AnimatePresence>{reveal && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[12px] text-ink-2">{l}</motion.span>}</AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          {tab === DTABS[2] && (
            <div className={`${SCARD} p-[16px]`}>
              {history.map((h, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="flex w-full items-start gap-[12px] overflow-clip py-[4px]">
                  <div className="flex shrink-0 flex-col items-center gap-[4px] self-stretch">
                    <span className={`flex size-[32px] items-center justify-center rounded-full ${h.bg}`}><Img name={h.ic} className="size-[18px]" /></span>
                    {i < history.length - 1 && <span className="min-h-px w-px flex-1 rounded-[1px] bg-subtle" />}
                  </div>
                  <div className={`flex min-w-px flex-1 flex-col gap-[2px] pt-[6px] ${i < history.length - 1 ? "pb-[8px]" : ""}`}>
                    <p className="text-[14px] font-semibold">{h.t}</p>
                    {h.r && <p className="text-[12px]">{h.r}</p>}
                    <p className="text-[12px] text-ink-2">{h.s}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      {tab === DTABS[0] && x.status !== "active" && <Bar><Btn loading={busy} onClick={reopen}>Mở lại công việc</Btn></Bar>}
      {tab === DTABS[1] && (
        <Bar><Btn onClick={() => (reveal ? setReveal(false) : nav.openSheet("confirm", { title: "Mở dữ liệu danh tính?", desc: "Thao tác này được ghi vào lịch sử truy cập của nhân sự.", confirm: "Mở dữ liệu", cancel: "Huỷ", tone: "brand", onConfirm: () => setReveal(true) }))}>{reveal ? "Ẩn dữ liệu" : "Mở dữ liệu"}</Btn></Bar>
      )}
    </div>
  );
}

/* ---------- sheets: status / reason / role ---------- */
export function RadioRow({ title, sub, on, onClick, last }) {
  return (
    <motion.button whileTap={{ scale: 0.99 }} onClick={onClick} className={`flex w-full items-center gap-[12px] text-left ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="flex min-w-px flex-1 flex-col gap-[4px]">
        <span className="text-[14px]">{title}</span>
        {sub && <span className="text-[12px] text-ink-2">{sub}</span>}
      </span>
      <span className="flex size-[24px] shrink-0 items-center justify-center">
        <span className={`flex size-[20px] items-center justify-center rounded-full border-[1.5px] transition-colors ${on ? "border-brand" : "border-line-soft"}`}>
          <motion.span initial={false} animate={{ scale: on ? 1 : 0 }} className="size-[10px] rounded-full bg-brand" />
        </span>
      </span>
    </motion.button>
  );
}
export function StaffStatusSheet({ value, onPick, onClose }) {
  const opts = [["active", "Đang làm", "Nhân sự thao tác bình thường"], ["paused", "Tạm dừng", "Tạm khoá quyền, vẫn giữ vị trí trong gói"], ["ended", "Kết thúc", "Kết thúc làm việc, trả lại vị trí trong gói"]];
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Trạng thái" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="mx-[16px] mt-[8px] flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {opts.map(([v, t, s], i) => <RadioRow key={v} title={t} sub={s} on={value === v} last={i === 2} onClick={() => { onClose(); onPick(v); }} />)}
      </div>
    </div>
  );
}
export function StaffReasonSheet({ kind, name, onConfirm, onClose }) {
  const [r, setR] = useState("");
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const end = kind === "ended";
  const ok = () => {
    if (!r.trim()) return setErr(true);
    setBusy(true); setTimeout(() => { onConfirm(r.trim()); onClose(); }, 500);
  };
  return (
    <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[var(--sab)]">
      <div className="flex h-[63px] items-center gap-[16px] pt-[12px]">
        <CircleBtn icon="times" onClick={onClose} label="Đóng" />
        <p className="min-w-px flex-1 truncate text-[18px] font-semibold">{`${end ? "Kết thúc" : "Tạm dừng"} làm việc với ${name}`}</p>
      </div>
      <p className="text-[14px] text-ink-2">Nhân sự mất toàn bộ quyền thao tác tại cơ sở nhưng vẫn giữ chỗ trong gói và có thể được kích hoạt lại.</p>
      <label className={`flex w-full flex-col gap-[4px] rounded-[27px] border bg-surface px-[16px] py-[16px] transition-colors ${err ? "border-danger" : "border-transparent"}`}>
        <span className="text-[14px]">Ghi chú <span className="text-danger">*</span></span>
        <input autoFocus value={r} onChange={(e) => { setR(e.target.value); setErr(false); }} placeholder="Nhập lý do" maxLength={120} className="w-full bg-transparent text-[14px] caret-brand outline-none placeholder:text-[#bfbfbf]" />
        <AnimatePresence>{err && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] font-medium text-danger">Vui lòng nhập lý do</motion.span>}</AnimatePresence>
      </label>
      <div className="flex w-full gap-[12px]">
        <Btn tone="white" onClick={onClose}>Hủy</Btn>
        <Btn tone={end ? "danger" : "orange"} loading={busy} onClick={ok}>{end ? "Kết thúc" : "Tạm dừng"}</Btn>
      </div>
    </div>
  );
}
export function StaffRoleSheet({ value, onPick, onClose }) {
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Vị trí công việc" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="mx-[16px] mt-[8px] flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {ROLES.map((r, i) => <RadioRow key={r} title={r} sub={ROLE_DESC[r]} on={value === r} last={i === ROLES.length - 1} onClick={() => { onPick(r); onClose(); }} />)}
      </div>
    </div>
  );
}

/* ---------- 07 · Mời nhân sự (INV-01 / INV-04) ---------- */
function SlotsCard({ used, max }) {
  const full = used >= max;
  return (
    <div className={`${SCARD} gap-[8px] p-[16px]`}>
      <div className="flex w-full items-center justify-between whitespace-nowrap">
        <p className="text-[14px]">Vị trí đã dùng</p>
        <p className="flex items-end gap-[2px] font-semibold"><motion.span key={used} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`text-[18px] ${full ? "text-danger" : "text-brand"}`}>{used}</motion.span><span className="text-[14px] text-ink-2">/{max}</span></p>
      </div>
      <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-subtle">
        <motion.div initial={false} animate={{ width: `${(used / max) * 100}%` }} className={`absolute inset-y-0 left-0 rounded-full ${full ? "bg-danger" : "bg-brand"}`} />
      </div>
      <p className="w-full text-[12px] text-ink-2">Gói miễn phí · Nhà hàng Blink Sài Gòn.{full ? "" : " Hồ sơ mời còn hiệu lực cũng giữ vị trí."}</p>
    </div>
  );
}
function InviteRow({ inv, last, onClick }) {
  const [label, cls] = INVITE_BADGE[inv.status];
  return (
    <motion.button whileTap={{ scale: 0.99 }} onClick={onClick} className={`flex w-full items-center gap-[12px] text-left ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft"><Img name="user-plus22b" className="size-[20px]" /></span>
      <span className="flex min-w-px flex-1 flex-col gap-[4px]">
        <span className="flex items-center gap-[6px]"><span className="text-[14px] font-semibold">{inv.role}</span><MicroBadge cls={cls}>{label}</MicroBadge></span>
        <span className="text-[12px] text-ink-2">#{inv.id} · {inv.note}</span>
      </span>
      <Img name="angle-right-small" className="size-[20px] opacity-50" />
    </motion.button>
  );
}
export function StaffInvite() {
  const nav = useNav();
  const s = useStaff();
  const open = s.invites.filter((i) => i.status === "pending" || i.status === "confirm");
  const closed = s.invites.filter((i) => i.status === "expired" || i.status === "rejected");
  const used = Math.min(s.slotsMax, s.slotsBase + open.length);
  const full = used >= s.slotsMax;
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Mời nhân sự" />
      <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[24px] pt-[8px]">
        <SlotsCard used={used} max={s.slotsMax} />
        {full ? (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex w-full flex-col gap-[16px]">
            <div className={`${SCARD} items-center gap-[16px] p-[16px]`}>
              <span className="flex size-[52px] items-center justify-center rounded-full bg-danger-bg"><Img name="users26r" className="size-[26px]" /></span>
              <p className="text-center text-[16px] font-semibold">Đã dùng hết {used}/{s.slotsMax} vị trí</p>
              <p className="text-center text-[12px] text-ink-2">Không thể tạo thêm hồ sơ mời. Hãy kết thúc làm việc với nhân sự không còn làm, huỷ hồ sơ mời chưa dùng hoặc nâng cấp gói nhân sự.</p>
            </div>
            <Note>Đổi vị trí của nhân sự hiện có không tốn thêm vị trí trong gói.</Note>
          </motion.div>
        ) : null}
        {open.length > 0 && (
          <div className="flex w-full flex-col gap-[12px]">
            <div className="flex items-center justify-between px-[4px]"><p className="text-[14px] text-ink-2">Đang chờ hoàn tất</p><p className="text-[14px]">{open.length} hồ sơ</p></div>
            <div className={`${SCARD} gap-[12px] p-[16px]`}>
              {open.map((i, k) => <InviteRow key={i.id} inv={i} last={k === open.length - 1} onClick={() => nav.push("invite-detail", { id: i.id })} />)}
            </div>
          </div>
        )}
        {closed.length > 0 && !full && (
          <div className="flex w-full flex-col gap-[12px]">
            <p className="px-[4px] text-[12px] font-semibold text-ink-2">Đã kết thúc</p>
            <div className={`${SCARD} gap-[12px] p-[16px]`}>
              {closed.map((i, k) => <InviteRow key={i.id} inv={i} last={k === closed.length - 1} onClick={() => nav.showToast(`Hồ sơ #${i.id} ${i.status === "expired" ? "đã hết hạn" : "bị từ chối"}`)} />)}
            </div>
          </div>
        )}
      </div>
      <Bar>
        {full ? (
          <>
            <Btn tone="subtle" className="uppercase" onClick={() => nav.pop()}>Xem nhân sự</Btn>
            <Btn className="uppercase" onClick={() => nav.push("plan-upgrade")}>Nâng cấp gói</Btn>
          </>
        ) : (
          <Btn className="uppercase" onClick={() => nav.openSheet("invite-create", { left: s.slotsMax - used })}>Tạo hồ sơ mời</Btn>
        )}
      </Bar>
    </div>
  );
}

/* ---------- INV-02 · Tạo hồ sơ mời (sheet) ---------- */
export function InviteCreate({ left, onClose }) {
  const nav = useNav();
  const [role, setRole] = useState("Booking");
  const [n, setN] = useState(1);
  const [busy, setBusy] = useState(false);
  const create = () => {
    setBusy(true);
    setTimeout(() => {
      const made = [];
      for (let i = 0; i < n; i++) {
        const id = `M-0${144 + getStaff().invites.length + i}`;
        const code = Math.random().toString(36).slice(2, 6).toUpperCase();
        made.push({ id, role, status: "pending", note: "Hết hạn sau 7 ngày", link: `blink.vn/nv/${code}-${Math.floor(Math.random() * 90 + 10)}`, expires: "7 ngày nữa", created: `${now().date} ${now().hm}` });
      }
      setStaff((s) => ({ invites: [...made, ...s.invites] }));
      onClose();
      nav.push("invite-detail", { id: made[0].id });
      nav.showToast(n > 1 ? `Đã tạo ${n} hồ sơ mời` : "Đã tạo hồ sơ mời");
    }, 600);
  };
  return (
    <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[var(--sab)]">
      <SheetHeader title="Tạo hồ sơ mời" onClose={onClose} className="!px-0 !pt-[20px] h-[63px]" />
      <p className="px-[4px] text-[12px] text-ink-2">Vị trí công việc</p>
      <div className="flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {ROLES.map((r, i) => <RadioRow key={r} title={r} sub={ROLE_DESC[r]} on={role === r} last={i === ROLES.length - 1} onClick={() => setRole(r)} />)}
      </div>
      <div className="flex items-center gap-[12px] rounded-[27px] bg-surface p-[16px]">
        <div className="flex min-w-px flex-1 flex-col gap-[4px]"><p className="text-[14px]">Số lượng hồ sơ</p><p className="text-[12px] text-ink-2">Còn {left} vị trí trống trong gói</p></div>
        <div className="flex items-center gap-[12px]">
          <motion.button whileTap={{ scale: 0.85 }} disabled={n <= 1} onClick={() => setN(n - 1)} aria-label="Giảm" className={n <= 1 ? "opacity-50" : ""}><Img name="minus-circle28" className="size-[28px]" /></motion.button>
          <motion.span key={n} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-[12px] text-center text-[16px] font-semibold">{n}</motion.span>
          <motion.button whileTap={{ scale: 0.85 }} disabled={n >= left} onClick={() => setN(n + 1)} aria-label="Tăng" className={n >= left ? "opacity-50" : ""}><Img name="plus-circle28" className="size-[28px]" /></motion.button>
        </div>
      </div>
      <Note>Mỗi hồ sơ giữ 1 vị trí trong gói cho đến khi hoàn tất, bị huỷ, bị từ chối hoặc hết hạn (7 ngày).</Note>
      <div className="flex w-full gap-[12px] pt-[4px]">
        <Btn tone="ghost" className="uppercase" onClick={onClose}>Huỷ</Btn>
        <Btn className="uppercase" loading={busy} onClick={create}>Tạo hồ sơ</Btn>
      </div>
    </div>
  );
}

/* ---------- INV-03 · Hồ sơ mời (link) ---------- */
export function copyText(t, nav, msg = "Đã sao chép link") {
  try { navigator.clipboard?.writeText(`https://${t}`); } catch { /* ignore */ }
  nav.showToast(msg);
}
export function shareLink(t, nav) {
  if (navigator.share) navigator.share({ url: `https://${t}` }).catch(() => {});
  else copyText(t, nav, "Đã sao chép link để chia sẻ");
}
export function LinkBox({ link, nav }) {
  return (
    <div className="flex w-full items-center gap-[8px] overflow-clip rounded-[14px] bg-brand-soft py-[12px] pl-[16px] pr-[12px]">
      <Img name="link20" className="size-[20px]" />
      <p className="min-w-px flex-1 truncate text-[14px] font-semibold text-brand">{link}</p>
      <motion.button whileTap={{ scale: 0.85 }} onClick={() => copyText(link, nav)} aria-label="Sao chép"><Img name="copy20" className="size-[20px]" /></motion.button>
    </div>
  );
}
export function InviteDetail({ id }) {
  const nav = useNav();
  const inv = useStaff().invites.find((i) => i.id === id);
  if (!inv) return <div className="flex min-h-full w-full flex-col bg-surface"><PageHeader title="Hồ sơ mời" /><EmptyState img="empty-staff" className="py-[120px]" title="Hồ sơ đã bị thu hồi" /></div>;
  const [label, cls] = INVITE_BADGE[inv.status];
  const revoke = () => nav.openSheet("confirm", {
    title: `Thu hồi hồ sơ #${inv.id}?`, desc: "Link mời sẽ hết hiệu lực ngay và vị trí được trả lại cho gói.", confirm: "Thu hồi", cancel: "Giữ lại",
    onConfirm: () => { setStaff((s) => ({ invites: s.invites.filter((i) => i.id !== inv.id) })); nav.pop(); nav.showToast("Đã thu hồi hồ sơ mời"); },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title={`Hồ sơ mời #${inv.id}`} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <div className={`${SCARD} flex-row items-center gap-[12px] p-[16px]`}>
          <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-brand-soft"><Img name="user-plus22b" className="size-[22px]" /></span>
          <div className="flex min-w-px flex-1 flex-col items-start gap-[4px]">
            <p className="text-[14px] font-semibold">{inv.role} · Nhà hàng Blink Sài Gòn</p>
            <p className="text-[12px] text-ink-2">Tạo bởi Chủ quán · {inv.created}</p>
            <MicroBadge cls={cls}>{label}</MicroBadge>
          </div>
        </div>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[16px] font-semibold">Link đăng ký nhân sự</p>
          <LinkBox link={inv.link} nav={nav} />
          <div className="flex w-full items-center gap-[8px] border-b border-subtle pb-[12px] text-[14px]"><span className="text-ink-2">Hết hạn</span><span className="flex-1 text-right font-medium">{inv.expires}</span></div>
          <div className="flex w-full items-center gap-[8px] text-[14px]"><span className="text-ink-2">Người nhận</span><span className="flex-1 text-right font-medium">{inv.status === "confirm" ? "Đã nhập SĐT" : "Chưa mở link"}</span></div>
        </div>
        <motion.button whileTap={{ scale: 0.99 }} onClick={() => nav.showToast("Mở form nhập hộ trên máy này")} className={`${SCARD} flex-row items-center gap-[12px] p-[16px] text-left`}>
          <Img name="edit20" className="size-[20px]" />
          <span className="flex min-w-px flex-1 flex-col gap-[2px]"><span className="text-[14px]">Nhập thông tin trực tiếp</span><span className="text-[12px] text-ink-2">Khi người nhận đang ở quán, nhập SĐT và hồ sơ thay họ</span></span>
          <Img name="angle-right-small" className="size-[20px]" />
        </motion.button>
        <Note>Người nhận mở link trên trình duyệt, không cần cài ứng dụng. Thu hồi link sẽ trả lại vị trí trong gói.</Note>
      </div>
      <Bar>
        <Btn tone="subtle" className="uppercase" onClick={revoke}>Thu hồi</Btn>
        <Btn className="uppercase" onClick={() => shareLink(inv.link, nav)}>Chia sẻ link</Btn>
      </Bar>
    </div>
  );
}
