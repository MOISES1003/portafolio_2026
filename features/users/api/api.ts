import { ApiResponse } from "@/globalTypes";
import { CreateUserFormData, IAdminUser, UpdateUserFormData } from "../user.types";

export async function fetchUsers(): Promise<IAdminUser[]> {
    const res = await fetch("/api/users", { cache: "no-store" });
    const data: ApiResponse<IAdminUser[]> = await res.json();
    if (!res.ok || !data.success) {
        throw new Error(data.error || "Error al obtener usuarios");
    }
    return data.data || [];
}

export async function insertUserApi(payload: CreateUserFormData): Promise<IAdminUser> {
    const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data: ApiResponse<IAdminUser> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Error al crear usuario");
    }
    return data.data;
}

export async function updateUserApi(id: number, payload: UpdateUserFormData): Promise<IAdminUser> {
    const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data: ApiResponse<IAdminUser> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Error al actualizar usuario");
    }
    return data.data;
}

export async function deleteUserApi(id: number): Promise<IAdminUser> {
    const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse<IAdminUser> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Error al eliminar usuario");
    }
    return data.data;
}
