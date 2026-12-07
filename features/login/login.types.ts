import z from "zod";
import { loginSchema, setupAdminSchema } from "./schemas";

export type LoginData = z.infer<typeof loginSchema>;
export type SetupAdminData = z.infer<typeof setupAdminSchema>;
