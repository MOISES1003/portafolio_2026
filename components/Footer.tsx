"use client";

import Link from "next/link";
import { Lock } from "lucide-react";

export function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="relative z-10 border-t border-white/10 bg-header/80 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-secondary">
                <div className="flex items-center gap-3">
                    <span className="text-primary tracking-widest font-semibold">MSA COD 117</span>
                    <span className="text-white/20">|</span>
                    <span>© {year} Moisés Saucedo Ambicho</span>
                </div>

                <div className="flex items-center gap-6">
                    <Link href="/" className="hover:text-primary transition-colors">
                        Inicio
                    </Link>
                    <Link href="/experience" className="hover:text-primary transition-colors">
                        Experiencia
                    </Link>
                    <Link href="/contact" className="hover:text-primary transition-colors">
                        Contacto
                    </Link>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-1.5 text-secondary/70 hover:text-primary border border-white/10 hover:border-primary/40 px-2.5 py-1 rounded-md transition-all"
                        title="Acceso administrativo"
                    >
                        <Lock size={12} />
                        Admin
                    </Link>
                </div>
            </div>
        </footer>
    );
}
