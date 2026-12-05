import { api } from "./api";

export const getDevices = async () => {
  return await api.get("/devices");
};

export const addDevice = async (deviceData) => {
  return await api.post("/devices", deviceData);
};

export const updateDeviceStatus = async (deviceId, status) => {
  return await api.patch(`/devices/${deviceId}/status`, {
    status
  });
};