import { api } from "./api";

export const incidentService = {
  // Retrieve all incidents
  getAll: () => api.get("/incidents"),

  // Retrieve one incident
  getById: (id) => api.get(`/incidents/${id}`),

  // Create a new incident
  create: (data) => api.post("/incidents", data),

  // Update an existing incident
  update: (id, data) => api.patch(`/incidents/${id}`, data),

  // Retrieve activity history for an incident
  getActivity: (id) => api.get(`/incidents/${id}/activity`),
};