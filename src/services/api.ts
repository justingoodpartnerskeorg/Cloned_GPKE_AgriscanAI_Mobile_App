// src/services/api.ts

export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://164.92.206.164:5020";

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options?.headers || {}),
        },
        ...options,
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        throw new ApiError(data?.detail || "Request failed", response.status);
    }

    return data;
}

export const api = {
    get: <T>(url: string) => request<T>(url),

    post: <T>(url: string, body: unknown) =>
        request<T>(url, {
            method: "POST",
            body: JSON.stringify(body),
        }),
};