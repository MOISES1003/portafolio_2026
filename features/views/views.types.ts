import z from "zod";
import { createPageViewSchema } from "./schemas";

export type CreatePageViewInput = z.infer<typeof createPageViewSchema>;

export interface DailyViewsStat {
    date: string;
    views: number;
    uniqueVisitors: number;
}

export interface PathViewsStat {
    path: string;
    views: number;
    uniqueVisitors: number;
}

export interface ViewsDashboardData {
    range: {
        from: string;
        to: string;
    };
    summary: {
        totalViews: number;
        uniqueVisitors: number;
        averagePerDay: number;
        todayViews: number;
        last7DaysViews: number;
        last30DaysViews: number;
        allTimeViews: number;
        topPath: string | null;
    };
    byDay: DailyViewsStat[];
    byPath: PathViewsStat[];
}
