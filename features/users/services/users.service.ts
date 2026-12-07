import { hashPassword } from "@/lib/auth/password";
import { UsersRepository } from "../repositories";
import { CreateUserFormData, UpdateUserFormData } from "../user.types";

const repository = new UsersRepository();

export async function getUsers() {
    return repository.findAll();
}

export async function createUser(data: CreateUserFormData) {
    const existing = await repository.findByEmail(data.email);
    if (existing) {
        throw new Error("Ya existe un usuario con ese email");
    }

    return repository.create({
        name: data.name,
        email: data.email,
        passwordHash: hashPassword(data.password),
        role: data.role,
        active: data.active,
    });
}

export async function updateUser(id: number, data: UpdateUserFormData, currentUserId: number) {
    const existing = await repository.findByEmail(data.email);
    if (existing && existing.id !== id) {
        throw new Error("Ese email ya pertenece a otro usuario");
    }

    if (id === currentUserId && !data.active) {
        throw new Error("No puedes desactivar tu propio usuario");
    }

    if (!data.active || data.role !== "ADMIN") {
        const otherAdmins = await repository.countActiveAdminsExcluding(id);
        if (otherAdmins === 0) {
            throw new Error("Debe quedar al menos un administrador activo");
        }
    }

    return repository.update(id, {
        name: data.name,
        email: data.email,
        role: data.role,
        active: data.active,
        passwordHash: data.password && data.password.trim() ? hashPassword(data.password) : undefined,
    });
}

export async function deleteUser(id: number, currentUserId: number) {
    if (id === currentUserId) {
        throw new Error("No puedes eliminar tu propio usuario en sesión");
    }

    const otherAdmins = await repository.countActiveAdminsExcluding(id);
    if (otherAdmins === 0) {
        throw new Error("Debe quedar al menos un administrador activo");
    }

    return repository.delete(id);
}
