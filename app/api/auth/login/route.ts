import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/features/login/schemas";
import { loginWithCredentials } from "@/features/auth";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS, signSessionToken } from "@/lib/auth/session";
import { errorResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = loginSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse({
                status: 400,
                error: parsed.error.issues[0]?.message || "Datos inválidos",
            });
        }

        const user = await loginWithCredentials(parsed.data);

        const token = await signSessionToken({
            userId: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        });

        const response = NextResponse.json(
            {
                success: true,
                message: "Sesión iniciada correctamente",
                data: user,
            },
            { status: 200 }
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
        const message = err instanceof Error ? err.message : "Error al iniciar sesión";
        const status =
            message === "Credenciales inválidas"
                ? 401
                : message.includes("administradores")
                    ? 403
                    : 500;
        const appError = normalizeError(err, message, status);

        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}
