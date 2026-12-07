import { updatedCompany } from "@/features/companies/services";
import { companySchema } from "@/features/companies/schemas";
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
        const parsed = companySchema.safeParse(body);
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

        const company = await updatedCompany(numericId, parsed.data);

        return successResponse({
            data: company,
            message: "Company updated successfully",
        });

    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al actualizar la empresa");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}
