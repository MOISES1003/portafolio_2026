import { updateTechnology } from "@/features/technology/services";
import { technologySchema } from "@/features/technology/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils";
import { normalizeError } from "@/utils/erros";
import { NextRequest } from "next/server";

export async function PUT(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const body = await req.json();
        const parsed = technologySchema.safeParse(body);
        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const { id } = await context.params;
        const numericId = Number(id);
        if (isNaN(numericId)) {
            return errorResponse({ status: 400, error: "ID inválido" });
        }
        const technology = await updateTechnology(numericId, parsed.data);
        return successResponse({
            data: technology,
            message: "Tecnología actualizada exitosamente",
        });
    } catch (error) {
        const appError = normalizeError(error);
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}