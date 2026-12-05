import { api } from "./api";

export const getSecurityEvents = async (filters = {}) => {
  const queryParams = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.append(key, value);
    }
  });

  const query = queryParams.toString();

  const endpoint = query
    ? `/events?${query}`
    : "/events";

  return api.get(endpoint);
};