// src/lib/transactions.js
import api from "./api";

/**
 * Lista de transacciones (Mongo) del usuario logueado.
 * Params opcionales: { limit, page, type, date_from, date_to }
 * - type: "APERTURA" | "CANCELACION"
 * - date_from / date_to: YYYY-MM-DD
 */
export async function listTransactions(params = {}) {
  const { data } = await api.get("/transactions/transactions", {
    params, // backend puede ignorar las que no soporte
  });
  return data; // array de docs
}
