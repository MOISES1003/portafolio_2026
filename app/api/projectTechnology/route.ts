import { createProjectTechnology } from "@/features/projectTechnology";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils";
import { normalizeError } from "@/utils/erros";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const body = await req.json();
        const { projectId, technologies } = body;

        // Validación básica
        if (!projectId || !Array.isArray(technologies) || !technologies.length) {
            return errorResponse({
                status: 400,
                error: "projectId y technologies son obligatorios",
            });
        }

        await createProjectTechnology(Number(projectId), technologies.map(Number));

        return successResponse({
            data: null,
            message: "Relaciones creadas correctamente",
        });

    } catch (err: unknown) {
        const appError = normalizeError(err);
        return errorResponse({
            error: appError.message,
            detailError: appError.detail,
        });
    }
}