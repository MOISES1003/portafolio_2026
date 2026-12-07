"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { recordPageViewApi } from "@/features/views/api";

const VISITOR_STORAGE_KEY = "msa_visitor_id";
const VISITED_PATHS_KEY = "msa_visited_paths";

function getTodayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function wasVisitedToday(path: string): boolean {
    try {
        const raw = localStorage.getItem(VISITED_PATHS_KEY);
        const visited = raw ? JSON.parse(raw) as Record<string, string[]> : {};
        const today = getTodayKey();
        return Array.isArray(visited[today]) && visited[today].includes(path);
    } catch {
        return false;
    }
}

function markVisitedToday(path: string): void {
    try {
        const raw = localStorage.getItem(VISITED_PATHS_KEY);
        const visited = raw ? JSON.parse(raw) as Record<string, string[]> : {};
        const today = getTodayKey();
        const paths = Array.isArray(visited[today]) ? visited[today] : [];
        visited[today] = Array.from(new Set([...paths, path]));

        for (const key of Object.keys(visited)) {
            if (key !== today) delete visited[key];
        }
        localStorage.setItem(VISITED_PATHS_KEY, JSON.stringify(visited));
    } catch {
        // El seguimiento puede fallar sin afectar la navegación.
    }
}

function getOrCreateVisitorId(): string {
    try {
        const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
        if (existing) return existing;

        const generated =
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                ? crypto.randomUUID()
                : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

        localStorage.setItem(VISITOR_STORAGE_KEY, generated);
        return generated;
    } catch {
        return `anon_${Date.now()}`;
    }
}

export function PageViewTracker() {
    const pathname = usePathname();
    const lastTrackedRef = useRef<{ path: string; timestamp: number } | null>(null);

    useEffect(() => {
        if (!pathname) return;
        if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return;
        if (wasVisitedToday(pathname)) return;

        const now = Date.now();
        if (
            lastTrackedRef.current &&
            lastTrackedRef.current.path === pathname &&
            now - lastTrackedRef.current.timestamp < 1500
        ) {
            return;
        }

        lastTrackedRef.current = { path: pathname, timestamp: now };
        markVisitedToday(pathname);

        const visitorId = getOrCreateVisitorId();
        const referrer = typeof document !== "undefined" ? document.referrer || null : null;

        recordPageViewApi({
            path: pathname,
            visitorId,
            referrer,
        }).catch(() => {
            // El seguimiento de vistas nunca debe interrumpir la navegación pública
        });
    }, [pathname]);

    return null;
}
