import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Img } from "../../components/Icon";
import { Spinner } from "../../components/Button";
import { useNav } from "../../lib/nav";
import { getAuth, maskPhone, setAuth, useAuth, validPhone } from "../../lib/auth";
import { useBox } from "../../lib/useWidth";

/* ============ shared pieces ============ */
export function AuthLayout({ children, footer }) {
  return (
    <div className="relative flex min-h-full w-full flex-col">
      <Img name="auth-bg" className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full" />
      <Img name="blink-logo" alt="Blink" className="au-logo pointer-events-none absolute left-[16px] h-[28px] w-[120.96px]" />
      <div className="relative flex w-full flex-1 flex-col pt-[220px]">
        <div className="flex w-full flex-1 flex-col p-[24px]">{children}</div>
        {footer && <div className="flex w-full items-center border-t border-subtle px-[24px] pb-[50px] pt-[24px] text-[14px] leading-[20px]">{footer}</div>}
      </div>
    </div>
  );
}

function Heading({ title, desc, back, small }) {
  const nav = useNav();
  return (
    <div className="flex w-full flex-col gap-[8px]">
      {back && (
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => nav.pop()} className="flex items-center gap-[4px] self-start">
          <Img name="au-back" className="size-[20px]" /><span className="text-[14px] font-semibold">Quay lại</span>
        </motion.button>
      )}
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="whitespace-nowrap text-[26px] font-semibold">{title}</motion.p>
      {desc && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.06 }} className={`w-full text-ink-2 ${small ? "text-[12px]" : "text-[14px]"}`}>{desc}</motion.p>}
    </div>
  );
}

const shake = { x: [0, -8, 8, -6, 6, -3, 0], transition: { duration: 0.4 } };

/** Pill input (52px) with leading icon; trailing slot shows check / error / eye toggle. */
export function AuthInput({ icon, value, onChange, placeholder, required, type = "text", inputMode, state, error, maxLength, autoFocus, onEnter }) {
  const [show, setShow] = useState(false);
  const pw = type === "password";
  const err = state === "error";
  return (
    <motion.div animate={err ? shake : undefined} className="flex w-full flex-col gap-[4px]">
      <label className={`flex h-[52px] w-full items-center gap-[8px] rounded-full border bg-surface px-[12px] py-[8px] shadow-[0_6px_24px_-4px_rgba(255,46,147,0.08)] transition-colors ${err ? "border-danger" : "border-live-bg focus-within:border-live/50"}`}>
        <Img name={icon} className="size-[24px]" />
        <span className="relative flex min-w-px flex-1 items-center">
          {!value && (
            <span className="pointer-events-none absolute inset-0 flex items-center whitespace-nowrap text-[14px] text-[#bfbfbf]">
              {required === true && <span className="text-live">*&nbsp;</span>}{placeholder}{required === "after" && <span className="text-live">&nbsp;*</span>}
            </span>
          )}
          <input value={value} onChange={(e) => onChange(e.target.value)} type={pw && !show ? "password" : "text"} inputMode={inputMode} maxLength={maxLength} autoFocus={autoFocus}
            onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
            className={`w-full bg-transparent text-[14px] font-medium caret-live outline-none ${err ? "text-danger" : "text-ink"} ${pw && !show && value ? "tracking-[2px]" : ""}`} />
        </span>
        <AnimatePresence mode="wait" initial={false}>
          {pw ? (
            <motion.button key="eye" type="button" whileTap={{ scale: 0.85 }} onClick={() => setShow((v) => !v)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} className={value ? "" : "opacity-60"}>
              <Img name={show ? "au-eye-slash" : "au-eye"} className="size-[24px]" />
            </motion.button>
          ) : state === "ok" ? (
            <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="flex size-[20px] items-center justify-center rounded-full bg-ok">
              <Img name="au-check14" className="size-[14px]" />
            </motion.span>
          ) : err ? (
            <motion.span key="er" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Img name="au-error" className="size-[20px]" /></motion.span>
          ) : null}
        </AnimatePresence>
      </label>
      <AnimatePresence>
        {error && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[12px] text-danger">{error}</motion.p>}
      </AnimatePresence>
    </motion.div>
  );
}

export function LiveBtn({ children, onClick, disabled, loading, className = "" }) {
  return (
    <motion.button whileTap={!disabled && !loading ? { scale: 0.98 } : undefined} onClick={onClick} disabled={disabled || loading}
      className={`flex h-[52px] w-full items-center justify-center gap-[6px] rounded-[27px] px-[16px] text-[16px] font-semibold text-white transition-colors duration-200 ${disabled ? "bg-[#bfbfbf]" : "bg-live"} ${className}`}>
      {loading ? <Spinner className="size-[20px] text-white" /> : children}
    </motion.button>
  );
}

function Social({ onPick, busy }) {
  return (
    <div className="flex w-full flex-col gap-[8px]">
      <p className="whitespace-nowrap text-[16px] font-semibold">Hoặc đăng nhập bằng</p>
      <div className="flex w-full gap-[16px]">
        {[["google", "au-google", "Google"], ["apple", "au-apple", "Apple"]].map(([k, ic, l]) => (
          <motion.button key={k} whileTap={{ scale: 0.97 }} onClick={() => onPick(k)} aria-label={`Đăng nhập bằng ${l}`} disabled={!!busy}
            className="flex h-[52px] min-w-px flex-1 items-center justify-center rounded-full bg-subtle">
            {busy === k ? <Spinner className="size-[20px] text-ink" /> : <Img name={ic} className={k === "apple" ? "h-[24px] w-[19.6px]" : "size-[24px]"} />}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

const Foot = ({ q, a, onClick }) => (
  <p className="whitespace-nowrap">{q} <button onClick={onClick} className="font-semibold text-live active:opacity-60">{a}</button></p>
);

const enterGuest = (nav, toast) => {
  setAuth({ phase: "guest" });
  nav.reset();
  if (toast) setTimeout(() => nav.showToast(toast), 450);
};

/* ============ Splash (không có trong Figma: dựng theo logo + nền của màn Đăng nhập) ============ */
export function Splash({ onDone }) {
  const [stage, setStage] = useState("in");
  useEffect(() => {
    const t1 = setTimeout(() => setStage("move"), 1700);
    const t2 = setTimeout(() => onDone(), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const moving = stage === "move";
  const box = useRef(null);
  const [W, H] = useBox(box);
  const probe = useRef(null);
  const [logoTop, setLogoTop] = useState(73.5);
  useEffect(() => { if (probe.current) setLogoTop(probe.current.offsetTop); }, [W, H]);
  const center = { left: (W - 180) / 2, top: H / 2 - 20.8, width: 180 };
  const target = { left: 16, top: logoTop, width: 120.96 }; // = logo in AuthLayout (.au-logo)
  return (
    <motion.div ref={box} className="absolute inset-0 z-[90] overflow-hidden" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
      <span ref={probe} className="au-logo pointer-events-none absolute size-0" aria-hidden />
      <motion.div className="absolute inset-0" animate={{ opacity: moving ? 0 : 1 }} transition={{ duration: 0.3, delay: moving ? 0.35 : 0, ease: "easeOut" }}
        style={{ background: "radial-gradient(120% 70% at 50% 42%, #ffffff 0%, #fff2f7 45%, #ffd9e8 100%)" }} />
      <motion.div className="absolute origin-top-left"
        initial={{ ...center, opacity: 0, scale: 0.82 }}
        animate={moving ? { ...target, opacity: 1, scale: 1 } : { ...center, opacity: 1, scale: 1 }}
        transition={moving ? { duration: 0.6, ease: [0.32, 0.72, 0, 1] } : { duration: 0.7, ease: [0.2, 0.9, 0.3, 1.2] }}>
        <Img name="blink-logo" className="h-auto w-full" />
      </motion.div>
      <motion.div className="absolute inset-x-0 bottom-[96px] flex justify-center gap-[6px]" animate={{ opacity: moving ? 0 : 1 }} transition={{ duration: 0.2 }}>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="size-[7px] rounded-full bg-live" initial={{ opacity: 0.25, y: 0 }}
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -4, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.5 + i * 0.15 }} />
        ))}
      </motion.div>
    </motion.div>
  );
}

/* ============ Đăng nhập (3034:35552) ============ */
export function Login() {
  const nav = useNav();
  const { phone: saved } = useAuth();
  const [phone, setPhone] = useState(saved || "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(null);
  const ok = validPhone(phone);
  const submit = () => {
    if (!ok) return setErr(phone ? "Số điện thoại không hợp lệ" : "Vui lòng nhập số điện thoại");
    setBusy("go");
    setTimeout(() => { setBusy(null); setAuth({ phone }); nav.push("auth-password"); }, 500);
  };
  const social = (k) => { setBusy(k); setTimeout(() => { setBusy(null); enterGuest(nav, `Đã đăng nhập bằng ${k === "google" ? "Google" : "Apple"}`); }, 900); };
  return (
    <AuthLayout footer={<Foot q="Bạn chưa có tài khoản Blink?" a="Đăng ký ngay" onClick={() => nav.push("auth-register")} />}>
      <div className="flex w-full flex-1 flex-col gap-[52px]">
        <div className="flex w-full flex-col gap-[20px]">
          <Heading title="Đăng Nhập" desc="Khám phá không gian Karaoke đẳng cấp & kết nối cuộc vui giải trí không giới hạn." />
          <AuthInput icon="au-mobile" value={phone} onChange={(v) => { setPhone(v.replace(/[^\d]/g, "").slice(0, 10)); setErr(""); }} placeholder="Số điện thoại" inputMode="tel"
            state={err ? "error" : undefined} error={err} onEnter={submit} />
          <LiveBtn loading={busy === "go"} onClick={submit}>Đăng nhập</LiveBtn>
          <span className="h-[24px]" />
        </div>
        <Social onPick={social} busy={busy} />
      </div>
    </AuthLayout>
  );
}

/* ============ Mật khẩu (3034:35584) ============ */
export function LoginPassword() {
  const nav = useNav();
  const { phone } = useAuth();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(null);
  const submit = () => {
    if (!pw) return setErr("Vui lòng nhập mật khẩu");
    if (pw.length < 6) return setErr("Mật khẩu không đúng, vui lòng thử lại");
    setBusy("go");
    setTimeout(() => enterGuest(nav, "Đăng nhập thành công"), 700);
  };
  const social = (k) => { setBusy(k); setTimeout(() => enterGuest(nav, `Đã đăng nhập bằng ${k === "google" ? "Google" : "Apple"}`), 900); };
  return (
    <AuthLayout footer={<Foot q="Bạn chưa có tài khoản Blink?" a="Đăng ký ngay" onClick={() => nav.replace("auth-register")} />}>
      <div className="flex w-full flex-1 flex-col gap-[52px]">
        <div className="flex w-full flex-col gap-[20px]">
          <Heading title="Mật Khẩu" desc={`Vui lòng nhập mật khẩu của số điện thoại ${maskPhone(phone)}`} />
          <AuthInput icon="au-lock" type="password" value={pw} onChange={(v) => { setPw(v); setErr(""); }} placeholder="Mật khẩu" autoFocus state={err ? "error" : undefined} error={err} onEnter={submit} />
          <LiveBtn loading={busy === "go"} onClick={submit}>Đăng nhập</LiveBtn>
          <button onClick={() => nav.push("auth-forgot")} className="flex h-[24px] w-full items-center text-[14px] font-medium text-live active:opacity-60">Quên mật khẩu?</button>
        </div>
        <Social onPick={social} busy={busy} />
      </div>
    </AuthLayout>
  );
}

/* ============ Đăng ký (3034:35694 / 35718 / 35853) ============ */
const pwRule = (p) => (p.length < 6 ? "Mật khẩu tối thiểu 6 ký tự" : "");
export function Register() {
  const nav = useNav();
  const { existing } = useAuth();
  const [f, setF] = useState({ phone: "", pw: "", pw2: "" });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF((s) => ({ ...s, [k]: v })); setErrs((e) => ({ ...e, [k]: "" })); };
  const filled = f.phone && f.pw && f.pw2;
  const phoneOk = validPhone(f.phone) && !existing.includes(f.phone);
  const submit = () => {
    const e = {};
    if (!validPhone(f.phone)) e.phone = "Số điện thoại không hợp lệ";
    else if (existing.includes(f.phone)) e.phone = "Tài khoản đã tồn tại";
    if (pwRule(f.pw)) e.pw = pwRule(f.pw);
    if (f.pw2 !== f.pw) e.pw2 = "Mật khẩu nhập lại không khớp";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setAuth({ phone: f.phone }); nav.push("auth-otp", { purpose: "register" }); }, 600);
  };
  const toLogin = () => (nav.stack.length > 1 && nav.stack[nav.stack.length - 2]?.name === "auth-password" ? nav.pop() : nav.reset());
  return (
    <AuthLayout footer={<Foot q="Bạn đã có tài khoản Blink?" a="Đăng nhập ngay" onClick={toLogin} />}>
      <div className="flex w-full flex-1 flex-col gap-[20px]">
        <Heading title="Đăng Ký" desc="Trở thành đối tác của chúng tôi để nâng tầm quản lý nhà hàng." />
        <div className="flex w-full flex-col gap-[16px]">
          <AuthInput icon="au-mobile" value={f.phone} onChange={(v) => set("phone", v.replace(/\D/g, "").slice(0, 10))} placeholder="Số điện thoại" required inputMode="tel"
            state={errs.phone ? "error" : phoneOk ? "ok" : undefined} error={errs.phone} />
          <AuthInput icon="au-lock" type="password" value={f.pw} onChange={(v) => set("pw", v)} placeholder="Mật khẩu" required state={errs.pw ? "error" : undefined} error={errs.pw} />
          <AuthInput icon="au-lock" type="password" value={f.pw2} onChange={(v) => set("pw2", v)} placeholder="Nhập lại mật khẩu" required state={errs.pw2 ? "error" : undefined} error={errs.pw2} onEnter={submit} />
        </div>
        <LiveBtn disabled={!filled} loading={busy} onClick={submit}>Đăng ký</LiveBtn>
      </div>
    </AuthLayout>
  );
}

/* ============ OTP (3034:35743 / 35767 / 35827 / 35790) ============ */
const newCode = () => String(Math.floor(1000 + Math.random() * 9000)).replace("1234", "2468");
function SmsBanner({ code, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4200); return () => clearTimeout(t); }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.button initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -90, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}
      onClick={onClose} className="absolute inset-x-[8px] top-[52px] z-[80] flex items-center gap-[10px] rounded-[22px] bg-white/90 p-[12px] text-left shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-[16px]">
      <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] bg-ok text-[18px] text-white">✉</span>
      <span className="flex min-w-px flex-1 flex-col gap-[2px]">
        <span className="flex items-center justify-between text-[12px] text-ink-2"><span className="font-semibold text-ink">Tin nhắn · Blink</span>bây giờ</span>
        <span className="text-[13px]">Mã xác thực Blink của bạn là <b>{code}</b>. Không chia sẻ mã này cho bất kỳ ai.</span>
      </span>
    </motion.button>
  );
}

export function Otp({ purpose = "register" }) {
  const nav = useNav();
  const { phone } = useAuth();
  const [code, setCode] = useState(() => newCode());
  const [banner, setBanner] = useState(false);
  const [val, setVal] = useState("");
  const [left, setLeft] = useState(60);
  const [state, setState] = useState("idle"); // idle | checking | error
  const input = useRef(null);
  useEffect(() => { const t = setTimeout(() => setBanner(true), 900); return () => clearTimeout(t); }, [code]);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft((s) => s - 1), 1000); return () => clearTimeout(t); }, [left]);
  useEffect(() => { input.current?.focus(); }, []);
  const verify = (v) => {
    setState("checking");
    setTimeout(() => {
      if (v !== code) { setState("error"); return; }
      setBanner(false);
      if (purpose === "forgot") { setAuth({ resetVerified: true }); nav.pop(); nav.showToast("Đã xác thực số điện thoại"); }
      else { setAuth({ existing: [...getAuth().existing, phone] }); enterGuest(nav, "Đăng ký tài khoản thành công"); }
    }, 900);
  };
  const onChange = (raw) => {
    const v = raw.replace(/\D/g, "").slice(0, 4);
    setVal(v);
    if (state === "error") setState("idle");
    if (v.length === 4) verify(v);
  };
  const resend = () => { if (left > 0) return; setCode(newCode()); setVal(""); setState("idle"); setLeft(60); input.current?.focus(); nav.showToast("Đã gửi lại mã OTP"); };
  const err = state === "error";
  return (
    <AuthLayout>
      <AnimatePresence>{banner && <SmsBanner code={code} onClose={() => setBanner(false)} />}</AnimatePresence>
      <div className="flex w-full flex-1 flex-col gap-[20px]">
        <Heading back title="Nhập OTP" small desc={`Mã OTP đã được gửi đến số điện thoại ${maskPhone(phone).replace("***", " *** ")}`} />
        <div className="flex w-full flex-col gap-[12px]">
          <div className="flex w-full flex-col gap-[8px]">
            <motion.label animate={err ? shake : undefined} className="relative flex w-full gap-[8px]" onClick={() => input.current?.focus()}>
              {[0, 1, 2, 3].map((i) => {
                const ch = val[i];
                const active = !err && state !== "checking" && i === Math.min(val.length, 3);
                return (
                  <span key={i} className={`flex size-[60px] items-center justify-center rounded-[20px] border bg-surface shadow-[0_6px_24px_-4px_rgba(255,46,147,0.08)] transition-colors ${err ? "border-danger" : active ? "border-live/60" : "border-live-bg"}`}>
                    <AnimatePresence mode="popLayout">
                      {ch ? <motion.span key={ch + i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-[18px] font-semibold">{ch}</motion.span>
                        : active ? <motion.span key="c" className="h-[22px] w-[2px] rounded-full bg-live" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} /> : null}
                    </AnimatePresence>
                  </span>
                );
              })}
              <input ref={input} value={val} onChange={(e) => onChange(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={4} aria-label="Mã OTP"
                disabled={state === "checking"} className="absolute inset-0 opacity-0" />
            </motion.label>
            <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[14px] text-danger">Mã OTP chưa chính xác</motion.p>}</AnimatePresence>
          </div>
          <div className="flex w-full items-start justify-between">
            <button onClick={resend} disabled={left > 0} className="flex gap-[4px] whitespace-nowrap text-[14px]">
              <span className={`font-semibold transition-colors ${left > 0 ? "text-ink-2" : "text-live"}`}>Gửi lại OTP</span>
              <span className="text-ink-2">({left}s)</span>
            </button>
            {state === "checking" && <Spinner className="size-[16px] text-live" />}
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}

/* ============ Quên mật khẩu (3034:35617 / 35631 / 35646 / 35670) ============ */
export function Forgot() {
  const nav = useNav();
  const { phone: saved, resetVerified } = useAuth();
  const [phone, setPhone] = useState(saved || "");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => () => setAuth({ resetVerified: false }), []);
  const ok = validPhone(phone);
  const submit = () => {
    if (!resetVerified) {
      if (!ok) return setErrs({ phone: "Số điện thoại không hợp lệ" });
      setBusy(true);
      setTimeout(() => { setBusy(false); setAuth({ phone }); nav.push("auth-otp", { purpose: "forgot" }); }, 500);
      return;
    }
    const e = {};
    if (pwRule(pw)) e.pw = pwRule(pw);
    if (pw2 !== pw) e.pw2 = "Mật khẩu nhập lại không khớp";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setAuth({ resetVerified: false }); nav.pop(); nav.showToast("Đổi mật khẩu thành công, hãy đăng nhập lại"); }, 700);
  };
  const disabled = resetVerified ? !(pw && pw2) : !ok;
  return (
    <AuthLayout>
      <div className="flex w-full flex-1 flex-col gap-[20px]">
        <Heading back title="Quên mật khẩu" />
        <div className="flex w-full flex-col gap-[16px]">
          <AuthInput icon="au-mobile" value={phone} onChange={(v) => { if (resetVerified) return; setPhone(v.replace(/\D/g, "").slice(0, 10)); setErrs({}); }} placeholder="Số điện thoại" inputMode="tel"
            state={errs.phone ? "error" : ok ? "ok" : undefined} error={errs.phone} />
          <AnimatePresence initial={false}>
            {resetVerified && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex w-full flex-col gap-[16px] overflow-visible">
                <AuthInput icon="au-lock" type="password" value={pw} onChange={(v) => { setPw(v); setErrs((e) => ({ ...e, pw: "" })); }} placeholder="Mật khẩu mới" required="after" autoFocus state={errs.pw ? "error" : undefined} error={errs.pw} />
                <AuthInput icon="au-lock" type="password" value={pw2} onChange={(v) => { setPw2(v); setErrs((e) => ({ ...e, pw2: "" })); }} placeholder="Nhập lại mật khẩu mới" required="after" state={errs.pw2 ? "error" : undefined} error={errs.pw2} onEnter={submit} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <LiveBtn disabled={disabled} loading={busy} onClick={submit}>Đổi mật khẩu</LiveBtn>
      </div>
    </AuthLayout>
  );
}
