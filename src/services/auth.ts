
// src/services/auth.ts

import { api } from "./api";

export type County = {
    id: number;
    name: string;
};

export type SubCounty = {
    id: number;
    name: string;
    county_id: number;
};

export type RegisterPayload = {
    first_name: string;
    middle_name?: string;
    surname: string;
    username: string;
    password: string;
    sex_id: number;
    dob: string;
    national_id: string;
    phone_number: string;
    county_id: number;
    subcounty_id: number;
    tenant_serial_code: string;
    farm_size?: number;
};

/* ---------------- LOGIN TYPES ---------------- */

export type LoginPayload = {
    username: string;
    password: string;
};

export type LoginResponse = {
    success: boolean;
    message: string;
    farmer_id?: number;
    first_name?: string;
    surname?: string;
};

/* ---------------- AUTH SERVICE ---------------- */

let currentFarmerId: number | null = null;
let currentFarmerName: string | null = null;

export const AuthService = {

    /* -------- LOCATION -------- */

    async getCounties(): Promise<County[]> {
        return api.get("/farmer/counties");
    },

    async getSubCounties(countyId: number): Promise<SubCounty[]> {
        return api.get(`/farmer/subcounties/${countyId}`);
    },

    /* -------- REGISTER -------- */

    async registerFarmer(payload: RegisterPayload) {
        return api.post("/farmer/register", payload);
    },

    /* -------- LOGIN -------- */

    async loginFarmer(payload: LoginPayload): Promise<LoginResponse> {

        try {

            const response = await api.post<LoginResponse>("/auth/login", payload);

            if (response?.farmer_id) {

                currentFarmerId = response.farmer_id;

                currentFarmerName =
                    `${response.first_name ?? ""} ${response.surname ?? ""}`.trim() || null;

            }

            return response;

        } catch (error) {

            return {
                success: false,
                message: "Login failed"
            };

        }
    },

    /* -------- GET FARMER -------- */

    async getFarmerById(farmerId: number): Promise<LoginResponse> {
        return api.get(`/auth/farmer/${farmerId}`);
    },

    /* -------- SESSION HELPERS -------- */

    getCurrentFarmerId(): number | null {
        return currentFarmerId;
    },

    getCurrentFarmerName(): string | null {
        return currentFarmerName;
    },

    logout() {
        currentFarmerId = null;
        currentFarmerName = null;
    },

    /* -------- NEW: GET TENANTS -------- */
    getTenants: async (): Promise<{ id: number; company_name: string; serial_code: string }[]> => {
        return api.get("/farmer/tenants");
    },
};

/* ------------- SIMPLE EXPORT HELPERS ------------- */
/* This lets your LoginScreen import loginFarmer directly */

export const loginFarmer = AuthService.loginFarmer;