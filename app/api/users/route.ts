import { NextRequest } from "next/server";
import { createUser, getUsers } from "@/features/users/services";
import { createUserSchema } from "@/features/users/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function GET() {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const data = await getUsers();
        return successResponse({
            data,
            message: "Usuarios obtenidos exitosamente",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al obtener usuarios");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}

export async function POST(req: NextRequest) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const body = await req.json();
        const parsed = createUserSchema.safeParse(body);
        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const user = await createUser(parsed.data);
        return successResponse({
            status: 201,
            data: user,
            message: "Usuario creado correctamente",
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al crear usuario";
        const status = message.includes("Ya existe") ? 409 : 500;
        const appError = normalizeError(err, message, status);
        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}
