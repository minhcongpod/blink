import { createStore } from "./miniStore";

/** Floors & rooms being set up during "Đăng ký nhà hàng" (kept apart from the live demo data). */
export const REG_SEED = [{ id: "rf1", name: "Tầng 1", rooms: [] }];
export const [useRegFloors, setRegFloors, getRegFloors] = createStore({ floors: REG_SEED });
