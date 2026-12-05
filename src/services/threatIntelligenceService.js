import { api } from "./api";

export const checkIPReputation = async (ipAddress) => {
    const response = await api.post(
        "/events/threat-intelligence/check",
        {
            ip_address: ipAddress
        }
    );

    return response?.data ?? response;
};

export const getIPReputationHistory = async () => {
    const response = await api.get(
        "/events/threat-intelligence"
    );

    return response?.data ?? response;
};