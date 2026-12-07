import { NextRequest, NextResponse } from "next/server";
import { setupAdminSchema } from "@/features/login/schemas";
import { needsInitialSetup, setupInitialAdmin } from "@/features/auth";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS, signSessionToken } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function GET() {
    try {
        const needsSetup = await needsInitialSetup();
        return successResponse({
            data: { needsSetup },
            message: "Estado de configuración inicial",
        });
    } catch (err: unknown) {
        const appError = normalizeError(err, "Error al verificar configuración inicial");
        return errorResponse({
            status: 500,
            error: appError.message,
            detailError: appError.detail,
        });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = setupAdminSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const user = await setupInitialAdmin(parsed.data);

        const token = await signSessionToken({
            userId: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        });

        const response = NextResponse.json(
            {
                success: true,
                message: "Administrador inicial creado correctamente",
                data: user,
            },
            { status: 201 }
        );

        response.cookies.set(SESSION_COOKIE_NAME, token, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            secure: process.env.NODE_ENV === "production",
            maxAge: SESSION_MAX_AGE_SECONDS,
        });

        return response;
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al crear administrador inicial";
        const status = message.includes("Ya existe") ? 409 : 500;
        const appError = normalizeError(err, message, status);

        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}
