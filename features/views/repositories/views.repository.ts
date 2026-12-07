import prisma from "@/lib/prisma";
import { normalizeError } from "@/utils/erros";

export class ViewsRepository {
    async findPageView(data: {
        path: string;
        visitorId: string;
        since: Date;
    }) {
        try {
            return await prisma.pageView.findFirst({
                where: {
                    path: data.path,
                    visitorId: data.visitorId,
                    createdAt: { gte: data.since },
                },
                select: { id: true },
            });
        } catch (error) {
            throw normalizeError(error, "Error al verificar la vista");
        }
    }

    async findViewsSince(sinceDate: Date) {
        try {
            return await prisma.pageView.findMany({
                where: { createdAt: { gte: sinceDate } },
                select: { path: true, visitorId: true, createdAt: true },
            });
        } catch (error) {
            throw normalizeError(error, "Error al consultar vistas");
        }
    }

    async findAllViews() {
        try {
            return await prisma.pageView.findMany({
                select: { path: true, visitorId: true, createdAt: true },
            });
        } catch (error) {
            throw normalizeError(error, "Error al consultar vistas");
        }
    }

    async createPageView(data: {
        path: string;
        visitorId: string;
        referrer?: string | null;
        userAgent?: string | null;
    }) {
        try {
            return await prisma.pageView.create({
                data: {
                    path: data.path,
                    visitorId: data.visitorId,
                    referrer: data.referrer ?? null,
                    userAgent: data.userAgent ?? null,
                },
            });
        } catch (error) {
            throw normalizeError(error, "Error al registrar vista");
        }
    }

    async findViewsInRange(startDate: Date, endDate: Date) {
        try {
            return await prisma.pageView.findMany({
                where: {
                    createdAt: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                select: {
                    path: true,
                    visitorId: true,
                    createdAt: true,
                },
                orderBy: { createdAt: "asc" },
            });
        } catch (error) {
            throw normalizeError(error, "Error al consultar vistas");
        }
    }

    async countSince(sinceDate: Date) {
        try {
            return await prisma.pageView.count({
                where: {
                    createdAt: { gte: sinceDate },
                },
            });
        } catch (error) {
            throw normalizeError(error, "Error al contar vistas");
        }
    }

    async countAll() {
        try {
            return await prisma.pageView.count();
        } catch (error) {
            throw normalizeError(error, "Error al contar total de vistas");
        }
    }
}
