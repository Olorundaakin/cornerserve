// Who has been blocked. A customer can block providers, and a provider can block
// customers. It lives on this phone and resets when the app reloads; with accounts, the
// server keeps the list and also refuses messages and requests between blocked people.
import { useSyncExternalStore } from 'react';

// blockedOn remembers the day each block happened, for example blockedOn['customer:sarah']
let state = { providers: [], customers: [], blockedOn: {} };
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const update = (changes) => {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
};

const today = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function blockProvider(id) {
  if (state.providers.includes(id)) return;
  update({
    providers: [...state.providers, id],
    blockedOn: { ...state.blockedOn, ['provider:' + id]: today() },
  });
}
export function unblockProvider(id) {
  update({ providers: state.providers.filter((p) => p !== id) });
}
export function blockCustomer(id) {
  if (state.customers.includes(id)) return;
  update({
    customers: [...state.customers, id],
    blockedOn: { ...state.blockedOn, ['customer:' + id]: today() },
  });
}
export function unblockCustomer(id) {
  update({ customers: state.customers.filter((c) => c !== id) });
}

// Use inside a screen: const blocklist = useBlocklist();  blocklist.providers.includes(id)
export function useBlocklist() {
  return useSyncExternalStore(subscribe, () => state);
}