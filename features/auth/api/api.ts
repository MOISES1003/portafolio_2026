import { ApiResponse } from "@/globalTypes";
import { IUser } from "../auth.type";
import { LoginData, SetupAdminData } from "@/features/login";

export async function loginApi(payload: LoginData): Promise<IUser> {
    const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const data: ApiResponse<IUser> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Credenciales inválidas");
    }

    return data.data;
}

export async function checkNeedsSetupApi(): Promise<boolean> {
    const res = await fetch("/api/auth/setup", { cache: "no-store" });
    const data: ApiResponse<{ needsSetup: boolean }> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        return false;
    }
    return data.data.needsSetup;
}

export async function setupAdminApi(payload: SetupAdminData): Promise<IUser> {
    const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const data: ApiResponse<IUser> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "No se pudo crear el administrador inicial");
    }

    return data.data;
}

export async function logoutApi(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
}
