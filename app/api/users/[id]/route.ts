import { NextRequest } from "next/server";
import { deleteUser, updateUser } from "@/features/users/services";
import { updateUserSchema } from "@/features/users/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function PUT(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { user: currentUser, error } = await requireAdminApiSession();
        if (error || !currentUser) return error!;

        const { id } = await context.params;
        const numericId = Number(id);
        if (isNaN(numericId)) {
            return errorResponse({ status: 400, error: "ID inválido" });
        }

        const body = await req.json();
        const parsed = updateUserSchema.safeParse(body);
        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const updated = await updateUser(numericId, parsed.data, currentUser.id);
        return successResponse({
            data: updated,
            message: "Usuario actualizado correctamente",
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al actualizar usuario";
        const status =
            message.includes("No puedes") ||
            message.includes("Debe quedar") ||
            message.includes("ya pertenece")
                ? 400
                : 500;
        const appError = normalizeError(err, message, status);
        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}

export async function DELETE(
    _req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { user: currentUser, error } = await requireAdminApiSession();
        if (error || !currentUser) return error!;

        const { id } = await context.params;
        const numericId = Number(id);
        if (isNaN(numericId)) {
            return errorResponse({ status: 400, error: "ID inválido" });
        }

        const deleted = await deleteUser(numericId, currentUser.id);
        return successResponse({
            data: deleted,
            message: "Usuario eliminado correctamente",
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al eliminar usuario";
        const status =
            message.includes("No puedes") || message.includes("Debe quedar") ? 400 : 500;
        const appError = normalizeError(err, message, status);
        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}
