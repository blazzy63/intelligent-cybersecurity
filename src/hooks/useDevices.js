import { useState, useEffect, useCallback } from "react";
import { getDevices } from "../services/deviceService";

const useDevices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getDevices();

      if (!response.success) {
        throw new Error(
          response.message || "Unable to retrieve devices."
        );
      }

      setDevices(
        Array.isArray(response.devices) ? response.devices : []
      );

    } catch (err) {
      setError(err.message || "Failed to load devices.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  return {
    devices,
    loading,
    error,
    refreshDevices: fetchDevices
  };
};

export default useDevices;