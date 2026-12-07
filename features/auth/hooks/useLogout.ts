"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { logoutApi } from "../api";

interface UseLogoutResponse {
    logoutSession: () => Promise<void>;
}

export const useLogout = (): UseLogoutResponse => {
    const logoutStore = useAuthStore((state) => state.logout);

    const logoutSession = async () => {
        try {
            await logoutApi();
            logoutStore();
            window.location.href = "/login";
        } catch (err) {
            throw err;
        }
    };

    return { logoutSession };
};
