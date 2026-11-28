import { createContext, useContext, useMemo, useState } from "react";
import { FLOORS } from "../data/mock";
import { SEED_ORDERS } from "../data/orders";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
export const useOrders = useStore;

let seq = 1113;
const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} · 22/10/2026`; };

export function StoreProvider({ children }) {
  const [floors, setFloors] = useState(FLOORS);
  const [orders, setOrders] = useState(SEED_ORDERS);
  const [demo, setDemo] = useState({ hasRooms: true, hasOrders: true });

  const patchRoom = (roomId, patch) =>
    setFloors((fs) => fs.map((f) => ({ ...f, rooms: f.rooms.map((r) => (r.id === roomId ? { ...r, ...(typeof patch === "function" ? patch(r) : patch) } : r)) })));
  const patchOrder = (id, patch) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, ...(typeof patch === "function" ? patch(o) : patch) } : o)));

  const value = useMemo(() => {
    const rooms = floors.flatMap((f) => f.rooms.map((r) => ({ ...r, floor: f.name })));
    const roomById = (id) => rooms.find((r) => r.id === id);
    const orderById = (id) => orders.find((o) => o.id === id);
    const roomView = (o) => ({ status: o.status, at: `${o.time} ${o.date.slice(0, 5)}`, guest: o.guest, orderId: o.id });

    return {
      floors: demo.hasRooms ? floors.filter((f) => !f.closed).map((f) => ({ ...f, rooms: f.rooms.filter((r) => !r.closed) })) : [],
      allFloors: demo.hasRooms ? floors : [],
      setFloors,
      rooms,
      orders: demo.hasOrders ? orders : [],
      demo,
      setDemo,
      patchRoom,
      roomById,
      orderById,
      createOrder: ({ roomId, guest, phone, note, guests, tag, date, time, dur }) => {
        const id = "n" + seq;
        const room = roomById(roomId);
        const h = +dur.slice(0, 2) + +dur.slice(3) / 60;
        const o = {
          id, code: "#" + seq++, roomId, guest, phone, note, guests, tag,
          date: `${date.split("/").map((x) => x.padStart(2, "0")).join("/")}/2026`, time, durH: h,
          status: "booked", source: "Booking chủ quán", booker: "Chủ quán", group: "Hôm nay",
          confirmedAt: now(), amount: Math.round(room.price * 1000 * h), goods: 0,
        };
        setOrders((os) => [o, ...os]);
        patchRoom(roomId, roomView(o));
        return id;
      },
      updateOrder: (id, patch) => {
        const o = orderById(id);
        patchOrder(id, patch);
        if (o && ["pending", "booked", "live"].includes(o.status)) patchRoom(o.roomId, { guest: patch.guest ?? o.guest, at: `${patch.time ?? o.time} ${(patch.date ?? o.date).slice(0, 5)}` });
      },
      confirmOrder: (id) => {
        const o = orderById(id);
        patchOrder(id, { status: "booked", confirmedAt: now() });
        patchRoom(o.roomId, { ...roomView(o), status: "booked" });
      },
      openRoom: (id) => {
        const o = orderById(id);
        patchOrder(id, { status: "live", elapsed: 0, checkIn: now() });
        patchRoom(o.roomId, { status: "live", elapsed: 0, orderId: id });
      },
      completeOrder: (id, method = "Tiền mặt") => {
        const o = orderById(id);
        patchOrder(id, { status: "done", method, checkOut: now(), used: "2 giờ 30 phút" });
        patchRoom(o.roomId, { status: "free", orderId: null });
      },
      cancelOrder: (id, reason) => {
        const o = orderById(id);
        patchOrder(id, { status: "cancelled", cancelReason: reason, cancelledAt: now() });
        patchRoom(o.roomId, { status: "free", orderId: null });
      },
      changeRoom: (id, newRoomId) => {
        const o = orderById(id);
        const nr = roomById(newRoomId);
        const old = roomById(o.roomId);
        patchOrder(id, { roomId: newRoomId, amount: Math.round(nr.price * 1000 * o.durH) });
        patchRoom(o.roomId, { status: "free", orderId: null });
        patchRoom(newRoomId, { status: o.status, at: old.at, guest: o.guest, orderId: id, hold: old.hold, elapsed: old.elapsed });
      },
      reorder: (id) => {
        const o = orderById(id);
        return { roomId: o.roomId, guest: o.guest, phone: o.phone, guests: o.guests, tag: o.tag };
      },
    };
  }, [floors, orders, demo]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
