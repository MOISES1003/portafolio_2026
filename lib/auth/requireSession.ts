import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./session";
import { errorResponse } from "@/utils/apiResponse";

export interface AuthenticatedUser {
    id: number;
    name: string;
    email: string;
    role: string;
}

export async function getServerSession(): Promise<AuthenticatedUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = await verifySessionToken(token);

    if (!payload) return null;

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            active: true,
        },
    });

    if (!user || !user.active) return null;

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

export async function requireSession() {
    const user = await getServerSession();
    if (!user || user.role !== "ADMIN") {
        redirect("/login");
    }
    return { user };
}

export async function requireApiSession() {
    const user = await getServerSession();
    if (!user) {
        return {
            user: null,
            error: errorResponse({
                status: 401,
                error: "No autorizado. Inicia sesión para continuar.",
            }),
        };
    }

    return { user, error: null };
}

export async function requireAdminSession() {
    const user = await getServerSession();
    if (!user || user.role !== "ADMIN") {
        redirect("/login");
    }
    return { user };
}

export async function requireAdminApiSession() {
    const user = await getServerSession();
    if (!user) {
        return {
            user: null,
            error: errorResponse({
                status: 401,
                error: "No autorizado. Inicia sesión con una cuenta administradora.",
            }),
        };
    }

    if (user.role !== "ADMIN") {
        return {
            user: null,
            error: errorResponse({
                status: 403,
                error: "No tienes permisos para realizar esta acción.",
            }),
        };
    }

    return { user, error: null };
}
