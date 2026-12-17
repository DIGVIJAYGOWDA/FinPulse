import api from "./api";

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Stateless JWT signout still clears local session even if offline
  }
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put("/auth/profile", payload);
  return data;
};

export const updateUserPassword = async (payload) => {
  const { data } = await api.put("/auth/password", payload);
  return data;
};
