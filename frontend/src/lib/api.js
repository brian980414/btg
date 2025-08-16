import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
});

// read tokens
const getAccess = () => localStorage.getItem("access") || "";
const getRefresh = () => localStorage.getItem("refresh") || "";

api.interceptors.request.use((config) => {
  const token = getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = false;
let queue = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    // si 401 por expirar, intenta refresh una vez
    if (error.response?.status === 401 && !original._retry && getRefresh()) {
      original._retry = true;
      if (!refreshing) {
        refreshing = true;
        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_BASE}/auth/refresh`,
            { refresh_token: getRefresh() }
          );
          localStorage.setItem("access", data.access_token);
          localStorage.setItem("refresh", data.refresh_token);
          queue.forEach((cb) => cb());
          queue = [];
          return api(original);
        } catch (e) {
          // refresh falló: limpiar sesión
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          queue = [];
          throw e;
        } finally {
          refreshing = false;
        }
      }
      // espera a que termine el refresh en progreso
      return new Promise((resolve, reject) => {
        queue.push(async () => {
          try {
            resolve(await api(original));
          } catch (e) {
            reject(e);
          }
        });
      });
    }
    return Promise.reject(error);
  }
);

export default api;
