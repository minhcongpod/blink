import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { SheetHeader } from "../components/BottomSheet";
import { Icon, Img } from "../components/Icon";
import { PageHeader, Switch } from "../components/Page";
import { useNav } from "../lib/nav";
import { getStaff, now, PERM_GROUPS, setStaff, STATUS, useStaff } from "../lib/staff";
import { useBranches } from "../lib/branches";
import { Avatar, Bar, Btn, LinkBox, MicroBadge, Note, SCARD, shareLink } from "./Staff";

const ALL_ITEMS = PERM_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, locked: g.locked })));

/* ---------- ROL-01 · Quyền theo vai trò ---------- */
export function RolePerms() {
  const nav = useNav();
  const s = useStaff();
  const br = useBranches();
  const branch = br.list.find((b) => b.id === br.current);
  const bookingOn = Object.values(s.roles.Booking).filter(Boolean).length;
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Quyền theo vai trò" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <motion.button whileTap={{ scale: 0.99 }} onClick={() => nav.openSheet("branches")} className={`${SCARD} flex-row items-center gap-[12px] p-[16px] text-left`}>
          <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft"><Img name="building20" className="size-[20px]" /></span>
          <span className="flex min-w-px flex-1 flex-col gap-[2px]"><span className="text-[12px] text-ink-2">Cơ sở đang cấu hình</span><span className="truncate text-[14px] font-semibold">{branch?.name}</span></span>
          <Img name="angle-down20" className="size-[20px]" />
        </motion.button>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <div className="flex items-center justify-between px-[4px] pt-[4px] whitespace-nowrap"><p className="text-[16px] font-semibold">Vai trò tại cơ sở</p><p className="text-[14px] text-ink-2">{s.roleMeta.length} vai trò</p></div>
          {s.roleMeta.map((r, i) => {
            const on = r.role === "Booking" ? bookingOn : r.on;
            const last = i === s.roleMeta.length - 1;
            return (
              <motion.button key={r.role} whileTap={{ scale: 0.99 }} onClick={() => (r.role === "Quản lý chi nhánh" ? nav.push("managers") : r.role === "Booking" ? nav.push("role-edit", { role: r.role }) : nav.push("role-edit", { role: r.role }))}
                className={`flex w-full items-center gap-[12px] text-left ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
                <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft"><Img name={r.icon} className="size-[20px]" /></span>
                <span className="flex min-w-px flex-1 flex-col gap-[2px]">
                  <span className="flex items-center gap-[6px]"><span className="text-[14px] font-semibold">{r.role}</span>{r.edited && <MicroBadge>ĐÃ CHỈNH</MicroBadge>}</span>
                  <span className="text-[12px] text-ink-2">{r.count} nhân sự · {on}/{r.total} quyền đang bật</span>
                </span>
                <Img name="angle-right-small" className="size-[20px] opacity-50" />
              </motion.button>
            );
          })}
        </div>
        <Note>Thay đổi áp dụng cho mọi nhân sự đang giữ vai trò tại cơ sở này, từ lần thao tác tiếp theo. Quản lý chi nhánh được cấp qua luồng Bổ nhiệm riêng.</Note>
      </div>
    </div>
  );
}

/* ---------- ROL-02 · Quyền của vai trò ---------- */
const DEFAULTS = { view: true, create: true, edit: true, cancel: true, contacts: true, contactsEdit: false, invite: false, staff: false, dup: true };
function PermRow({ item, on, changed, onToggle, last, badge, onRowClick, sub }) {
  return (
    <div onClick={onRowClick || onToggle} className={`flex w-full cursor-pointer items-center gap-[12px] ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="flex min-w-px flex-1 flex-col gap-[4px]">
        <span className="text-[14px]">{item.t}</span>
        {(sub || item.d) && <span className="text-[12px] text-ink-2">{sub || item.d}</span>}
      </span>
      <AnimatePresence>{(changed || badge) && <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>{badge || <MicroBadge>ĐÃ ĐỔI</MicroBadge>}</motion.span>}</AnimatePresence>
      <Switch tone="brand" label={item.t} on={on} disabled={item.locked} onChange={onToggle} />
    </div>
  );
}
export function RoleEdit({ role }) {
  const nav = useNav();
  const s = useStaff();
  const saved = s.roles[role] || DEFAULTS;
  const [d, setD] = useState(saved);
  const meta = s.roleMeta.find((r) => r.role === role);
  const changes = ALL_ITEMS.filter((i) => d[i.k] !== saved[i.k]);
  const toggle = (i) => {
    if (i.locked) return nav.openSheet("perm-locked", { title: i.t, role, desc: i.k === "dup" ? "Đây là quy tắc an toàn của hệ thống nên luôn được bật cho mọi vai trò." : undefined });
    setD((p) => ({ ...p, [i.k]: !p[i.k] }));
  };
  const save = () => nav.openSheet("role-save", {
    role, count: meta?.count || 0, changes: changes.map((i) => ({ t: i.t, on: d[i.k] })),
    onSave: () => {
      setStaff((st) => ({ roles: { ...st.roles, [role]: d }, roleMeta: st.roleMeta.map((r) => (r.role === role ? { ...r, edited: true, on: Object.values(d).filter(Boolean).length } : r)) }));
      nav.pop(); nav.showToast(`Đã lưu quyền cho ${role}`);
    },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title={`Quyền · ${role}`} />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <div className="flex w-full items-center gap-[8px] rounded-[20px] bg-brand-soft px-[16px] py-[12px]">
          <Icon name="users26r" size={20} className="text-brand" />
          <p className="min-w-px flex-1 text-[12px]">Áp dụng cho {meta?.count || 0} {role} tại Nhà hàng Blink Sài Gòn</p>
        </div>
        {PERM_GROUPS.map((g) => (
          <div key={g.title} className={`${SCARD} gap-[12px] p-[16px]`}>
            <p className="text-[16px] font-semibold">{g.title}</p>
            {g.items.map((i, k) => <PermRow key={i.k} item={{ ...i, locked: g.locked }} on={d[i.k]} changed={d[i.k] !== saved[i.k]} last={k === g.items.length - 1} onToggle={() => toggle({ ...i, locked: g.locked })} />)}
          </div>
        ))}
        <button onClick={() => { setD(DEFAULTS); nav.showToast("Đã khôi phục bộ quyền mặc định, bấm Lưu để áp dụng"); }} className="flex items-center justify-center gap-[4px] py-[4px] text-[12px] font-semibold text-brand">
          <Icon name="rotate20" size={16} className="text-brand" />Khôi phục bộ quyền mặc định
        </button>
      </div>
      <Bar><Btn className="uppercase" disabled={!changes.length} onClick={save}>Lưu thay đổi</Btn></Bar>
    </div>
  );
}

/* ---------- ROL-03 · Xác nhận lưu (dialog) ---------- */
export function RoleSaveDialog({ role, count, changes, onSave, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="flex w-full flex-col gap-[8px]">
        <span className="flex size-[52px] items-center justify-center self-center rounded-full bg-brand-soft"><Img name="shield-check26" className="size-[26px]" /></span>
        <p className="pt-[8px] text-[18px] font-semibold">Lưu quyền cho {role}?</p>
        <p className="text-[12px] text-ink-2">Áp dụng cho {count} nhân sự từ lần thao tác tiếp theo.</p>
      </div>
      <div className="flex w-full flex-col gap-[8px] rounded-[14px] bg-brand-soft px-[16px] py-[12px]">
        {changes.map((c) => (
          <p key={c.t} className="flex gap-[8px] text-[12px]"><span className={`font-semibold ${c.on ? "text-ok" : "text-danger"}`}>{c.on ? "Bật" : "Tắt"}</span><span>{c.t}</span></p>
        ))}
      </div>
      <Note className="!px-0">Bình (Booking) đang có quyền riêng "Huỷ đơn" nên vẫn giữ ngoại lệ này.</Note>
      <div className="flex w-full gap-[12px]">
        <Btn tone="white" className="border border-subtle uppercase" onClick={onClose}>Huỷ</Btn>
        <Btn className="uppercase" loading={busy} onClick={() => { setBusy(true); setTimeout(() => { onSave(); onClose(); }, 500); }}>Lưu</Btn>
      </div>
    </>
  );
}

/* ---------- PRM-01 · Quyền riêng của nhân sự ---------- */
export function StaffPerms({ id }) {
  const nav = useNav();
  const s = useStaff();
  const x = s.list.find((v) => v.id === id) || s.list[1];
  const role = s.roles[x.role] || DEFAULTS;
  const ov = x.overrides || {};
  const eff = (k) => (ov[k] === "grant" ? true : ov[k] === "revoke" ? false : !!role[k]);
  const setOv = (k, v) => setStaff((st) => ({ list: st.list.map((m) => {
    if (m.id !== x.id) return m;
    const o = { ...(m.overrides || {}) };
    if (v) o[k] = v; else delete o[k];
    return { ...m, overrides: o };
  }) }));
  const openEdit = (i) => {
    if (i.locked) return nav.openSheet("perm-locked", { title: i.t, role: x.role, name: x.name });
    nav.openSheet("perm-override", { item: i, name: x.name, role: x.role, roleOn: !!role[i.k], value: ov[i.k] || "role", onSave: (v) => { setOv(i.k, v === "role" ? null : v); nav.showToast("Đã cập nhật quyền riêng"); } });
  };
  const exceptions = ALL_ITEMS.filter((i) => ov[i.k]);
  const roleItems = ALL_ITEMS.filter((i) => !ov[i.k] && ["view", "create", "edit", "contactsEdit", "staff"].includes(i.k));
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Quyền riêng" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <div className={`${SCARD} flex-row items-center gap-[12px] p-[16px]`}>
          <Avatar text={x.name[0]} />
          <div className="flex min-w-px flex-1 flex-col gap-[4px]">
            <div className="flex items-center gap-[6px]"><span className="text-[14px] font-semibold">{x.name}</span><MicroBadge cls={STATUS[x.status].cls}>{STATUS[x.status].short.toUpperCase()}</MicroBadge></div>
            <p className="truncate text-[12px] text-ink-2">{x.role} · {x.branch}</p>
          </div>
        </div>
        <div className="flex w-full items-center gap-[8px] rounded-[20px] bg-brand-soft px-[16px] py-[12px]">
          <Icon name="info16" size={20} className="text-brand" />
          <p className="min-w-px flex-1 text-[12px]">Quyền riêng ưu tiên hơn quyền chung của {x.role} và chỉ áp dụng cho {x.name} tại cơ sở này.</p>
        </div>
        <div className="flex items-center justify-between px-[4px]"><p className="text-[14px] text-ink-2">Ngoại lệ</p><p className="text-[14px]">{exceptions.length} quyền</p></div>
        <AnimatePresence initial={false}>
          {exceptions.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`${SCARD} gap-[12px] p-[16px]`}>
              {exceptions.map((i, k) => (
                <PermRow key={i.k} item={i} on={eff(i.k)} last={k === exceptions.length - 1} onRowClick={() => openEdit(i)} onToggle={() => openEdit(i)}
                  sub={`Vai trò: ${role[i.k] ? "Bật" : "Tắt"} · ${x.name} ${ov[i.k] === "grant" ? "được cấp riêng" : "bị thu hồi riêng"}`}
                  badge={<MicroBadge cls={ov[i.k] === "grant" ? "bg-brand-soft text-brand" : "bg-danger-bg text-danger"}>{ov[i.k] === "grant" ? "CẤP RIÊNG" : "THU HỒI"}</MicroBadge>} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => nav.push("role-edit", { role: x.role })} className="self-start px-[4px] text-[12px] font-semibold text-ink-2">Theo vai trò {x.role.toLowerCase()}</button>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          {roleItems.map((i, k) => <PermRow key={i.k} item={i} on={eff(i.k)} last={k === roleItems.length - 1} sub={i.locked ? i.d : " "} onToggle={() => openEdit(i)} />)}
        </div>
      </div>
      <Bar><Btn tone="soft" className="uppercase" disabled={!exceptions.length} onClick={() => nav.openSheet("perm-clear", {
        name: x.name, role: x.role, rows: exceptions.map((i) => ({ t: i.t, v: `${ov[i.k] === "grant" ? "Cấp riêng" : "Thu hồi"} → ${role[i.k] ? "Bật" : "Tắt"}` })),
        onConfirm: () => { setStaff((st) => ({ list: st.list.map((m) => (m.id === x.id ? { ...m, overrides: {} } : m)) })); nav.showToast("Đã xoá tất cả ngoại lệ"); },
      })}>Xoá tất cả ngoại lệ</Btn></Bar>
    </div>
  );
}

/* ---------- PRM-02 · Chỉnh quyền riêng (sheet) ---------- */
function Radio({ title, sub, on, onClick, last }) {
  return (
    <motion.button whileTap={{ scale: 0.99 }} onClick={onClick} className={`flex w-full items-center gap-[12px] text-left ${last ? "" : "border-b border-subtle pb-[12px]"}`}>
      <span className="flex min-w-px flex-1 flex-col gap-[4px]"><span className="text-[14px]">{title}</span><span className="text-[12px] text-ink-2">{sub}</span></span>
      <span className={`flex size-[20px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors ${on ? "border-brand" : "border-line-soft"}`}><motion.span initial={false} animate={{ scale: on ? 1 : 0 }} className="size-[10px] rounded-full bg-brand" /></span>
    </motion.button>
  );
}
export function PermOverrideSheet({ item, name, role, roleOn, value, onSave, onClose }) {
  const [v, setV] = useState(value);
  const verb = item.t.toLowerCase();
  return (
    <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[var(--sab)]">
      <SheetHeader title={`${item.t} · ${name}`} onClose={onClose} className="!px-0 !pt-[20px] h-[63px]" />
      <div className="flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        <Radio title="Theo vai trò" sub={`${role} tại cơ sở đang ${roleOn ? "Bật" : "Tắt"} quyền này`} on={v === "role"} onClick={() => setV("role")} />
        <Radio title={`Cấp riêng cho ${name}`} sub={`${name} được ${verb} dù vai trò đang tắt`} on={v === "grant"} onClick={() => setV("grant")} />
        <Radio title="Thu hồi riêng" sub={`${name} không được ${verb} dù vai trò bật`} on={v === "revoke"} onClick={() => setV("revoke")} last />
      </div>
      <Note>Ngoại lệ không áp dụng cho {role} khác hay nơi làm việc khác của {name}. Thay đổi được ghi vào lịch sử.</Note>
      <div className="flex w-full gap-[12px] pt-[4px]">
        <Btn tone="ghost" className="uppercase" onClick={onClose}>Huỷ</Btn>
        <Btn className="uppercase" disabled={v === value} onClick={() => { onSave(v); onClose(); }}>Lưu</Btn>
      </div>
    </div>
  );
}

/* ---------- PRM-03 · Xoá tất cả ngoại lệ (dialog) ---------- */
export function PermClearDialog({ name, role, rows, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="flex w-full flex-col gap-[8px]">
        <span className="flex size-[52px] items-center justify-center rounded-full bg-danger-bg"><Icon name="rotate20" size={26} className="text-danger" /></span>
        <p className="pt-[8px] text-[16px] font-semibold">Xoá {rows.length} ngoại lệ của {name}?</p>
        <p className="text-[12px] text-ink-2">{name} sẽ dùng lại đúng bộ quyền chung của {role} từ lần thao tác tiếp theo. Lịch sử thay đổi vẫn được giữ.</p>
      </div>
      <div className="flex w-full flex-col gap-[8px] rounded-[14px] bg-brand-soft px-[16px] py-[12px]">
        {rows.map((r) => <p key={r.t} className="flex justify-between gap-[8px] text-[14px]"><span className="text-ink-2">{r.t}</span><span>{r.v}</span></p>)}
      </div>
      <div className="flex w-full gap-[12px]">
        <Btn tone="white" className="border border-subtle uppercase" onClick={onClose}>Huỷ</Btn>
        <Btn tone="danger" className="uppercase" loading={busy} onClick={() => { setBusy(true); setTimeout(() => { onConfirm(); onClose(); }, 500); }}>Xoá ngoại lệ</Btn>
      </div>
    </>
  );
}

/* ---------- PRM-04 · Không thể cấp quyền (sheet) ---------- */
export function PermLockedSheet({ title, role, name, desc, onClose }) {
  const nav = useNav();
  return (
    <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[var(--sab)]">
      <SheetHeader title="Không thể cấp quyền" onClose={onClose} className="!px-0 !pt-[20px] h-[63px]" />
      <div className="flex flex-col items-center gap-[16px] rounded-[27px] bg-surface p-[16px] text-center">
        <span className="flex size-[52px] items-center justify-center rounded-full bg-brand-soft"><Icon name="lock" size={24} className="text-brand" /></span>
        <p className="text-[16px] font-semibold">{title}</p>
        <p className="text-[12px] text-ink-2">{desc || `Quyền này không thuộc danh mục của ${role} nên không thể cấp riêng. Muốn giao trách nhiệm này, hãy đổi vị trí công việc${name ? ` của ${name}` : ""}.`}</p>
      </div>
      <div className="flex w-full gap-[12px]">
        <Btn tone="ghost" className="uppercase" onClick={onClose}>Đóng</Btn>
        <Btn className="uppercase" onClick={() => { onClose(); nav.showToast("Mở Chi tiết nhân sự để đổi vị trí"); }}>Đổi vị trí</Btn>
      </div>
    </div>
  );
}

/* ---------- BRM-01 · Quản lý chi nhánh ---------- */
const MGR_BRANCHES = [
  { id: "b1", name: "Nhà hàng Blink Sài Gòn", addr: "123 Nguyễn Thị Minh Khai, Quận 1" },
  { id: "tdc", name: "Nhà hàng Blink Thủ Đức", addr: "12 Võ Văn Ngân, TP. Thủ Đức" },
  { id: "gv", name: "Nhà hàng Blink Gò Vấp", addr: "45 Quang Trung, Gò Vấp" },
];
export function Managers() {
  const nav = useNav();
  const { managers } = useStaff();
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Quản lý chi nhánh" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <div className="flex items-center justify-between px-[4px]"><p className="text-[14px] text-ink-2">Chi nhánh của bạn</p><p className="text-[14px]">{MGR_BRANCHES.length} chi nhánh</p></div>
        {MGR_BRANCHES.map((b) => {
          const m = managers[b.id];
          return (
            <motion.div layout key={b.id} className={`${SCARD} gap-[12px] p-[16px]`}>
              <div className="flex items-center gap-[12px] border-b border-subtle pb-[12px]">
                <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft"><Img name="building20" className="size-[20px]" /></span>
                <div className="flex min-w-px flex-1 flex-col gap-[2px]"><p className="truncate text-[14px] font-semibold">{b.name}</p><p className="truncate text-[12px] text-ink-2">{b.addr}</p></div>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                {m?.status === "active" ? (
                  <motion.button key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.99 }} onClick={() => nav.openSheet("revoke-manager", { branch: b })} className="flex items-center gap-[12px] text-left">
                    <Avatar text={m.name[0]} />
                    <span className="flex min-w-px flex-1 flex-col gap-[2px]"><span className="text-[14px]">{m.name} · {m.phone}</span><span className="text-[12px] text-ink-2">Quản lý từ {m.since}</span></span>
                    <MicroBadge cls="bg-[rgba(93,204,121,0.12)] text-success">ĐANG QUẢN LÝ</MicroBadge>
                  </motion.button>
                ) : m?.status === "pending" ? (
                  <motion.button key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.99 }} onClick={() => nav.push("manager-invite", { branchId: b.id })} className="flex items-center gap-[12px] text-left">
                    <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[rgba(255,141,40,0.16)]"><Img name="clock20o" className="size-[20px]" /></span>
                    <span className="flex min-w-px flex-1 flex-col gap-[2px]"><span className="text-[14px]">Đã mời {m.phone}</span><span className="text-[12px] text-ink-2">Hết hạn {m.expires}</span></span>
                    <MicroBadge cls="bg-[rgba(255,176,32,0.18)] text-[#ff8d28]">CHỜ NHẬN</MicroBadge>
                  </motion.button>
                ) : (
                  <motion.div key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-[12px]">
                    <span className="flex min-w-px flex-1 flex-col gap-[2px]"><span className="text-[14px]">Chưa có quản lý</span><span className="text-[12px] text-ink-2">Chủ quán đang tự quản lý</span></span>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => nav.push("appoint-manager", { branchId: b.id })} className="flex h-[36px] items-center rounded-full bg-brand-soft px-[16px] text-[14px] font-semibold uppercase text-brand">Bổ nhiệm</motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
        <Note>Mỗi chi nhánh chỉ có một Quản lý chi nhánh đang chờ hoặc đang làm. Một người có thể quản lý nhiều chi nhánh.</Note>
      </div>
    </div>
  );
}

/* ---------- BRM-02 · Bổ nhiệm quản lý ---------- */
const DURATIONS = [["24 giờ", 1], ["3 ngày", 3], ["7 ngày", 7]];
export function AppointManager({ branchId }) {
  const nav = useNav();
  const { managers } = useStaff();
  const free = MGR_BRANCHES.filter((b) => !managers[b.id]);
  const [bid, setBid] = useState(branchId && !managers[branchId] ? branchId : free[0]?.id);
  const [phone, setPhone] = useState("");
  const [dur, setDur] = useState(3);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [focus, setFocus] = useState(false);
  const branch = MGR_BRANCHES.find((b) => b.id === bid);
  const send = () => {
    const digits = phone.replace(/\D/g, "");
    if (!bid) return nav.showToast("Tất cả chi nhánh đã có quản lý", { icon: "times", tone: "error" });
    if (!/^0\d{9}$/.test(digits)) return setErr(digits ? "Số điện thoại không hợp lệ" : "Vui lòng nhập số điện thoại");
    setBusy(true);
    setTimeout(() => {
      const d = new Date(Date.now() + dur * 86400000), p = (n) => String(n).padStart(2, "0");
      const code = Math.random().toString(36).slice(2, 6).toUpperCase();
      setStaff((s) => ({ managers: { ...s.managers, [bid]: { status: "pending", phone: `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`, expires: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${now().hm}`, link: `blink.vn/ql/${code}-${Math.floor(Math.random() * 9)}H2K` } } }));
      nav.replace("manager-invite", { branchId: bid });
    }, 650);
  };
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Bổ nhiệm quản lý" />
      <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[16px] pt-[8px]">
        <motion.button whileTap={{ scale: 0.99 }} onClick={() => nav.openSheet("pick-branch", { options: free, value: bid, onPick: setBid })} className={`${SCARD} gap-[4px] p-[16px] text-left`}>
          <span className="text-[12px] text-ink-2">Chi nhánh <span className="text-danger">*</span></span>
          <span className="flex items-center justify-between"><span className="text-[14px]">{branch?.name || "Chọn chi nhánh"}</span><Img name="caret-down-brand" className="size-[20px]" /></span>
        </motion.button>
        <label className={`${SCARD} gap-[4px] border p-[16px] transition-colors ${err ? "border-danger" : focus ? "border-brand" : "border-transparent"}`}>
          <span className="text-[12px] text-ink-2">Số điện thoại người nhận <span className="text-danger">*</span></span>
          <span className="flex items-center gap-[8px]">
            <input value={phone} inputMode="tel" maxLength={13} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onChange={(e) => { setPhone(e.target.value.replace(/[^\d ]/g, "")); setErr(""); }} placeholder="Nhập số điện thoại"
              className="min-w-0 flex-1 bg-transparent text-[14px] caret-brand outline-none placeholder:text-[#bfbfbf]" />
            <Img name="phone20" className="size-[20px]" />
          </span>
          <span className={`text-[12px] ${err ? "font-medium text-danger" : "text-ink-2"}`}>{err || "Người nhận dùng số này để được nhận diện đúng tài khoản Blink."}</span>
        </label>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[12px] text-ink-2">Thời hạn lời mời</p>
          <div className="flex items-end gap-[12px] border-b border-subtle px-[8px]">
            {DURATIONS.map(([l, v]) => (
              <button key={v} onClick={() => setDur(v)} className="flex flex-col items-center gap-[4px] pt-[7px]">
                <span className={`whitespace-nowrap text-[14px] font-semibold ${dur === v ? "text-brand" : "text-ink"}`}>{l}</span>
                {dur === v ? <motion.span layoutId="dur-ul" className="h-[2px] w-full bg-brand" /> : <span className="h-[2px]" />}
              </button>
            ))}
          </div>
        </div>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[16px] font-semibold">Người nhận sẽ có</p>
          {["Toàn bộ dữ liệu và vận hành của chi nhánh được giao", "Phân vai trò, chỉnh quyền trong chi nhánh khi chủ cho phép", "Không trở thành chủ chuỗi, không sửa quyền của chủ"].map((t) => (
            <p key={t} className="flex gap-[8px] text-[12px]"><span className="mt-[5px] size-[5px] shrink-0 rounded-full bg-brand" />{t}</p>
          ))}
        </div>
        <Note>Quản lý chi nhánh chiếm 1 vị trí trong gói nhân sự của chi nhánh. {branch ? `${branch.name.replace("Nhà hàng Blink ", "")} còn 2/5 vị trí trống.` : ""}</Note>
      </div>
      <Bar><Btn className="uppercase" loading={busy} onClick={send}>Gửi lời mời</Btn></Bar>
    </div>
  );
}

export function PickBranch({ options, value, onPick, onClose }) {
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Chọn chi nhánh" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="mx-[16px] mt-[8px] flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {options.length ? options.map((b, i) => <Radio key={b.id} title={b.name} sub={b.addr} on={value === b.id} last={i === options.length - 1} onClick={() => { onPick(b.id); onClose(); }} />)
          : <p className="py-[12px] text-center text-[14px] text-ink-2">Tất cả chi nhánh đã có quản lý</p>}
      </div>
    </div>
  );
}

/* ---------- BRM-03 · Lời mời quản lý đã gửi ---------- */
export function ManagerInvite({ branchId }) {
  const nav = useNav();
  const m = useStaff().managers[branchId];
  const b = MGR_BRANCHES.find((x) => x.id === branchId);
  if (!m) return <div className="flex min-h-full w-full flex-col bg-surface"><PageHeader title="Lời mời quản lý" /><p className="py-[120px] text-center text-[14px] text-ink-2">Lời mời đã được thu hồi.</p></div>;
  const revoke = () => nav.openSheet("confirm", {
    title: "Thu hồi lời mời?", desc: "Link nhận uỷ quyền sẽ vô hiệu ngay và vị trí được trả lại trong gói.", confirm: "Thu hồi", cancel: "Giữ lại",
    onConfirm: () => { setStaff((s) => { const mg = { ...s.managers }; delete mg[branchId]; return { managers: mg }; }); nav.pop(); nav.showToast("Đã thu hồi lời mời quản lý"); },
  });
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Lời mời quản lý" />
      <div className="flex w-full flex-col gap-[16px] px-[16px] pb-[16px] pt-[8px]">
        <div className="flex flex-col items-center gap-[8px] py-[16px]">
          <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="flex size-[52px] items-center justify-center rounded-full bg-brand-soft"><Img name="user-plus22b" className="size-[24px]" /></motion.span>
          <p className="pt-[8px] text-[16px] font-semibold">Đã gửi lời mời</p>
          <p className="text-[12px] text-ink-2">Chờ người nhận mở link và xác nhận.</p>
        </div>
        <div className={`${SCARD} gap-[12px] p-[16px]`}>
          <p className="text-[16px] font-semibold">Link nhận uỷ quyền</p>
          <LinkBox link={m.link || "blink.vn/ql/GV-7H2K"} nav={nav} />
          {[["Chi nhánh", b?.name], ["Người nhận", m.phone], ["Hết hạn", m.expires]].map(([k, v]) => (
            <div key={k} className="flex items-center gap-[8px] border-b border-subtle pb-[12px] text-[14px]"><span className="text-ink-2">{k}</span><span className="flex-1 text-right font-medium">{v}</span></div>
          ))}
          <div className="flex items-center gap-[8px] text-[14px]"><span className="text-ink-2">Trạng thái</span><span className="ml-auto flex h-[24px] items-center rounded-full bg-[rgba(255,141,40,0.16)] px-[8px] font-medium uppercase">Chờ nhận</span></div>
        </div>
        <Note>Thu hồi lời mời sẽ vô hiệu link ngay và trả lại vị trí trong gói.</Note>
      </div>
      <Bar>
        <Btn tone="subtle" className="uppercase" onClick={revoke}>Thu hồi</Btn>
        <Btn className="uppercase" onClick={() => shareLink(m.link || "blink.vn/ql/GV-7H2K", nav)}>Chia sẻ link</Btn>
      </Bar>
    </div>
  );
}

/* ---------- BRM-04 · Thu hồi quyền quản lý (sheet) ---------- */
export function RevokeManagerSheet({ branch, onClose }) {
  const nav = useNav();
  const m = getStaff().managers[branch.id];
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = () => {
    if (!ok) return nav.showToast("Vui lòng xác nhận trước khi thu hồi", { icon: "times", tone: "error" });
    setBusy(true);
    setTimeout(() => { setStaff((s) => { const mg = { ...s.managers }; delete mg[branch.id]; return { managers: mg }; }); onClose(); nav.showToast(`Đã thu hồi quyền quản lý của ${m.name}`); }, 550);
  };
  return (
    <div className="flex w-full flex-col gap-[12px] px-[16px] pb-[var(--sab)]">
      <SheetHeader title="Thu hồi quyền quản lý" onClose={onClose} className="!px-0 !pt-[20px] h-[63px]" />
      <div className="flex items-center gap-[12px] rounded-[27px] bg-surface p-[16px]">
        <Avatar text={m.name[0]} />
        <div className="flex flex-col gap-[4px]"><p className="text-[14px] font-semibold">{m.name}</p><p className="text-[12px] text-ink-2">Quản lý · {branch.name}</p></div>
      </div>
      <p className="text-[12px] text-ink-2">{m.name} mất quyền quản lý tại {branch.name} từ lần thao tác tiếp theo. Quyền của {m.name} tại các chi nhánh khác không bị ảnh hưởng. Lịch sử vẫn được giữ.</p>
      <button onClick={() => setOk(!ok)} className="flex items-start gap-[8px] py-[4px] text-left">
        <span className={`flex size-[20px] shrink-0 items-center justify-center rounded-[6px] border transition-colors ${ok ? "border-brand bg-brand" : "border-line-soft bg-surface"}`}>
          <AnimatePresence>{ok && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Img name="step-check14" className="size-[14px]" /></motion.span>}</AnimatePresence>
        </span>
        <span className="text-[12px]">Tôi hiểu chi nhánh sẽ không còn quản lý cho đến khi bổ nhiệm người mới.</span>
      </button>
      <div className="flex w-full gap-[12px] pt-[4px]">
        <Btn tone="ghost" className="uppercase" onClick={onClose}>Huỷ</Btn>
        <Btn tone="danger" className="uppercase" disabled={!ok} loading={busy} onClick={go}>Thu hồi</Btn>
      </div>
    </div>
  );
}
