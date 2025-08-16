// src/lib/dashboard.js
import api from "./api";

/** Usuario actual (incluye client si tu /auth/me lo devuelve) */
export async function getMe() {
  const { data } = await api.get("/clients/clients/me");
  return data;
}

/** Balance del cliente (si no tienes endpoint dedicado, úsalo desde /auth/me) */
export async function getBalance() {
  const me = await getMe();
  // intenta diferentes formas comunes de exponer el saldo
  return (
    me?.client?.current_balance ??
    me?.current_balance ??
    0
  );
}

/** Suscripciones activas del usuario logueado */
export async function listActiveSubscriptions(params={}) {
  // ajusta si tu ruta real difiere, p.ej. /funds/subscriptions
  const { data } = await api.get("/subscriptions/funds/",{params});
  return data;
}

/** Transacciones recientes (Mongo). Acepta params opcionales { limit, page, cursor } */
export async function listRecentTransactions(params = {}) {
  const { limit, page, cursor } = params;
  const { data } = await api.get("/transactions/transactions/", {
    params: { limit, page, cursor },
  });
  return data;
}

/** Cancelar una suscripción (registration_id) */
export async function cancelSubscription(registrationId) {
  const { data } = await api.post(`/subscriptions/funds/${registrationId}/cancel`);
  return data;
}

/** Suscribirse a un fondo (product_id) */
export async function subscribeToFund(productId, payload) {
  // payload: { amount }
  const { data } = await api.post(`/funds_router/funds/${productId}/subscribe`, payload);
  return data;
}

export async function getOverview() {
  const [balance, activeSubscriptions, recentTransactions, allSubscriptions] = await Promise.all([
    getBalance(),
    listActiveSubscriptions({status: "ACTIVE"}),
    listRecentTransactions({ limit: 10 }),
    listActiveSubscriptions({}),
  ]);

  const totalInvested = (activeSubscriptions ?? []).reduce(
    (acc, s) => acc + (s.amount || 0),
    0
  );

  return {
    balance,
    totalInvested,
    activeSubscriptions,
    recentTransactions,
    allSubscriptions,
    lastTransaction: recentTransactions?.[0] || null,
  };
}
