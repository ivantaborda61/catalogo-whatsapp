export type Session = {
  cart: Record<number, number>; // productId -> cantidad
  awaiting?: { productId: number }; // esperando que el cliente escriba una cantidad
};

const g = globalThis as unknown as { __dmSessions?: Map<string, Session> };
const store = g.__dmSessions ?? new Map<string, Session>();
if (process.env.NODE_ENV !== "production") g.__dmSessions = store;

export function getSession(phone: string): Session {
  let s = store.get(phone);
  if (!s) {
    s = { cart: {} };
    store.set(phone, s);
  }
  return s;
}