import StatusBar from "./StatusBar";
import { CircleBtn } from "./BottomSheet";
import { useNav } from "../lib/nav";

/** Detail-screen header: status bar + back (36px circle) + centered title + right slot. */
export default function NavHeader({ title, right, onBack, className = "bg-subtle", backIcon = "arrow-left", sticky = true, children }) {
  const { pop } = useNav();
  return (
    <div className={`${sticky ? "sticky top-0" : "relative"} z-20 w-full shrink-0 ${className}`}>
      <StatusBar />
      <div className="relative flex h-[52px] w-full items-center justify-between px-[16px] py-[8px]">
        <CircleBtn icon={backIcon} onClick={onBack || (() => pop())} label="Quay lại" />
        <p className="pointer-events-none absolute inset-x-[64px] top-1/2 -translate-y-1/2 truncate text-center text-[18px] font-semibold">{title}</p>
        {right || <span className="size-[36px]" />}
      </div>
      {children}
    </div>
  );
}
