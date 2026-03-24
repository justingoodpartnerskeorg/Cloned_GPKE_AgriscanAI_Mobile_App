// src/services/api.ts

export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://62.12.113.25";

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

/**
 * Core request function with detailed logging for debugging
 */
async function request<T>(url: string, options?: RequestInit): Promise<T> {
    try {
        console.log("[API REQUEST] URL:", `${API_BASE_URL}${url}`);
        console.log("[API REQUEST] Options:", options);

        const response = await fetch(`${API_BASE_URL}${url}`, {
            headers: {
                "Content-Type": "application/json",
                ...(options?.headers || {}),
            },
            ...options,
        });

        const text = await response.text();
        console.log("[API RESPONSE] Status:", response.status);
        console.log("[API RESPONSE] Raw text:", text);

        let data: any = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch (parseErr) {
            console.error("[API RESPONSE] Failed to parse JSON:", parseErr);
        }

        if (!response.ok) {
            console.error("[API ERROR] Response not OK:", data?.detail || text || "Unknown error");
            throw new ApiError(data?.detail || "Request failed", response.status);
        }

        console.log("[API RESPONSE] Parsed data:", data);
        return data;
    } catch (err) {
        console.error("[API ERROR] Request failed for URL:", url, "Error:", err);
        throw err;
    }
}

export const api = {
    get: async <T>(url: string) => {
        console.log("[API GET] URL:", url);
        return request<T>(url);
    },

    post: async <T>(url: string, body: unknown) => {
        console.log("[API POST] URL:", url);
        console.log("[API POST] Body:", body);
        return request<T>(url, {
            method: "POST",
            body: JSON.stringify(body),
        });
    },
};