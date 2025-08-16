import api from "./api";

export async function getProfile() {
  const { data } = await api.get("/auth/me");
  return data;
}

export async function updateProfile(payload) {
  const { data } = await api.put("/auth/me", payload);
  return data;
}
