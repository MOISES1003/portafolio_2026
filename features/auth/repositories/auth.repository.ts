import prisma from "@/lib/prisma";
import { normalizeError } from "@/utils/erros";

export class AuthRepository {
    async findByEmail(email: string) {
        try {
            return await prisma.user.findUnique({
                where: { email: email.trim().toLowerCase() },
            });
        } catch (error) {
            throw normalizeError(error, "Error al consultar usuario");
        }
    }

    async countUsers() {
        try {
            return await prisma.user.count();
        } catch (error) {
            throw normalizeError(error, "Error al verificar usuarios");
        }
    }

    async createInitialAdmin(data: { name: string; email: string; passwordHash: string }) {
        try {
            return await prisma.user.create({
                data: {
                    name: data.name.trim(),
                    email: data.email.trim().toLowerCase(),
                    passwordHash: data.passwordHash,
                    role: "ADMIN",
                    active: true,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            });
        } catch (error) {
            throw normalizeError(error, "Error al crear el usuario administrador");
        }
    }
}
