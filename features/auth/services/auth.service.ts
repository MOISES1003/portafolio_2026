import { LoginData, SetupAdminData } from "@/features/login";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { AuthRepository } from "../repositories/auth.repository";
import { IUser } from "../auth.type";

const repository = new AuthRepository();

export async function loginWithCredentials({ email, password }: LoginData): Promise<IUser> {
    const user = await repository.findByEmail(email);

    if (!user || !user.active) {
        throw new Error("Credenciales inválidas");
    }

    if (user.role !== "ADMIN") {
        throw new Error("Solo los administradores pueden ingresar al panel");
    }

    const isValid = verifyPassword(password, user.passwordHash);
    if (!isValid) {
        throw new Error("Credenciales inválidas");
    }

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

export async function needsInitialSetup(): Promise<boolean> {
    const total = await repository.countUsers();
    return total === 0;
}

export async function setupInitialAdmin(data: SetupAdminData): Promise<IUser> {
    const total = await repository.countUsers();
    if (total > 0) {
        throw new Error("Ya existe al menos un usuario registrado");
    }

    const passwordHash = hashPassword(data.password);
    return repository.createInitialAdmin({
        name: data.name,
        email: data.email,
        passwordHash,
    });
}
