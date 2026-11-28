import { createStore } from "./miniStore";

/** Session + new-user profile. phase: splash → auth (login/register) → guest (new-user home) → app (owner app). */
export const [useAuth, setAuth, getAuth] = createStore({
  phase: "splash",
  phone: "",
  name: "Văn Quyết",
  existing: ["0912345678"], // demo: số đã có tài khoản (Đăng ký báo "Tài khoản đã tồn tại")
  otp: null,
  profile: { avatar: true, portrait: true, idFront: false, idBack: false, fullName: "", gender: "", dob: "", nick: "", email: "" },
  restaurant: null,
});

export const maskPhone = (p) => { const d = (p || "").replace(/\D/g, ""); return d.length >= 7 ? `${d.slice(0, 4)}***${d.slice(-3)}` : d; };
export const validPhone = (p) => /^0\d{9}$/.test((p || "").replace(/\D/g, ""));
export const idSteps = (pr) => [pr.portrait, pr.idFront && pr.idBack, !!(pr.fullName && pr.gender && pr.dob)].filter(Boolean).length;
