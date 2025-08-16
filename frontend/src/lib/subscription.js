import api from "./api";

/**
 * Suscribirse a un fondo
 * @param {number|string} productId
 * @param {{ amount: number }} payload
 */
export async function subscribeToFund(productId, payload) {
  const { data } = await api.post(`/subscriptions/funds/${productId}/subscribe`, payload);
  return data;
}

/**
 * Listar suscripciones activas (si necesitas reutilizar en otras vistas)
 */
export async function listSubscriptions(params = {}) {
  const { data } = await api.get("/subscriptions/funds/", { params });
  return data;
}
export async function listActiveSubscriptions() {
  return listSubscriptions({ status: "ACTIVE" });
}

/**
 * Cancelar suscripción por registration_id
 */
export async function cancelSubscription(registrationId) {
  const { data } = await api.post(`/subscriptions/funds/${registrationId}/cancel`);
  return data;
}
