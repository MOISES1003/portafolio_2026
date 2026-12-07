import { createTechnology, getTechnologies } from "@/features/technology/services";
import { technologySchema } from "@/features/technology/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils";
import { normalizeError } from "@/utils/erros";
import { NextRequest } from "next/server";

export async function GET() {
    try {
        const data = await getTechnologies();
        return successResponse({
            data,
            message: "Tecnologías obtenidas exitosamente",
        });
    } catch (error) {
        const appError = normalizeError(error);
        return errorResponse({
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
        const parsed = technologySchema.safeParse(body);
        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const technology = await createTechnology(parsed.data);
        return successResponse({
            data: technology,
            message: "Tecnología creada exitosamente",
        });
    } catch (error) {
        const appError = normalizeError(error);
        return errorResponse({
            error: appError.message,
            detailError: appError.detail,
        });
    }
}