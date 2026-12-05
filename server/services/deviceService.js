import { api } from "./api";

// Retrieve registered devices
export const getDevices = async () => {
  return await api.get("/devices");
};

// Register a new device
export const addDevice = async (deviceData) => {
  return await api.post("/devices", deviceData);
};

// Update device status
export const updateDeviceStatus = async (deviceId, status) => {
  return await api.patch(`/devices/${deviceId}/status`, {
    status
  });
};