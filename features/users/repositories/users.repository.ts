import prisma from "@/lib/prisma";
import { normalizeError } from "@/utils/erros";

const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    active: true,
    createdAt: true,
    updatedAt: true,
};

export class UsersRepository {
    async findAll() {
        try {
            return await prisma.user.findMany({
                orderBy: { createdAt: "desc" },
                select: userSelect,
            });
        } catch (error) {
            throw normalizeError(error, "Error al obtener usuarios");
        }
    }

    async findByEmail(email: string) {
        try {
            return await prisma.user.findUnique({
                where: { email: email.trim().toLowerCase() },
                select: userSelect,
            });
        } catch (error) {
            throw normalizeError(error, "Error al consultar usuario");
        }
    }

    async create(data: {
        name: string;
        email: string;
        passwordHash: string;
        role: string;
        active: boolean;
    }) {
        try {
            return await prisma.user.create({
                data: {
                    name: data.name.trim(),
                    email: data.email.trim().toLowerCase(),
                    passwordHash: data.passwordHash,
                    role: data.role,
                    active: data.active,
                },
                select: userSelect,
            });
        } catch (error) {
            throw normalizeError(error, "Error al crear usuario");
        }
    }

    async update(
        id: number,
        data: {
            name: string;
            email: string;
            passwordHash?: string;
            role: string;
            active: boolean;
        }
    ) {
        try {
            return await prisma.user.update({
                where: { id },
                data: {
                    name: data.name.trim(),
                    email: data.email.trim().toLowerCase(),
                    role: data.role,
                    active: data.active,
                    ...(data.passwordHash ? { passwordHash: data.passwordHash } : {}),
                },
                select: userSelect,
            });
        } catch (error) {
            throw normalizeError(error, "Error al actualizar usuario");
        }
    }

    async countActiveAdminsExcluding(excludeId: number) {
        try {
            return await prisma.user.count({
                where: {
                    id: { not: excludeId },
                    active: true,
                    role: "ADMIN",
                },
            });
        } catch (error) {
            throw normalizeError(error, "Error al validar administradores activos");
        }
    }

    async delete(id: number) {
        try {
            return await prisma.user.delete({
                where: { id },
                select: userSelect,
            });
        } catch (error) {
            throw normalizeError(error, "Error al eliminar usuario");
        }
    }
}
