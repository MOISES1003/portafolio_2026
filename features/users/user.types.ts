import z from "zod";
import { createUserSchema, updateUserSchema } from "./schemas";

export interface IAdminUser {
    id: number;
    name: string;
    email: string;
    role: string;
    active: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

export interface UpdateUserPayload {
    id: number;
    data: UpdateUserFormData;
}
