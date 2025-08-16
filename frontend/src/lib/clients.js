import api from "./api";

export async function getCurrentClient() {
  const { data } = await api.get("/clients/clients/me");
  return data;
}
