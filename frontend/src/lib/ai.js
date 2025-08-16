import api from "./api";

export async function askAgent(query) {
  const { data } = await api.post("/ai/ai", null, {
    params: { query },
  });

  return data;
}
