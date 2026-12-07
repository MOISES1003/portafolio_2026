"use client";

import { useMemo, useState } from "react";
import {
    Activity,
    Building2,
    CalendarRange,
    Cpu,
    Eye,
    FolderKanban,
    RefreshCw,
    TrendingUp,
    Users,
} from "lucide-react";
import ContentPage from "@/components/admin/ContentPage";
import TitlePage from "@/components/admin/TitlePage";
import { useQueryViews } from "@/features/views/hooks";
import { useQueryTechnology } from "@/features/technology/hooks";
import { useCompaniesStore, useProjectStore } from "@/store";

interface ViewsDashboardProps {
    userName: string;
}

function formatDateInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getPresetRange(days: number): { from: string; to: string } {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    return { from: formatDateInput(start), to: formatDateInput(end) };
}

function getMonthRange(): { from: string; to: string } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: formatDateInput(start), to: formatDateInput(now) };
}

export function ViewsDashboard({ userName }: ViewsDashboardProps) {
    const initial = useMemo(() => getPresetRange(30), []);
    const [from, setFrom] = useState(initial.from);
    const [to, setTo] = useState(initial.to);

    const { viewsData, isLoading, isFetching, refetch } = useQueryViews(from, to);
    const { projects } = useProjectStore();
    const { companies } = useCompaniesStore();
    const { technologyData } = useQueryTechnology();

    const maxDailyViews = useMemo(() => {
        if (!viewsData?.byDay.length) return 1;
        return Math.max(...viewsData.byDay.map((d) => d.views), 1);
    }, [viewsData]);

    const applyPreset = (range: { from: string; to: string }) => {
        setFrom(range.from);
        setTo(range.to);
    };

    const summary = viewsData?.summary;

    return (
        <ContentPage>
            <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <TitlePage title={`Dashboard — Bienvenido, ${userName}`} />
            </div>

            {/* Filtro por rango de fechas */}
            <div className="w-full bg-white border border-zinc-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                    <CalendarRange size={18} className="text-cyan-600" />
                    <span>Rango de fechas</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => applyPreset(getPresetRange(1))}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 hover:bg-zinc-100 transition cursor-pointer"
                    >
                        Hoy
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset(getPresetRange(7))}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 hover:bg-zinc-100 transition cursor-pointer"
                    >
                        Últimos 7 días
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset(getPresetRange(30))}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 hover:bg-zinc-100 transition cursor-pointer"
                    >
                        Últimos 30 días
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset(getMonthRange())}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 hover:bg-zinc-100 transition cursor-pointer"
                    >
                        Este mes
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-zinc-500">
                        Desde
                        <input
                            type="date"
                            value={from}
                            max={to}
                            onChange={(e) => setFrom(e.target.value)}
                            className="border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 bg-white"
                        />
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-zinc-500">
                        Hasta
                        <input
                            type="date"
                            value={to}
                            min={from}
                            onChange={(e) => setTo(e.target.value)}
                            className="border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 bg-white"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
                        Actualizar
                    </button>
                </div>
            </div>

            {/* Tarjetas KPI */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
                    <div className="flex items-center justify-between text-zinc-500 text-xs font-medium uppercase tracking-wider">
                        <span>Vistas en el rango</span>
                        <Eye size={18} className="text-cyan-600" />
                    </div>
                    <p className="text-3xl font-bold text-zinc-900">
                        {isLoading ? "—" : summary?.totalViews ?? 0}
                    </p>
                    <span className="text-xs text-zinc-500">
                        Histórico total: {summary?.allTimeViews ?? 0}
                    </span>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
                    <div className="flex items-center justify-between text-zinc-500 text-xs font-medium uppercase tracking-wider">
                        <span>Visitantes únicos</span>
                        <Users size={18} className="text-emerald-600" />
                    </div>
                    <p className="text-3xl font-bold text-zinc-900">
                        {isLoading ? "—" : summary?.uniqueVisitors ?? 0}
                    </p>
                    <span className="text-xs text-zinc-500">
                        Promedio diario: {summary?.averagePerDay ?? 0} vistas/día
                    </span>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
                    <div className="flex items-center justify-between text-zinc-500 text-xs font-medium uppercase tracking-wider">
                        <span>Actividad reciente</span>
                        <Activity size={18} className="text-blue-600" />
                    </div>
                    <p className="text-3xl font-bold text-zinc-900">
                        {isLoading ? "—" : summary?.todayViews ?? 0}{" "}
                        <span className="text-sm font-normal text-zinc-500">hoy</span>
                    </p>
                    <span className="text-xs text-zinc-500">
                        Últimos 7 días: {summary?.last7DaysViews ?? 0} · 30 días: {summary?.last30DaysViews ?? 0}
                    </span>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
                    <div className="flex items-center justify-between text-zinc-500 text-xs font-medium uppercase tracking-wider">
                        <span>Portafolio activo</span>
                        <TrendingUp size={18} className="text-indigo-600" />
                    </div>
                    <div className="flex items-center gap-4 pt-1 text-sm text-zinc-800 font-semibold">
                        <span className="inline-flex items-center gap-1" title="Proyectos">
                            <FolderKanban size={15} className="text-indigo-500" />
                            {projects.length}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Empresas">
                            <Building2 size={15} className="text-cyan-600" />
                            {companies.length}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Tecnologías">
                            <Cpu size={15} className="text-emerald-600" />
                            {technologyData.length}
                        </span>
                    </div>
                    <span className="text-xs text-zinc-500 truncate">
                        Ruta más vista: {summary?.topPath || "Sin datos aún"}
                    </span>
                </div>
            </div>

            {/* Gráfico por día y tabla por ruta */}
            <div className="w-full grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2 bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h2 className="text-base font-semibold text-zinc-900">
                                Ingresos al portafolio por día
                            </h2>
                            <p className="text-xs text-zinc-500">
                                Del {from} al {to}
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-zinc-600">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500 inline-block" />
                                Vistas totales
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                                Visitantes únicos
                            </span>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="h-64 flex items-center justify-center text-sm text-zinc-400">
                            Cargando estadísticas...
                        </div>
                    ) : !viewsData?.byDay.length ? (
                        <div className="h-64 flex items-center justify-center text-sm text-zinc-400">
                            No hay datos para el rango seleccionado.
                        </div>
                    ) : (
                        <div className="w-full overflow-x-auto">
                            <div className="min-w-[460px] h-64 flex items-end gap-1.5 pt-6 pb-2 border-b border-zinc-200">
                                {viewsData.byDay.map((day) => {
                                    const totalHeight = Math.max(
                                        Math.round((day.views / maxDailyViews) * 100),
                                        day.views > 0 ? 6 : 2
                                    );
                                    const uniqueHeight = Math.max(
                                        Math.round((day.uniqueVisitors / maxDailyViews) * 100),
                                        day.uniqueVisitors > 0 ? 6 : 0
                                    );

                                    return (
                                        <div
                                            key={day.date}
                                            className="flex-1 min-w-[14px] h-full flex flex-col items-center justify-end group relative"
                                        >
                                            {/* Tooltip */}
                                            <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-2 z-10 bg-zinc-900 text-white text-[11px] rounded-md px-2 py-1 whitespace-nowrap shadow-lg">
                                                <div className="font-semibold">{day.date}</div>
                                                <div>{day.views} vistas · {day.uniqueVisitors} únicos</div>
                                            </div>

                                            <div className="w-full max-w-[26px] h-full flex items-end justify-center gap-0.5">
                                                <div
                                                    className="flex-1 bg-cyan-500/85 hover:bg-cyan-600 rounded-t transition-all"
                                                    style={{ height: `${totalHeight}%` }}
                                                />
                                                {day.uniqueVisitors > 0 && (
                                                    <div
                                                        className="flex-1 bg-emerald-500/85 hover:bg-emerald-600 rounded-t transition-all"
                                                        style={{ height: `${uniqueHeight}%` }}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="min-w-[460px] flex justify-between text-[10px] text-zinc-400 pt-2">
                                <span>{viewsData.byDay[0]?.date}</span>
                                {viewsData.byDay.length > 2 && (
                                    <span>
                                        {viewsData.byDay[Math.floor(viewsData.byDay.length / 2)]?.date}
                                    </span>
                                )}
                                <span>{viewsData.byDay[viewsData.byDay.length - 1]?.date}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Desglose por ruta */}
                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs flex flex-col gap-4">
                    <div>
                        <h2 className="text-base font-semibold text-zinc-900">
                            Vistas por página
                        </h2>
                        <p className="text-xs text-zinc-500">
                            Secciones públicas más visitadas
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="py-12 text-center text-sm text-zinc-400">Cargando...</div>
                    ) : !viewsData?.byPath.length ? (
                        <div className="py-12 text-center text-sm text-zinc-400">
                            Aún no se han registrado visitas en este rango.
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {viewsData.byPath.map((item) => {
                                const pct = summary?.totalViews
                                    ? Math.round((item.views / summary.totalViews) * 100)
                                    : 0;
                                return (
                                    <div key={item.path} className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-mono font-medium text-zinc-800">
                                                {item.path}
                                            </span>
                                            <span className="text-zinc-500">
                                                {item.views} vistas ({item.uniqueVisitors} únicos)
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-cyan-500 rounded-full"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </ContentPage>
    );
}
