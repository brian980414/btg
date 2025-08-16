import api from "./api";

export async function login(email, password) {
  const params = new URLSearchParams();
  params.append("username", email);
  params.append("password", password);
  const { data } = await api.post("/auth/login", params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  localStorage.setItem("access", data.access_token);
  localStorage.setItem("refresh", data.refresh_token);
  return data;
}

export function logout() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

export async function me() {
  const { data } = await api.get("/clients/clients/me");
  return data;
}

export async function register(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data; 
}

export function isAuthed() {
  return Boolean(localStorage.getItem("access"));
}


export async function forgotPassword(email) {
  const { data } = await api.post("/auth/forgot-password", { email });
  
  return data;
}

export async function resetPassword(token, new_password) {
  const { data } = await api.post("/auth/reset-password", { token, new_password });
  return data;
}