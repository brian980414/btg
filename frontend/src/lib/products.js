import api from "./api";

export async function listProducts() {
  const { data } = await api.get("/products/products");
  return data;
}

export async function getProduct(id) {
  const { data } = await api.get(`/products/products/${id}`);
  return data;
}

export async function createProduct(payload) {
  // payload: { name, product_type? }
  const { data } = await api.post("/products/products", payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id) {
  await api.delete(`/products/products/${id}`);
  return true;
}
