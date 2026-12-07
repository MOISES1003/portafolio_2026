import { ApiResponse } from "@/globalTypes";
import { CreatePageViewInput, ViewsDashboardData } from "../views.types";

export async function recordPageViewApi(payload: CreatePageViewInput): Promise<void> {
    await fetch("/api/views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
    });
}

export async function fetchViewsDashboard(params: {
    from: string;
    to: string;
    tzOffset: number;
}): Promise<ViewsDashboardData> {
    const query = new URLSearchParams({
        from: params.from,
        to: params.to,
        tzOffset: String(params.tzOffset),
    });

    const res = await fetch(`/api/views?${query.toString()}`, {
        cache: "no-store",
    });

    const data: ApiResponse<ViewsDashboardData> = await res.json();
    if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Error al obtener métricas de vistas");
    }

    return data.data;
}
