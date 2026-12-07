import z from "zod";

export const createUserSchema = z.object({
    name: z.string().min(2, "El nombre es obligatorio"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    role: z.enum(["ADMIN", "EDITOR"]).default("ADMIN"),
    active: z.boolean().default(true),
});

export const updateUserSchema = z.object({
    name: z.string().min(2, "El nombre es obligatorio"),
    email: z.string().email("Email inválido"),
    password: z
        .string()
        .min(6, "La contraseña debe tener al menos 6 caracteres")
        .optional()
        .or(z.literal("")),
    role: z.enum(["ADMIN", "EDITOR"]).default("ADMIN"),
    active: z.boolean().default(true),
});
