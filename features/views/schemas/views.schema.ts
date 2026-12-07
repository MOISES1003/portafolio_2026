import z from "zod";

export const createPageViewSchema = z.object({
    path: z.string().min(1).max(255),
    visitorId: z.string().min(4).max(120),
    referrer: z.string().max(500).optional().nullable(),
});

export const viewsQuerySchema = z.object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    tzOffset: z.coerce.number().int().min(-840).max(840).optional(),
});
