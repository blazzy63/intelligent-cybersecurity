import { useState, useEffect, useCallback } from "react";
import { getSecurityEvents } from "../services/eventService";

const useSecurityEvents = (filters = {}) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filtersKey = JSON.stringify(filters);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const currentFilters = JSON.parse(filtersKey);

      const response = await getSecurityEvents(currentFilters);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to retrieve security events."
        );
      }

      setEvents(
        Array.isArray(response.events) ? response.events : []
      );

    } catch (err) {
      setError(
        err.message || "Failed to load security events."
      );
    } finally {
      setLoading(false);
    }
  }, [filtersKey]);

  useEffect(() => {
    fetchEvents();

    // Refresh security events every 30 seconds.
    const intervalId = setInterval(fetchEvents, 30000);

    return () => clearInterval(intervalId);
  }, [fetchEvents]);

  return {
    events,
    loading,
    error,
    refreshEvents: fetchEvents
  };
};

export default useSecurityEvents;