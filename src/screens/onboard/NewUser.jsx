import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SheetHeader } from "../../components/BottomSheet";
import { Img } from "../../components/Icon";
import { Spinner } from "../../components/Button";
import { PageHeader } from "../../components/Page";
import { useNav } from "../../lib/nav";
import { getAuth, idSteps, setAuth, useAuth } from "../../lib/auth";
import { REG_SEED, setRegFloors } from "../../lib/regFloors";
import { RadioRow } from "../Staff";
import { useBox } from "../../lib/useWidth";

const setProfile = (p) => setAuth((s) => ({ profile: { ...s.profile, ...p } }));

/* ============ Home khách hàng mới (3035:43300) ============ */
function HomeBg() {
  const fade = "bg-gradient-to-b from-white/0 to-white";
  const ref = useRef(null);
  const [W] = useBox(ref);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: 420 * Math.max(1, W / 390) }}>
      <div className="absolute inset-x-0 top-[-23.8px] h-[420px]" style={{ backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0) 0%, #fff 100%), linear-gradient(141.07deg, #ff3d8b 0%, #ff7ab0 39.286%, #ffc2da 71.429%)" }} />
      {/* Figma layers are drawn on the 390px frame: scale them with the screen width */}
      <div className="absolute left-0 top-0 h-[420px] w-[390px] origin-top-left" style={{ transform: `scale(${W / 390})` }}>
      <div className={`absolute left-[136.87px] top-[6.2px] h-[390px] w-[153.536px] ${fade}`} />
      <div className={`absolute left-[329.9px] top-0 h-[396.2px] w-[60.105px] -scale-x-100 ${fade}`} />
      <div className={`absolute left-0 top-[6.2px] h-[390px] w-[136.868px] ${fade}`} />
      <div className={`absolute left-[156.62px] top-[106.7px] h-[289.498px] w-[57.014px] ${fade}`} />
      <div className={`absolute left-[31.41px] top-[106.7px] h-[289.498px] w-[54.936px] -scale-x-100 ${fade}`} />
      {/* ảnh minh hoạ: lật ngang như Figma (-scale-y + rotate 180) */}
      <div className="absolute left-[202.96px] top-[48.62px] h-[268.604px] w-[209.847px] -scale-x-100 opacity-95">
        <Img name="nh-hero" className="size-full object-cover opacity-80" />
      </div>
      <div className={`absolute left-[313.78px] top-[258.62px] h-[137.582px] w-[76.22px] ${fade}`} />
      <div className={`absolute left-[259.09px] top-[127.61px] h-[268.586px] w-[130.915px] ${fade}`} />
      <div className={`absolute left-[355.59px] top-[59.83px] h-[336.371px] w-[34.406px] ${fade}`} />
      <div className={`absolute left-[120.8px] top-[127.61px] h-[268.586px] w-[269.203px] ${fade}`} />
      </div>
      <div className="absolute inset-x-0 top-0 h-[419.9px]" style={{ backgroundImage: "linear-gradient(135.92deg, #fff 0%, rgba(255,255,255,0) 42.956%)" }} />
    </div>
  );
}

function ProfileRow({ icon, title, status, onClick, pos }) {
  const st = status === "ok" ? ["Đã xác minh", "bg-success-bg text-ok"] : status === "need" ? ["Cần bổ sung", "bg-[rgba(229,148,0,0.11)] text-warn"] : null;
  const pad = pos === "first" ? "pb-[12px] border-b border-[#f2f2f7]" : pos === "last" ? "pt-[12px]" : "py-[12px] border-b border-[#f2f2f7]";
  return (
    <motion.button whileTap={{ scale: 0.985 }} onClick={onClick} className={`flex w-full items-center gap-[12px] overflow-clip text-left ${pad}`}>
      <Img name={icon} className="size-[22px]" />
      <span className="min-w-px flex-1 whitespace-nowrap text-[14px] font-semibold">{title}</span>
      {st && (
        <span className="flex items-center gap-[2px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={st[0]} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className={`flex h-[20px] items-center rounded-full px-[12px] text-[12px] font-semibold whitespace-nowrap ${st[1]}`}>{st[0]}</motion.span>
          </AnimatePresence>
          <Img name="nh-angle" className="size-[20px]" />
        </span>
      )}
    </motion.button>
  );
}

function ProgressRing({ done, total = 3 }) {
  const r = 19, c = 2 * Math.PI * r;
  return (
    <span className="relative size-[44px] shrink-0">
      <svg viewBox="0 0 44 44" className="size-full -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(239,34,123,0.12)" strokeWidth="4" />
        <motion.circle cx="22" cy="22" r={r} fill="none" stroke="#ef227b" strokeWidth="4" strokeLinecap="round" strokeDasharray={c}
          initial={false} animate={{ strokeDashoffset: c * (1 - done / total) }} transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[12px] font-semibold text-live">{done}/{total}</span>
    </span>
  );
}

export function NewHome() {
  const nav = useNav();
  const { name, profile: pr, restaurant } = useAuth();
  const done = idSteps(pr);
  const next = () => {
    if (!pr.portrait) return nav.push("kyc-camera", { kind: "portrait" });
    if (!(pr.idFront && pr.idBack)) return nav.push("kyc-camera", { kind: "id" });
    nav.push("nu-account");
  };
  const startRegister = () => { setRegFloors({ floors: REG_SEED }); nav.push("nu-register"); };
  const chips = [["nh-door", "Phòng"], ["nh-users", "Nhân sự"], ["nh-receipt", "Đơn hàng"]];
  return (
    <div className="relative flex min-h-full w-full flex-col bg-surface">
      <HomeBg />
      <div className="relative flex w-full flex-col">
        <div className="sb h-[62px] w-full shrink-0" />
        <div className="flex h-[52px] w-full items-center justify-between px-[16px]">
          <Img name="blink-logo" className="h-[28px] w-[120.96px]" />
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => nav.showToast("Chưa có thông báo mới")} aria-label="Thông báo"
            className="flex size-[44px] items-center justify-center rounded-full bg-surface shadow-[0_8px_24px_rgba(217,26,115,0.12)]">
            <Img name="nh-bell" className="size-[22px]" />
          </motion.button>
        </div>
        <div className="flex w-full flex-col gap-[16px] nh-greet px-[16px] pb-[24px]">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col whitespace-nowrap font-semibold">
            <p className="text-[18px]">Xin chào,</p>
            <p className="text-[26px] text-live">{name}</p>
          </motion.div>
          <motion.button initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} whileTap={{ scale: 0.985 }} onClick={startRegister}
            className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-gradient-to-l from-[#e8247c] from-[3%] to-[#ff6fa8] p-[16px] text-left shadow-[0_8px_24px_rgba(217,26,115,0.28)]">
            <span className="flex w-full items-center gap-[12px]">
              <span className="flex min-w-px flex-1 flex-col gap-[2px] text-white" style={{ fontStretch: "100%" }}>
                <span className="text-[16px] font-semibold">{restaurant ? restaurant.name : "Bạn là chủ quán?"}</span>
                <span className="text-[13px] text-white/90">{restaurant ? "Nhà hàng đã đăng ký · chạm để vào trang quản lý" : "Đăng ký nhà hàng để bắt đầu quản lý"}</span>
              </span>
              <motion.span className="flex size-[36px] shrink-0 items-center justify-center rounded-[18px] bg-white" animate={{ x: [0, 3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
                <Img name="nh-arrow" className="size-[20px]" />
              </motion.span>
            </span>
            <span className="flex w-full gap-[8px]">
              {chips.map(([ic, l]) => (
                <span key={l} className="flex min-w-px flex-1 items-center justify-center gap-[4px] rounded-full border border-white/90 bg-white/18 py-[8px] pl-[10px] pr-[12px] backdrop-blur-[5px]">
                  <Img name={ic} className="size-[16px]" />
                  <span className="whitespace-nowrap text-[12px] font-medium text-white" style={{ fontStretch: "100%" }}>{l}</span>
                </span>
              ))}
            </span>
          </motion.button>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
            <p className="whitespace-nowrap text-[18px] font-semibold">Hồ sơ của bạn</p>
            <ProfileRow pos="first" icon="nh-camera" title="Ảnh đại diện" status={pr.portrait ? "ok" : "need"} onClick={() => (pr.portrait ? nav.push("nu-account") : nav.push("kyc-camera", { kind: "portrait" }))} />
            <ProfileRow icon="nh-idcard" title="Căn cước công dân" status={pr.idFront && pr.idBack ? "ok" : "need"} onClick={() => nav.push("kyc-camera", { kind: "id" })} />
            <ProfileRow pos="last" icon="nh-usercheck" title="Thông tin cá nhân" status={pr.fullName && pr.gender && pr.dob ? "ok" : null} onClick={() => nav.push("nu-account")} />
          </motion.div>
        </div>
      </div>
      <AnimatePresence>
        {done < 3 ? (
          <motion.div key="cta" initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: "spring", stiffness: 380, damping: 34, delay: 0.2 }}
            className="sticky bottom-0 z-10 mt-auto w-full px-[16px] pb-[var(--sab)] pt-[12px]">
            <div className="flex h-[64px] w-full items-center gap-[12px] overflow-clip rounded-full bg-surface py-[8px] pl-[10px] pr-[8px] shadow-[0_10px_30px_rgba(217,26,115,0.2)]">
              <ProgressRing done={done} />
              <span className="flex min-w-px flex-1 flex-col gap-[2px] whitespace-nowrap">
                <span className="text-[14px] font-semibold">Hồ sơ danh tính</span>
                <span className="text-[12px] font-medium text-ink-2">Còn {3 - done} bước</span>
              </span>
              <motion.button whileTap={{ scale: 0.95 }} onClick={next} className="flex rounded-full bg-live px-[20px] py-[14px] text-[16px] font-semibold text-white">Tiếp tục</motion.button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ============ Thông tin tài khoản (3034:35880 / 3035:41816) ============ */
function Row({ label, children, last, onClick }) {
  const C = onClick ? motion.button : "div";
  return (
    <C {...(onClick ? { onClick, whileTap: { scale: 0.99 } } : {})} className={`flex w-full items-center gap-[8px] text-left ${last ? "" : "border-b-[0.8px] border-subtle pb-[12px]"}`}>
      <span className="shrink-0 whitespace-nowrap text-[14px]">{label}</span>
      <span className="flex min-w-px flex-1 items-center justify-end gap-[4px]">{children}</span>
    </C>
  );
}
const Verify = ({ ok }) => (
  <span className={`flex h-[20px] shrink-0 items-center whitespace-nowrap rounded-full px-[12px] text-[12px] font-semibold ${ok ? "bg-success-bg text-ok" : "bg-warn-bg text-warn"}`}>{ok ? "Đã xác minh" : "Cần bổ sung"}</span>
);
const fmtDob = (iso) => (iso ? iso.split("-").reverse().join("/") : "");

export function NewAccount() {
  const nav = useNav();
  const { phone, profile: pr } = useAuth();
  const [f, setF] = useState(() => ({ avatar: pr.avatar || pr.portrait, fullName: pr.fullName, gender: pr.gender, dob: pr.dob, nick: pr.nick, email: pr.email }));
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const dob = useRef(null);
  const set = (p) => { setF((s) => ({ ...s, ...p })); setErr({}); };
  const keys = ["fullName", "gender", "dob", "nick", "email"];
  const dirty = keys.some((k) => (f[k] || "") !== (pr[k] || "")) || f.avatar !== (pr.avatar || pr.portrait);
  const back = () => (dirty ? nav.openSheet("confirm", { title: "Bỏ thay đổi?", desc: "Thông tin bạn vừa nhập sẽ không được lưu.", confirm: "Bỏ thay đổi", cancel: "Tiếp tục sửa", onConfirm: () => nav.pop() }) : nav.pop());
  const save = () => {
    const e = {};
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Email không hợp lệ";
    setErr(e);
    if (Object.keys(e).length) return nav.showToast("Email không hợp lệ", { icon: "times", tone: "error" });
    setBusy(true);
    setTimeout(() => {
      setProfile({ ...f, fullName: f.fullName.trim(), nick: f.nick.trim(), email: f.email.trim() });
      if (f.fullName.trim()) setAuth({ name: f.fullName.trim().split(" ").slice(-2).join(" ") });
      setBusy(false); nav.pop(); nav.showToast("Đã lưu thông tin tài khoản");
    }, 600);
  };
  const input = (k, ph, extra = {}) => (
    <input value={f[k]} onChange={(e) => set({ [k]: e.target.value })} placeholder={ph} {...extra}
      className={`min-w-px flex-1 bg-transparent text-right text-[14px] font-medium caret-live outline-none placeholder:font-normal placeholder:text-[#bfbfbf] ${err[k] ? "text-danger" : "text-ink"}`} />
  );
  return (
    <div className="flex min-h-full w-full flex-col bg-surface">
      <PageHeader title="Thông tin tài khoản" onBack={back} right={
        <motion.button whileTap={dirty ? { scale: 0.9 } : undefined} disabled={!dirty || busy} onClick={save} aria-label="Lưu"
          className={`flex size-[36px] items-center justify-center rounded-full transition-colors duration-200 ${dirty ? "bg-live" : "bg-subtle"}`}>
          {busy ? <Spinner className="size-[18px] text-white" /> : <Img name="acc-check-w" className="size-[24px]" />}
        </motion.button>
      } />
      <div className="flex w-full flex-col gap-[16px] p-[16px] pt-[16px]">
        <div className="flex w-full flex-col items-center gap-[16px] px-[16px] py-[8px]">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => file.current?.click()} aria-label="Đổi ảnh đại diện" className="relative flex size-[80px] items-center justify-center rounded-full bg-subtle">
            <AnimatePresence mode="wait" initial={false}>
              {f.avatar ? (
                <motion.span key="a" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-hidden rounded-full bg-brand-tint">
                  {typeof f.avatar === "string" ? <img src={f.avatar} alt="" className="size-full object-cover" /> : <Img name="cam-portrait" className="absolute left-[-33%] top-[-6%] h-auto w-[166%] max-w-none" />}
                </motion.span>
              ) : <motion.span key="u" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Img name="acc-user" className="size-[32px]" /></motion.span>}
            </AnimatePresence>
            <span className="absolute bottom-[-6px] right-[-5px] flex size-[32px] items-center justify-center rounded-full border-2 border-white bg-live"><Img name="acc-edit-w" className="size-[20px]" /></span>
          </motion.button>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const fl = e.target.files?.[0]; if (fl) set({ avatar: URL.createObjectURL(fl) }); e.target.value = ""; }} />
          <p className="w-full text-center text-[16px] font-semibold">Ảnh đại diện</p>
        </div>
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <p className="text-[16px] font-semibold">Hồ sơ công việc</p>
          <Row label="Số điện thoại"><span className="whitespace-nowrap text-[14px] font-medium text-ink-2">{phone || "09123456789"}</span></Row>
          <Row label="Họ và tên">{input("fullName", "Nhập họ và tên", { maxLength: 50 })}</Row>
          <Row label="Giới tính" onClick={() => nav.openSheet("nu-gender", { value: f.gender, onPick: (g) => set({ gender: g }) })}>
            <span className={`text-[14px] ${f.gender ? "font-medium" : "text-[#bfbfbf]"}`}>{f.gender || "Chọn giới tính"}</span><Img name="angle-right-small" className="size-[20px]" />
          </Row>
          <Row label="Ngày sinh" onClick={() => { try { dob.current?.showPicker(); } catch { dob.current?.click(); } }}>
            <span className={`text-[14px] ${f.dob ? "font-medium" : "text-[#bfbfbf]"}`}>{fmtDob(f.dob) || "Chọn ngày sinh"}</span>
            <Img name="acc-calendar" className="size-[20px]" />
            <input ref={dob} type="date" value={f.dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ dob: e.target.value })} className="pointer-events-none absolute size-0 opacity-0" tabIndex={-1} />
          </Row>
          <Row label="Biệt danh">{input("nick", "Nhập biệt danh", { maxLength: 30 })}</Row>
          <Row label="Email" last>{input("email", "Nhập email", { inputMode: "email", maxLength: 60 })}</Row>
        </div>
        <div className="flex w-full flex-col gap-[12px] overflow-clip rounded-[27px] bg-surface p-[16px] shadow-card">
          <p className="text-[16px] font-semibold">Hồ sơ danh tính</p>
          <Row label="Ảnh chân dung" onClick={() => nav.push("kyc-camera", { kind: "portrait" })}><Verify ok={pr.portrait} /><Img name="angle-right-small" className="size-[20px]" /></Row>
          <Row label="Căn cước công dân" last onClick={() => nav.push("kyc-camera", { kind: "id" })}><Verify ok={pr.idFront && pr.idBack} /><Img name="angle-right-small" className="size-[20px]" /></Row>
        </div>
      </div>
    </div>
  );
}

export function GenderSheet({ value, onPick, onClose }) {
  const opts = ["Nam", "Nữ", "Khác"];
  return (
    <div className="flex w-full flex-col pb-[32px]">
      <SheetHeader title="Giới tính" onClose={onClose} className="!pt-[20px] h-[63px]" />
      <div className="mx-[16px] mt-[8px] flex flex-col gap-[12px] rounded-[27px] bg-surface p-[16px]">
        {opts.map((g, i) => <RadioRow key={g} title={g} on={value === g} last={i === opts.length - 1} onClick={() => { onPick(g); onClose(); }} />)}
      </div>
    </div>
  );
}

/* ============ Xác thực chân dung / căn cước (3034:36023 / 35997 / 35970) ============ */
export function KycCamera({ kind = "portrait" }) {
  const nav = useNav();
  const portrait = kind === "portrait";
  const [side, setSide] = useState(() => (portrait ? null : getAuth().profile.idFront && !getAuth().profile.idBack ? "back" : "front"));
  const [stage, setStage] = useState("live"); // live | flash | checking | done
  const [flash, setFlash] = useState(false);
  const file = useRef(null);
  const box = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / 390, el.clientHeight / 844));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const title = portrait ? "Xác thực chân dung" : `Xác thực căn cước (${side === "front" ? "1/2" : "2/2"})`;
  const hint = portrait ? "Đưa khuôn mặt vào trong khung" : side === "front" ? "Chụp mặt trước căn cước" : "Chụp mặt sau căn cước";
  const capture = () => {
    if (stage !== "live") return;
    setStage("flash");
    setTimeout(() => setStage("checking"), 260);
    setTimeout(() => {
      if (portrait) { setProfile({ portrait: true, avatar: getAuth().profile.avatar || true }); setStage("done"); setTimeout(() => { nav.pop(); nav.showToast("Đã xác thực chân dung"); }, 700); return; }
      if (side === "front") { setProfile({ idFront: true }); setSide("back"); setStage("live"); nav.showToast("Đã chụp mặt trước"); return; }
      setProfile({ idBack: true }); setStage("done"); setTimeout(() => { nav.pop(); nav.showToast("Đã xác thực căn cước"); }, 700);
    }, 1300);
  };
  return (
    <div ref={box} className="relative h-full min-h-[560px] w-full overflow-hidden bg-black text-white">
      {/* 390×844 Figma stage, scaled to fit any phone (contain) */}
      <div className="absolute left-1/2 top-1/2 h-[844px] w-[390px]" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
      {portrait ? (
        <div className="absolute inset-0 overflow-hidden">
          <motion.div className="absolute left-[-57%] top-[-12%] w-[214%]" animate={{ scale: [1, 1.012, 1], x: [0, 2, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
            <Img name="cam-portrait" className="h-auto w-full" />
          </motion.div>
        </div>
      ) : (
        <div className="absolute inset-0 bg-[#2a2a2a]" />
      )}
      <Img name={portrait ? "cam-sub-face" : "cam-sub-id"} className="absolute inset-0 h-[844px] w-[390px]" />
      {portrait ? (
        <motion.div className="absolute left-[calc(50%+0.5px)] top-[calc(50%-63.5px)] size-[313px] -translate-x-1/2 -translate-y-1/2"
          animate={stage === "checking" ? { rotate: 360 } : { rotate: 0 }} transition={stage === "checking" ? { duration: 1.1, repeat: Infinity, ease: "linear" } : { duration: 0.2 }}>
          <Img name="cam-ring" className="size-full" />
          {stage === "checking" && <span className="absolute inset-0 rounded-full border-[4px] border-transparent border-t-live" />}
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div key={side} initial={{ opacity: 0, rotateY: -70 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: 70 }} transition={{ duration: 0.35 }} className="absolute inset-0" style={{ perspective: 800 }}>
            <div className={`absolute left-[33px] top-[240px] h-[236px] w-[319px] rounded-[20px] border-[5px] transition-colors ${stage === "checking" ? "border-live" : "border-white"}`} />
            {side === "front" ? (
              <div className="absolute left-[58px] top-[280px] h-[156px] w-[116px] rounded-[8px] border-2 border-white" />
            ) : (
              <>
                <div className="absolute left-[58px] top-[300px] size-[48px] rounded-[8px] border-2 border-white" />
                <div className="absolute left-[57px] top-[384px] h-[52px] w-[272px] rounded-[8px] border-2 border-white" />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      )}
      <AnimatePresence mode="wait">
        <motion.p key={stage === "checking" ? "c" : stage === "done" ? "d" : hint} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="absolute inset-x-0 top-[543px] text-center text-[16px] font-semibold">
          {stage === "checking" ? "Đang xác thực..." : stage === "done" ? "Xác thực thành công" : hint}
        </motion.p>
      </AnimatePresence>
      {/* controls */}
      <div className="absolute left-[11px] top-[595px] flex w-[358px] items-center justify-center px-[24px]">
        <div className="flex items-center gap-[36px]">
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => file.current?.click()} aria-label="Chọn ảnh từ thư viện" className="flex size-[56px] items-center justify-center rounded-full p-[16px]">
            <Img name="cam-gallery" className="size-[28px] shrink-0" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} onClick={capture} aria-label="Chụp" className="relative size-[80px]">
            <Img name="cam-shutter" className="size-full" />
            {(stage === "checking" || stage === "done") && (
              <span className="absolute inset-0 flex items-center justify-center">{stage === "done" ? <span className="text-[28px] text-ok">✓</span> : <Spinner className="size-[28px] text-live" />}</span>
            )}
          </motion.button>
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => setFlash((v) => !v)} aria-label={flash ? "Tắt đèn flash" : "Bật đèn flash"}
            className={`flex size-[56px] items-center justify-center rounded-full p-[16px] transition-colors ${flash ? "bg-white/20" : ""}`}>
            <Img name="cam-flash" className={`size-[28px] shrink-0 transition-opacity ${flash ? "" : "opacity-70"}`} />
          </motion.button>
        </div>
      </div>
      </div>
      {/* top bar */}
      <div className="absolute inset-x-0 z-20 flex h-[52px] items-center justify-between px-[16px] py-[10px]" style={{ top: "calc(var(--sat) + 2px)" }}>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => nav.pop()} aria-label="Đóng" className="flex size-[40px] items-center justify-center"><Img name="cam-close" className="size-[30px]" /></motion.button>
        <p className="min-w-px flex-1 text-center text-[16px] font-semibold">{title}</p>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => side === "back" && setSide("front")} aria-label="Chụp lại mặt trước"
          className={`flex size-[40px] items-center justify-center ${!portrait && side === "back" ? "" : "pointer-events-none opacity-0"}`}><Img name="cam-close" className="size-[30px]" /></motion.button>
      </div>
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files?.[0]) capture(); e.target.value = ""; }} />
      <AnimatePresence>{stage === "flash" && <motion.div className="absolute inset-0 z-10 bg-white" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />}</AnimatePresence>
    </div>
  );
}

/* ============ Đăng ký thành công (3016:27072) ============ */
export function RegSuccess({ onClose }) {
  const nav = useNav();
  const go = () => {
    onClose();
    setTimeout(() => { setAuth({ phase: "app" }); nav.reset(); nav.setTab("home"); setTimeout(() => nav.showToast("Chào mừng bạn đến trang quản lý"), 500); }, 180);
  };
  return (
    <>
      <motion.div initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.08 }} className="size-[150px]">
        <Img name="party" className="size-full object-cover" />
      </motion.div>
      <div className="flex w-full flex-col items-center gap-[8px] px-[8px] text-center">
        <p className="whitespace-nowrap text-[20px] font-semibold">Đăng ký thành công!</p>
        <p className="text-[14px]">Chào mừng bạn gia nhập mạng lưới đối tác của chúng tôi. Quán của bạn đã sẵn sàng để bắt đầu nhận lịch đặt hàng.</p>
      </div>
      <motion.button whileTap={{ scale: 0.98 }} onClick={go} className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">Tới trang quản lý</motion.button>
    </>
  );
}

/* ---------- Trang chúc mừng đăng ký (Figma 3054:5782 · light) ---------- */
const PLAN_NAME = { basic: "Basic", pro: "Pro", max: "Pro Max", ultra: "Pro Ultra", ultraplus: "Pro Ultra +" };
const RINGS = [[385.92, 0.1], [295.12, 0.16], [208.85, 0.24]];
const SPARKS = [[56.5, 139.2, 6.8, 0, 26, 1], [336.9, 194.9, 4.5, 0, 18, -1], [318.2, 391.8, 7.9, 0, 22, 1], [79.8, 364.4, 8.3, 0, 16, -1], [197.8, 71.7, 3.4, 0, 30, 1]];
export function RegWelcome() {
  const nav = useNav();
  const { restaurant: r } = useAuth();
  const R = r || { name: "Nhà hàng Blink Sài Gòn", plan: "basic", logo: false, open: [11, 0], floors: 1 };
  const pad = (n) => String(n).padStart(2, "0");
  const go = () => { setAuth({ phase: "app" }); nav.reset(); nav.setTab("home"); setTimeout(() => nav.showToast("Chào mừng bạn đến trang quản lý"), 500); };
  const C = 272; // tâm vòng tròn (y) theo Figma
  const stats = [[PLAN_NAME[R.plan] || "Basic", "Gói dịch vụ"], [`${R.floors ?? 1} tầng`, "Đã tạo"], [R.open ? `${pad(R.open[0])}:${pad(R.open[1])}` : "--:--", "Mở cửa"]];
  const up = (d) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 260, damping: 22, delay: d } });
  return (
    <div className="relative flex min-h-full w-full flex-col overflow-hidden" style={{ backgroundImage: "linear-gradient(180deg, #f5eaff 0%, #ffffff 55%)" }}>
      {/* hero: vòng tròn đồng tâm + đốm sáng + logo nảy */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px]">
        <div className="absolute left-1/2 top-0 h-full w-[390px] -translate-x-1/2">
          {RINGS.map(([d, o], i) => (
            <motion.span key={d} className="absolute rounded-full border border-brand" style={{ width: d, height: d, left: 195 - d / 2, top: C - d / 2, opacity: o }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 140, damping: 11, delay: 0.25 + (RINGS.length - 1 - i) * 0.12 }} />
          ))}
          {SPARKS.map(([x, y, s, , dur, dir], i) => {
            // mỗi chấm bám theo vòng tròn gần nhất và xoay quanh tâm
            const ang = Math.atan2(y - C, x - 195);
            const dist = Math.hypot(x - 195, y - C);
            const R0 = RINGS.map(([d]) => d / 2).reduce((m, r) => (Math.abs(r - dist) < Math.abs(m - dist) ? r : m));
            return (
              <motion.span key={i} className="absolute size-0" style={{ left: 195, top: C }}
                initial={{ opacity: 0, rotate: (ang * 180) / Math.PI }} animate={{ opacity: 1, rotate: (ang * 180) / Math.PI + 360 * dir }}
                transition={{ opacity: { delay: 0.9 + i * 0.08, duration: 0.4 }, rotate: { duration: dur, repeat: Infinity, ease: "linear" } }}>
                <span className="absolute rounded-full bg-[#b26bff] shadow-[0_0_8px_rgba(140,0,255,0.55)]" style={{ width: s, height: s, left: R0 - s / 2, top: -s / 2 }} />
              </motion.span>
            );
          })}
          <motion.div className="absolute overflow-hidden rounded-full border-4 border-white shadow-[0_12px_36px_rgba(240,33,122,0.35)]" style={{ width: 127.13, height: 127.13, left: 195 - 63.56, top: C - 63.56 }}
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 10, delay: 0.1 }}>
            {R.logo ? <Img name="br-logo-ph" className="size-full object-cover" /> : <Img name="rw-icon" className="size-full object-cover" />}
          </motion.div>
        </div>
      </div>

      <div className="sb relative h-[44px] w-full shrink-0" />
      <div className="relative min-h-[300px] flex-1" />
      <div className="relative flex w-full flex-col items-center gap-[20px] px-[16px] pb-[calc(var(--sab)+4px)]">
        <motion.div {...up(0.35)} className="flex items-center overflow-clip rounded-full bg-brand-soft px-[12px] py-[6px]">
          <span className="whitespace-nowrap text-[14px] font-semibold text-brand">ĐĂNG KÝ THÀNH CÔNG</span>
        </motion.div>
        <motion.div {...up(0.45)} className="flex w-full flex-col gap-[8px] text-center">
          <p className="text-[22px] font-semibold">Chúc mừng quán của bạn<br />đã sẵn sàng đón khách</p>
          <p className="text-[14px] text-ink-2">{R.name} đã có mặt trên Blink. Khách hàng có thể tìm và đặt phòng ngay bây giờ.</p>
        </motion.div>
        <div className="flex w-full items-start gap-[12px] whitespace-nowrap text-center">
          {stats.map(([v, k], i) => (
            <motion.div key={k} {...up(0.55 + i * 0.07)} className="flex min-w-px flex-1 flex-col items-center gap-[4px] overflow-clip rounded-[18px] bg-surface p-[12px] shadow-card">
              <p className="text-[16px] font-semibold">{v}</p>
              <p className="text-[12px] font-medium text-ink-2">{k}</p>
            </motion.div>
          ))}
        </div>
        <motion.button {...up(0.8)} whileTap={{ scale: 0.97 }} onClick={go} className="flex h-[52px] w-full items-center justify-center rounded-full bg-brand px-[16px] text-[16px] font-semibold text-white">Vào trang quản lý</motion.button>
      </div>
    </div>
  );
}
