import api from "./api";

export const getAnalyticsSummary = async () => {
  const { data } = await api.get("/analytics/summary");
  return data;
};

export const getAnalyticsTrends = async (period = "monthly") => {
  const { data } = await api.get("/analytics/trends", { params: { period } });
  return data;
};

export const getCategoryAnalytics = async (params = {}) => {
  const { data } = await api.get("/analytics/categories", { params });
  return data;
};
