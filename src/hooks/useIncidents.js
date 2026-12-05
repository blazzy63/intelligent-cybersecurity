import { useCallback, useEffect, useState } from "react";
import { incidentService } from "../services/incidentService";

export function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await incidentService.getAll();

      setIncidents(response.incidents || []);

    } catch (err) {
      setError(err.message || "Unable to load incidents");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const updateIncident = async (id, updates) => {
    try {
      const response = await incidentService.update(id, updates);

      await fetchIncidents();

      return response;

    } catch (err) {
      setError(err.message || "Unable to update incident");
      throw err;
    }
  };

  const createIncident = async (incidentData) => {
    try {
      const response = await incidentService.create(incidentData);

      await fetchIncidents();

      return response;

    } catch (err) {
      setError(err.message || "Unable to create incident");
      throw err;
    }
  };

  return {
    incidents,
    loading,
    error,
    refreshIncidents: fetchIncidents,
    updateIncident,
    createIncident
  };
}