const API_HOST = "alerta-domestico-api-production.up.railway.app";
export const API_URL = `https://${API_HOST}`;

export interface Device {
    id: string;
    macAddress: string;
    locationName: string;
}

export interface Member {
    id: string;
    name: string;
    priorityOrder: number;
}

export interface Unit {
    id: string;
    name: string;
    inviteCode: string;
    escalationSeconds: number;
    devices: Device[];
    members: Member[];
}

export interface AlertEvent {
    id: string;
    deviceMac: string;
    deviceLocation: string;
    triggeredAt: string;
    acknowledgedBy?: string;
    status: string;
    currentEscalationStep: number;
}
