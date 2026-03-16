// src/navigation/types.ts
export type RootStackParamList = {
    register: undefined; // maybe no farmerId yet
    login: undefined;    // no farmerId yet
    dashboard: { farmerId: number };
    scan: { farmerId: number };
    mwanedu: { farmerId: number };
    chatconversation: { farmerId: number };
    chathistory: { farmerId: number };
    carbon: { farmerId: number };
    profile: { farmerId: number };
};