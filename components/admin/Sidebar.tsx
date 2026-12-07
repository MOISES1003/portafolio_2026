"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    Building2,
    Cpu,
    ExternalLink,
    FolderKanban,
    LogOut,
    Menu,
    Users,
    X,
} from "lucide-react";
import { useLogout } from "@/features/auth/hooks";
import { useAuthStore } from "@/store/useAuthStore";

const links = [
    { name: "Dashboard", href: "/admin", icon: BarChart3, exact: true },
    { name: "Proyectos", href: "/admin/projects", icon: FolderKanban },
    { name: "Empresas", href: "/admin/companies", icon: Building2 },
    { name: "Tecnologías", href: "/admin/technology", icon: Cpu },
    { name: "Usuarios", href: "/admin/users", icon: Users },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { logoutSession } = useLogout();
    const user = useAuthStore((state) => state.user);
    const [mobileOpen, setMobileOpen] = useState(false);

    const navContent = (
        <>
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <div className="min-w-0">
                    <span className="block text-base font-bold tracking-wider text-white">
                        MSA ADMIN
                    </span>
                    {user && (
                        <span className="block text-xs text-zinc-400 truncate mt-0.5">
                            {user.name || user.email}
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="md:hidden text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Cerrar menú"
                >
                    <X size={20} />
                </button>
            </div>

            <nav className="flex-1 px-3 py-5 space-y-1">
                {links.map((link) => {
                    const Icon = link.icon;
                    const active = link.exact
                        ? pathname === link.href
                        : pathname.startsWith(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                                active
                                    ? "bg-zinc-800 text-cyan-400"
                                    : "text-zinc-400 hover:bg-zinc-800/70 hover:text-white"
                            }`}
                        >
                            <Icon size={18} />
                            {link.name}
                        </Link>
                    );
                })}

                <div className="pt-4 mt-4 border-t border-zinc-800">
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-zinc-400 hover:bg-zinc-800/70 hover:text-white transition"
                    >
                        <ExternalLink size={18} />
                        Ver Portafolio
                    </Link>
                </div>
            </nav>

            <div className="border-t border-zinc-800 p-3">
                <button
                    onClick={logoutSession}
                    className="w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-zinc-800 hover:text-red-300 transition cursor-pointer"
                >
                    <LogOut size={18} />
                    Cerrar sesión
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Barra superior móvil */}
            <div className="md:hidden fixed top-0 inset-x-0 z-30 h-14 bg-zinc-900 text-white px-4 flex items-center justify-between border-b border-zinc-800">
                <span className="font-bold tracking-wider text-sm">MSA ADMIN</span>
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    className="text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Abrir menú"
                >
                    <Menu size={22} />
                </button>
            </div>

            {/* Overlay móvil */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-black/60"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Drawer móvil */}
            <aside
                className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-zinc-900 text-white flex flex-col transition-transform duration-200 ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {navContent}
            </aside>

            {/* Sidebar desktop */}
            <aside className="hidden md:flex w-64 shrink-0 bg-zinc-900 text-white flex-col min-h-screen">
                {navContent}
            </aside>
        </>
    );
}
