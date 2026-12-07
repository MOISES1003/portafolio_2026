"use client";

import { useFormik } from "formik";
import { Input } from "@/components";
import { mapZodErrors } from "@/utils";
import { createUserSchema, updateUserSchema } from "../schemas";
import { CreateUserFormData, UpdateUserFormData } from "../user.types";

interface UserFormProps {
    idForm: string;
    isEdit: boolean;
    initialValues: UpdateUserFormData;
    onSubmitUser: (values: CreateUserFormData | UpdateUserFormData) => Promise<void> | void;
}

export default function UserForm({
    idForm,
    isEdit,
    initialValues,
    onSubmitUser,
}: UserFormProps) {
    const formik = useFormik<UpdateUserFormData>({
        initialValues,
        enableReinitialize: true,
        validate: (values) => {
            const schema = isEdit ? updateUserSchema : createUserSchema;
            const result = schema.safeParse(values);
            if (result.success) return {};
            return mapZodErrors<UpdateUserFormData>(result.error);
        },
        onSubmit: async (values) => {
            await onSubmitUser(values);
        },
    });

    return (
        <form id={idForm} onSubmit={formik.handleSubmit} className="flex flex-col gap-4 text-zinc-900">
            <Input
                label="Nombre"
                name="name"
                placeholder="Nombre completo"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.name}
                touched={formik.touched.name}
            />

            <Input
                label="Email"
                type="email"
                name="email"
                placeholder="usuario@ejemplo.com"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.email}
                touched={formik.touched.email}
            />

            <Input
                label={isEdit ? "Nueva contraseña (opcional)" : "Contraseña"}
                type="password"
                name="password"
                placeholder={isEdit ? "Déjalo vacío para mantener la actual" : "Mínimo 6 caracteres"}
                value={formik.values.password ?? ""}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.password}
                touched={formik.touched.password}
            />

            <label className="flex flex-col gap-1 text-sm text-gray-500">
                Rol
                <select
                    name="role"
                    value={formik.values.role}
                    onChange={formik.handleChange}
                    className="w-full appearance-auto cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-zinc-900"
                >
                    <option value="ADMIN">ADMIN</option>
                    <option value="EDITOR">EDITOR</option>
                </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                    type="checkbox"
                    name="active"
                    checked={formik.values.active}
                    onChange={formik.handleChange}
                />
                Usuario activo
            </label>
        </form>
    );
}
