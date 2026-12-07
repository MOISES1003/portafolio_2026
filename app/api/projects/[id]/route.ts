import { deleteProject, updatedProject } from "@/features/projects/services";
import { projectSchema } from "@/features/projects/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";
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
        const parsed = projectSchema.safeParse(body);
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

        const project = await updatedProject(numericId, parsed.data);

        return successResponse({
            data: project,
            message: "Project updated successfully",
        });
        
    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al actualizar el proyecto");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}

export async function DELETE(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const { id } = await context.params;
        const numericId = Number(id);

        if (isNaN(numericId)) {
            return errorResponse({ status: 400, error: "ID inválido" });
        }

        const project = await deleteProject(numericId);

        return successResponse({
            data: project,
            message: "Project deleted successfully",
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al eliminar el proyecto";
        const status = message === "Proyecto no encontrado" ? 404 : 500;
        const appError = normalizeError(err, message, status);
        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}