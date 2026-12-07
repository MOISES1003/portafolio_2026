"use client";

import { useState } from "react";
import { toast } from "sonner";
import { LoginData, SetupAdminData, loginSchema, setupAdminSchema } from "../../login";
import { useAuthStore } from "@/store/useAuthStore";
import { loginApi, setupAdminApi } from "../api";

interface UseLoginResponse {
    login: (data: LoginData) => Promise<void>;
    setupAdmin: (data: SetupAdminData) => Promise<void>;
    loading: boolean;
}

export const useLogin = (): UseLoginResponse => {
    const setUser = useAuthStore((state) => state.setUser);
    const [loading, setLoading] = useState(false);

    const login = async (data: LoginData) => {
        try {
            loginSchema.parse(data);
            setLoading(true);

            const user = await loginApi(data);
            setUser(user);
            toast.success(`Bienvenido, ${user.name}`);
            window.location.replace("/admin");
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error al iniciar sesión";
            toast.error(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const setupAdmin = async (data: SetupAdminData) => {
        try {
            setupAdminSchema.parse(data);
            setLoading(true);

            const user = await setupAdminApi(data);
            setUser(user);
            toast.success("Administrador inicial creado");
            window.location.replace("/admin");
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error al registrar administrador";
            toast.error(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { login, setupAdmin, loading };
};
