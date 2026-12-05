import { api } from "./api";

export const userService = {
  getAnalysts: () => api.get("/users/analysts"),
};