import { motion } from "framer-motion";

const VARIANTS = {
  primary: "bg-brand text-white disabled:bg-brand/45 disabled:text-white",
  soft: "bg-brand-soft text-brand disabled:opacity-50",
  secondary: "bg-surface text-ink border border-line disabled:opacity-50",
  ghost: "bg-subtle text-ink disabled:opacity-50",
  danger: "bg-danger text-white disabled:opacity-50",
  "danger-soft": "bg-danger-bg text-danger disabled:opacity-50",
  dark: "bg-inverse text-white disabled:opacity-50",
};
const SIZES = {
  lg: "h-[52px] min-h-[52px] rounded-[27px] px-[16px] text-[16px]",
  md: "h-[44px] rounded-[100px] px-[16px] text-[14px]",
  sm: "h-[40px] rounded-[100px] px-[20px] text-[14px]",
  xs: "h-[32px] rounded-[100px] px-[12px] text-[12px]",
};

/** Button/Karaoke – press scale + loading state. */
export default function Button({ children, variant = "primary", size = "lg", className = "", loading = false, disabled, icon, ...rest }) {
  return (
    <motion.button
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      disabled={disabled || loading}
      className={`relative flex shrink-0 items-center justify-center gap-[6px] overflow-hidden whitespace-nowrap font-semibold outline-none transition-[background-color,opacity,filter] duration-200 hover:brightness-[1.04] focus-visible:ring-2 focus-visible:ring-brand/40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading ? <Spinner /> : <>{icon}{children}</>}
    </motion.button>
  );
}

export function Spinner({ className = "size-[20px]" }) {
  return (
    <span className={`inline-block animate-spin rounded-full border-[2.5px] border-current border-r-transparent ${className}`} />
  );
}
