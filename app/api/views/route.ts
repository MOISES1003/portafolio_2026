import { NextRequest } from "next/server";
import { getViewsDashboard, recordPageView } from "@/features/views/services";
import { createPageViewSchema, viewsQuerySchema } from "@/features/views/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = createPageViewSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos de vista inválidos",
            });
        }

        const userAgent = req.headers.get("user-agent");
        const result = await recordPageView(parsed.data, userAgent);

        return successResponse({
            status: 201,
            data: result,
            message: "Vista registrada",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al registrar vista");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}

export async function GET(req: NextRequest) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const { searchParams } = new URL(req.url);
        const parsed = viewsQuerySchema.safeParse({
            from: searchParams.get("from") || undefined,
            to: searchParams.get("to") || undefined,
            tzOffset: searchParams.get("tzOffset") || undefined,
        });

        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: "Parámetros de rango de fechas inválidos (usa YYYY-MM-DD)",
            });
        }

        const dashboard = await getViewsDashboard(parsed.data);

        return successResponse({
            data: dashboard,
            message: "Estadísticas de vistas obtenidas correctamente",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al obtener estadísticas de vistas");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}
