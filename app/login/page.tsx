"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useFormik } from "formik";
import { Lock, ArrowLeft, ShieldCheck } from "lucide-react";
import { Input } from "@/components";
import { LoginData, SetupAdminData, loginSchema, setupAdminSchema, useLogin } from "@/features/login";
import { checkNeedsSetupApi } from "@/features/auth/api";
import { mapZodErrors } from "@/utils";

export default function LoginPage() {
    const { login, setupAdmin, loading } = useLogin();
    const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

    useEffect(() => {
        fetch("/api/auth/me", { cache: "no-store" })
            .then((res) => {
                if (res.ok) {
                    window.location.replace("/admin");
                }
            })
            .catch(() => undefined);
    }, []);

    useEffect(() => {
        let mounted = true;
        checkNeedsSetupApi()
            .then((res) => {
                if (mounted) setNeedsSetup(res);
            })
            .catch(() => {
                if (mounted) setNeedsSetup(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const loginFormik = useFormik<LoginData>({
        initialValues: {
            email: "",
            password: "",
        },
        validate: (values) => {
            const result = loginSchema.safeParse(values);
            if (result.success) return {};
            return mapZodErrors<LoginData>(result.error);
        },
        onSubmit: async (values) => {
            await login(values);
        },
    });

    const setupFormik = useFormik<SetupAdminData>({
        initialValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
        validate: (values) => {
            const result = setupAdminSchema.safeParse(values);
            if (result.success) return {};
            return mapZodErrors<SetupAdminData>(result.error);
        },
        onSubmit: async (values) => {
            await setupAdmin(values);
        },
    });

    return (
        <div className="bg-white text-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 p-8 flex flex-col gap-6">
            <div className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-zinc-900 text-cyan-400 flex items-center justify-center">
                    {needsSetup ? <ShieldCheck size={24} /> : <Lock size={22} />}
                </div>
                <h1 className="text-2xl font-bold tracking-tight">
                    {needsSetup ? "Crear Administrador Inicial" : "Panel Administrativo"}
                </h1>
                <p className="text-sm text-zinc-500">
                    {needsSetup
                        ? "No hay usuarios registrados. Crea tu cuenta principal para acceder al panel."
                        : "Inicia sesión para gestionar proyectos, empresas, tecnologías y vistas."}
                </p>
            </div>

            {needsSetup === null ? (
                <div className="py-8 text-center text-sm text-zinc-500">
                    Verificando estado del sistema...
                </div>
            ) : needsSetup ? (
                <form onSubmit={setupFormik.handleSubmit} className="flex flex-col gap-4">
                    <Input
                        label="Nombre"
                        type="text"
                        name="name"
                        placeholder="Moisés Saucedo"
                        value={setupFormik.values.name}
                        onChange={setupFormik.handleChange}
                        onBlur={setupFormik.handleBlur}
                        error={setupFormik.errors.name}
                        touched={setupFormik.touched.name}
                    />
                    <Input
                        label="Email"
                        type="email"
                        name="email"
                        placeholder="admin@ejemplo.com"
                        value={setupFormik.values.email}
                        onChange={setupFormik.handleChange}
                        onBlur={setupFormik.handleBlur}
                        error={setupFormik.errors.email}
                        touched={setupFormik.touched.email}
                    />
                    <Input
                        label="Contraseña"
                        type="password"
                        name="password"
                        placeholder="Mínimo 6 caracteres"
                        value={setupFormik.values.password}
                        onChange={setupFormik.handleChange}
                        onBlur={setupFormik.handleBlur}
                        error={setupFormik.errors.password}
                        touched={setupFormik.touched.password}
                    />
                    <Input
                        label="Confirmar contraseña"
                        type="password"
                        name="confirmPassword"
                        placeholder="Repite la contraseña"
                        value={setupFormik.values.confirmPassword}
                        onChange={setupFormik.handleChange}
                        onBlur={setupFormik.handleBlur}
                        error={setupFormik.errors.confirmPassword}
                        touched={setupFormik.touched.confirmPassword}
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-2.5 px-4 rounded-lg transition cursor-pointer disabled:opacity-50"
                    >
                        {loading ? "Creando cuenta..." : "Crear administrador y entrar"}
                    </button>
                </form>
            ) : (
                <form onSubmit={loginFormik.handleSubmit} className="flex flex-col gap-4">
                    <Input
                        label="Email"
                        type="email"
                        name="email"
                        placeholder="correo@ejemplo.com"
                        value={loginFormik.values.email}
                        onChange={loginFormik.handleChange}
                        onBlur={loginFormik.handleBlur}
                        error={loginFormik.errors.email}
                        touched={loginFormik.touched.email}
                    />
                    <Input
                        label="Contraseña"
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        value={loginFormik.values.password}
                        onChange={loginFormik.handleChange}
                        onBlur={loginFormik.handleBlur}
                        error={loginFormik.errors.password}
                        touched={loginFormik.touched.password}
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-2.5 px-4 rounded-lg transition cursor-pointer disabled:opacity-50"
                    >
                        {loading ? "Ingresando..." : "Ingresar"}
                    </button>
                </form>
            )}

            <div className="pt-2 border-t border-zinc-100 flex justify-center">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition"
                >
                    <ArrowLeft size={14} />
                    Volver al portafolio
                </Link>
            </div>
        </div>
    );
}
