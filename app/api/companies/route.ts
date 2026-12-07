import { createCompany, getCompanies } from "@/features/companies/services";
import { companySchema } from "@/features/companies/schemas";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils";
import { normalizeError } from "@/utils/erros";
import { NextRequest } from "next/server";

export async function GET() {
    try {
        const data = await getCompanies();
        return successResponse({
            data,
            message: "Empresas obtenidas exitosamente",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err);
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
        const parsed = companySchema.safeParse(body);
        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const company = await createCompany(parsed.data);
        return successResponse({
            data: company,
            message: "Company created successfully",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err);
        return errorResponse({
            error: appError.message,
            detailError: appError.detail,
        });
    }
}