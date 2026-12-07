import { ViewsRepository } from "../repositories";
import {
    CreatePageViewInput,
    DailyViewsStat,
    PathViewsStat,
    ViewsDashboardData,
} from "../views.types";

const repository = new ViewsRepository();

const IGNORED_PREFIXES = ["/admin", "/login", "/api", "/_next"];

function toLocalDayKey(date: Date, tzOffsetMinutes: number): string {
    const shifted = new Date(date.getTime() - tzOffsetMinutes * 60_000);
    return shifted.toISOString().slice(0, 10);
}

function dayKeyToUtcBounds(dayKey: string, tzOffsetMinutes: number) {
    const [year, month, day] = dayKey.split("-").map(Number);
    const startMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) + tzOffsetMinutes * 60_000;
    const endMs = Date.UTC(year, month - 1, day, 23, 59, 59, 999) + tzOffsetMinutes * 60_000;
    return { start: new Date(startMs), end: new Date(endMs) };
}

function enumerateDayKeys(fromKey: string, toKey: string): string[] {
    const keys: string[] = [];
    const [fy, fm, fd] = fromKey.split("-").map(Number);
    const [ty, tm, td] = toKey.split("-").map(Number);

    let cursor = Date.UTC(fy, fm - 1, fd);
    const end = Date.UTC(ty, tm - 1, td);
    const MAX_DAYS = 366;

    while (cursor <= end && keys.length < MAX_DAYS) {
        keys.push(new Date(cursor).toISOString().slice(0, 10));
        cursor += 86_400_000;
    }

    return keys;
}

function countUniqueViews(
    rows: Array<{ path: string; visitorId: string; createdAt: Date }>,
    tzOffsetMinutes: number
): number {
    const unique = new Set<string>();
    for (const row of rows) {
        const dayKey = toLocalDayKey(row.createdAt, tzOffsetMinutes);
        unique.add(`${dayKey}|${row.path}|${row.visitorId}`);
    }
    return unique.size;
}

export async function recordPageView(
    input: CreatePageViewInput,
    userAgent?: string | null
) {
    const cleanPath = input.path.split("?")[0] || "/";
    if (IGNORED_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) {
        return { recorded: false };
    }

    const now = new Date();
    const startOfTodayUtc = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const existing = await repository.findPageView({
        path: cleanPath.slice(0, 255),
        visitorId: input.visitorId.slice(0, 120),
        since: startOfTodayUtc,
    });
    if (existing) {
        return { recorded: false };
    }

    await repository.createPageView({
        path: cleanPath.slice(0, 255),
        visitorId: input.visitorId.slice(0, 120),
        referrer: input.referrer ? input.referrer.slice(0, 500) : null,
        userAgent: userAgent ? userAgent.slice(0, 500) : null,
    });

    return { recorded: true };
}

export async function getViewsDashboard(params: {
    from?: string;
    to?: string;
    tzOffset?: number;
}): Promise<ViewsDashboardData> {
    const tzOffset = params.tzOffset ?? 0;
    const now = new Date();
    const todayKey = toLocalDayKey(now, tzOffset);
    const defaultFromKey = toLocalDayKey(
        new Date(now.getTime() - 29 * 86_400_000),
        tzOffset
    );

    let fromKey = params.from || defaultFromKey;
    let toKey = params.to || todayKey;

    if (fromKey > toKey) {
        [fromKey, toKey] = [toKey, fromKey];
    }

    const { start: startDate } = dayKeyToUtcBounds(fromKey, tzOffset);
    const { end: endDate } = dayKeyToUtcBounds(toKey, tzOffset);
    const { start: todayStart } = dayKeyToUtcBounds(todayKey, tzOffset);
    const sevenDaysStart = new Date(todayStart.getTime() - 6 * 86_400_000);
    const thirtyDaysStart = new Date(todayStart.getTime() - 29 * 86_400_000);

    const [rows, todayRows, last7DaysRows, last30DaysRows, allRows] =
        await Promise.all([
            repository.findViewsInRange(startDate, endDate),
            repository.findViewsSince(todayStart),
            repository.findViewsSince(sevenDaysStart),
            repository.findViewsSince(thirtyDaysStart),
            repository.findAllViews(),
        ]);

    const todayViews = countUniqueViews(todayRows, tzOffset);
    const last7DaysViews = countUniqueViews(last7DaysRows, tzOffset);
    const last30DaysViews = countUniqueViews(last30DaysRows, tzOffset);
    const allTimeViews = countUniqueViews(allRows, tzOffset);

    const dayKeys = enumerateDayKeys(fromKey, toKey);
    const dayMap = new Map<string, { views: number; visitors: Set<string> }>();
    for (const key of dayKeys) {
        dayMap.set(key, { views: 0, visitors: new Set() });
    }

    const pathMap = new Map<string, { views: number; visitors: Set<string> }>();
    const totalVisitors = new Set<string>();

    const countedRangeViews = new Set<string>();
    for (const row of rows) {
        const dayKey = toLocalDayKey(row.createdAt, tzOffset);
        const rangeViewKey = `${dayKey}|${row.path}|${row.visitorId}`;
        if (countedRangeViews.has(rangeViewKey)) continue;
        countedRangeViews.add(rangeViewKey);

        totalVisitors.add(row.visitorId);

        const dayEntry = dayMap.get(dayKey);
        if (dayEntry) {
            dayEntry.views += 1;
            dayEntry.visitors.add(row.visitorId);
        }

        const pathEntry = pathMap.get(row.path) || {
            views: 0,
            visitors: new Set<string>(),
        };
        pathEntry.views += 1;
        pathEntry.visitors.add(row.visitorId);
        pathMap.set(row.path, pathEntry);
    }

    const byDay: DailyViewsStat[] = Array.from(dayMap.entries()).map(
        ([date, entry]) => ({
            date,
            views: entry.views,
            uniqueVisitors: entry.visitors.size,
        })
    );

    const byPath: PathViewsStat[] = Array.from(pathMap.entries())
        .map(([path, entry]) => ({
            path,
            views: entry.views,
            uniqueVisitors: entry.visitors.size,
        }))
        .sort((a, b) => b.views - a.views);

    const totalDays = Math.max(byDay.length, 1);

    return {
        range: { from: fromKey, to: toKey },
        summary: {
            totalViews: countedRangeViews.size,
            uniqueVisitors: totalVisitors.size,
            averagePerDay: Number((rows.length / totalDays).toFixed(1)),
            todayViews,
            last7DaysViews,
            last30DaysViews,
            allTimeViews,
            topPath: byPath[0]?.path ?? null,
        },
        byDay,
        byPath,
    };
}
